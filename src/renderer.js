// ── Renderer (HUD & overlays) ───────────────────────────────

import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  COLORS,
  STATE,
} from './constants.js';

/**
 * Draw HUD (score, lives, level) at the top.
 */
export function drawHUD(ctx, score, lives, level) {
  ctx.fillStyle = COLORS.hud;
  ctx.font = '16px "Segoe UI", Arial, sans-serif';

  ctx.textAlign = 'left';
  ctx.fillText(`Score: ${score}`, 12, 24);

  ctx.textAlign = 'center';
  ctx.fillText(`Level ${level}`, CANVAS_WIDTH / 2, 24);

  ctx.textAlign = 'right';
  // Draw lives as small circles
  const lifeRadius = 6;
  const rightEdge = CANVAS_WIDTH - 12;
  for (let i = 0; i < lives; i++) {
    ctx.beginPath();
    ctx.arc(rightEdge - i * (lifeRadius * 2 + 6), 20, lifeRadius, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Semi-transparent overlay with centred text.
 */
export function drawOverlay(ctx, lines) {
  ctx.fillStyle = COLORS.overlay;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.fillStyle = COLORS.overlayText;
  ctx.textAlign = 'center';

  const startY = CANVAS_HEIGHT / 2 - ((lines.length - 1) * 20);
  lines.forEach((line, i) => {
    const isTitle = i === 0;
    ctx.font = isTitle ? 'bold 32px sans-serif' : '18px sans-serif';
    ctx.fillText(line, CANVAS_WIDTH / 2, startY + i * 44);
  });
}

/**
 * State-specific overlays.
 */
export function drawStateOverlay(ctx, state) {
  switch (state) {
    case STATE.INIT:
    case STATE.READY:
      drawOverlay(ctx, ['Brick Breaker', 'Press SPACE to launch']);
      break;
    case STATE.LIFE_LOST:
      drawOverlay(ctx, ['Life Lost!', 'Press SPACE to continue']);
      break;
    case STATE.WIN:
      drawOverlay(ctx, ['🎉 You Win!', 'Press R to play again']);
      break;
    case STATE.GAME_OVER:
      drawOverlay(ctx, ['Game Over', 'Press R to restart']);
      break;
  }
}
