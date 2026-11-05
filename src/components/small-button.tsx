export function SmallButton(props: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className="rounded-xl bg-veil px-3 py-1.5 text-[15px] transition hover:bg-card active:scale-95"
    />
  );
}
