<script lang="ts">
    import type { Snippet } from "svelte";
    import BottomSheet from "./BottomSheet.svelte";
    import ModalDialog from "./ModalDialog.svelte";
    import { interfaceState } from "$lib/stores/interface.svelte";
    import { focusNextField } from "$lib/utils/enterKey";

    interface Props {
        title: string;
        onClose: () => void;
        onEnter?: (event: KeyboardEvent) => void;
        children: Snippet;
        footer?: Snippet;
    }

    let { title, onClose, onEnter, children, footer }: Props = $props();
    const titleId = $props.id();

    function onKeydown(event: KeyboardEvent) {
        if (event.key !== "Enter" || event.isComposing) return;
        if (interfaceState.isMobile && focusNextField(event)) return;
        onEnter?.(event);
    }
</script>

{#if interfaceState.isMobile}
    <BottomSheet {onClose} {onKeydown}>
        <div class="px-4 pt-0.5 pb-2 flex flex-col gap-2.5">
            <h2
                id={titleId}
                class="text-base font-semibold text-quark-textPrimary"
            >
                {title}
            </h2>
            {@render children()}
            {#if footer}
                <div class="flex gap-2 pt-0.5 [&>*]:flex-1">
                    {@render footer()}
                </div>
            {/if}
        </div>
    </BottomSheet>
{:else}
    <ModalDialog
        {onClose}
        labelledBy={titleId}
        panelClass="relative bg-quark-backgroundTertiary rounded-lg shadow-xl w-full max-w-md mx-4 p-6 flex flex-col gap-4"
        {onKeydown}
    >
        <h2 id={titleId} class="text-lg font-bold text-quark-textPrimary">
            {title}
        </h2>
        {@render children()}
        {#if footer}
            <div class="flex justify-end gap-2 mt-1">
                {@render footer()}
            </div>
        {/if}
    </ModalDialog>
{/if}
