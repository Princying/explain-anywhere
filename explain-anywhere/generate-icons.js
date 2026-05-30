const fs = require('fs');
const { createCanvas } = require('canvas');

function generateIcon(size, outputPath) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  
  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, '#667eea');
  gradient.addColorStop(1, '#764ba2');
  
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.strokeStyle = 'white';
  ctx.lineWidth = size / 12;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 3, 0, Math.PI * 2);
  ctx.stroke();
  
  ctx.beginPath();
  ctx.arc(size / 2, size / 2 - size / 12, size / 8, 0, Math.PI, false);
  ctx.stroke();
  
  ctx.beginPath();
  ctx.moveTo(size / 2, size / 2 + size / 6);
  ctx.lineTo(size / 2, size / 2 + size / 3);
  ctx.stroke();
  
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(outputPath, buffer);
}

generateIcon(16, 'icons/icon16.png');
generateIcon(48, 'icons/icon48.png');
generateIcon(128, 'icons/icon128.png');

console.log('Icons generated successfully!');
