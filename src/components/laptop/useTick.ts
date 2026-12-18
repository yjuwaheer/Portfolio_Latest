import { useEffect, useReducer } from "react";

// Draws again every so often, for what changes by itself: a timer, a stopwatch.
const useTick = (every: number, on = true) => {
  const [, again] = useReducer((count: number) => count + 1, 0);
  useEffect(() => {
    if (!on) return undefined;
    const timer = window.setInterval(again, every);
    return () => window.clearInterval(timer);
  }, [every, on]);
};

export default useTick;
