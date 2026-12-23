export const MESSAGE_LINK_PILL_CSS = `
.quark-linkpill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    max-width: min(100%, 360px);
    padding: 1px 8px;
    border: 1px solid var(--quark-divider, #3f4147);
    border-radius: 9999px;
    background: var(--quark-background-secondary, #2b2d31);
    color: var(--quark-text-primary, #f2f3f5);
    font-size: 12px;
    font-weight: 600;
    line-height: 1.5;
    text-decoration: none;
    vertical-align: baseline;
    white-space: nowrap;
    cursor: pointer;
}
.quark-linkpill:hover {
    background: var(--quark-message-hover, #35373c);
    text-decoration: none;
}
.quark-linkpill:focus-visible {
    outline: 2px solid var(--quark-accent, #5865f2);
    outline-offset: 2px;
}
.quark-linkpill-text {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
}
/* Parent space names before "#room": shrink first, so the room name wins. */
.quark-linkpill-space {
    min-width: 0;
    flex-shrink: 2;
    overflow: hidden;
    text-overflow: ellipsis;
    opacity: 0.75;
}
.quark-linkpill-hash {
    flex-shrink: 0;
    opacity: 0.7;
}
.quark-linkpill-icon {
    flex-shrink: 0;
    width: 12px;
    height: 12px;
    opacity: 0.7;
}
.quark-linkpill-icon + .quark-linkpill-icon {
    margin-inline-start: -2px;
}
.quark-linkpill-avatar {
    flex-shrink: 0;
    width: 14px;
    height: 14px;
    border-radius: 9999px;
    object-fit: cover;
}
.quark-linkpill-initial {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--quark-accent, #5865f2);
    color: #ffffff;
    font-size: 9px;
    line-height: 1;
}
/* A pill whose preview card is hovered or focused. Doubled class beats the
 * :hover rule above so the pair stays lit together. */
.quark-linkpill.quark-linkpill-hot {
    background: var(--quark-accent, #5865f2);
    border-color: var(--quark-accent, #5865f2);
    color: #ffffff;
}
/* A preview card whose pill is hovered or focused. */
.quark-linkpill-target-hot {
    outline: 2px solid var(--quark-accent, #5865f2);
    outline-offset: 2px;
}
`;
