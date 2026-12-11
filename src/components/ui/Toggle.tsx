import { Field, Label, Switch } from "@headlessui/react";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  className?: string;
}

/** An on/off switch with its label (keyboard and screen-reader friendly). */
export default function Toggle({ checked, onChange, label, className = "" }: ToggleProps) {
  return (
    <Field className={`inline-flex items-center gap-2 ${className}`.trim()}>
      <Switch
        checked={checked}
        onChange={onChange}
        className="group relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full bg-white/30 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white data-checked:bg-white"
      >
        <span
          aria-hidden="true"
          className="size-4 translate-x-0.5 rounded-full bg-white transition-transform group-data-checked:translate-x-4.5 group-data-checked:bg-brand-blue"
        />
      </Switch>
      <Label className="cursor-pointer">{label}</Label>
    </Field>
  );
}
