// Sunny Patch v3 — bootstrap: build the state (or a screenshot scene),
// run the render loop, and wire mouse + keyboard input.

import { newGame } from './state.js';
import { render, W, H } from './render.js';
import { handleClick, handleKey, canvasPoint } from './input.js';
import { sceneState } from './scenes.js';

const params = new URLSearchParams(window.location.search);
const sceneName = params.get('scene');
const state = sceneName ? sceneState(sceneName) ?? newGame() : newGame();

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

let last = performance.now();
function frame(now) {
  last = now;
  render(ctx, state, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

canvas.addEventListener('mousemove', (e) => {
  const p = canvasPoint(canvas, e.clientX, e.clientY);
  state.mouse.x = p.x;
  state.mouse.y = p.y;
  state.mouse.inside = true;
});
canvas.addEventListener('mouseleave', () => { state.mouse.inside = false; });
canvas.addEventListener('click', (e) => {
  const p = canvasPoint(canvas, e.clientX, e.clientY);
  handleClick(state, p.x, p.y);
});
window.addEventListener('keydown', (e) => {
  if (e.key === ' ') e.preventDefault();
  handleKey(state, e.key);
});
