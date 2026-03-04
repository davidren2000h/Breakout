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

/**
 * Generate the brick grid for a given level.
 * @param {number} level – 1-based level number
 * @returns {Brick[]}
 */
export function createBricks(level = 1) {
  const bricks = [];
  for (let r = 0; r < BRICK_ROWS; r++) {
    for (let c = 0; c < BRICK_COLS; c++) {
      // Higher levels introduce multi-hp bricks in top rows
      let hp = 1;
      if (level >= 2 && r < 2) hp = 2;
      if (level >= 3 && r < 1) hp = 3;
      bricks.push(new Brick(r, c, hp));
    }
  }
  return bricks;
}
