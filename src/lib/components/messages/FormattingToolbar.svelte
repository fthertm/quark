<script lang="ts">
    import { t } from "$lib/i18n";
    import { Bold, Italic, Strikethrough, Type } from "lucide-svelte";

    export let x: number;
    export let y: number;
    export let applyFormat: (
        format: "bold" | "italic" | "strikethrough" | "code",
    ) => void;

    const buttons = [
        {
            format: "bold" as const,
            icon: Bold,
            label: "Bold",
            shortcut: "Ctrl+B",
        },
        {
            format: "italic" as const,
            icon: Italic,
            label: "Italic",
            shortcut: "Ctrl+I",
        },
        {
            format: "strikethrough" as const,
            icon: Strikethrough,
            label: "Strikethrough",
            shortcut: "Ctrl+Shift+X",
        },
        {
            format: "code" as const,
            icon: Type,
            label: "Monospace",
            shortcut: "Ctrl+Shift+C",
        },
    ] as const;
</script>

<div
    class="fixed z-[100] flex items-center gap-1 bg-quark-backgroundSecondary border border-quark-divider rounded-lg shadow-lg p-1.5 pointer-events-auto"
    style="left: {x}px; top: {y}px;"
    role="menu"
    aria-label={t("messageInput.formattingToolbar")}
>
    {#each buttons as btn}
        <button
            type="button"
            class="flex items-center justify-center w-8 h-8 rounded text-quark-textPrimary hover:bg-quark-messageHover hover:text-quark-accent transition-colors"
            role="menuitem"
            aria-label={`${btn.label} (${btn.shortcut})`}
            onclick={() => applyFormat(btn.format)}
        >
            <btn.icon class="w-4 h-4" />
        </button>
    {/each}
</div>
