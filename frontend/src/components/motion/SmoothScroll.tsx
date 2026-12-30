"use client";

import "lenis/dist/lenis.css";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { setPageLenis } from "./pageScroll";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function SmoothScroll() {
  useGSAP(() => {
    const lenis = new Lenis({ autoRaf: false, allowNestedScroll: true, stopInertiaOnNavigate: true });
    setPageLenis(lenis);
    const moveLenis = (seconds: number) => lenis.raf(seconds * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(moveLenis);
    return () => {
      gsap.ticker.remove(moveLenis);
      setPageLenis(undefined);
      lenis.destroy();
    };
  });
  return null;
}
