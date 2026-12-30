import type Lenis from "lenis";

let lenis: Lenis | undefined;

export function setPageLenis(pageLenis: Lenis | undefined) {
  lenis = pageLenis;
}

export function isPageGliding(): boolean {
  return lenis?.isScrolling === "smooth";
}

export function glideTo(target: string): boolean {
  if (!lenis) {
    return false;
  }
  lenis.resize();
  lenis.scrollTo(target);
  return true;
}

export function movePageBy(distance: number) {
  if (!lenis) {
    window.scrollBy({ top: distance, behavior: "instant" });
    return;
  }
  const isGliding = isPageGliding();
  const position = window.scrollY + distance;
  const target = lenis.targetScroll + distance;
  lenis.resize();
  lenis.scrollTo(position, { immediate: true, force: true });
  if (isGliding) {
    lenis.scrollTo(target, { programmatic: false, lerp: lenis.options.lerp });
  }
}
