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

// Parts of some records, as the components inside see them. Nothing is remembered.
const PretendContext = React.createContext<Record<string, object>>({});
export const Pretend = PretendContext.Provider;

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

type Change<T> = Partial<T> | ((value: T) => Partial<T>);

// The same for an object, of which you change a few parts at a time.
export function useRecord<T extends object>(key: string, initial: T) {
  const [value, setValue] = useMemory(key, initial);
  const pretended = useContext(PretendContext)[key];

  const change = useCallback(
    (parts: Change<T>) =>
      setValue((now) => ({
        ...now,
        ...(typeof parts === "function" ? parts(now) : parts),
      })),
    [setValue]
  );

  return [pretended ? { ...value, ...pretended } : value, change] as const;
}
