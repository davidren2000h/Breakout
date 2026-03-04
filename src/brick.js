// ── Brick ───────────────────────────────────────────────────

import {
  BRICK_ROWS,
  BRICK_COLS,
  BRICK_WIDTH,
  BRICK_HEIGHT,
  BRICK_PADDING,
  BRICK_OFFSET_TOP,
  BRICK_OFFSET_LEFT,
  COLORS,
} from './constants.js';

export class Brick {
  /**
   * @param {number} row
   * @param {number} col
   * @param {number} hitPoints
   */
  constructor(row, col, hitPoints = 1) {
    this.row = row;
    this.col = col;
    this.hp = hitPoints;
    this.maxHp = hitPoints;
    this.alive = true;

    this.width = BRICK_WIDTH;
    this.height = BRICK_HEIGHT;
    this.x = BRICK_OFFSET_LEFT + col * (BRICK_WIDTH + BRICK_PADDING);
    this.y = BRICK_OFFSET_TOP + row * (BRICK_HEIGHT + BRICK_PADDING);
  }

  hit() {
    this.hp -= 1;
    if (this.hp <= 0) {
      this.alive = false;
    }
  }

  /** @returns {{ x: number, y: number, w: number, h: number }} */
  get rect() {
    return { x: this.x, y: this.y, w: this.width, h: this.height };
  }

  draw(ctx) {
    if (!this.alive) return;

    const colorIndex = this.row % COLORS.brickRows.length;
    const baseColor = COLORS.brickRows[colorIndex];

    // Main brick body
    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.roundRect(this.x, this.y, this.width, this.height, 3);
    ctx.fill();

    // Top highlight
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(this.x + 2, this.y + 2, this.width - 4, this.height / 3);

    // If multi-hp, show remaining hp indicator
    if (this.maxHp > 1 && this.hp > 0) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.hp.toString(), this.x + this.width / 2, this.y + this.height / 2);
    }
  }
}

// ── Level Patterns ──────────────────────────────────────────
// Each pattern is a function (row, col, level) → hp (0 = no brick)

const patterns = [
  // 0 – Full grid (classic)
  (_r, _c) => 1,

  // 1 – Checkerboard
  (r, c) => (r + c) % 2 === 0 ? 1 : 0,

  // 2 – Diamond
  (r, c) => {
    const cr = (BRICK_ROWS - 1) / 2;
    const cc = (BRICK_COLS - 1) / 2;
    return (Math.abs(r - cr) / cr + Math.abs(c - cc) / cc) <= 1 ? 1 : 0;
  },

  // 3 – Horizontal stripes (rows 0,1 and 3,4)
  (r) => (r <= 1 || (r >= 3 && r <= 4)) ? 1 : 0,

  // 4 – Vertical stripes (alternate pairs of columns)
  (_r, c) => Math.floor(c / 2) % 2 === 0 ? 1 : 0,

  // 5 – Pyramid
  (r, c) => {
    const half = Math.floor(BRICK_COLS / 2);
    const spread = Math.floor((r / (BRICK_ROWS - 1)) * half);
    return (c >= half - spread && c <= half + spread) ? 1 : 0;
  },

  // 6 – Inverted pyramid
  (r, c) => {
    const half = Math.floor(BRICK_COLS / 2);
    const spread = Math.floor(((BRICK_ROWS - 1 - r) / (BRICK_ROWS - 1)) * half);
    return (c >= half - spread && c <= half + spread) ? 1 : 0;
  },

  // 7 – Frame / hollow rectangle
  (r, c) =>
    (r === 0 || r === BRICK_ROWS - 1 || c === 0 || c === BRICK_COLS - 1) ? 1 : 0,

  // 8 – Cross / plus sign
  (r, c) => {
    const midR = Math.floor(BRICK_ROWS / 2);
    const midC = Math.floor(BRICK_COLS / 2);
    return (Math.abs(r - midR) <= 1 || Math.abs(c - midC) <= 1) ? 1 : 0;
  },

  // 9 – Zigzag
  (r, c) => {
    const offset = r % 2 === 0 ? 0 : 1;
    return (c + offset) % 3 !== 0 ? 1 : 0;
  },
];

/**
 * Generate bricks for a given level with varied layouts.
 * @param {number} level – 1-based level number
 * @returns {Brick[]}
 */
export function createBricks(level = 1) {
  const patternIndex = (level - 1) % patterns.length;
  const patternFn = patterns[patternIndex];
  const bricks = [];

  for (let r = 0; r < BRICK_ROWS; r++) {
    for (let c = 0; c < BRICK_COLS; c++) {
      const baseHp = patternFn(r, c);
      if (baseHp === 0) continue; // no brick at this position

      // Scale HP with level for added difficulty
      let hp = baseHp;
      const cycle = Math.floor((level - 1) / patterns.length); // how many times we've looped
      if (cycle >= 1 && r < 2) hp = 2;
      if (cycle >= 2 && r < 1) hp = 3;

      bricks.push(new Brick(r, c, hp));
    }
  }
  return bricks;
}
