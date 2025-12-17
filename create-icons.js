const fs = require('fs');
const { createCanvas } = require('canvas');

// Create a simple icon with "LC" text (LyricCue)
function createIcon(size, outputPath) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  
  // Background gradient
  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, '#1F2937');
  gradient.addColorStop(1, '#4B5563');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  
  // Text
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${size * 0.4}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LC', size / 2, size / 2);
  
  // Save
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(outputPath, buffer);
}

// Create icons
createIcon(1024, './assets/icon.png');
createIcon(1024, './assets/adaptive-icon.png');
createIcon(1024, './assets/splash.png');

console.log('Icons created successfully!');
