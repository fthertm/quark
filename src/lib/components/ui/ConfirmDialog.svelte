<script lang="ts">
    import { onMount } from "svelte";
    import FormDialog from "./FormDialog.svelte";
    import Portal from "./Portal.svelte";
    import { t } from "$lib/i18n";
    import { clearSheetIfOwner, openSheet } from "$lib/stores/interface.svelte";

    interface Props {
        title: string;
        message: string;
        confirmLabel: string;
        danger?: boolean;
        onConfirm: () => void;
        onClose: () => void;
    }

    let {
        title,
        message,
        confirmLabel,
        danger = false,
        onConfirm,
        onClose,
    }: Props = $props();

    onMount(() => {
        const close = () => onClose();
        openSheet(close);
        return () => clearSheetIfOwner(close);
    });

    function confirm() {
        onClose();
        onConfirm();
    }
</script>

<Portal>
    <FormDialog {title} {onClose}>
        <p class="text-sm text-quark-textSecondary">{message}</p>
        {#snippet footer()}
            <button
                type="button"
                onclick={onClose}
                class="button button-secondary"
            >
                {t("common.cancel")}
            </button>
            <button
                type="button"
                onclick={confirm}
                class="button {danger ? 'button-danger' : 'button-primary'}"
            >
                {confirmLabel}
            </button>
        {/snippet}
    </FormDialog>
</Portal>
