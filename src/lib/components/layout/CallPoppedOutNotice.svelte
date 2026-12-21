<script lang="ts">
    import { t } from "$lib/i18n";
    import { ExternalLink } from "lucide-svelte";
    import {
        closeCallPopout,
        focusCallPopout,
    } from "$lib/stores/callPopout.svelte";
</script>

<div
    data-quark-region="call"
    class="flex-1 flex flex-col items-center justify-center gap-4 p-6 min-w-0 bg-quark-backgroundTertiary text-center"
>
    <ExternalLink size={32} class="text-quark-textMuted" />
    <p class="text-quark-textSecondary">{t("callPopout.inOtherWindow")}</p>
    <div class="flex flex-wrap items-center justify-center gap-2">
        <button
            onclick={closeCallPopout}
            class="px-4 py-2 rounded bg-quark-accent text-white hover:opacity-90 transition-opacity"
        >
            {t("callPopout.bringBack")}
        </button>
        <button
            onclick={focusCallPopout}
            class="px-4 py-2 rounded bg-quark-backgroundSecondary text-quark-textPrimary hover:bg-quark-messageHover transition-colors"
        >
            {t("callPopout.focusWindow")}
        </button>
    </div>
</div>
