"use client";

import "lenis/dist/lenis.css";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function SmoothScroll() {
  useGSAP(() => {
    const lenis = new Lenis({ autoRaf: false, allowNestedScroll: true, stopInertiaOnNavigate: true });
    const moveLenis = (seconds: number) => lenis.raf(seconds * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(moveLenis);
    return () => {
      gsap.ticker.remove(moveLenis);
      lenis.destroy();
    };
  });
  return null;
}
