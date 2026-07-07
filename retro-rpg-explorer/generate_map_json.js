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

const mapWidth = 60;
const mapHeight = 60;
const numTiles = mapWidth * mapHeight;

// Initialize layers
// 0 means no tile
const layerGround = Array(numTiles).fill(1); // Default to grass (GID 1)
const layerPath = Array(numTiles).fill(0);
const layerWater = Array(numTiles).fill(0);
const layerDecoration = Array(numTiles).fill(0);
const layerCollision = Array(numTiles).fill(0);
const layerAbovePlayer = Array(numTiles).fill(0);

// Helper to get index
function getIdx(x, y) {
  return y * mapWidth + x;
}

// 1. GENERATE WATER (LAKES AND RIVER)
// Lake 1 (top-left-ish, 8x8 circle)
const lake1X = 15;
const lake1Y = 15;
const lake1Rad = 6;
for (let y = 0; y < mapHeight; y++) {
  for (let x = 0; x < mapWidth; x++) {
    const dx = x - lake1X;
    const dy = y - lake1Y;
    if (dx * dx + dy * dy < lake1Rad * lake1Rad) {
      layerWater[getIdx(x, y)] = 5; // Water tile
      layerCollision[getIdx(x, y)] = 7; // Solid Collision tile
    }
  }
}

// Lake 2 (bottom-right-ish, 10x8 ellipse)
const lake2X = 42;
const lake2Y = 40;
const lake2RadX = 8;
const lake2RadY = 6;
for (let y = 0; y < mapHeight; y++) {
  for (let x = 0; x < mapWidth; x++) {
    const dx = (x - lake2X) / lake2RadX;
    const dy = (y - lake2Y) / lake2RadY;
    if (dx * dx + dy * dy < 1.0) {
      layerWater[getIdx(x, y)] = 5;
      layerCollision[getIdx(x, y)] = 7;
    }
  }
}

// River winding from top (X=30) to bottom (X=30 with sine wave)
for (let y = 0; y < mapHeight; y++) {
  // Sine wave river offset
  const riverX = Math.floor(30 + Math.sin(y / 4) * 6);
  const riverWidth = 4;
  for (let x = riverX - Math.floor(riverWidth/2); x <= riverX + Math.floor(riverWidth/2); x++) {
    if (x >= 0 && x < mapWidth) {
      layerWater[getIdx(x, y)] = 5;
      layerCollision[getIdx(x, y)] = 7;
    }
  }
}

// 2. GENERATE BRIDGES / PATHS OVER RIVER
// Let's create two crossing points over the river (Y=18 and Y=45)
// At crossing points, we place Paths (ID 4) and clear water/collisions
const bridgeY1 = 18;
const bridgeY2 = 45;

for (let y = 0; y < mapHeight; y++) {
  if (y === bridgeY1 || y === bridgeY1 + 1 || y === bridgeY2 || y === bridgeY2 + 1) {
    const riverX = Math.floor(30 + Math.sin(y / 4) * 6);
    const riverWidth = 4;
    for (let x = riverX - Math.floor(riverWidth/2); x <= riverX + Math.floor(riverWidth/2); x++) {
      if (x >= 0 && x < mapWidth) {
        layerWater[getIdx(x, y)] = 0; // Remove water
        layerCollision[getIdx(x, y)] = 0; // Remove collision for walking
        layerPath[getIdx(x, y)] = 4; // Gravel Path GID
      }
    }
  }
}

// 3. GENERATE ROADS/PATHS
// Main horizontal path crossing the bridge at Y=18
for (let x = 2; x < mapWidth - 2; x++) {
  layerPath[getIdx(x, bridgeY1)] = 4;
  layerPath[getIdx(x, bridgeY1 + 1)] = 4;
}

// Main vertical path on the left (X=10) and right (X=50) connecting down
for (let y = 5; y < mapHeight - 5; y++) {
  // Left path
  layerPath[getIdx(10, y)] = 4;
  layerPath[getIdx(11, y)] = 4;
  // Right path
  layerPath[getIdx(50, y)] = 4;
  layerPath[getIdx(51, y)] = 4;
}

