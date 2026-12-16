/** The big type, as it is set in index.css under .display. */
export const DISPLAY_FONT = '800 40px "Bricolage Grotesque"';
const STYLE =
  "position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;" +
  "font:800 100px 'Bricolage Grotesque','Arial Narrow',sans-serif;" +
  "font-stretch:75%;letter-spacing:-.02em";

/** How wide a window is, next to the size of the type around it. */
const WINDOW_WIDTH = 0.8;

/**
 * Finds the largest size at which a text still fits a box. In the text, ●
 * stands for a window and ~ for a space that must not break.
 */
class TextFitter {
  private pen?: HTMLSpanElement;
  private widths: Record<string, number> = {};

  /** How wide a word is at 100px. */
  private width(word: string): number {
    if (!(word in this.widths)) {
      if (!this.pen) {
        this.pen = document.createElement("span");
        this.pen.setAttribute("aria-hidden", "true");
        this.pen.style.cssText = STYLE;
        document.body.appendChild(this.pen);
      }
      this.pen.textContent = word.replace(/~/g, " ").replace(/●/g, "");
      const windows = word.split("●").length - 1;
      this.widths[word] =
        this.pen.getBoundingClientRect().width + windows * WINDOW_WIDTH * 100;
    }
    return this.widths[word];
  }

  /** How tall a text gets when it wraps at the given width. */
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

  /** Measure again, for instance once the font has arrived. */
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
