import type { ComponentProps } from "react";

export type ButtonVariant = "primary" | "danger" | "success";

const base =
  "inline-flex items-center justify-center whitespace-nowrap rounded-md border p-2.5 text-[15px] font-bold leading-none text-white " +
  "transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white " +
  "disabled:cursor-not-allowed disabled:opacity-40";

const variants: Record<ButtonVariant, string> = {
  primary: "border-white bg-transparent hover:bg-white/10",
  danger: "border-red-300 bg-red-600/80 hover:bg-red-600",
  success: "border-green-300 bg-green-600/80 hover:bg-green-600",
};

interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
}

/** The app's button: outlined white by default, red for danger, green for success. */
export default function Button({ variant = "primary", type = "button", className = "", ...props }: ButtonProps) {
  return <button type={type} className={`${base} ${variants[variant]} ${className}`.trim()} {...props} />;
}
