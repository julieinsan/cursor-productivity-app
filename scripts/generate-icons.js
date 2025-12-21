// Script to generate PWA icons
// This creates simple colored square icons for the PWA
// In production, you should replace these with proper designed icons

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
const publicDir = path.join(__dirname, '..', 'public');

// Simple SVG icon template
function createIconSVG(size) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="#10b981" rx="${size * 0.15}"/>
  <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="${size * 0.4}" font-weight="bold" fill="white" text-anchor="middle" dominant-baseline="central">✓</text>
</svg>`;
}

// Generate PNG icons from SVG
async function generateIcons() {
  for (const size of sizes) {
    const svg = createIconSVG(size);
    const pngFilename = `icon-${size}x${size}.png`;
    const pngPath = path.join(publicDir, pngFilename);
    
    try {
      await sharp(Buffer.from(svg))
        .png()
        .toFile(pngPath);
      console.log(`Created ${pngFilename}`);
    } catch (error) {
      console.error(`Error creating ${pngFilename}:`, error);
    }
  }
  console.log('\nIcons generated successfully!');
}

generateIcons().catch(console.error);

