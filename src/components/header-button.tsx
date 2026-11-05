export function HeaderButton(props: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className="h-9.5 rounded-xl bg-card px-3.5 text-[15px] font-medium whitespace-nowrap transition hover:bg-ink hover:text-ink-inverted active:scale-95 max-md:px-2"
    />
  );
}
