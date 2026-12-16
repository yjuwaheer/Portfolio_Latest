import { useCallback, useEffect, useRef } from "react";

// Runs something a little later. Asked again before then, it starts over.
const useTimer = () => {
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return useCallback((run: () => void, delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(run, delay);
  }, []);
};

export default useTimer;
