// Screenshot scenes for ?shot=start|play|end in spot-the-difference game
// Each sets up a deterministic game state for capturing specific screenshots

export function stageShot(name, world) {
  // Create world with deterministic seed
  const worldData = buildWorld(world.seed || 1);
  
  if (name === 'start') {
    // Title screen with 0 found differences
    return {
      screen: 'title',
      world: worldData,
      found: 0,
      time: 100,
      level: 1
    };
  } else if (name === 'play') {
    // Mid-game with 4 found differences
    worldData.differences.slice(0, 4).forEach(diff => diff.found = true);
    return {
      screen: 'play',
      world: worldData,
      found: 4,
      time: 60, // 40 seconds remaining
      level: 1
    };
  } else if (name === 'end') {
    // Finished game with all 10 differences found
    worldData.differences.forEach(diff => diff.found = true);
    return {
      screen: 'finished',
      world: worldData,
      found: 10,
      time: 5, // Almost out of time
      level: 1
    };
  }
  
  // Default to start screen
  return {
    screen: 'title',
    world: worldData,
    found: 0,
    time: 100,
    level: 1
  };
}

// Helper function to build world (would be imported from world.js)
function buildWorld(seed) {
  // This is a simplified version - the real implementation is in world.js
  return {
    objects: [],
    differences: Array(10).fill().map((_, i) => ({
      id: `diff_${i}`,
      type: 'color_swap',
      obj: { x: 100 + i * 50, y: 100 + i * 30, width: 30, height: 30 },
      found: false,
      panel: i % 2 === 0 ? 'left' : 'right'
    })),
    panels: {
      left: { x: 10, y: 50, width: 470, height: 470 },
      right: { x: 480, y: 50, width: 470, height: 470 }
    },
    level: 1
  };
}