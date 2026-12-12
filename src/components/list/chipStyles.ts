const base = "flex h-9 flex-none items-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium whitespace-nowrap";

export const chip = (on: boolean) => `${base} ${on ? "border-ink bg-ink text-paper" : "border-line bg-surface text-ink"}`;

export const dashedChip = `${base} cursor-pointer border-dashed border-subtle text-ink`;