// Connect right path to the bridge at Y=45
for (let x = 11; x < 50; x++) {
  layerPath[getIdx(x, bridgeY2)] = 4;
  layerPath[getIdx(x, bridgeY2 + 1)] = 4;
}

// Sand shores around lakes
for (let y = 1; y < mapHeight - 1; y++) {
  for (let x = 1; x < mapWidth - 1; x++) {
    const idx = getIdx(x, y);
    if (layerWater[idx] === 0) {
      // Check if adjacent to water
      let adjWater = false;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (layerWater[getIdx(x + dx, y + dy)] === 5) {
            adjWater = true;
          }
        }
      }
      if (adjWater) {
        layerGround[idx] = 3; // Sand shore GID 3
      }
    }
  }
}

// 4. GENERATE TREES (FORESTS)
// Place trees in clumps in the top-left, top-right, and bottom-left quadrants
// A tree occupies 2x2 grid. We place it at (tx, ty):
// Tree top-left GID: 9, top-right GID: 10 (layerAbovePlayer)
// Tree bottom-left GID: 17, bottom-right GID: 18 (layerDecoration + layerCollision)
function placeTree(tx, ty) {
  if (tx <= 1 || tx >= mapWidth - 2 || ty <= 1 || ty >= mapHeight - 2) return;

  // Ensure no overlap with paths, water, or bridges
  for (let dy = -1; dy <= 2; dy++) {
    for (let dx = -1; dx <= 2; dx++) {
      const idx = getIdx(tx + dx, ty + dy);
      if (layerWater[idx] !== 0 || layerPath[idx] !== 0) return;
      if (layerDecoration[idx] !== 0) return; // Already occupied
    }
  }

  // Row 1: AbovePlayer
  layerAbovePlayer[getIdx(tx, ty)] = 9;
  layerAbovePlayer[getIdx(tx + 1, ty)] = 10;

  // Row 2: Decoration + Collision
  layerDecoration[getIdx(tx, ty + 1)] = 17;
  layerDecoration[getIdx(tx + 1, ty + 1)] = 18;

  // Add collision for tree trunk (Decoration layer is block solid)
  layerCollision[getIdx(tx, ty + 1)] = 7;
  layerCollision[getIdx(tx + 1, ty + 1)] = 7;
}

// Forest 1 (Top Left, X=2 to 20, Y=2 to 10)
for (let y = 2; y < 10; y += 3) {
  for (let x = 2; x < 20; x += 3) {
    if (Math.random() > 0.15) {
      placeTree(x + Math.floor(Math.random() * 2), y + Math.floor(Math.random() * 2));
    }
  }
}

// Forest 2 (Top Right, X=36 to 56, Y=2 to 12)
for (let y = 2; y < 12; y += 3) {
  for (let x = 36; x < 56; x += 3) {
    if (Math.random() > 0.15) {
      placeTree(x + Math.floor(Math.random() * 2), y + Math.floor(Math.random() * 2));
    }
  }
}

// Forest 3 (Bottom Left, X=2 to 24, Y=30 to 54)
for (let y = 30; y < 54; y += 4) {
  for (let x = 2; x < 24; x += 4) {
    if (Math.random() > 0.2) {
      placeTree(x + Math.floor(Math.random() * 2), y + Math.floor(Math.random() * 2));
    }
  }
}

// 5. DECORATIONS (ROCKS, SIGNS, FENCES, FLOWERS)
// Place rock obstacles (GID 11) and collision (GID 7)
for (let i = 0; i < 40; i++) {
  const rx = 2 + Math.floor(Math.random() * (mapWidth - 4));
  const ry = 2 + Math.floor(Math.random() * (mapHeight - 4));
  const idx = getIdx(rx, ry);
  if (layerWater[idx] === 0 && layerPath[idx] === 0 && layerDecoration[idx] === 0) {
    layerDecoration[idx] = 11; // Rock
    layerCollision[idx] = 7; // Solid collision
  }
}

