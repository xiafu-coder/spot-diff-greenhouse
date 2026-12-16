// Drawing only: the world's state and the current screen in, pixels out. The 960x540 playfield
// is scaled to fit the window and centred, the margin filled with the backdrop colour. Flat
// rectangles and circles, canvas text for the HUD and the panels. Text that holds a number is
// rebuilt only when the number changes, so a frame allocates nothing.
import { FIELD, FONT, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const foundLabel = cachedLabel('Found ');
  
  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align) {
    if (!fonts.has(size)) fonts.set(size, `${size}px ${FONT}`);
    context.font = fonts.get(size);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function drawHud(state) {
    context.textBaseline = 'top';
    
    // Title
    text('Greenhouse Sabotage', FIELD.width / 2, 10, 32, PALETTE.text, 'center');
    
    // Found counter
    text(foundLabel(state.found) + '/10', 150, 15, 20, '#ffffff', 'left');
    
    // Timer bar
    const timerWidth = 200;
    const timerHeight = 20;
    const timerX = FIELD.width - timerWidth - 20;
    const timerY = 15;
    
    context.fillStyle = PALETTE.muted;
    context.fillRect(timerX, timerY, timerWidth, timerHeight);
    
    const timerFill = (state.time / 100) * timerWidth;
    context.fillStyle = PALETTE.accent;
    context.fillRect(timerX, timerY, timerFill, timerHeight);
    
    // Hint button
    const hintButton = { x: FIELD.width - 100, y: 15, width: 80, height: 30 };
    context.fillStyle = PALETTE.panel;
    context.fillRect(hintButton.x, hintButton.y, hintButton.width, hintButton.height);
    text('Hint', hintButton.x + hintButton.width / 2, hintButton.y + 5, 16, PALETTE.text, 'center');
  }

  function drawPanel(world, panel, isRight = false) {
    const { x, y, width, height } = panel;
    
    // Panel background
    context.fillStyle = PALETTE.panel;
    context.fillRect(x, y, width, height);
    
    // Panel border
    context.strokeStyle = PALETTE.text;
    context.lineWidth = 2;
    context.strokeRect(x, y, width, height);
    
    // Draw objects
    world.objects.forEach(obj => {
      context.fillStyle = obj.color;
      context.fillRect(obj.x, obj.y, obj.width, obj.height);
    });
    
    // Draw divider for right panel
    if (isRight) {
      context.fillStyle = PALETTE.muted;
      context.fillRect(x - 5, y, 5, height);
    }
  }

  function drawDifferences(world) {
    world.differences.forEach(diff => {
      if (diff.found) {
        const centerX = diff.obj.x + diff.obj.width / 2;
        const centerY = diff.obj.y + diff.obj.height / 2;
        
        // Green ring on left panel
        context.strokeStyle = '#00FF00';
        context.lineWidth = 3;
        context.beginPath();
        context.arc(centerX, centerY, 26, 0, Math.PI * 2);
        context.stroke();
        
        // Green ring on right panel
        const rightPanelX = centerX + 470;
        context.strokeStyle = '#00FF00';
        context.lineWidth = 3;
        context.beginPath();
        context.arc(rightPanelX, centerY, 26, 0, Math.PI * 2);
        context.stroke();
      }
    });
  }

  function drawHint(world) {
    if (world.hint && world.hintTime > 0) {
      const unfoundDiffs = world.differences.filter(d => !d.found);
      if (unfoundDiffs.length > 0) {
        const diff = unfoundDiffs[0];
        const centerX = diff.obj.x + diff.obj.width / 2;
        const centerY = diff.obj.y + diff.obj.height / 2;
        
        // Flashing yellow circle
        context.strokeStyle = '#FFFF00';
        context.lineWidth = 4;
        context.beginPath();
        context.arc(centerX, centerY, 30, 0, Math.PI * 2);
        context.stroke();
      }
    }
  }

  function drawOverlay(screen, world) {
    if (screen === SCREEN_TITLE) {
      // Dark overlay
      context.fillStyle = 'rgba(0, 0, 0, 0.7)';
      context.fillRect(0, 0, FIELD.width, FIELD.height);
      
      text('Greenhouse Sabotage', FIELD.width / 2, FIELD.height / 2 - 50, 48, PALETTE.text, 'center');
      text('Find 10 differences between the panels', FIELD.width / 2, FIELD.height / 2, 24, PALETTE.text, 'center');
      text('Press Space or click to start', FIELD.width / 2, FIELD.height / 2 + 50, 20, PALETTE.accent, 'center');
    } else if (screen === SCREEN_WIN) {
      // Dark overlay
      context.fillStyle = 'rgba(0, 0, 0, 0.7)';
      context.fillRect(0, 0, FIELD.width, FIELD.height);
      
      text('You found all 10 differences!', FIELD.width / 2, FIELD.height / 2 - 80, 48, PALETTE.text, 'center');
      text(`Found ${state.found}/10`, FIELD.width / 2, FIELD.height / 2 - 20, 32, PALETTE.text, 'center');
      text(`Time: ${Number.isFinite(world.time) ? Math.floor(world.time / 100) : Math.floor(MAX_TIME / 100)}s`, FIELD.width / 2, FIELD.height / 2 + 20, 24, PALETTE.text, 'center');
      text('Press Space or click to continue', FIELD.width / 2, FIELD.height / 2 + 80, 20, PALETTE.accent, 'center');
    }
  }

  /** Paint one frame: the HUD, then both panels, then differences and overlays */
  function draw(state, screen) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    
    // Draw HUD
    drawHud(state);
    
    // Draw panels
    drawPanel(state.world, state.world.panels.left);
    drawPanel(state.world, state.world.panels.right, true);
    
    // Draw differences
    drawDifferences(state.world);
    
    // Draw hint if active
    drawHint(state.world);
    
    // Draw overlays
    drawOverlay(screen, state.world);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}