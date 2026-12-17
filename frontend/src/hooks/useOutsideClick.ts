import { type RefObject, useEffect } from "react";

export function useOutsideClick(ref: RefObject<HTMLElement | null>, onOutsideClick: () => void) {
  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent | TouchEvent) {
      const element = ref.current;
      const target = event.target;
      const isInside = element === null || (target instanceof Node && element.contains(target));
      if (!isInside) {
        onOutsideClick();
      }
    }

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("touchstart", closeOnOutsideClick);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("touchstart", closeOnOutsideClick);
    };
  }, [ref, onOutsideClick]);
}
