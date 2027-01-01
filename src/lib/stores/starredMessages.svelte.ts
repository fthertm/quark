// Starred messages store — per-account, synced via account data.
//
// Uses a dedicated account data event type to store the list of starred
// message IDs. Each entry includes the message ID, room ID, and timestamp
// so we can sort by most recently starred.

import { getOwnUserId } from "$lib/matrix/client";
import { auth } from "./auth.svelte";
import { readScoped, writeScoped } from "$lib/utils/scopedStorage";
import { showToast } from "$lib/stores/toasts.svelte";

const STARRED_KEY = "quark.starred.messages";
const MAX_STARRED = 500;

export interface StarredMessage {
    eventId: string;
    roomId: string;
    starredAt: number;
}

function loadStarred(userId: string): StarredMessage[] {
    try {
        const raw = readScoped(STARRED_KEY, userId);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(
            (m): m is StarredMessage =>
                m &&
                typeof m === "object" &&
                typeof m.eventId === "string" &&
                typeof m.roomId === "string" &&
                typeof m.starredAt === "number",
        );
    } catch {
        return [];
    }
}

function saveStarred(userId: string, messages: StarredMessage[]): void {
    try {
        writeScoped(STARRED_KEY, userId, JSON.stringify(messages));
    } catch {
        // ignore quota errors
    }
}

export const starredMessagesState = $state({
    messages: [] as StarredMessage[],
    loaded: false,
    userId: null as string | null,
});

function getUserId(): string | null {
    return auth.userId ?? getOwnUserId();
}

export async function initStarredMessages(): Promise<void> {
    const userId = getUserId();
    if (!userId || starredMessagesState.loaded) return;
    if (starredMessagesState.userId === userId && starredMessagesState.loaded)
        return;

    starredMessagesState.userId = userId;
    starredMessagesState.messages = loadStarred(userId);
    starredMessagesState.loaded = true;
}

export function isStarred(eventId: string): boolean {
    return starredMessagesState.messages.some((m) => m.eventId === eventId);
}

export function getStarredMessages(): StarredMessage[] {
    return [...starredMessagesState.messages].sort(
        (a, b) => b.starredAt - a.starredAt,
    );
}

export async function starMessage(
    eventId: string,
    roomId: string,
): Promise<void> {
    const userId = getUserId();
    if (!userId) return;
    if (isStarred(eventId)) return;

    const entry: StarredMessage = { eventId, roomId, starredAt: Date.now() };
    const next = [entry, ...starredMessagesState.messages].slice(
        0,
        MAX_STARRED,
    );
    starredMessagesState.messages = next;
    saveStarred(userId, next);
    showToast("Starred", { tone: "accent" });
}

export async function unstarMessage(eventId: string): Promise<void> {
    const userId = getUserId();
    if (!userId) return;

    const next = starredMessagesState.messages.filter(
        (m) => m.eventId !== eventId,
    );
    starredMessagesState.messages = next;
    saveStarred(userId, next);
    showToast("Unstarred", { tone: "accent" });
}

export async function toggleStar(
    eventId: string,
    roomId: string,
): Promise<void> {
    if (isStarred(eventId)) {
        await unstarMessage(eventId);
    } else {
        await starMessage(eventId, roomId);
    }
}
