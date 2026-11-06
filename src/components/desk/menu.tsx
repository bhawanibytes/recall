import { HeaderButton } from "@/components/header-button";

type MenuProps<Item> = {
  label: string;
  items: Item[];
  getName: (item: Item) => string;
  onSelect: (item: Item) => void;
};

/** A button in the header that opens a list. */
export function Menu<Item extends { id: string }>({
  label,
  items,
  getName,
  onSelect,
}: MenuProps<Item>) {
  const menuId = `menu-${label.replaceAll(" ", "-")}`;
  const anchor = `--${menuId}`;

  return (
    <>
      <HeaderButton popoverTarget={menuId} style={{ anchorName: anchor }}>
        {label}
      </HeaderButton>
      <ul
        id={menuId}
        popover="auto"
        style={{ positionAnchor: anchor, positionArea: "bottom span-left" }}
        className="m-0 mt-2 max-h-[60dvh] w-82 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-2xl bg-card p-1.5 text-ink shadow-2xl"
      >
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              popoverTarget={menuId}
              onClick={() => onSelect(item)}
              className="w-full rounded-xl px-3 py-2 text-left leading-snug hover:bg-hover"
            >
              {getName(item)}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
