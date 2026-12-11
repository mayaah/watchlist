import type { ComponentProps } from "react";
import { fieldClass } from "./fieldStyles";

export default function Textarea({ className = "", rows = 3, ...props }: ComponentProps<"textarea">) {
  return <textarea rows={rows} className={`${fieldClass} ${className}`.trim()} {...props} />;
}
