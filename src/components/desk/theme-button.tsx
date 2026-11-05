"use client";

/** Changes between light and dark with a growing circle. */
export function ThemeButton() {
  function changeTheme(event: React.MouseEvent) {
    const root = document.documentElement;
    const isDark = matchMedia("(prefers-color-scheme: dark)").matches;
    const current = root.dataset.theme || (isDark ? "dark" : "light");
    const next = current === "dark" ? "light" : "dark";
    const center = `${event.clientX}px ${event.clientY}px`;

    const transition = document.startViewTransition(() => {
      root.dataset.theme = next;
      localStorage.setItem("theme", next);
    });
    transition.ready.then(() =>
      root.animate(
        {
          clipPath: [`circle(0 at ${center})`, `circle(150vmax at ${center})`],
        },
        {
          duration: 550,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)",
        },
      ),
    );
  }

  return (
    <button
      type="button"
      aria-label="Dark or light"
      onClick={changeTheme}
      className="grid size-9.5 shrink-0 place-items-center rounded-xl bg-card transition hover:bg-ink hover:text-ink-inverted"
    >
      <span className="size-4 rounded-full border-2 border-current bg-linear-to-r from-transparent from-50% to-current to-50%" />
    </button>
  );
}
