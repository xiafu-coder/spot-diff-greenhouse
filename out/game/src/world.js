// Builds the greenhouse scene from a seed with 10 differences per level
t// Each difference is at least 60px apart and 40px from panel edges

import { createRandom } from './random.js';
import { DIFF_TYPES, COLORS } from './config.js';

const DIFF_TYPE_CONFIG = {
  'color_swap': { minSize: 20, maxSize: 80 },
  'size_change': { minSize: 30, maxSize: 100 },
  'missing_object': { minSize: 25, maxSize: 90 },
  'extra_object': { minSize: 25, maxSize: 90 },
  'moved_object': { minSize: 25, maxSize: 90 },
  'count_change': { minSize: 20, maxSize: 70 }
};

function generateObject(random, type, x, y, size, color) {
  return {
    type,
    x,
    y,
    width: size,
    height: size,
    color: color || COLORS[random() * COLORS.length | 0],
    id: Math.random().toString(36).substr(2, 9)
  };
}

function generateDifferences(random, baseObjects, level) {
  const differences = [];
  const usedPositions = [];
  
  for (let i = 0; i < 10; i++) {
    const diffType = DIFF_TYPES[Math.floor(random() * DIFF_TYPES.length)];
    const config = DIFF_TYPE_CONFIG[diffType];
    const size = config.minSize + random() * (config.maxSize - config.minSize);
    
    let x, y;
    let attempts = 0;
    
    do {
      x = 60 + random() * 350;
      y = 90 + random() * 350;
      attempts++;
    } while (attempts < 50 && (
      usedPositions.some(pos => 
        Math.abs(pos.x - x) < 60 && Math.abs(pos.y - y) < 60
      ) || 
      x < 40 || x > 440 || y < 40 || y > 440
    ));
    
    usedPositions.push({ x, y });
    
    const color = COLORS[Math.floor(random() * COLORS.length)];
    const obj = generateObject(random, 'plant', x, y, size, color);
    
    differences.push({
      id: `diff_${i}`,
      type: diffType,
      obj,
      found: false,
      panel: random() > 0.5 ? 'left' : 'right'
    });
  }
  
  return differences;
}

function generateBaseScene(random, level) {
  const objects = [];
  
  // Potting bench
  objects.push(generateObject(random, 'bench', 50, 400, 200, '#8B4513'));
  
  // Shelf with plants
  for (let i = 0; i < 3 + level; i++) {
    objects.push(generateObject(random, 'plant', 300 + i * 60, 150, 40, '#228B22'));
  }
  
  // Watering can
  objects.push(generateObject(random, 'tool', 100, 300, 50, '#4682B4'));
  
  // Seed packets
  for (let i = 0; i < 5; i++) {
    objects.push(generateObject(random, 'packet', 200 + i * 30, 350, 25, '#FFD700'));
  }
  
  // Hand tools
  objects.push(generateObject(random, 'tool', 400, 320, 35, '#CD853F'));
  objects.push(generateObject(random, 'tool', 450, 340, 30, '#D2691E'));
  
  // Window
  objects.push(generateObject(random, 'window', 350, 50, 120, '#87CEEB'));
  
  // Floor
  objects.push(generateObject(random, 'floor', 0, 470, 960, '#DEB887'));
  
  return objects;
}

export function buildWorld(seed) {
  const random = createRandom(seed);
  const level = Math.floor(random() * 3) + 1;
  
  const baseObjects = generateBaseScene(random, level);
  const differences = generateDifferences(random, baseObjects, level);
  
  return {
    objects: baseObjects,
    differences,
    panels: {
      left: { x: 10, y: 50, width: 470, height: 470 },
      right: { x: 480, y: 50, width: 470, height: 470 }
    },
    level
  };
}