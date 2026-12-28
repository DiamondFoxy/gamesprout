import { useRef, type PointerEvent } from "react";

const stay = (event: Event) => event.preventDefault();
/**
 * The `ref` of a shape that is pulled inside a picture. Browsers ignore the
 * CSS `touch-action` on such shapes, so the page would start to scroll and take
 * the finger away. React cannot do this, because its touch events are passive.
 */
export function noScroll(shape: SVGElement | null) {
  shape?.addEventListener("touchstart", stay, { passive: false });
}

/**
 * One finger or the mouse pulls one thing. Another finger that comes later is
 * not listened to, or the thing would jump between the two. The finger does not
 * have to be the first one on the screen: a thumb often rests at the edge.
 */
export function usePull<T>() {
  const held = useRef<{ finger: number; from: T }>(undefined);
  return {
    /** Starts to pull. `from` is what the next moves count from. */
    take(event: PointerEvent, from: () => T) {
      if (held.current || event.button !== 0) return false;
      event.currentTarget.setPointerCapture(event.pointerId);
      held.current = { finger: event.pointerId, from: from() };
      return true;
    },
    /** What `take` kept, but only for the finger that pulls. */
    from: (event: PointerEvent) =>
      held.current?.finger === event.pointerId ? held.current.from : undefined,
    /**
     * Lets go. Also when a call or the browser takes the finger away. Gives back
     * what `take` kept, for the finger that pulled.
     */
    drop(event: PointerEvent) {
      if (held.current?.finger !== event.pointerId) return undefined;
      const { from } = held.current;
      held.current = undefined;
      return from;
    },
  };
}
