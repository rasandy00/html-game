import { Jimp } from 'jimp';
import fs from 'fs';
import path from 'path';

// Helper to ensure directory exists
function ensureDirectoryExistence(filePath) {
  const dirname = path.dirname(filePath);
  if (fs.existsSync(dirname)) {
    return true;
  }
  ensureDirectoryExistence(dirname);
  fs.mkdirSync(dirname);
}

async function run() {
  console.log("Generating RPG assets...");

  // Define directories
  const assetsDir = './assets';
  const tilesetsDir = './tilesets';
  const mapsDir = './maps';

  // Make sure directories exist
  ensureDirectoryExistence(path.join(assetsDir, 'dummy.txt'));
  ensureDirectoryExistence(path.join(tilesetsDir, 'dummy.txt'));
  ensureDirectoryExistence(path.join(mapsDir, 'dummy.txt'));

  // 1. GENERATE PLAYER SPRITESHEET
  // 3 columns, 4 rows. 32x32 pixels each. Total size: 96 x 128
  const player = new Jimp({ width: 96, height: 128, color: 0x00000000 });

  const colors = {
    skin: 0xffdbacef,
    hair: 0x332211ff,
    eyes: 0x000000ff,
    shirt: 0xe74c3cff, // Red adventurer shirt
    pants: 0x2c3e50ff, // Blue-grey pants
    boots: 0x5e3a21ff, // Brown boots
    detail: 0xf1c40fff // Gold belt buckle
  };

  // Draw a frame for the player
  // direction: 0 = Down, 1 = Left, 2 = Right, 3 = Up
  // step: 0 = Left foot forward, 1 = Standing, 2 = Right foot forward
  function drawPlayerFrame(col, row, direction, step) {
    const startX = col * 32;
    const startY = row * 32;

    // Head (12x12) centered at (10, 4) relative to frame
    // Draw hair
    for (let y = 3; y < 8; y++) {
      for (let x = 10; x < 22; x++) {
        player.setPixelColor(colors.hair, startX + x, startY + y);
      }
    }
    // Face skin
    for (let y = 6; y < 14; y++) {
      const xMin = (direction === 1) ? 10 : (direction === 2) ? 12 : 11;
      const xMax = (direction === 1) ? 20 : (direction === 2) ? 22 : 21;
      for (let x = xMin; x < xMax; x++) {
        player.setPixelColor(colors.skin, startX + x, startY + y);
      }
    }
    // Overlapping hair on face
    for (let x = 11; x < 21; x++) {
      player.setPixelColor(colors.hair, startX + x, startY + 5);
      player.setPixelColor(colors.hair, startX + x, startY + 6);
    }
    // Sideburns
    player.setPixelColor(colors.hair, startX + 10, startY + 7);
    player.setPixelColor(colors.hair, startX + 21, startY + 7);
    player.setPixelColor(colors.hair, startX + 10, startY + 8);
    player.setPixelColor(colors.hair, startX + 21, startY + 8);

    // Eyes
    if (direction === 0) { // Down
      player.setPixelColor(colors.eyes, startX + 13, startY + 9);
      player.setPixelColor(colors.eyes, startX + 18, startY + 9);
    } else if (direction === 1) { // Left
      player.setPixelColor(colors.eyes, startX + 12, startY + 9);
      player.setPixelColor(colors.eyes, startX + 15, startY + 9);
    } else if (direction === 2) { // Right
      player.setPixelColor(colors.eyes, startX + 16, startY + 9);
      player.setPixelColor(colors.eyes, startX + 19, startY + 9);
    } // Up has no eyes visible

    // Shirt/Body (14 wide, 10 high) from Y=14 to 23
    for (let y = 14; y < 23; y++) {
      for (let x = 9; x < 23; x++) {
        player.setPixelColor(colors.shirt, startX + x, startY + y);
      }
    }

    // Belt
    for (let x = 9; x < 23; x++) {
      player.setPixelColor(0x222222ff, startX + x, startY + 23);
    }
    // Belt buckle
    if (direction !== 3) {
      player.setPixelColor(colors.detail, startX + 15, startY + 23);
      player.setPixelColor(colors.detail, startX + 16, startY + 23);
    }

    // Pants (12 wide, 5 high) from Y=24 to 28
    for (let y = 24; y < 28; y++) {
      for (let x = 10; x < 22; x++) {
        player.setPixelColor(colors.pants, startX + x, startY + y);
      }
    }

    // Boots (Y=28 to 31)
    // Modify based on walking step for animation
    let leftLegOffset = 0;
    let rightLegOffset = 0;

    if (step === 0) { // Left foot forward
      leftLegOffset = -2;
      rightLegOffset = 1;
    } else if (step === 2) { // Right foot forward
      leftLegOffset = 1;
      rightLegOffset = -2;
    }

    // Draw left boot (centered around X=12)
    for (let y = 28; y < 31; y++) {
      for (let x = 11; x < 14; x++) {
        player.setPixelColor(colors.boots, startX + x, startY + y + leftLegOffset);
      }
    }
    // Draw right boot (centered around X=19)
    for (let y = 28; y < 31; y++) {
      for (let x = 18; x < 21; x++) {
        player.setPixelColor(colors.boots, startX + x, startY + y + rightLegOffset);
      }
    }

    // Arms
    if (direction === 0 || direction === 3) { // Down or Up
      // Left arm
      let lArmY = step === 0 ? 13 : step === 2 ? 15 : 14;
      for (let y = lArmY; y < lArmY + 8; y++) {
        player.setPixelColor(colors.shirt, startX + 7, startY + y);
        player.setPixelColor(colors.shirt, startX + 8, startY + y);
      }
      player.setPixelColor(colors.skin, startX + 7, startY + lArmY + 8);
      player.setPixelColor(colors.skin, startX + 8, startY + lArmY + 8);

      // Right arm
      let rArmY = step === 2 ? 13 : step === 0 ? 15 : 14;
      for (let y = rArmY; y < rArmY + 8; y++) {
        player.setPixelColor(colors.shirt, startX + 23, startY + y);
        player.setPixelColor(colors.shirt, startX + 24, startY + y);
      }
      player.setPixelColor(colors.skin, startX + 23, startY + rArmY + 8);
      player.setPixelColor(colors.skin, startX + 24, startY + rArmY + 8);
    } else if (direction === 1) { // Left
      // Single arm visible or primary arm swinging
      let armY = step !== 1 ? 13 : 14;
      for (let y = armY; y < armY + 8; y++) {
        player.setPixelColor(colors.shirt, startX + 15 + (step === 0 ? -2 : 1), startY + y);
      }
      player.setPixelColor(colors.skin, startX + 15 + (step === 0 ? -2 : 1), startY + armY + 8);
    } else if (direction === 2) { // Right
      let armY = step !== 1 ? 13 : 14;
      for (let y = armY; y < armY + 8; y++) {
        player.setPixelColor(colors.shirt, startX + 16 + (step === 2 ? 2 : -1), startY + y);
      }
      player.setPixelColor(colors.skin, startX + 16 + (step === 2 ? 2 : -1), startY + armY + 8);
    }
  }

  // Draw 12 frames
  // Rows: 0 = Down, 1 = Left, 2 = Right, 3 = Up
  // Cols: 0 = Step 0, 1 = Standing, 2 = Step 2
  for (let d = 0; d < 4; d++) {
    for (let s = 0; s < 3; s++) {
      drawPlayerFrame(s, d, d, s);
    }
  }

  await player.write(path.join(assetsDir, 'player.png'));
  console.log("Saved player.png");


  // 2. GENERATE TILESET
  // RPG Nature Tileset.png
  // Let's create an 8x8 grid of 32x32 tiles. Total size: 256x256
  const tileset = new Jimp({ width: 256, height: 256, color: 0x00000000 });

  // Let's define drawing helpers for tiles
  function fillTile(tileX, tileY, color) {
    const startX = tileX * 32;
    const startY = tileY * 32;
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 32; x++) {
        tileset.setPixelColor(color, startX + x, startY + y);
      }
    }
  }

  function addNoise(tileX, tileY, color, density) {
    const startX = tileX * 32;
    const startY = tileY * 32;
    for (let i = 0; i < density; i++) {
      const rx = Math.floor(Math.random() * 32);
      const ry = Math.floor(Math.random() * 32);
      tileset.setPixelColor(color, startX + rx, startY + ry);
    }
  }

  // Colors
  const c_grass = 0x4caf50ff;
  const c_grass_dark = 0x388e3cff;
  const c_dirt = 0x8d6e63ff;
  const c_dirt_dark = 0x5d4037ff;
  const c_sand = 0xffe082ff;
  const c_sand_dark = 0xffb300ff;
  const c_path = 0xb0bec5ff;
  const c_path_dark = 0x78909cff;
  const c_water = 0x2196f3ff;
  const c_water_dark = 0x0d47a1ff;
  const c_water_light = 0x90caf9ff;
  const c_wood = 0x7d4627ff;
  const c_leaf = 0x1b5e20ff;
  const c_leaf_light = 0x66bb6aff;
  const c_rock = 0x9e9e9eff;
  const c_rock_dark = 0x616161ff;

  // Tile 0,0: Grass (ID 1)
  fillTile(0, 0, c_grass);
  addNoise(0, 0, c_grass_dark, 120);
  // Add some little grass blades
  for (let i = 0; i < 6; i++) {
    const gx = 4 + Math.floor(Math.random() * 24);
    const gy = 4 + Math.floor(Math.random() * 24);
    tileset.setPixelColor(c_grass_dark, gx, gy);
    tileset.setPixelColor(c_grass_dark, gx, gy - 1);
    tileset.setPixelColor(c_grass_dark, gx - 1, gy);
  }

  // Tile 1,0: Dirt (ID 2)
  fillTile(1, 0, c_dirt);
  addNoise(1, 0, c_dirt_dark, 140);

  // Tile 2,0: Sand (ID 3)
  fillTile(2, 0, c_sand);
  addNoise(2, 0, c_sand_dark, 100);

  // Tile 3,0: Path (ID 4)
  fillTile(3, 0, c_path);
  addNoise(3, 0, c_path_dark, 120);
  // Draw some paving stone borders
  for (let i = 0; i < 4; i++) {
    const px = Math.floor(Math.random() * 24);
    const py = Math.floor(Math.random() * 24);
    for (let x = 0; x < 6; x++) {
      tileset.setPixelColor(c_path_dark, px + x, py);
      tileset.setPixelColor(c_path_dark, px, py + x);
    }
  }

  // Tile 4,0: Water (ID 5)
  fillTile(4, 0, c_water);
  // Animated water wave patterns
  for (let y = 4; y < 32; y += 8) {
    for (let x = 2; x < 30; x += 12) {
      tileset.setPixelColor(c_water_light, 4 * 32 + x, y);
      tileset.setPixelColor(c_water_light, 4 * 32 + x + 1, y);
      tileset.setPixelColor(c_water_light, 4 * 32 + x + 2, y + 1);
      tileset.setPixelColor(c_water_light, 4 * 32 + x - 1, y + 1);
    }
  }

  // Tile 5,0: Flowers / Grass Decoration (ID 6)
  fillTile(5, 0, c_grass);
  addNoise(5, 0, c_grass_dark, 80);
  // Red & Yellow Flowers
  const flowerColors = [0xf44336ff, 0xffeb3bff, 0xe91e63ff];
  for (let i = 0; i < 5; i++) {
    const fx = 4 + Math.floor(Math.random() * 24) + 5 * 32;
    const fy = 4 + Math.floor(Math.random() * 24);
    const color = flowerColors[i % 3];
    tileset.setPixelColor(color, fx, fy);
    tileset.setPixelColor(0xffffffff, fx - 1, fy);
    tileset.setPixelColor(0xffffffff, fx + 1, fy);
    tileset.setPixelColor(0xffffffff, fx, fy - 1);
    tileset.setPixelColor(0xffffffff, fx, fy + 1);
  }

  // Tile 0,1 & 1,1 & 0,2 & 1,2: Big Tree (IDs 9, 10, 17, 18)
  // Let's build a nice tree spanning 2x3 or 2x2.
  // We'll make a 2x2 tree:
  // Top-Left Tree (ID 9 - index col 0, row 1)
  fillTile(0, 1, c_grass);
  // Tree leaves top-left
  for (let y = 10; y < 32; y++) {
    for (let x = 12; x < 32; x++) {
      tileset.setPixelColor(c_leaf, x, 32 + y);
      if (Math.random() > 0.3) tileset.setPixelColor(c_leaf_light, x - 2, 32 + y - 2);
    }
  }

  // Top-Right Tree (ID 10 - index col 1, row 1)
  fillTile(1, 1, c_grass);
  // Tree leaves top-right
  for (let y = 10; y < 32; y++) {
    for (let x = 0; x < 20; x++) {
      tileset.setPixelColor(c_leaf, 32 + x, 32 + y);
      if (Math.random() > 0.3) tileset.setPixelColor(c_leaf_light, 32 + x + 2, 32 + y - 2);
    }
  }

  // Bottom-Left Tree with Trunk (ID 17 - index col 0, row 2)
  fillTile(0, 2, c_grass);
  // Leaves
  for (let y = 0; y < 16; y++) {
    for (let x = 12; x < 32; x++) {
      tileset.setPixelColor(c_leaf, x, 64 + y);
    }
  }
  // Trunk left part
  for (let y = 12; y < 32; y++) {
    for (let x = 24; x < 32; x++) {
      tileset.setPixelColor(c_wood, x, 64 + y);
    }
  }

  // Bottom-Right Tree with Trunk (ID 18 - index col 1, row 2)
  fillTile(1, 2, c_grass);
  // Leaves
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 20; x++) {
      tileset.setPixelColor(c_leaf, 32 + x, 64 + y);
    }
  }
  // Trunk right part
  for (let y = 12; y < 32; y++) {
    for (let x = 0; x < 8; x++) {
      tileset.setPixelColor(c_wood, 32 + x, 64 + y);
    }
  }

  // Tile 2,1: Rock Obstacle (ID 11)
  fillTile(2, 1, c_grass);
  // Draw a big rock
  const rx = 2 * 32;
  const ry = 1 * 32;
  for (let y = 6; y < 28; y++) {
    for (let x = 6; x < 28; x++) {
      // Circle-ish shape
      const dx = x - 16;
      const dy = y - 16;
      if (dx * dx + dy * dy < 120) {
        tileset.setPixelColor(c_rock, rx + x, ry + y);
        if (dx + dy > 4) {
          tileset.setPixelColor(c_rock_dark, rx + x, ry + y);
        }
      }
    }
  }

  // Tile 3,1: Wooden Sign (ID 12)
  fillTile(3, 1, c_grass);
  const sx = 3 * 32;
  const sy = 1 * 32;
  // Sign board (from X=4 to 28, Y=6 to 18)
  for (let y = 6; y < 18; y++) {
    for (let x = 4; x < 28; x++) {
      tileset.setPixelColor(c_wood, sx + x, sy + y);
      if (x === 4 || y === 6) tileset.setPixelColor(0x9d5d36ff, sx + x, sy + y); // Border highlight
      if (x === 27 || y === 17) tileset.setPixelColor(0x422211ff, sx + x, sy + y); // Border shadow
    }
  }
  // Wooden post (X=14 to 17, Y=18 to 31)
  for (let y = 18; y < 31; y++) {
    for (let x = 14; x < 18; x++) {
      tileset.setPixelColor(c_wood, sx + x, sy + y);
    }
  }

  // Tile 4,1: Fence Obstacle (ID 13)
  fillTile(4, 1, c_grass);
  const fx = 4 * 32;
  const fy = 1 * 32;
  // Draw a wooden fence crossing horizontally
  // Post 1 (left)
  for (let y = 4; y < 28; y++) {
    for (let x = 4; x < 8; x++) {
      tileset.setPixelColor(c_wood, fx + x, fy + y);
    }
  }
  // Post 2 (right)
  for (let y = 4; y < 28; y++) {
    for (let x = 24; x < 28; x++) {
      tileset.setPixelColor(c_wood, fx + x, fy + y);
    }
  }
  // Horizontal rails
  for (let x = 4; x < 28; x++) {
    for (let y = 8; y < 12; y++) {
      tileset.setPixelColor(c_wood, fx + x, fy + y);
    }
    for (let y = 18; y < 22; y++) {
      tileset.setPixelColor(c_wood, fx + x, fy + y);
    }
  }

  // Tile 5,1: Brick Wall (ID 14)
  fillTile(5, 1, c_rock);
  const wx = 5 * 32;
  const wy = 1 * 32;
  // Bricks lines
  for (let y = 0; y < 32; y += 8) {
    for (let x = 0; x < 32; x++) {
      tileset.setPixelColor(c_rock_dark, wx + x, wy + y);
    }
  }
  for (let y = 0; y < 32; y += 8) {
    const shift = (y / 8) % 2 === 0 ? 0 : 8;
    for (let x = shift; x < 32; x += 16) {
      for (let h = 1; h < 8; h++) {
        tileset.setPixelColor(c_rock_dark, wx + x, wy + y + h);
      }
    }
  }

  // Tile 6,0: Invisible / Collision indicator (ID 7)
  // Let's make it a semi-transparent red during dev or fully transparent in-game.
  // Let's draw it as transparent, but with a tiny red dot so we know it exists.
  fillTile(6, 0, 0x00000000);

  await tileset.write(path.join(tilesetsDir, 'RPG Nature Tileset.png'));
  console.log("Saved RPG Nature Tileset.png");
}

run().catch(err => {
  console.error("Error generating assets:", err);
  process.exit(1);
});
