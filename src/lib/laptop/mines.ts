export const ACROSS = 9;
export const MINES = 10;

export interface Cell {
  mine?: boolean;
  // How many mines are next to it.
  near?: number;
  open?: boolean;
  flag?: boolean;
}

export interface MinesGame {
  cells: Cell[];
  state: "new" | "playing" | "won" | "lost";
  // When it started, and how long it took once it is over.
  since: number;
  seconds: number;
  // Pressing a square puts down a flag, for those without a right button.
  flagging: boolean;
}

export const newGame = (): MinesGame => ({
  cells: Array.from({ length: ACROSS * ACROSS }, () => ({})),
  state: "new",
  since: 0,
  seconds: 0,
  flagging: false,
});

const over = ({ state }: MinesGame) => state === "won" || state === "lost";

// The squares around one.
export const around = (index: number): number[] => {
  const x = index % ACROSS;
  const y = Math.floor(index / ACROSS);
  const next: number[] = [];
  for (let down = -1; down <= 1; down++) {
    for (let right = -1; right <= 1; right++) {
      const inside =
        x + right >= 0 &&
        x + right < ACROSS &&
        y + down >= 0 &&
        y + down < ACROSS;
      if (inside && (right || down)) next.push(index + right + down * ACROSS);
    }
  }
  return next;
};

// The mines are only laid once you dig, so that the first square is clear.
const lay = (cells: Cell[], first: number) => {
  const clear = [first, ...around(first)];
  const spots = cells
    .map((_, index) => index)
    .filter((i) => !clear.includes(i));
  for (let count = 0; count < MINES; count++) {
    const [spot] = spots.splice(Math.floor(Math.random() * spots.length), 1);
    cells[spot].mine = true;
  }
  cells.forEach((cell, index) => {
    cell.near = around(index).filter((i) => cells[i].mine).length;
  });
};

// Opens a square, and everything around it while there is no mine near.
const openUp = (cells: Cell[], index: number) => {
  const waiting = [index];
  while (waiting.length) {
    const at = waiting.pop() as number;
    const cell = cells[at];
    if (cell.open || cell.flag) continue;
    cell.open = true;
    if (!cell.near && !cell.mine) waiting.push(...around(at));
  }
};

/**
 * Digs up a square. On one that is open already, it digs up those around it, once
 * they have as many flags as there are mines.
 */
export const dig = (game: MinesGame, index: number, now: number): MinesGame => {
  if (over(game) || game.cells[index].flag) return game;
  const cells = game.cells.map((cell) => ({ ...cell }));
  let { state, since } = game;
  if (state === "new") {
    lay(cells, index);
    state = "playing";
    since = now;
  }

  if (cells[index].open) {
    const near = around(index);
    const flags = near.filter((i) => cells[i].flag).length;
    if (flags === cells[index].near) near.forEach((i) => openUp(cells, i));
  } else {
    openUp(cells, index);
  }

  if (cells.some(({ open, mine }) => open && mine)) {
    state = "lost";
    cells.forEach((cell) => {
      if (cell.mine) cell.open = true;
    });
  } else if (cells.filter(({ open }) => !open).length === MINES) {
    state = "won";
    cells.forEach((cell) => {
      if (cell.mine) cell.flag = true;
    });
  }
  const seconds = Math.round((now - since) / 1000);
  return { ...game, cells, state, since, seconds };
};

// Puts a flag on a square, or takes it off.
export const mark = (game: MinesGame, index: number): MinesGame => {
  if (over(game) || game.cells[index].open) return game;
  const cells = game.cells.map((cell, i) =>
    i === index ? { ...cell, flag: !cell.flag } : cell
  );
  return { ...game, cells };
};
