import type { ComponentProps } from "react";
import { fieldClass } from "./fieldStyles";

export default function Textarea({ className = "", ...props }: ComponentProps<"textarea">) {
  return <textarea className={`${fieldClass} resize-y ${className}`.trim()} {...props} />;
}
