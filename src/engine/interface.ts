import gsap from "gsap";
import Lenis from "lenis";
export function interfaceMotion(signal: AbortSignal) {
  const cursor = document.querySelector<HTMLElement>("#pointer")!,
    ring = document.querySelector<HTMLElement>("#pointerRing")!;
  const body = document.body;
  const fine = matchMedia("(hover:hover) and (pointer:fine)");
  let active = false,
    scroll: Lenis | null = null,
    tween: gsap.core.Tween | undefined;
  const x = gsap.quickTo(ring, "x", { duration: 0.21, ease: "power3.out" }),
    y = gsap.quickTo(ring, "y", { duration: 0.21, ease: "power3.out" });
  function hide() {
    body.classList.remove("pointerOn");
  }
  window.addEventListener(
    "pointermove",
    (e) => {
      if (!active || !fine.matches || e.pointerType !== "mouse") return hide();
      const el = e.target as Element;
      if (
        el.closest("dialog,input,textarea") ||
        document.querySelector("dialog[open]")
      )
        return hide();
      body.classList.add("pointerOn");
      ring.dataset.mode = el.closest("#draw")
        ? "pen"
        : el.closest("#world")
          ? "spin"
          : el.closest("button")
            ? "link"
            : "base";
      cursor.style.transform =
        "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
      x(e.clientX);
      y(e.clientY);
    },
    { signal, passive: true },
  );
  document.documentElement.addEventListener("pointerleave", hide, { signal });
  window.addEventListener("blur", hide, { signal });
  window.addEventListener("pointerdown", () => ring.classList.add("press"), {
    signal,
  });
  for (const key of ["pointerup", "pointercancel"])
    window.addEventListener(key, () => ring.classList.remove("press"), {
      signal,
    });
  let timer = 0;
  function wake() {
    body.classList.remove("toolsIdle");
    window.clearTimeout(timer);
    if (
      body.dataset.page === "studio" &&
      fine.matches &&
      !body.classList.contains("calm")
    )
      timer = window.setTimeout(() => body.classList.add("toolsIdle"), 3300);
  }
  for (const key of ["pointermove", "focusin", "keydown", "pointerdown"])
    window.addEventListener(key, wake, { signal, passive: true });
  function setup(enabled: boolean, calm: boolean, step: number) {
    active = enabled && !calm;
    if (!active) hide();
    wake();
    scroll?.destroy();
    scroll = null;
    if (!calm && step === 10 && fine.matches)
      scroll = new Lenis({
        autoRaf: true,
        lerp: 0.135,
        prevent: (node) => !!node.closest("dialog"),
      });
    if (calm) {
      tween?.progress(1);
      tween?.kill();
    }
  }
  function reveal() {
    tween?.kill();
    const words = [...document.querySelectorAll("#copy .revealWord")];
    if (words.length)
      tween = gsap.fromTo(
        words,
        { y: 13, clipPath: "inset(0 0 100% 0)", opacity: 0.12 },
        {
          y: 0,
          clipPath: "inset(-12% -8% -15% -8%)",
          opacity: 1,
          duration: 0.61,
          stagger: 0.044,
          ease: "power3.out",
          clearProps: "transform,clipPath,opacity",
        },
      );
  }
  signal.addEventListener("abort", () => {
    scroll?.destroy();
    window.clearTimeout(timer);
    tween?.kill();
    gsap.killTweensOf(ring);
    hide();
  });
  return { setup, reveal, hide };
}
