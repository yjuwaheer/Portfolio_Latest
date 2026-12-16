// The big type, as it is set in index.css under .display.
export const DISPLAY_FONT = '800 40px "Bricolage Grotesque"';
const STYLE =
  "position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;" +
  "font:800 100px 'Bricolage Grotesque','Arial Narrow',sans-serif;" +
  "font-stretch:75%;letter-spacing:-.02em";

// How wide a window is, next to the size of the type around it.
const WINDOW_WIDTH = 0.8;

// Room that a text leaves free on its right, for part of the way down.
export interface Gap {
  width: number;
  height: number;
}

// How much the text keeps clear of, between two heights.
const clearance = (gaps: Gap[], from: number, to: number): number => {
  let top = 0;
  let width = 0;
  for (const gap of gaps) {
    if (top < to && top + gap.height > from) width = Math.max(width, gap.width);
    top += gap.height;
  }
  return width;
};

/**
 * Finds the largest size at which a text still fits a box. In the text, ●
 * stands for a window and ~ for a space that must not break.
 */
class TextFitter {
  private pen?: HTMLSpanElement;
  private widths: Record<string, number> = {};

  /**
   * How wide a word is at 100px. The font draws wider letters when it is small:
   * pass the size the word will have to take that into account.
   */
  private width(word: string, size?: number): number {
    const drawn = size && Math.min(96, Math.max(12, Math.round(size / 3) * 3));
    const key = `${drawn || ""} ${word}`;
    if (!(key in this.widths)) {
      if (!this.pen) {
        this.pen = document.createElement("span");
        this.pen.setAttribute("aria-hidden", "true");
        this.pen.style.cssText = STYLE;
        document.body.appendChild(this.pen);
      }
      this.pen.style.fontVariationSettings = drawn ? `"opsz" ${drawn}` : "normal";
      this.pen.textContent = word.replace(/~/g, " ").replace(/●/g, "");
      const windows = word.split("●").length - 1;
      this.widths[key] =
        this.pen.getBoundingClientRect().width + windows * WINDOW_WIDTH * 100;
    }
    return this.widths[key];
  }

  // How tall a text gets when it wraps at the given width.
  private height(
    text: string,
    size: number,
    width: number,
    lineHeight: number
  ): number {
    const scale = size / 100;
    const space = this.width(" ") * scale;
    let lines = 1;
    let line = 0;
    for (const word of text.split(" ")) {
      const length = this.width(word) * scale;
      if (length > width) return Infinity;
      if (line && line + space + length > width) {
        lines++;
        line = length;
      } else {
        line += (line ? space : 0) + length;
      }
    }
    return lines * lineHeight * size;
  }

  // How tall a text gets when its lines stop short of the gaps.
  private heightAround(
    text: string,
    size: number,
    width: number,
    lineHeight: number,
    gaps: Gap[]
  ): number {
    const scale = size / 100;
    const line = lineHeight * size;
    const space = this.width(" ", size) * scale;
    const room = (row: number) =>
      width - clearance(gaps, row * line, (row + 1) * line);
    let row = 0;
    let filled = 0;
    for (const word of text.split(" ")) {
      const length = this.width(word, size) * scale;
      if (length > width) return Infinity;
      if (filled && filled + space + length > room(row)) {
        row++;
        filled = 0;
      }
      // A word that is too long for the room beside a gap goes below it.
      while (!filled && length > room(row)) row++;
      filled += (filled ? space : 0) + length;
    }
    return (row + 1) * line;
  }

  fit(
    text: string,
    width: number,
    height: number,
    lineHeight: number,
    max: number
  ): number {
    let low = 12;
    let high = max;
    for (let i = 0; i < 12; i++) {
      const middle = (low + high) / 2;
      if (this.height(text, middle, width, lineHeight) <= height) low = middle;
      else high = middle;
    }
    return Math.floor(low * 2) / 2;
  }

  /**
   * The same, for a text that has to leave gaps on its right. A smaller size can
   * need more lines than a larger one here, so this tries them all.
   */
  fitAround(
    text: string,
    width: number,
    height: number,
    lineHeight: number,
    max: number,
    gaps: Gap[]
  ): number {
    let size = max;
    while (
      size > 12 &&
      this.heightAround(text, size, width, lineHeight, gaps) > height
    ) {
      size -= 0.5;
    }
    return size;
  }

  // How wide a line of text is at the given size.
  widthOf(text: string, size: number): number {
    return (this.width(text) * size) / 100;
  }

  // Measure again, for instance once the font has arrived.
  reset() {
    this.widths = {};
  }

  remove() {
    this.pen?.remove();
    this.pen = undefined;
    this.reset();
  }
}

export default TextFitter;
