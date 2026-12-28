<script lang="ts" generics="T">
    import type { Snippet } from "svelte";
    import { Check, ChevronDown, ChevronRight } from "lucide-svelte";
    import BottomSheet from "./BottomSheet.svelte";
    import {
        interfaceState,
        openSheet,
        clearSheetIfOwner,
    } from "$lib/stores/interface.svelte";
    import {
        chooseOption,
        readSelectOptions,
        selectedOptionLabel,
        type SheetOptionGroup,
    } from "$lib/utils/selectOptions";

    interface Props {
        label: string;
        value: T;
        onchange?: (
            event: Event & { currentTarget: HTMLSelectElement },
        ) => void;
        id?: string;
        disabled?: boolean;
        variant?: "field" | "row";
        class?: string;
        children: Snippet;
    }

    let {
        label,
        value = $bindable(),
        onchange,
        id,
        disabled = false,
        variant = "field",
        class: className = "",
        children,
    }: Props = $props();

    let select = $state<HTMLSelectElement>();
    let currentLabel = $state("");
    let groups = $state<SheetOptionGroup[] | null>(null);

    $effect(() => {
        if (!select || !interfaceState.isMobile) return;
        void value;
        const element = select;
        const refresh = () => (currentLabel = selectedOptionLabel(element));
        refresh();
        const observer = new MutationObserver(refresh);
        observer.observe(element, {
            childList: true,
            subtree: true,
            characterData: true,
        });
        return () => observer.disconnect();
    });

    function open() {
        if (select) {
            groups = readSelectOptions(select);
            openSheet(closeSheet);
        }
    }

    function closeSheet() {
        clearSheetIfOwner(closeSheet);
        groups = null;
    }

    function choose(index: number) {
        groups = null;
        clearSheetIfOwner(closeSheet);
        if (!select) return;
        chooseOption(select, index);
        currentLabel = selectedOptionLabel(select);
    }
</script>

<select
    bind:this={select}
    bind:value
    {onchange}
    {disabled}
    id={interfaceState.isMobile ? undefined : id}
    aria-label={label}
    hidden={interfaceState.isMobile}
    class="field cursor-pointer {interfaceState.isMobile
        ? '!hidden'
        : className}"
>
    {@render children()}
</select>

{#if interfaceState.isMobile}
    <button
        type="button"
        {id}
        {disabled}
        onclick={open}
        aria-haspopup="dialog"
        aria-label="{label}: {currentLabel}"
        class={variant === "row"
            ? "flex min-w-0 max-w-[60%] flex-shrink-0 items-center gap-1 text-sm text-quark-textMuted disabled:opacity-50 after:absolute after:inset-0"
            : `field flex items-center gap-2 text-start disabled:opacity-50 ${className}`}
    >
        <span class="min-w-0 truncate {variant === 'field' ? 'flex-1' : ''}"
            >{currentLabel}</span
        >
        {#if variant === "row"}
            <ChevronRight size={16} class="flex-shrink-0 mirror:-scale-x-100" />
        {:else}
            <ChevronDown size={16} class="flex-shrink-0 text-quark-textMuted" />
        {/if}
    </button>
{/if}

{#if groups}
    <BottomSheet onClose={closeSheet}>
        <div role="listbox" aria-label={label} class="pb-1">
            {#each groups as group, groupIndex}
                {@const start = groups
                    .slice(0, groupIndex)
                    .reduce((sum, g) => sum + g.options.length, 0)}
                {#if group.label}
                    <p
                        class="menu-heading px-4 py-2 text-xs font-semibold uppercase text-quark-textMuted"
                    >
                        {group.label}
                    </p>
                {/if}
                {#each group.options as option, optionIndex}
                    <button
                        type="button"
                        role="option"
                        aria-selected={option.selected}
                        disabled={option.disabled}
                        onclick={() => choose(start + optionIndex)}
                        class="menu-row w-full min-h-11 flex items-center gap-3 px-4 py-3 text-start text-quark-textPrimary active:bg-quark-messageHover disabled:opacity-40"
                    >
                        <span class="flex-1 min-w-0">{option.label}</span>
                        {#if option.selected}
                            <Check
                                size={20}
                                class="flex-shrink-0 text-quark-accent"
                            />
                        {/if}
                    </button>
                {/each}
            {/each}
        </div>
    </BottomSheet>
{/if}
