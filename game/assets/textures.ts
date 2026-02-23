import * as Phaser from "phaser";

/**
 * Gera todas as texturas do jogo.
 * Chamar no create() de qualquer cena:
 *
 *   ensureTextures(this);
 */
export function ensureTextures(scene: Phaser.Scene) {
  if (!scene.textures.exists("noiaGrass")) {
    createNoiaGrass(scene);
  }

  if (!scene.textures.exists("floorTile")) {
    createInteriorFloor(scene);
  }

  if (!scene.textures.exists("player8")) {
    createPlayer(scene);
  }

  if (!scene.textures.exists("portalTile")) {
    createPortal(scene);
  }

  // --- MANTENDO DEPENDÊNCIAS DO OVERWORLD ---

  if (!scene.textures.exists('noiaRoad')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x8d6e63, 1); g.fillRect(0, 0, 32, 32);
    g.fillStyle(0x7a5b52, 1); g.fillRect(0, 0, 16, 16); g.fillRect(16, 16, 16, 16);
    g.fillStyle(0x5d4037, 1); g.fillRect(6, 10, 3, 2); g.fillRect(20, 22, 2, 3); g.fillRect(14, 16, 2, 2);
    g.generateTexture('noiaRoad', 32, 32);
    g.destroy();
  }

  if (!scene.textures.exists('noiaPlaza')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xcfd8dc, 1); g.fillRect(0, 0, 160, 140);
    g.lineStyle(2, 0x90a4ae, 1); g.strokeRect(1, 1, 158, 138);
    g.fillStyle(0xb0bec5, 1);
    for (let y = 10; y < 140; y += 16) for (let x = 10; x < 160; x += 16) g.fillRect(x, y, 2, 2);
    g.generateTexture('noiaPlaza', 160, 140);
    g.destroy();
  }

  if (!scene.textures.exists('noiaSign')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xd7a86e, 1); g.fillRect(0, 0, 80, 26);
    g.lineStyle(2, 0x8d6e63, 1); g.strokeRect(1, 1, 78, 24);
    g.fillStyle(0x8d6e63, 1); g.fillRect(36, 26, 8, 10);
    g.generateTexture('noiaSign', 80, 36);
    g.destroy();
  }

  if (!scene.textures.exists('noiaTree')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x2e7d32, 1); g.fillRect(4, 4, 24, 20);
    g.fillStyle(0x1b5e20, 1); g.fillRect(8, 8, 16, 16);
    g.fillStyle(0x6d4c41, 1); g.fillRect(14, 24, 4, 12);
    g.generateTexture('noiaTree', 32, 40);
    g.destroy();
  }

  if (!scene.textures.exists('npcWorker')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x111111, 1); g.fillRect(0, 0, 16, 16);
    g.fillStyle(0xf0c040, 1); g.fillRect(5, 3, 6, 6);
    g.fillStyle(0xffd000, 1); g.fillRect(4, 2, 8, 3);
    g.fillStyle(0x00b4d8, 1); g.fillRect(6, 9, 4, 6);
    g.fillStyle(0x000000, 1); g.fillRect(7, 5, 1, 1);
    g.generateTexture('npcWorker', 16, 16);
    g.destroy();
  }

  if (!scene.textures.exists('npcOfficer')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x111111, 1); g.fillRect(0, 0, 16, 16);
    g.fillStyle(0xf0c040, 1); g.fillRect(5, 3, 6, 6);
    g.fillStyle(0x1d4ed8, 1); g.fillRect(4, 2, 8, 3);
    g.fillStyle(0x0ea5e9, 1); g.fillRect(6, 9, 4, 6);
    g.fillStyle(0x000000, 1); g.fillRect(7, 5, 1, 1);
    g.generateTexture('npcOfficer', 16, 16);
    g.destroy();
  }

  // --- OVERWORLD BUILDINGS (DEPRECATED: Now handled by load.spritesheet in Overworld) ---
  // Apenas garantimos a stub function caso algo antigo dependa delas:
  ['buildingTownHall', 'buildingPolice', 'buildingFactory', 'buildingBridge', 'buildingDojo'].forEach(key => {
    if (!scene.textures.exists(key)) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x000000, 0); g.fillRect(0, 0, 1, 1);
      g.generateTexture(key, 1, 1);
      g.destroy();
    }
  });

  if (!scene.textures.exists('wallTile')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x374151, 1); g.fillRect(0, 0, 16, 16);
    g.lineStyle(1, 0x1f2937, 1); g.strokeRect(0, 0, 16, 16);
    g.generateTexture('wallTile', 16, 16);
    g.destroy();
  }
}

