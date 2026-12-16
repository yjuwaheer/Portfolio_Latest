import React, { SetStateAction, useCallback, useContext, useState } from "react";

type Memory = Record<string, unknown>;

const MemoryContext = React.createContext<{
  memory: Memory;
  setMemory: React.Dispatch<SetStateAction<Memory>>;
}>({ memory: {}, setMemory: () => {} });

export const MemoryProvider = ({ children }: { children: React.ReactNode }) => {
  const [memory, setMemory] = useState<Memory>({});

  return (
    <MemoryContext.Provider value={{ memory, setMemory }}>
      {children}
    </MemoryContext.Provider>
  );
};

/**
 * useState for something that has to outlive its page. Pages come and go as you
 * zoom, but a drawing or a half-finished sum is still there when you come back.
 */
export function useMemory<T>(key: string, initial: T) {
  const { memory, setMemory } = useContext(MemoryContext);
  const value = key in memory ? (memory[key] as T) : initial;

  const setValue = useCallback(
    (change: (value: T) => T) =>
      setMemory((all) => ({
        ...all,
        [key]: change(key in all ? (all[key] as T) : initial),
      })),
    [key, initial, setMemory]
  );

  return [value, setValue] as const;
}
