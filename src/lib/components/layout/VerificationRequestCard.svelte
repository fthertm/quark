<script lang="ts">
    import { t } from "$lib/i18n";
    import { ShieldQuestion } from "lucide-svelte";
    import type { VerificationController } from "$lib/matrix/crypto";
    import {
        verificationState,
        acceptIncoming,
        declineIncoming,
        isAcceptingRequest,
        acceptRequestError,
    } from "$lib/stores/verification.svelte";

    interface Props {
        controller: VerificationController;
    }
    let { controller }: Props = $props();

    // The controller mutates in place — read through the tick.
    const view = $derived(
        (void verificationState.verificationTick, controller.view()),
    );
    const heading = $derived(
        view.isSelfVerification
            ? t("verificationRequestCard.verifyYourOtherSession")
            : t("verificationRequestCard.verificationRequest"),
    );
    const subtitle = $derived(
        view.isSelfVerification
            ? (view.otherDeviceId ??
                  t("verificationRequestCard.anotherOfYourSessions"))
            : view.otherUserId,
    );

    // Accept state lives in the store, not here: it has to outlive this
    // component (the card can remount while accept() is still in flight) and
    // the in-timeline card has to agree with it.
    const busy = $derived(
        (void verificationState.verificationTick,
        isAcceptingRequest(controller)),
    );
    const acceptError = $derived(
        (void verificationState.verificationTick,
        acceptRequestError(controller)),
    );

    async function accept() {
        await acceptIncoming(controller);
    }
</script>

<div
    class="flex items-center gap-3 w-80 px-4 py-3 rounded-lg shadow-lg bg-quark-background border border-quark-divider"
>
    <div
        class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-quark-accent/20"
    >
        <ShieldQuestion size={20} class="text-quark-accent" />
    </div>
    <div class="flex-1 min-w-0">
        <p class="text-sm font-semibold text-quark-textPrimary truncate">
            {heading}
        </p>
        {#if acceptError}
            <p class="text-xs text-quark-danger">{acceptError}</p>
        {:else}
            <p class="text-xs text-quark-textMuted truncate">{subtitle}</p>
        {/if}
    </div>
    <!-- Never disabled while an accept is in flight: nothing bounds accept()
         client-side, so declining (which drops the card AND frees the store's
         one-at-a-time gate) is the only way out of a hung one short of a
         reload. -->
    <button
        type="button"
        class="px-2.5 py-1 rounded text-xs bg-quark-messageHover text-quark-textPrimary hover:bg-quark-danger/20 hover:text-quark-danger transition-colors disabled:opacity-60"
        onclick={() => declineIncoming(controller)}
    >
        {t("common.decline")}
    </button>
    <button
        type="button"
        class="px-2.5 py-1 rounded text-xs bg-quark-accent hover:bg-quark-accentHover text-white transition-colors disabled:opacity-60"
        disabled={busy}
        onclick={accept}
    >
        {busy ? "…" : t("common.verify")}
    </button>
</div>
