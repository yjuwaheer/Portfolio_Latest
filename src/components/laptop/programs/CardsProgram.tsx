import React, { useEffect, useRef, useState } from "react";
// Components
import Icon from "../Icon";
// Context
import { useScreen } from "../../../contexts/LaptopContext";
// Lib
import {
  autoMove,
  Card,
  cardName,
  deal,
  isRed,
  moveCards,
  RANKS,
  Spot,
  SUITS,
  turnCard,
  undo,
} from "../../../lib/laptop/cards";

interface Grip {
  from: Spot;
  x: number;
  y: number;
  card: HTMLElement;
  pointer: number;
  scale: number;
  // The cards that move with it, once it has moved far enough.
  lifted?: HTMLElement[];
}

const keyOf = (card: Card) => card.suit * 13 + card.rank;

const CardsProgram = () => {
  const { computer, state } = useScreen();
  const game = state.cards;
  const felt = useRef<HTMLDivElement>(null);
  const grip = useRef<Grip>();
  const dragged = useRef(false);
  const [size, setSize] = useState({ width: 700, height: 420 });

  useEffect(() => {
    const element = felt.current;
    if (!element) return undefined;
    const watcher = new ResizeObserver(() =>
      setSize({ width: element.clientWidth, height: element.clientHeight })
    );
    watcher.observe(element);
    return () => watcher.disconnect();
  }, []);

  // The table's measurements follow the size of the window.
  const { width, height } = size;
  const gap = Math.max(6, Math.round(width * 0.016));
  const cardWidth = Math.max(
    30,
    Math.floor(Math.min((width - gap * 8) / 7, (height - gap * 3) / 1.4 / 2.5, 100))
  );
  const cardHeight = Math.round(cardWidth * 1.4);
  const column = (index: number) =>
    gap + index * (cardWidth + gap) + Math.max(0, (width - gap * 8 - cardWidth * 7) / 2);
  const second = gap * 2 + cardHeight;

  // How far down each card of a pile is, squeezed to fit.
  const fan = (cards: Card[]) => {
    const down = cards.filter((card) => !card.up).length;
    const up = cards.length - down;
    let downStep = cardHeight * 0.13;
    let upStep = cardHeight * 0.28;
    const need = down * downStep + Math.max(0, up - 1) * upStep + cardHeight;
    const room = height - second - gap;
    if (need > room && cards.length > 1) {
      const squeeze = Math.max(0.2, (room - cardHeight) / (need - cardHeight));
      downStep *= squeeze;
      upStep *= squeeze;
    }
    let at = 0;
    return cards.map((card) => {
      const top = at;
      at += card.up ? upStep : downStep;
      return Math.round(top);
    });
  };

  const play = (next: ReturnType<typeof moveCards>) => computer.playCards(next);

  const pointerDown = (event: React.PointerEvent<HTMLElement>, from: Spot) => {
    if (event.button || game.won) return;
    grip.current = {
      from,
      x: event.clientX,
      y: event.clientY,
      card: event.currentTarget,
      pointer: event.pointerId,
      scale: computer.scale,
    };
  };

  const pointerMove = (event: React.PointerEvent) => {
    const held = grip.current;
    if (!held) return;
    const x = (event.clientX - held.x) / held.scale;
    const y = (event.clientY - held.y) / held.scale;
    if (!held.lifted) {
      if (Math.hypot(x, y) < 5) return;
      held.card.setPointerCapture(held.pointer);
      const pile = Array.from(
        held.card.parentElement?.querySelectorAll<HTMLElement>(".os-card") || []
      );
      held.lifted =
        held.from.at === "pile" ? pile.slice(pile.indexOf(held.card)) : [held.card];
      held.lifted.forEach((card) => card.setAttribute("data-lifted", ""));
    }
    held.lifted.forEach((card) => {
      card.style.transform = `translate(${x}px, ${y}px)`;
    });
  };

  const pointerUp = (event: React.PointerEvent) => {
    const held = grip.current;
    grip.current = undefined;
    if (!held?.lifted) return;
    dragged.current = true;
    window.setTimeout(() => {
      dragged.current = false;
    }, 0);
    held.lifted.forEach((card) => {
      card.style.transform = "";
      card.removeAttribute("data-lifted");
    });
    const under = document.elementFromPoint(event.clientX, event.clientY);
    const pile = under?.closest<HTMLElement>("[data-pile]")?.dataset.pile;
    if (!pile) return;
    const [at, index] = pile.split(":");
    const to: Spot =
      at === "waste"
        ? { at: "waste" }
        : { at: at as "foundation" | "pile", index: Number(index) };
    play(moveCards(game, held.from, to));
  };

  const face = (card: Card, style: React.CSSProperties, from?: Spot) => {
    if (!card.up) {
      return <span key={keyOf(card)} className="os-card" data-back="" style={style} aria-hidden="true" />;
    }
    const inside = (
      <>
        <i>
          {RANKS[card.rank]}
          <br />
          {SUITS[card.suit][0]}
        </i>
        <b>{SUITS[card.suit][0]}</b>
      </>
    );
    const red = isRed(card) ? "" : undefined;
    if (!from) {
      return (
        <span key={keyOf(card)} className="os-card" data-red={red} style={style} aria-hidden="true">
          {inside}
        </span>
      );
    }
    return (
      <button
        key={keyOf(card)}
        type="button"
        className="os-card"
        data-red={red}
        style={style}
        aria-label={cardName(card)}
        onPointerDown={(event) => pointerDown(event, from)}
        onPointerMove={pointerMove}
        onPointerUp={pointerUp}
        onPointerCancel={pointerUp}
        onClick={() => {
          if (!dragged.current) play(autoMove(game, from));
        }}
      >
        {inside}
      </button>
    );
  };

  const corner = { left: 0, top: 0 };
  const slot = { width: cardWidth, height: cardHeight };
  const { stock, waste, foundations, piles, moves } = game;

  return (
    <div className="os-cards os-column">
      <div className="os-bar">
        <button type="button" className="os-button" onClick={() => play(deal())}>
          New game
        </button>
        <button
          type="button"
          className="os-button"
          disabled={!game.before.length}
          onClick={() => play(undo(game))}
        >
          <Icon name="undo" size={16} />
          Undo
        </button>
        <span className="os-end os-moves" role="status">
          {moves === 1 ? "1 move" : `${moves} moves`}
        </span>
      </div>
      <div
        className="os-felt"
        ref={felt}
        style={
          {
            "--card-width": `${cardWidth}px`,
            "--card-height": `${cardHeight}px`,
          } as React.CSSProperties
        }
      >
        <button
          type="button"
          className="os-pile os-stock"
          data-slot={stock.length ? undefined : ""}
          style={{ left: column(0), top: gap, ...slot }}
          aria-label={
            stock.length
              ? `Turn over a card. ${stock.length} left`
              : "Put the cards back"
          }
          disabled={!stock.length && !waste.length}
          onClick={() => play(turnCard(game))}
        >
          {stock.length ? (
            <span className="os-card" data-back="" style={corner} />
          ) : (
            <Icon name="again" size={Math.round(cardWidth * 0.38)} thickness={2.4} />
          )}
        </button>
        <div
          className="os-pile"
          data-pile="waste:0"
          style={{ left: column(1), top: gap, ...slot }}
        >
          {waste.length > 1 && face(waste[waste.length - 2], corner)}
          {waste.length > 0 && face(waste[waste.length - 1], corner, { at: "waste" })}
        </div>
        {foundations.map((cards, index) => (
          <div
            key={`f${index}`}
            className="os-pile"
            data-slot=""
            data-pile={`foundation:${index}`}
            style={{ left: column(3 + index), top: gap, ...slot }}
          >
            {!cards.length && (
              <span className="os-ace" aria-hidden="true">
                A
              </span>
            )}
            {cards.length > 1 && face(cards[cards.length - 2], corner)}
            {cards.length > 0 &&
              face(cards[cards.length - 1], corner, { at: "foundation", index })}
          </div>
        ))}
        {piles.map((cards, index) => {
          const tops = fan(cards);
          return (
            <div
              key={`p${index}`}
              className="os-pile"
              data-pile={`pile:${index}`}
              style={{ left: column(index), top: second, width: cardWidth, height: height - second }}
            >
              {!cards.length && <span className="os-empty-pile" style={slot} />}
              {cards.map((card, depth) =>
                face(
                  card,
                  { left: 0, top: tops[depth] },
                  card.up ? { at: "pile", index, depth } : undefined
                )
              )}
            </div>
          );
        })}
        {game.won && (
          <div className="os-won" role="status">
            <b>You won, in {moves} moves</b>
            <button type="button" className="os-button" onClick={() => play(deal())}>
              Deal again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CardsProgram;
