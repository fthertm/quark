export interface SheetOption {
    label: string;
    selected: boolean;
    disabled: boolean;
}

export interface SheetOptionGroup {
    label: string | null;
    options: SheetOption[];
}

const text = (option: HTMLOptionElement) =>
    (option.textContent ?? "").replace(/\s+/g, " ").trim();

export function readSelectOptions(
    select: HTMLSelectElement,
): SheetOptionGroup[] {
    const groups: SheetOptionGroup[] = [];
    let currentParent: ParentNode | null = null;

    for (const option of select.options) {
        const parent = option.parentElement;
        const optgroup = parent instanceof HTMLOptGroupElement ? parent : null;

        if (groups.length === 0 || parent !== currentParent) {
            groups.push({ label: optgroup?.label ?? null, options: [] });
            currentParent = parent;
        }
        groups[groups.length - 1].options.push({
            label: text(option),
            selected: option.selected,
            disabled: option.disabled || (optgroup?.disabled ?? false),
        });
    }

    return groups;
}

export function selectedOptionLabel(select: HTMLSelectElement): string {
    const option = select.selectedOptions[0];
    return option ? text(option) : "";
}

export function chooseOption(select: HTMLSelectElement, index: number): void {
    if (select.selectedIndex === index) return;
    select.selectedIndex = index;
    select.dispatchEvent(new Event("change", { bubbles: true }));
}
