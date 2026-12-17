import { around, dig, mark, MINES, newGame } from "./mines";

const CENTER = 40;

test("the first square and those around it are clear", () => {
  for (let count = 0; count < 50; count++) {
    const { cells, state } = dig(newGame(), 0, 0);
    expect(cells.filter(({ mine }) => mine)).toHaveLength(MINES);
    [0, ...around(0)].forEach((i) => expect(cells[i].mine).toBeFalsy());
    expect(state).not.toBe("lost");
  }
});

test("opening every square without a mine wins", () => {
  let game = dig(newGame(), CENTER, 0);
  game.cells.forEach(({ mine }, index) => {
    if (!mine && !game.cells[index].open) game = dig(game, index, 5000);
  });
  expect(game.state).toBe("won");
  expect(game.cells.filter(({ flag }) => flag)).toHaveLength(MINES);
  expect(dig(game, 0, 9000)).toBe(game);
});

test("a mine ends the game, unless there is a flag on it", () => {
  const game = dig(newGame(), CENTER, 0);
  const mine = game.cells.findIndex((cell) => cell.mine);
  const marked = mark(game, mine);
  expect(dig(marked, mine, 0)).toBe(marked);
  expect(dig(mark(marked, mine), mine, 0).state).toBe("lost");
});
