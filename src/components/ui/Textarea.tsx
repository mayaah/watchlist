import type { ComponentProps } from "react";
import { fieldClass } from "./fieldStyles";

/** Starts at `rows` and grows with its text (in browsers that support it). */
export default function Textarea({ className = "", ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={`${fieldClass} field-sizing-content min-h-[4.5rem] resize-y py-3 leading-[1.45] ${className}`.trim()}
      {...props}
    />
  );
}
