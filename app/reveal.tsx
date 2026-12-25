"use client";
import { useEffect } from "react";
export default function Reveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let done = false,
      clear = () => {};
    import("gsap").then(({ gsap }) => {
      if (done) return;
      const ctx = gsap.context(() => {
        gsap.from("h1", { y: 8, duration: 0.42 });
        gsap.from(".popular .card", {
          y: 12,
          opacity: 0.65,
          stagger: 0.035,
          duration: 0.34,
        });
      });
      clear = () => ctx.revert();
    });
    return () => {
      done = true;
      clear();
    };
  }, []);
  return null;
}