/* ============================================================
   NOIA GRASS — CHÃO ORGÂNICO 32x32 (produto-level)
============================================================ */

function createNoiaGrass(scene: Phaser.Scene) {
  const size = 32;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  // --- BASE ---
  g.fillStyle(0x0b1f14, 1); // verde escuro base
  g.fillRect(0, 0, size, size);

  // --- VARIAÇÃO TONAL SUAVE (manchas grandes) ---
  for (let i = 0; i < 8; i++) {
    const color = Phaser.Display.Color.GetColor(
      Phaser.Math.Between(8, 18),
      Phaser.Math.Between(35, 55),
      Phaser.Math.Between(20, 35)
    );
    g.fillStyle(color, 0.25);
    g.fillEllipse(
      Phaser.Math.Between(0, size),
      Phaser.Math.Between(0, size),
      Phaser.Math.Between(10, 18),
      Phaser.Math.Between(10, 18)
    );
  }

  // --- RUÍDO GRANULAR (micro detalhe) ---
  for (let i = 0; i < 180; i++) {
    const color = Phaser.Display.Color.GetColor(
      Phaser.Math.Between(10, 40),
      Phaser.Math.Between(40, 80),
      Phaser.Math.Between(20, 50)
    );
    g.fillStyle(color, Phaser.Math.FloatBetween(0.08, 0.18));
    g.fillRect(
      Phaser.Math.Between(0, size),
      Phaser.Math.Between(0, size),
      1,
      1
    );
  }

  // --- MANCHAS DE TERRA ---
  for (let i = 0; i < 6; i++) {
    g.fillStyle(0x3a2a14, Phaser.Math.FloatBetween(0.2, 0.35));
    g.fillEllipse(
      Phaser.Math.Between(0, size),
      Phaser.Math.Between(0, size),
      Phaser.Math.Between(4, 10),
      Phaser.Math.Between(4, 10)
    );
  }

  // --- TRILHAS SUAVES DIAGONAIS (bem discretas) ---
  g.lineStyle(1, 0x1c3f2a, 0.18);
  for (let i = -32; i < 64; i += 6) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i + 16, 32);
    g.strokePath();
  }

  // --- PEDRINHAS ---
  for (let i = 0; i < 12; i++) {
    g.fillStyle(0x1a3a2c, Phaser.Math.FloatBetween(0.4, 0.6));
    g.fillRect(
      Phaser.Math.Between(0, size),
      Phaser.Math.Between(0, size),
      Phaser.Math.Between(1, 2),
      Phaser.Math.Between(1, 2)
    );
  }

  // --- SOMBRA DE BORDA SUAVE (dá profundidade) ---
  g.fillStyle(0x000000, 0.15);
  g.fillRect(0, 0, size, 2);
  g.fillRect(0, 0, 2, size);

  g.generateTexture("noiaGrass", size, size);
  g.destroy();
}

/* ============================================================
   INTERIOR FLOOR (escuro industrial)
============================================================ */

function createInteriorFloor(scene: Phaser.Scene) {
  const size = 32;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  g.fillStyle(0x1a1a22, 1);
  g.fillRect(0, 0, size, size);

  g.fillStyle(0x222232, 1);
  g.fillRect(0, 0, size / 2, size / 2);
  g.fillRect(size / 2, size / 2, size / 2, size / 2);

  g.lineStyle(1, 0x2f2f45, 0.4);
  g.strokeRect(0, 0, size, size);

  g.generateTexture("floorTile", size, size);
  g.destroy();
}

/* ============================================================
   PLAYER
============================================================ */

function createPlayer(scene: Phaser.Scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  g.fillStyle(0x111111, 1);
  g.fillRect(0, 0, 16, 16);

  g.fillStyle(0xf0c040, 1);
  g.fillRect(5, 2, 6, 6);

  g.fillStyle(0x7b2cbf, 1);
  g.fillRect(6, 8, 4, 6);

  g.fillStyle(0x000000, 1);
  g.fillRect(7, 4, 1, 1);

  g.generateTexture("player8", 16, 16);
  g.destroy();
}

/* ============================================================
   PORTAL TILE
============================================================ */

function createPortal(scene: Phaser.Scene) {
  const size = 24;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  g.fillStyle(0x4c00ff, 0.9);
  g.fillRect(0, 0, size, size);

  g.fillStyle(0xffffff, 0.15);
  g.fillEllipse(size / 2, size / 2, 14, 14);

  g.lineStyle(2, 0xffffff, 0.6);
  g.strokeRect(0, 0, size, size);

  g.generateTexture("portalTile", size, size);
  g.destroy();
}

