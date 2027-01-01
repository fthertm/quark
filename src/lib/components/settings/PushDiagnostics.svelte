<script lang="ts">
    import { t } from "$lib/i18n";
    import { onMount } from "svelte";
    import { getClient } from "$lib/matrix/client";
    import {
        pushDebug,
        verifyPushGateways,
        activePushGatewayUrl,
    } from "$lib/push";
    import { Capacitor } from "@capacitor/core";
    import type { PusherGatewayStatus } from "$lib/utils/pusherVerification";

    // SEC-L4: after login, re-read the pushers the homeserver actually kept and
    // report whether it honoured our gateway URL. null while the check is in
    // flight or when there is no client to ask.
    let gatewayStatus = $state<PusherGatewayStatus | null>(null);
    onMount(async () => {
        const client = getClient();
        if (!client) return;
        gatewayStatus = await verifyPushGateways(client).catch(() => null);
    });

    const nativeApp = Capacitor.isNativePlatform();
</script>

<section data-setting-anchor="debug-push">
    <p
        class="text-xs font-semibold text-quark-textMuted uppercase tracking-wide mb-2"
    >
        {t("pushDiagnostics.pushGateway")}
    </p>
    <div class="py-2 border-b border-quark-divider">
        <p class="text-sm text-quark-textPrimary">
            {t("pushDiagnostics.notificationRelay")}
        </p>
        <p class="text-xs text-quark-textMuted mb-1">
            {t("pushDiagnostics.pushNotificationsAreRelayedThroughThis")}
        </p>
        <p class="text-xs font-mono text-quark-textMuted break-all">
            {activePushGatewayUrl()}
        </p>
        {#if gatewayStatus?.status === "mismatch"}
            <p class="text-xs text-quark-danger mt-1">
                {t("pushDiagnostics.warningYourHomeserverIsRoutingThis", {
                    join: gatewayStatus.mismatchedUrls.join(", "),
                })}
            </p>
        {:else if gatewayStatus?.status === "verified"}
            <p class="text-xs text-quark-textPositive mt-1">
                {t(
                    "pushDiagnostics.verifiedYourHomeserverRoutesNotificationsTo",
                )}
            </p>
        {:else if gatewayStatus?.status === "none"}
            <p class="text-xs text-quark-textMuted mt-1 italic">
                {t("pushDiagnostics.noPushNotificationsAreRegisteredOn")}
            </p>
        {/if}
    </div>

    {#if nativeApp}
        <div class="py-2 border-b border-quark-divider mt-2">
            <p class="text-sm text-quark-textPrimary">
                {t("pushDiagnostics.androidTransport")}
            </p>
            <p class="text-xs text-quark-textMuted mb-1">
                {t("pushDiagnostics.fcmViaCloudflareWorker")}
            </p>
            <p class="text-xs font-mono text-quark-textMuted break-all">
                {pushDebug.pusherRegistered
                    ? t("pushDiagnostics.pusherActive")
                    : t("pushDiagnostics.pusherNotRegistered")}
            </p>
        </div>
    {:else}
        <div class="py-2 border-b border-quark-divider mt-2">
            <p class="text-sm text-quark-textPrimary">
                {t("pushDiagnostics.webTransport")}
            </p>
            <p class="text-xs text-quark-textMuted mb-1">
                {t("pushDiagnostics.webPushViaCloudflareWorker")}
            </p>
            <p class="text-xs font-mono text-quark-textMuted break-all">
                {pushDebug.pusherRegistered
                    ? t("pushDiagnostics.pusherActive")
                    : t("pushDiagnostics.pusherNotRegistered")}
            </p>
        </div>
    {/if}
</section>
