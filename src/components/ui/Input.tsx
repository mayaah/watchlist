import type { ComponentProps } from "react";
import { fieldClass } from "./fieldStyles";

export default function Input({ className = "", type = "text", ...props }: ComponentProps<"input">) {
  return <input type={type} className={`${fieldClass} h-[46px] ${className}`.trim()} {...props} />;
}
