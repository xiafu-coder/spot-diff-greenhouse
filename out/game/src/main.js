// Boot and the main game loop for spot-the-difference game
// Handles state transitions, input, timing and rendering
import { STEP, MAX_TIME } from './config.js';
import { createRandom } from './random.js';
import { buildWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_HINT, createInput, checkDifferenceClick } from './input.js';
import { createRenderer, SCREEN_TITLE, SCREEN_PLAY, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');

// Game state
let gameState = {
  screen: SCREEN_TITLE,
  world: null,
  currentLevel: 1,
  found: 0,
  time: MAX_TIME,
  hintTime: 0,
  lastTime: 0
};

function createNewWorld() {
  const world = buildWorld(seed + gameState.currentLevel - 1);
  world.differences.forEach(diff => diff.found = false);
  return world;
}

function startGame() {
  gameState.world = createNewWorld();
  gameState.found = 0;
  gameState.time = MAX_TIME;
  gameState.hintTime = 0;
  gameState.screen = SCREEN_PLAY;
  status.textContent = `Level ${gameState.currentLevel}: Find 10 differences!`;
}
n
function nextLevel() {
  gameState.currentLevel++;
  if (gameState.currentLevel > 3) {
    gameState.screen = SCREEN_WIN;
    status.textContent = 'Congratulations! You found all differences!';
  } else {
    startGame();
  }
}

function useHint() {
  if (gameState.hintTime <= 0 && gameState.time > 8) {
    gameState.hintTime = 1; // 1 second of hint time
    gameState.time -= 8; // 8 second penalty
    status.textContent = 'Hint used! -8 seconds';
  }
}

function updateGame(deltaTime) {
  if (gameState.screen !== SCREEN_PLAY) return;
  
  // Update timer
  gameState.time -= deltaTime;
  gameState.hintTime = Math.max(0, gameState.hintTime - deltaTime);
  
  // Check win condition
  if (gameState.found >= 10) {
    nextLevel();
    return;
  }
  
  // Check lose condition
  if (gameState.time <= 0) {
    gameState.screen = SCREEN_TITLE;
    status.textContent = 'Time up! Press Space or click to restart';
  }
}

function handleClick(clickX, clickY) {
  if (gameState.screen === SCREEN_TITLE) {
    startGame();
    return;
  }
  
  if (gameState.screen === SCREEN_WIN) {
    gameState.currentLevel = 1;
    startGame();
    return;
  }
  
  if (gameState.screen === SCREEN_PLAY) {
    const diff = checkDifferenceClick(gameState.world, clickX, clickY);
    if (diff) {
      diff.found = true;
      gameState.found++;
      status.textContent = `Found ${gameState.found}/10 differences!`;
    }
  }
}

function handleKeyboard(actions) {
  if (actions & ACTION_CONFIRM) {
    if (gameState.screen === SCREEN_TITLE) {
      startGame();
    } else if (gameState.screen === SCREEN_WIN) {
      gameState.currentLevel = 1;
      startGame();
    }
  }
  
  if (actions & ACTION_HINT) {
    if (gameState.screen === SCREEN_PLAY) {
      useHint();
    }
  }
}

function runGame() {
  const input = createInput(canvas);
  const renderer = createRenderer(canvas);
  let lastTime = performance.now();
  
  function frame(now) {
    requestAnimationFrame(frame);
    
    const deltaTime = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    
    // Handle input
    const actions = input.takeActions();
    handleKeyboard(actions);
    
    // Handle mouse clicks
    canvas.addEventListener('click', (event) => {
      const pos = input.getClickPosition(event);
      handleClick(pos.x, pos.y);
    });
    
    // Update game state
    updateGame(deltaTime);
    
    // Render
    renderer.draw(gameState, gameState.screen);
  }
  
  // Initial announcement
  status.textContent = 'Greenhouse Sabotage. Press Space or click to start!';
  
  requestAnimationFrame(frame);
}

function runShot(name) {
  const world = buildWorld(seedParam || 1);
  const renderer = createRenderer(canvas);
  
  // Set up shot-specific state
  if (name === 'start') {
    gameState.world = world;
    gameState.found = 0;
    gameState.time = MAX_TIME;
    gameState.screen = SCREEN_TITLE;
  } else if (name === 'play') {
    gameState.world = world;
    gameState.found = 4; // Show 4 found differences
    gameState.time = MAX_TIME * 0.6; // Show timer partly down
    gameState.screen = SCREEN_PLAY;
    
    // Mark first 4 differences as found
    for (let i = 0; i < 4; i++) {
      world.differences[i].found = true;
    }
  } else if (name === 'end') {
    gameState.world = world;
    gameState.found = 10;
    gameState.time = MAX_TIME * 0.1; // Show timer almost empty
    gameState.screen = SCREEN_WIN;
  }
  
  // Render twice for screenshot
  renderer.draw(gameState, gameState.screen);
  renderer.draw(gameState, gameState.screen);
  window.__shotReady = true;
}

if (shot) {
  runShot(shot);
} else {
  runGame();
}