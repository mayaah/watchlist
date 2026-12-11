/** Shared look for the Headless UI search boxes on the Add/Edit form. */
export const combobox = {
  root: "relative w-full font-inter text-black",
  input:
    "block h-12 w-full rounded-[3px] border-2 border-[#dce0e8] bg-white pr-10 pl-4 text-base text-black text-ellipsis placeholder:text-[#757575] " +
    "outline-none hover:border-[#1e66f5] focus:border-[#1e66f5]",
  options:
    "absolute inset-x-0 top-[58px] z-10 max-h-[360px] overflow-auto rounded-[3px] border-2 border-[#1e66f5] bg-white py-2 " +
    "shadow-[0_0.0625rem_0.125rem_rgba(0,0,0,0.15)]",
  option:
    "group flex min-h-[42px] cursor-pointer items-center justify-between px-4 text-sm data-focus:bg-[#eff1f5] data-selected:font-semibold",
  check: "invisible text-[#1e66f5] group-data-selected:visible",
  message: "flex min-h-[42px] items-center px-4 text-sm text-[#6c6f85]",
};
