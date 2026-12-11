import { SearchIcon } from "./icons";

interface SearchFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export default function SearchField({ label, value, onChange }: SearchFieldProps) {
  return (
    <label className="flex h-[46px] min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-line bg-surface px-3.5 text-muted focus-within:border-ink">
      <SearchIcon />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 border-0 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
      />
    </label>
  );
}
