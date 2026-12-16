// Mouse and keyboard input for spot-the-difference game
// Handles clicking on differences and keyboard shortcuts

export const ACTION_CONFIRM = 1;
export const ACTION_HINT = 2;

const CONFIRM = new Set(['Space', 'Enter']);
const HINT = new Set(['KeyH']);

export function createInput(target) {
  let actions = 0;
  
  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (HINT.has(event.code)) {
      if (!event.repeat) actions |= ACTION_HINT;
    } else return;
    event.preventDefault();
  });
  
  target.addEventListener('click', (event) => {
    actions |= ACTION_CONFIRM;
  });
  
  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    
    getClickPosition(event) {
      const rect = target.getBoundingClientRect();
      const scaleX = target.width / rect.width;
      const scaleY = target.height / rect.height;
      
      return {
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY
      };
    }
  };
}

export function checkDifferenceClick(world, clickX, clickY) {
  const { left, right } = world.panels;
  
  // Check which panel was clicked
  let panel;
  if (clickX >= left.x && clickX <= left.x + left.width && 
      clickY >= left.y && clickY <= left.y + left.height) {
    panel = 'left';
  } else if (clickX >= right.x && clickX <= right.x + right.width && 
             clickY >= right.y && clickY <= right.y + right.height) {
    panel = 'right';
  } else {
    return null;
  }
  
  // Find nearest unfound difference within 26px
  let nearestDiff = null;
  let minDistance = 26;
  
  world.differences.forEach(diff => {
    if (!diff.found) {
      const centerX = diff.obj.x + diff.obj.width / 2;
      const centerY = diff.obj.y + diff.obj.height / 2;
      
      // Check if difference is in the clicked panel
      if (diff.panel === panel) {
        const distance = Math.sqrt(
          Math.pow(clickX - centerX, 2) + Math.pow(clickY - centerY, 2)
        );
        
        if (distance < minDistance) {
          minDistance = distance;
          nearestDiff = diff;
        }
      }
    }
  });
  
  return nearestDiff;
}