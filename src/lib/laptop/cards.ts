// Solitaire: Klondike, turning one card at a time.

export interface Card {
  // ♠ ♥ ♦ ♣, in that order.
  suit: number;
  // 1 is the ace, 13 the king.
  rank: number;
  up: boolean;
}

interface Table {
  stock: Card[];
  waste: Card[];
  // Where each suit goes, from the ace up.
  foundations: Card[][];
  piles: Card[][];
  moves: number;
}

export interface CardsGame extends Table {
  won: boolean;
  // What the table looked like before each move, for Undo.
  before: Table[];
}

// Where a card is: the waste, a foundation, or a pile and how far down it.
export type Spot =
  | { at: "waste" }
  | { at: "foundation"; index: number }
  | { at: "pile"; index: number; depth?: number };

export const SUITS: [string, string][] = [
  ["♠", "spades"],
  ["♥", "hearts"],
  ["♦", "diamonds"],
  ["♣", "clubs"],
];
export const RANKS = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
export const RANK_NAMES = ["", "Ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "Jack", "Queen", "King"];

export const isRed = (card: Card) => card.suit === 1 || card.suit === 2;
export const cardName = (card: Card) =>
  `${RANK_NAMES[card.rank]} of ${SUITS[card.suit][1]}`;

// The same shuffle every time for the same seed.
const seeded = (seed: number) => {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const deal = (seed = Math.floor(Math.random() * 1e9)): CardsGame => {
  const random = seeded(seed);
  const deck: Card[] = [];
  for (let suit = 0; suit < 4; suit++) {
    for (let rank = 1; rank <= 13; rank++) deck.push({ suit, rank, up: false });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const piles = Array.from({ length: 7 }, (_, index) => {
    const pile = deck.splice(0, index + 1);
    pile[index] = { ...pile[index], up: true };
    return pile;
  });
  return {
    stock: deck,
    waste: [],
    foundations: [[], [], [], []],
    piles,
    moves: 0,
    won: false,
    before: [],
  };
};

const copy = (game: CardsGame): CardsGame => ({
  ...game,
  stock: [...game.stock],
  waste: [...game.waste],
  foundations: game.foundations.map((cards) => [...cards]),
  piles: game.piles.map((cards) => [...cards]),
});

const tableOf = ({ stock, waste, foundations, piles, moves }: CardsGame): Table => ({
  stock,
  waste,
  foundations,
  piles,
  moves,
});

export const cardsAt = (game: Table, spot: Spot): Card[] => {
  if (spot.at === "waste") return game.waste;
  if (spot.at === "foundation") return game.foundations[spot.index];
  return game.piles[spot.index];
};

// Where in its pile the card that moves is.
const depthOf = (game: Table, spot: Spot) => {
  const cards = cardsAt(game, spot);
  return spot.at === "pile" && spot.depth !== undefined
    ? spot.depth
    : cards.length - 1;
};

const fitsOn = (game: Table, card: Card, to: Spot) => {
  const cards = cardsAt(game, to);
  const top = cards[cards.length - 1];
  if (to.at === "foundation") {
    return top ? top.suit === card.suit && top.rank === card.rank - 1 : card.rank === 1;
  }
  if (to.at === "pile") {
    if (!top) return card.rank === 13;
    return top.up && isRed(top) !== isRed(card) && top.rank === card.rank + 1;
  }
  return false;
};

// The game after a move, or nothing if the cards cannot go there.
export const moveCards = (
  game: CardsGame,
  from: Spot,
  to: Spot
): CardsGame | undefined => {
  const cards = cardsAt(game, from);
  const depth = depthOf(game, from);
  const card = cards[depth];
  if (!card || !card.up || game.won) return undefined;
  if (to.at === "foundation" && depth !== cards.length - 1) return undefined;
  const same =
    to.at === from.at &&
    (to.at === "waste" || to.index === (from as { index: number }).index);
  if (same || !fitsOn(game, card, to)) return undefined;

  const next = copy(game);
  const source = cardsAt(next, from);
  cardsAt(next, to).push(...source.splice(depth));
  const last = source[source.length - 1];
  if (from.at === "pile" && last && !last.up) {
    source[source.length - 1] = { ...last, up: true };
  }
  next.moves = game.moves + 1;
  next.before = [...game.before.slice(-60), tableOf(game)];
  next.won = next.foundations.every((suit) => suit.length === 13);
  return next;
};

// Turns over the next card, or puts the waste back once the stock is empty.
export const turnCard = (game: CardsGame): CardsGame => {
  if (game.won || (!game.stock.length && !game.waste.length)) return game;
  const next = copy(game);
  if (!next.stock.length) {
    next.stock = next.waste.reverse().map((card) => ({ ...card, up: false }));
    next.waste = [];
  } else {
    next.waste.push({ ...(next.stock.pop() as Card), up: true });
  }
  next.moves = game.moves + 1;
  next.before = [...game.before.slice(-60), tableOf(game)];
  return next;
};

// Sends a card where it fits: home first, then onto another pile.
export const autoMove = (game: CardsGame, from: Spot): CardsGame | undefined => {
  const cards = cardsAt(game, from);
  const depth = depthOf(game, from);
  if (from.at !== "foundation" && depth === cards.length - 1) {
    for (let index = 0; index < 4; index++) {
      const next = moveCards(game, from, { at: "foundation", index });
      if (next) return next;
    }
  }
  for (let index = 0; index < 7; index++) {
    if (from.at === "pile" && from.index === index) continue;
    const next = moveCards(game, from, { at: "pile", index });
    if (next) return next;
  }
  return undefined;
};

export const undo = (game: CardsGame): CardsGame => {
  const last = game.before[game.before.length - 1];
  if (!last) return game;
  return { ...last, won: false, before: game.before.slice(0, -1) };
};
