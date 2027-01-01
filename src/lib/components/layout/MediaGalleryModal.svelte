<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import { t } from "$lib/i18n";
    import {
        Image as ImageIcon,
        Video as VideoIcon,
        File as FileIcon,
        Filter,
        ChevronLeft,
        ChevronRight,
        Download,
        ExternalLink,
        Grid,
        List,
        Calendar,
        Search,
    } from "lucide-svelte";
    import { untrack } from "svelte";
    import type { Room } from "matrix-js-sdk";
    import {
        fetchRoomMediaPage,
        getIndexedMedia,
        isEventIndexActive,
        fetchDecryptedAttachmentBlob,
        fetchRawAttachment,
        fetchRawDecryptedAttachment,
        mxcToHttp,
        type RoomMediaPage,
    } from "$lib/matrix/client";
    import {
        fetchDecryptedAttachment,
        fetchDecryptedAttachmentFromPrefix,
        fetchThumbnailPrefix,
    } from "$lib/matrix/media";
    import {
        decryptedBlobs,
        type HeldBlob,
    } from "$lib/utils/decryptedBlobCache";
    import { createTileImage } from "$lib/utils/tileImage";
    import { saveBlob } from "$lib/utils/saveFile";
    import { fullImage, type FullImageSource } from "$lib/actions/fullImage";
    import {
        mergeMediaPages,
        splitMediaItems,
        formatMediaSize,
        formatMediaDuration,
        mediaThumbnailMxc,
        mediaTileSource,
        imageTooLargeForTile,
        mediaViewerItem,
        mediaItemKey,
        type RoomMediaItem,
    } from "$lib/utils/roomMedia";
    import { galleryPositionLabel } from "$lib/utils/mediaGallery";
    import { interfaceState } from "$lib/stores/interface.svelte";
    import { showErrorToast } from "$lib/stores/toasts.svelte";
    import LazyLightbox from "$lib/components/ui/LazyLightbox.svelte";
    import Portal from "$lib/components/ui/Portal.svelte";
    import {
        imageMimeHint,
        isSvg,
        shouldSkipServerThumbnail,
    } from "$lib/utils/attachmentMime";
    import {
        authedMediaBlobUrl,
        fallbackDecodedUrl,
    } from "$lib/stores/mediaAuth.svelte";
    import { currentImageLimits } from "$lib/stores/settings.svelte";
    import { daySeparator } from "$lib/utils/timeFormat";
    import ModalDialog from "$lib/components/ui/ModalDialog.svelte";

    interface Props {
        room: Room;
        onClose: () => void;
        /** Shows a message in the timeline (MessageArea's scrollToMessage). */
        onJumpTo: (eventId: string) => void;
    }

    let { room, onClose, onJumpTo }: Props = $props();

    let items = $state<RoomMediaItem[]>([]);
    let nextToken = $state<string | null>(null);
    let loading = $state(true);
    let loadingMore = $state(false);
    let error = $state<string | null>(null);
    let loadMoreError = $state<string | null>(null);
    let exhausted = $state(false);
    let tab = $state<"media" | "files">("media");
    let viewerIndex = $state<number | null>(null);
    let thumbFailed = $state<Record<string, boolean>>({});
    let thumbUseFull = $state<Record<string, boolean>>({});
    let decryptedThumbs = $state<Record<string, string>>({});
    let healedThumbs = $state<Record<string, string>>({});
    let decryptedFull = $state<Record<string, string>>({});
    const prefetchPending = new Set<string>();
    let nearIds = $state<Record<string, boolean>>({});
    const heldFull = new Map<string, HeldBlob>();
    let liveIds = new Set<string>();
    let filterQuery = $state("");
    let sortBy = $state<"date" | "name" | "size">("date");
    let viewMode = $state<"grid" | "list">("grid");
    let showFilter = $state(false);

    const split = $derived(splitMediaItems(items));
    const allVisible = $derived(tab === "media" ? split.visual : split.files);

    // Filter by query
    const filteredItems = $derived.by(() => {
        if (!filterQuery.trim()) return allVisible;
        const q = filterQuery.trim().toLowerCase();
        return allVisible.filter(
            (item) =>
                item.name.toLowerCase().includes(q) ||
                item.mimetype?.toLowerCase().includes(q),
        );
    });

    // Sort items
    const sortedItems = $derived.by(() => {
        const arr = [...filteredItems];
        switch (sortBy) {
            case "date":
                arr.sort((a, b) => (b.ts ?? 0) - (a.ts ?? 0));
                break;
            case "name":
                arr.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case "size":
                arr.sort((a, b) => (b.size ?? 0) - (a.size ?? 0));
                break;
        }
        return arr;
    });

    // Group by date for "grid" mode
    const groupedItems = $derived.by(() => {
        if (viewMode === "list") return [{ date: null, items: sortedItems }];
        const groups = new Map<string, RoomMediaItem[]>();
        for (const item of sortedItems) {
            const date = item.ts
                ? daySeparator(item.ts)
                : t("roomMediaPanel.unknownDate");
            if (!groups.has(date)) groups.set(date, []);
            groups.get(date)!.push(item);
        }
        return Array.from(groups.entries()).map(([date, items]) => ({
            date,
            items,
        }));
    });

    const hasMore = $derived(!exhausted);
    const emptyMessage = $derived(
        hasMore
            ? tab === "media"
                ? t("roomMediaPanel.noMediaFoundInTheLast")
                : t("roomMediaPanel.noFilesFoundInTheLast")
            : tab === "media"
              ? t("roomMediaPanel.noImagesOrVideosInThis")
              : t("roomMediaPanel.noFilesInThisRoomYet"),
    );

    const gallery = $derived(split.visual);

    const FILL_TARGET = 48;
    const MAX_PAGES_PER_LOAD = 20;
    let pullGen = 0;

    async function pull(reset: boolean): Promise<void> {
        const gen = ++pullGen;
        loadMoreError = null;
        if (reset) {
            items = [];
            nextToken = null;
            exhausted = false;
            error = null;
            viewerIndex = null;
            thumbFailed = {};
            thumbUseFull = {};
            releaseDecryptedBlobs();
            loading = true;
        } else {
            loadingMore = true;
        }
        const roomId = room.roomId;
        try {
            if (
                reset &&
                isEventIndexActive() &&
                room.hasEncryptionStateEvent()
            ) {
                const indexed = await getIndexedMedia(roomId);
                if (gen !== pullGen || room.roomId !== roomId) return;
                items = mergeMediaPages(items, indexed.items);
                if (indexed.complete) {
                    exhausted = true;
                    return;
                }
                if (indexed.resumeFrom !== null) {
                    nextToken = indexed.resumeFrom;
                    if (tabCount() >= FILL_TARGET) return;
                    reset = false;
                }
            }
            const startCount = tabCount();
            for (let page = 0; page < MAX_PAGES_PER_LOAD; page++) {
                const res: RoomMediaPage = await fetchRoomMediaPage(
                    roomId,
                    reset && page === 0 ? null : nextToken,
                );
                if (gen !== pullGen || room.roomId !== roomId) return;
                items = mergeMediaPages(items, res.items);
                nextToken = res.nextToken;
                if (res.nextToken === null) {
                    exhausted = true;
                    break;
                }
                if (tabCount() - startCount >= FILL_TARGET) break;
            }
        } catch (e) {
            console.error("Failed to load room media", e);
            if (gen === pullGen) {
                if (reset) error = t("roomMediaPanel.couldNotLoadMedia");
                else loadMoreError = t("roomMediaPanel.couldNotLoadMoreMedia");
            }
        } finally {
            if (gen === pullGen) {
                loading = false;
                loadingMore = false;
            }
        }
    }

    function tabCount(): number {
        const s = splitMediaItems(items);
        return (tab === "media" ? s.visual : s.files).length;
    }

    // Infinite scroll
    let loadMoreEl = $state<HTMLElement | null>(null);
    $effect(() => {
        const el = loadMoreEl;
        if (!el) return;
        const observer = new IntersectionObserver((entries) => {
            if (entries.some((e) => e.isIntersecting) && !loadingMore)
                void pull(false);
        });
        observer.observe(el);
        return () => observer.disconnect();
    });

    $effect(() => {
        void room.roomId;
        untrack(() => {
            void pull(true);
        });
    });

    function openViewer(item: RoomMediaItem): void {
        const key = mediaItemKey(item);
        const index = gallery.findIndex((i) => mediaItemKey(i) === key);
        if (index === -1) return;
        viewerIndex = index;
    }

    function jumpTo(item: RoomMediaItem): void {
        viewerIndex = null;
        onJumpTo(item.eventId);
        onClose();
    }

    function step(delta: number): void {
        if (viewerIndex === null) return;
        const next = viewerIndex + delta;
        if (next < 0 || next >= gallery.length) return;
        viewerIndex = next;
    }

    function tileOriginal(media: RoomMediaItem): FullImageSource | null {
        if (media.kind !== "image") return null;
        const name = media.name;
        if (media.encrypted && media.encryptedFile) {
            const done = decryptedFull[mediaItemKey(media)];
            if (done && !isSvg(media.mimetype, name)) {
                return { kind: "url", url: done, name };
            }
            return {
                kind: "encrypted",
                file: media.encryptedFile,
                mimetype: media.mimetype ?? undefined,
                name,
            };
        }
        const url = mxcToHttp(media.url);
        return url ? { kind: "url", url, name } : null;
    }

    async function download(item: RoomMediaItem, quiet = false): Promise<void> {
        try {
            const { blob, mimetype } =
                item.encrypted && item.encryptedFile
                    ? await fetchRawDecryptedAttachment(
                          item.encryptedFile,
                          item.mimetype ?? undefined,
                      )
                    : await fetchRawAttachment(mxcToHttp(item.url)!);
            await saveBlob(blob, item.name, {
                quiet,
                mime: mimetype || item.mimetype || undefined,
            });
        } catch (e) {
            console.error("Failed to download attachment", e);
            showErrorToast(t("roomMediaPanel.failedToDownloadAttachment"));
        }
    }

    let blobGen = 0;
    const thumbPending = new Set<string>();
    const healTried = new Set<string>();
    function releaseDecryptedBlobs(): void {
        blobGen++;
        thumbPending.clear();
        prefetchPending.clear();
        healTried.clear();
        for (const url of Object.values(decryptedThumbs))
            URL.revokeObjectURL(url);
        for (const url of Object.values(healedThumbs)) URL.revokeObjectURL(url);
        for (const held of heldFull.values()) held.release();
        heldFull.clear();
        liveIds = new Set();
        nearIds = {};
        decryptedThumbs = {};
        healedThumbs = {};
        decryptedFull = {};
    }
    $effect(() => () => releaseDecryptedBlobs());

    function nearViewport(node: HTMLElement, id: string) {
        const observer = new IntersectionObserver(
            (entries) => {
                if (!entries.some((e) => e.isIntersecting)) return;
                nearIds[id] = true;
                observer.disconnect();
            },
            { rootMargin: "300px" },
        );
        observer.observe(node);
        return { destroy: () => observer.disconnect() };
    }

    function keepFull(id: string, gen: number, held: HeldBlob): void {
        if (gen !== blobGen || !liveIds.has(id)) {
            held.release();
            return;
        }
        const have = heldFull.get(id);
        if (have) held.release();
        else heldFull.set(id, held);
        decryptedFull[id] = (have ?? held).url;
    }

    $effect(() => {
        const wanted = split.visual.filter(
            (m) =>
                !!nearIds[mediaItemKey(m)] &&
                !!m.encrypted &&
                mediaTileSource(m, currentImageLimits())?.kind === "encrypted",
        );
        untrack(() => {
            const gen = blobGen;
            for (const media of wanted) {
                const id = mediaItemKey(media);
                if (
                    decryptedThumbs[id] ||
                    thumbPending.has(id) ||
                    thumbFailed[id]
                )
                    continue;
                thumbPending.add(id);
                tileUrlOf(media)
                    .then((url) => {
                        if (gen !== blobGen) {
                            URL.revokeObjectURL(url);
                            return;
                        }
                        decryptedThumbs[id] = url;
                    })
                    .catch(() => {
                        if (gen === blobGen) thumbFailed[id] = true;
                    })
                    .finally(() => {
                        if (gen === blobGen) thumbPending.delete(id);
                    });
            }
        });
    });

    $effect(() => {
        if (viewerIndex === null) return;
        const item = gallery[viewerIndex];
        if (!item || !item.encrypted || !item.encryptedFile) return;
        if (item.kind === "video") return;
        const id = mediaItemKey(item);
        if (untrack(() => decryptedFull[id])) return;
        const gen = blobGen;
        heldFullOf(item)
            .then((held) => keepFull(id, gen, held))
            .catch(() => {
                /* stand-in stays up */
            });
    });

    $effect(() => {
        const idx = viewerIndex;
        const current = idx === null ? null : gallery[idx];
        const near =
            idx === null
                ? []
                : [gallery[idx - 1], gallery[idx + 1]].filter(
                      (m): m is RoomMediaItem => !!m,
                  );
        const wanted = near.filter(
            (m) => m.kind === "image" && !!m.encrypted && !!m.encryptedFile,
        );
        untrack(() => {
            const keep = new Set(
                [current, ...near]
                    .filter((m): m is RoomMediaItem => !!m)
                    .map((m) => mediaItemKey(m)),
            );
            liveIds = keep;
            for (const [id, held] of heldFull) {
                if (keep.has(id)) continue;
                held.release();
                heldFull.delete(id);
            }
            for (const id of Object.keys(decryptedFull))
                if (!keep.has(id)) delete decryptedFull[id];
            const gen = blobGen;
            for (const media of wanted) {
                const id = mediaItemKey(media);
                if (decryptedFull[id] || prefetchPending.has(id)) continue;
                prefetchPending.add(id);
                heldFullOf(media)
                    .then((held) => keepFull(id, gen, held))
                    .catch(() => {
                        /* failed prefetch */
                    })
                    .finally(() => {
                        if (gen === blobGen) prefetchPending.delete(id);
                    });
            }
        });
    });

    async function tileUrlOf(media: RoomMediaItem): Promise<string> {
        const id = mediaItemKey(media);
        const source = mediaTileSource(media, currentImageLimits());
        if (!source) throw new Error("no tile source");
        if (source.kind === "plain") {
            const mxc = source.mxc;
            const got = media.thumbnailPrefix
                ? await fetchThumbnailPrefix(
                      { thumbnail_file: media.encryptedThumbnailFile },
                      media.thumbnailPrefix,
                  )
                : null;
            if (got) {
                const blob = new Blob([got.thumb as BlobPart], {
                    type: "image/jpeg",
                });
                const tile =
                    (await createTileImage(blob).catch(() => null)) ?? blob;
                return URL.createObjectURL(tile);
            }
            if (
                media.kind === "image" &&
                !imageTooLargeForTile(media, currentImageLimits()) &&
                (!media.encryptedThumbnailFile || media.thumbnailPrefix)
            ) {
                const held = await heldFullOf(media);
                try {
                    const tile =
                        (await createTileImage(held.blob)) ?? held.blob;
                    return URL.createObjectURL(tile);
                } finally {
                    held.release();
                }
            }
            const httpUrl = mxcToHttp(mxc, 160, 160);
            if (httpUrl) return httpUrl;
            throw new Error("no http url for plain source");
        }
        if (source.kind === "encrypted") {
            return fetchDecryptedAttachmentBlob(
                source.file,
                source.mimetype ?? undefined,
            );
        }
        throw new Error("not encrypted tile source");
    }

    async function heldFullOf(media: RoomMediaItem): Promise<HeldBlob> {
        const file = media.encryptedFile!;
        const hit = decryptedBlobs.get(file.url);
        if (hit) return Promise.resolve(hit);
        return fullBlobOf(media).then((blob) =>
            decryptedBlobs.hold(file.url, blob),
        );
    }

    /** The full image of an encrypted item, fetched from where its prefix
     *  thumbnail ends when it has one. */
    async function fullBlobOf(media: RoomMediaItem): Promise<Blob> {
        const file = media.encryptedFile!;
        const got = await prefixOf(media);
        if (got) {
            return fetchDecryptedAttachmentFromPrefix(
                file,
                got.prefix,
                media.mimetype ?? undefined,
                { expectedSize: media.size },
            );
        }
        return fetchDecryptedAttachment(file, media.mimetype ?? undefined, {
            expectedSize: media.size,
        });
    }

    /** The decrypted prefix thumbnail of an item (thumbnailPrefix.ts): the whole
     *  thumbnail for decoding, and the shared prefix for the resume. Null when it
     *  has none, or it does not check out as the declared shape. */
    function prefixOf(
        media: RoomMediaItem,
    ): Promise<{ thumb: Uint8Array; prefix: Uint8Array } | null> {
        const thumb = media.encryptedThumbnailFile;
        if (!media.thumbnailPrefix || !thumb) return Promise.resolve(null);
        return fetchThumbnailPrefix(
            { thumbnail_file: thumb },
            media.thumbnailPrefix,
        ).catch(() => null);
    }

    function tileThumb(item: RoomMediaItem): string | null {
        const id = mediaItemKey(item);
        if (thumbFailed[id]) return null;
        if (healedThumbs[id]) return healedThumbs[id];
        if (item.encrypted) return decryptedThumbs[id] ?? null;
        const mxc = mediaThumbnailMxc(item);
        if (
            item.kind === "image" &&
            (thumbUseFull[id] ||
                shouldSkipServerThumbnail(item.mimetype, item.name))
        ) {
            if (imageTooLargeForTile(item, currentImageLimits()))
                return item.thumbnailUrl ? mxcToHttp(item.thumbnailUrl) : null;
            return mxcToHttp(mxc);
        }
        return mxcToHttp(mxc, 160, 160);
    }

    function viewerThumb(item: RoomMediaItem): string | null {
        const id = mediaItemKey(item);
        if (thumbFailed[id] || healedThumbs[id] || item.encrypted)
            return tileThumb(item);
        if (
            item.kind === "image" &&
            (thumbUseFull[id] ||
                shouldSkipServerThumbnail(item.mimetype, item.name))
        )
            return tileThumb(item);
        return mxcToHttp(mediaThumbnailMxc(item), 800, 600, "scale");
    }

    function dimsOf(item: RoomMediaItem) {
        return item.w !== undefined && item.h !== undefined
            ? { w: item.w, h: item.h }
            : null;
    }

    function neighbourOf(item: RoomMediaItem | undefined) {
        if (!item) return null;
        const id = mediaItemKey(item);
        const src =
            item.kind !== "image"
                ? ""
                : item.encrypted && item.encryptedFile
                  ? (decryptedFull[id] ?? "")
                  : (mxcToHttp(item.url) ?? "");
        return {
            src,
            placeholders: [viewerThumb(item) ?? ""],
            dims: dimsOf(item),
        };
    }

    function formatDuration(ms: number | null | undefined): string {
        if (!ms) return "";
        const sec = Math.floor(ms / 1000);
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${m}:${s.toString().padStart(2, "0")}`;
    }

    // Keyboard navigation
    $effect(() => {
        function onKey(e: KeyboardEvent) {
            if (viewerIndex === null) return;
            if (e.target instanceof HTMLInputElement) return;
            if (e.key === "ArrowRight") {
                e.preventDefault();
                step(1);
            } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                step(-1);
            } else if (e.key === "Escape") {
                e.preventDefault();
                viewerIndex = null;
            }
        }
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    });

    const roomName = $derived(room.name || t("roomMediaPanel.unnamedRoom"));
</script>

<ModalDialog
    {onClose}
    labelledBy="media-gallery-title"
    layerClass="z-50 flex items-center justify-center p-0"
    panelClass="relative w-full h-full max-w-[95vw] max-h-[95vh] bg-quark-backgroundSecondary rounded-none shadow-none overflow-hidden"
>
    <div class="flex flex-col h-full">
        <!-- Header -->
        <div
            class="flex items-center justify-between p-3 border-b border-quark-divider bg-quark-backgroundSecondary sticky top-0 z-10"
        >
            <div class="flex items-center gap-3 min-w-0">
                <h2
                    id="media-gallery-title"
                    class="text-base font-semibold text-quark-textPrimary truncate"
                >
                    {roomName}
                </h2>
                <span
                    class="text-xs text-quark-textMuted px-2 py-0.5 rounded bg-quark-backgroundTertiary"
                >
                    {tab === "media"
                        ? t("roomMediaPanel.media")
                        : t("roomMediaPanel.files")}
                </span>
            </div>
            <div class="flex items-center gap-2">
                <!-- View mode toggle -->
                <div
                    class="flex bg-quark-backgroundTertiary rounded"
                    role="group"
                    aria-label={t("roomMediaPanel.viewMode")}
                >
                    <button
                        onclick={() => (viewMode = "grid")}
                        class="p-2 rounded-l text-quark-textMuted hover:text-quark-textPrimary {viewMode ===
                        'grid'
                            ? 'bg-quark-background text-quark-accent'
                            : ''}"
                        aria-pressed={viewMode === "grid"}
                        aria-label={t("roomMediaPanel.gridView")}
                    >
                        <Grid class="w-4 h-4" />
                    </button>
                    <button
                        onclick={() => (viewMode = "list")}
                        class="p-2 rounded-r text-quark-textMuted hover:text-quark-textPrimary {viewMode ===
                        'list'
                            ? 'bg-quark-background text-quark-accent'
                            : ''}"
                        aria-pressed={viewMode === "list"}
                        aria-label={t("roomMediaPanel.listView")}
                    >
                        <List class="w-4 h-4" />
                    </button>
                </div>
                <!-- Sort -->
                <select
                    bind:value={sortBy}
                    class="px-2 py-1 text-sm bg-quark-backgroundTertiary border border-quark-divider rounded text-quark-textPrimary focus:outline-none focus:ring-2 focus:ring-quark-accent"
                    aria-label={t("roomMediaPanel.sortBy")}
                >
                    <option value="date"
                        >{t("roomMediaPanel.sortByDate")}</option
                    >
                    <option value="name"
                        >{t("roomMediaPanel.sortByName")}</option
                    >
                    <option value="size"
                        >{t("roomMediaPanel.sortBySize")}</option
                    >
                </select>
                <!-- Filter -->
                <button
                    onclick={() => (showFilter = !showFilter)}
                    class="p-2 rounded text-quark-textMuted hover:text-quark-textPrimary hover:bg-quark-backgroundTertiary {showFilter
                        ? 'bg-quark-accent/10 text-quark-accent'
                        : ''}"
                    aria-expanded={showFilter}
                    aria-label={t("roomMediaPanel.filter")}
                >
                    <Search class="w-4 h-4" />
                </button>
                <!-- Tab switch -->
                <div
                    class="flex bg-quark-backgroundTertiary rounded mx-2"
                    role="group"
                    aria-label={t("roomMediaPanel.contentType")}
                >
                    <button
                        onclick={() => (tab = "media")}
                        class="px-3 py-1.5 text-sm font-medium rounded-l {tab ===
                        'media'
                            ? 'bg-quark-background text-quark-accent'
                            : 'text-quark-textMuted hover:text-quark-textPrimary'}"
                        aria-pressed={tab === "media"}
                    >
                        {t("roomMediaPanel.media")}
                    </button>
                    <button
                        onclick={() => (tab = "files")}
                        class="px-3 py-1.5 text-sm font-medium rounded-r {tab ===
                        'files'
                            ? 'bg-quark-background text-quark-accent'
                            : 'text-quark-textMuted hover:text-quark-textPrimary'}"
                        aria-pressed={tab === "files"}
                    >
                        {t("roomMediaPanel.files")}
                    </button>
                </div>
                <button
                    onclick={onClose}
                    class="p-2 rounded text-quark-textMuted hover:text-quark-textPrimary hover:bg-quark-backgroundTertiary"
                    aria-label={t("common.close")}
                >
                    <ExternalLink class="w-5 h-5" />
                </button>
            </div>
        </div>

        <!-- Filter bar -->
        {#if showFilter}
            <div
                class="p-3 border-b border-quark-divider bg-quark-backgroundSecondary"
            >
                <input
                    type="search"
                    bind:value={filterQuery}
                    placeholder={t("roomMediaPanel.filterPlaceholder")}
                    class="w-full px-3 py-2 rounded bg-quark-backgroundTertiary text-quark-textPrimary text-sm placeholder-quark-textMuted outline-none focus:ring-2 focus:ring-quark-accent"
                    aria-label={t("roomMediaPanel.filter")}
                />
            </div>
        {/if}

        <!-- Content -->
        <div class="flex-1 overflow-y-auto" bind:this={loadMoreEl}>
            {#if loading}
                <div class="flex justify-center items-center h-full">
                    <div
                        class="w-6 h-6 border-2 border-quark-accent border-t-transparent rounded-full animate-spin"
                    ></div>
                </div>
            {:else if error}
                <div
                    class="flex flex-col items-center justify-center h-full p-4 text-center"
                >
                    <p class="text-sm text-quark-danger mb-4">{error}</p>
                    <button
                        onclick={() => pull(true)}
                        class="px-4 py-2 text-sm text-quark-accent hover:underline"
                    >
                        {t("roomMediaPanel.tryAgain")}
                    </button>
                </div>
            {:else if sortedItems.length === 0}
                <div
                    class="flex flex-col items-center justify-center h-full p-4 text-center"
                >
                    <p class="text-sm text-quark-textMuted">{emptyMessage}</p>
                </div>
            {:else if viewMode === "grid"}
                <div
                    class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-1 p-2"
                >
                    {#each groupedItems as group}
                        <div class="col-span-full">
                            <div
                                class="px-2 py-1 text-xs font-semibold text-quark-textMuted uppercase tracking-wide border-b border-quark-divider"
                            >
                                {group.date}
                            </div>
                            {#each group.items as media (mediaItemKey(media))}
                                {@const thumb = tileThumb(media)}
                                {@const duration = formatDuration(
                                    media.durationMs,
                                )}
                                <div class="relative group">
                                    <button
                                        onclick={() => openViewer(media)}
                                        use:nearViewport={mediaItemKey(media)}
                                        class="relative block w-full aspect-square rounded overflow-hidden bg-quark-background hover:opacity-80 transition-opacity"
                                        title={media.kind === "video"
                                            ? t("roomMediaPanel.play", {
                                                  name: media.name,
                                              })
                                            : media.name}
                                    >
                                        {#if thumb}
                                            <img
                                                src={thumb}
                                                alt={media.name}
                                                loading="lazy"
                                                use:fullImage={() =>
                                                    tileOriginal(media)}
                                                data-own-retry
                                                class="w-full h-full object-cover"
                                                onerror={() => {
                                                    const id =
                                                        mediaItemKey(media);
                                                    if (
                                                        !media.encrypted &&
                                                        media.kind ===
                                                            "image" &&
                                                        !thumbUseFull[id] &&
                                                        !shouldSkipServerThumbnail(
                                                            media.mimetype,
                                                            media.name,
                                                        )
                                                    ) {
                                                        thumbUseFull[id] = true;
                                                        return;
                                                    }
                                                    if (
                                                        !healTried.has(id) &&
                                                        thumb
                                                    ) {
                                                        healTried.add(id);
                                                        const gen = blobGen;
                                                        const local =
                                                            thumb.startsWith(
                                                                "blob:",
                                                            ) ||
                                                            thumb.startsWith(
                                                                "data:",
                                                            );
                                                        const heal = local
                                                            ? fallbackDecodedUrl(
                                                                  thumb,
                                                              )
                                                            : authedMediaBlobUrl(
                                                                  thumb,
                                                                  imageMimeHint(
                                                                      media.mimetype,
                                                                      media.name,
                                                                  ),
                                                              );
                                                        void heal.then(
                                                            (url) => {
                                                                if (!url) {
                                                                    if (
                                                                        gen ===
                                                                        blobGen
                                                                    )
                                                                        thumbFailed[
                                                                            id
                                                                        ] =
                                                                            true;
                                                                    return;
                                                                }
                                                                if (
                                                                    gen !==
                                                                    blobGen
                                                                ) {
                                                                    URL.revokeObjectURL(
                                                                        url,
                                                                    );
                                                                    return;
                                                                }
                                                                healedThumbs[
                                                                    id
                                                                ] = url;
                                                            },
                                                        );
                                                        return;
                                                    }
                                                    thumbFailed[id] = true;
                                                }}
                                            />
                                        {:else if media.kind === "video"}
                                            <div
                                                class="w-full h-full bg-quark-backgroundTertiary"
                                            ></div>
                                        {:else if media.kind === "image" && imageTooLargeForTile(media, currentImageLimits())}
                                            <span
                                                class="w-full h-full flex items-center justify-center bg-quark-backgroundTertiary text-quark-textMuted"
                                            >
                                                <ImageIcon class="w-6 h-6" />
                                            </span>
                                        {/if}
                                        {#if media.kind === "video"}
                                            <span
                                                class="absolute inset-0 flex items-center justify-center"
                                            >
                                                <span
                                                    class="w-9 h-9 rounded-full bg-black/60 flex items-center justify-center"
                                                >
                                                    <svg
                                                        class="w-4 h-4 text-white ms-0.5"
                                                        fill="currentColor"
                                                        viewBox="0 0 24 24"
                                                        ><path
                                                            d="M8 5v14l11-7z"
                                                        /></svg
                                                    >
                                                </span>
                                            </span>
                                            <span
                                                class="absolute bottom-1 end-1 px-1 rounded bg-black/60 text-white text-[0.625rem]"
                                                >{duration ||
                                                    t(
                                                        "roomMediaPanel.video",
                                                    )}</span
                                            >
                                        {/if}
                                    </button>
                                    <button
                                        onclick={() => jumpTo(media)}
                                        title={t(
                                            "roomMediaPanel.jumpToMessage",
                                        )}
                                        aria-label={t(
                                            "roomMediaPanel.jumpToMessage",
                                        )}
                                        class="absolute top-1 start-1 p-1 rounded bg-black/60 text-white hover:bg-black/80 transition-opacity opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                                    >
                                        <svg
                                            class="w-4 h-4"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                            ><path
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                                stroke-width="2"
                                                d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
                                            /></svg
                                        >
                                    </button>
                                </div>
                            {/each}
                        </div>
                    {/each}
                </div>
            {:else}
                <div class="p-2 space-y-1">
                    {#each groupedItems as group}
                        <div
                            class="px-2 py-1 text-xs font-semibold text-quark-textMuted uppercase tracking-wide border-b border-quark-divider"
                        >
                            {group.date}
                        </div>
                        {#each group.items as file (mediaItemKey(file))}
                            <div
                                class="flex items-center gap-3 p-2 rounded-lg hover:bg-quark-messageHover transition-colors group"
                            >
                                <div
                                    class="w-10 h-10 flex-shrink-0 rounded bg-quark-backgroundTertiary flex items-center justify-center"
                                >
                                    {#if file.kind === "image"}
                                        <ImageIcon
                                            class="w-5 h-5 text-quark-textMuted"
                                        />
                                    {:else if file.kind === "video"}
                                        <VideoIcon
                                            class="w-5 h-5 text-quark-textMuted"
                                        />
                                    {:else if file.kind === "audio"}
                                        <svg
                                            class="w-5 h-5 text-quark-textMuted"
                                            fill="currentColor"
                                            viewBox="0 0 24 24"
                                            ><path
                                                d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"
                                            /></svg
                                        >
                                    {:else}
                                        <FileIcon
                                            class="w-5 h-5 text-quark-textMuted"
                                        />
                                    {/if}
                                </div>
                                <div class="flex-1 min-w-0">
                                    <p
                                        class="text-sm font-medium text-quark-textPrimary truncate"
                                    >
                                        {file.name}
                                    </p>
                                    <p class="text-xs text-quark-textMuted">
                                        {formatMediaSize(file.size) ||
                                            (file.kind === "audio"
                                                ? t("roomMediaPanel.audio")
                                                : file.kind === "video"
                                                  ? t("roomMediaPanel.video")
                                                  : t("roomMediaPanel.file"))}
                                        {#if file.w && file.h && file.kind === "image"}
                                            · {file.w}×{file.h}{/if}
                                        {#if file.durationMs}
                                            · {formatDuration(
                                                file.durationMs,
                                            )}{/if}
                                    </p>
                                </div>
                                <div class="flex items-center gap-1">
                                    <button
                                        onclick={() => download(file)}
                                        title={t("roomMediaPanel.download")}
                                        class="p-1.5 rounded text-quark-textMuted hover:text-quark-textPrimary hover:bg-quark-backgroundTertiary"
                                    >
                                        <Download class="w-4 h-4" />
                                    </button>
                                    <button
                                        onclick={() => jumpTo(file)}
                                        title={t(
                                            "roomMediaPanel.jumpToMessage",
                                        )}
                                        class="p-1.5 rounded text-quark-textMuted hover:text-quark-textPrimary hover:bg-quark-backgroundTertiary"
                                    >
                                        <svg
                                            class="w-4 h-4"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                            ><path
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                                stroke-width="2"
                                                d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
                                            /></svg
                                        >
                                    </button>
                                </div>
                            </div>
                        {/each}
                    {/each}
                </div>
            {/if}

            {#if loadMoreError}
                <p class="text-xs text-quark-danger text-center px-2 pb-1">
                    {loadMoreError}
                </p>
            {/if}

            {#if !loading && !error && hasMore}
                <div
                    bind:this={loadMoreEl}
                    class="h-8"
                    aria-hidden="true"
                ></div>
            {/if}
        </div>

        <!-- Viewer -->
        {#if viewerIndex !== null && gallery[viewerIndex]}
            <Portal>
                {@const item = gallery[viewerIndex]}
                {@const view = mediaViewerItem(item, {
                    full: (mxc) =>
                        item.encrypted && item.kind !== "video"
                            ? (decryptedFull[mediaItemKey(item)] ?? "")
                            : mxcToHttp(mxc),
                    poster: (mxc) =>
                        item.encrypted && decryptedThumbs[mediaItemKey(item)]
                            ? decryptedThumbs[mediaItemKey(item)]
                            : mxcToHttp(mxc, 800, 600, "scale"),
                })}
                {#if view}
                    <LazyLightbox
                        src={view.src}
                        alt={view.filename}
                        kind={view.kind}
                        poster={item.encrypted
                            ? view.kind === "video"
                                ? (decryptedThumbs[mediaItemKey(item)] ?? null)
                                : null
                            : view.poster}
                        filename={view.filename}
                        encryptedFile={item.encrypted
                            ? item.encryptedFile
                            : undefined}
                        mimetype={item.mimetype}
                        sizeHint={item.size}
                        onClose={() => (viewerIndex = null)}
                        onJumpToMessage={() => jumpTo(item)}
                        onPrev={viewerIndex > 0 ? () => step(-1) : undefined}
                        onNext={viewerIndex < gallery.length - 1
                            ? () => step(1)
                            : undefined}
                        position={galleryPositionLabel(
                            gallery.length,
                            viewerIndex,
                            hasMore,
                        )}
                        placeholders={[viewerThumb(item) ?? ""]}
                        dims={dimsOf(item)}
                        loop={item.gif}
                        silent={item.gif}
                        neighbours={{
                            prev: neighbourOf(gallery[viewerIndex - 1]),
                            next: neighbourOf(gallery[viewerIndex + 1]),
                        }}
                    />
                {:else}
                    <div
                        class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
                        role="dialog"
                        aria-modal="true"
                        aria-label={t("roomMediaPanel.mediaCouldNotBeLoaded")}
                    >
                        <div
                            class="bg-quark-backgroundSecondary rounded-lg p-6 max-w-sm text-center shadow-lg"
                        >
                            <p class="text-sm text-quark-textPrimary mb-4">
                                {t("roomMediaPanel.couldNotLoadThisMedia")}
                            </p>
                            <button
                                onclick={() => (viewerIndex = null)}
                                class="px-4 py-1.5 text-sm rounded bg-quark-accent text-white hover:opacity-90 transition-opacity"
                            >
                                {t("common.close")}
                            </button>
                        </div>
                    </div>
                {/if}
            </Portal>
        {/if}
    </div>
</ModalDialog>