// Place wooden fences (GID 13) near lakes or bridges
for (let y = 4; y < mapHeight - 4; y++) {
  const x = Math.floor(30 + Math.sin(y / 4) * 6);
  // Place fence posts 3 spaces left and right of the river, except near bridges
  if (Math.abs(y - bridgeY1) > 2 && Math.abs(y - bridgeY2) > 2) {
    const leftFenceX = x - 3;
    const rightFenceX = x + 3;
    if (leftFenceX >= 0 && leftFenceX < mapWidth && layerDecoration[getIdx(leftFenceX, y)] === 0) {
      layerDecoration[getIdx(leftFenceX, y)] = 13;
      layerCollision[getIdx(leftFenceX, y)] = 7;
    }
    if (rightFenceX >= 0 && rightFenceX < mapWidth && layerDecoration[getIdx(rightFenceX, y)] === 0) {
      layerDecoration[getIdx(rightFenceX, y)] = 13;
      layerCollision[getIdx(rightFenceX, y)] = 7;
    }
  }
}

// Place Wooden Signs (GID 12) next to intersections
const signLocations = [
  { x: 12, y: 17 },
  { x: 49, y: 17 },
  { x: 12, y: 44 },
  { x: 49, y: 44 }
];
signLocations.forEach(loc => {
  const idx = getIdx(loc.x, loc.y);
  if (layerWater[idx] === 0) {
    layerDecoration[idx] = 12; // Sign GID
    layerCollision[idx] = 7; // Solid Collision
  }
});

// Place flowers (GID 6) randomly on grass (layerGround GID 1)
for (let y = 0; y < mapHeight; y++) {
  for (let x = 0; x < mapWidth; x++) {
    const idx = getIdx(x, y);
    if (layerGround[idx] === 1 && layerWater[idx] === 0 && layerPath[idx] === 0 && layerDecoration[idx] === 0) {
      if (Math.random() < 0.12) {
        layerDecoration[idx] = 6; // Flower tile
      }
    }
  }
}

// Create the Tiled JSON object
const worldJSON = {
  compressionlevel: -1,
  height: mapHeight,
  infinite: false,
  layers: [
    {
      data: layerGround,
      height: mapHeight,
      id: 1,
      name: "Ground",
      opacity: 1,
      type: "tilelayer",
      visible: true,
      width: mapWidth,
      x: 0,
      y: 0
    },
    {
      data: layerPath,
      height: mapHeight,
      id: 2,
      name: "Path",
      opacity: 1,
      type: "tilelayer",
      visible: true,
      width: mapWidth,
      x: 0,
      y: 0
    },
    {
      data: layerWater,
      height: mapHeight,
      id: 3,
      name: "Water",
      opacity: 1,
      type: "tilelayer",
      visible: true,
      width: mapWidth,
      x: 0,
      y: 0
    },
    {
      data: layerDecoration,
      height: mapHeight,
      id: 4,
      name: "Decoration",
      opacity: 1,
      type: "tilelayer",
      visible: true,
      width: mapWidth,
      x: 0,
      y: 0
    },
    {
      data: layerCollision,
      height: mapHeight,
      id: 5,
      name: "Collision",
      opacity: 0, // invisible layer
      type: "tilelayer",
      visible: true,
      width: mapWidth,
      x: 0,
      y: 0
    },
    {
      data: layerAbovePlayer,
      height: mapHeight,
      id: 6,
      name: "AbovePlayer",
      opacity: 1,
      type: "tilelayer",
      visible: true,
      width: mapWidth,
      x: 0,
      y: 0
    }
  ],
  nextlayerid: 7,
  nextobjectid: 1,
  orientation: "orthogonal",
  renderorder: "right-down",
  tiledversion: "1.8.2",
  tileheight: 32,
  tilesets: [
    {
      columns: 8,
      firstgid: 1,
      image: "../tilesets/RPG Nature Tileset.png",
      imageheight: 256,
      imagewidth: 256,
      margin: 0,
      name: "RPG Nature Tileset",
      spacing: 0,
      tilecount: 64,
      tileheight: 32,
      tilewidth: 32
    }
  ],
  tilewidth: 32,
  type: "map",
  version: "1.8",
  width: mapWidth
};

const mapPath = './maps/world.json';
ensureDirectoryExistence(path.join(mapPath));
fs.writeFileSync(mapPath, JSON.stringify(worldJSON, null, 2));
console.log("Saved world.json map successfully!");
