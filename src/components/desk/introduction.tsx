export function Introduction() {
  return (
    <div className="pointer-events-none absolute top-[36%] left-1/2 w-[min(560px,calc(100%-40px))] -translate-x-1/2 text-center max-md:top-[47%]">
      <h1 className="font-display text-[clamp(36px,4.4vw,60px)] leading-none font-semibold tracking-tighter text-balance">
        Ask your files, see the proof
      </h1>
      <p className="mx-auto mt-3.5 max-w-100 text-balance text-ink-soft">
        Every sentence of the answer shows the page or the second it comes from.
      </p>
    </div>
  );
}
