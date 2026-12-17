export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

export const px = (value: number) => `${Math.round(value * 100) / 100}px`;
