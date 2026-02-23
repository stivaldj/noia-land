import * as Phaser from 'phaser';
import { ensureTextures } from '../assets/textures';
import { RoutedNPC } from '../systems/npcSystem';
import { HUDPanel } from '../systems/uiSystem';
import { RuntimeClient } from '../systems/taskClient';

export class OverworldScene extends Phaser.Scene {
  player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  enterKey!: Phaser.Input.Keyboard.Key;
  tabKey!: Phaser.Input.Keyboard.Key;

  hintText!: Phaser.GameObjects.Text;

  // Doors
  doorTownHall!: Phaser.GameObjects.Zone;
  doorPolice!: Phaser.GameObjects.Zone;
  doorFactory!: Phaser.GameObjects.Zone;
  doorDojo!: Phaser.GameObjects.Zone;
  doorBridge!: Phaser.GameObjects.Zone;

  // NPCs
  ze!: RoutedNPC;
  officer!: RoutedNPC;

  // HUD + runtime
  hud!: HUDPanel;
  client = new RuntimeClient();
  eventLog: string[] = [];

  constructor() {
    super('Overworld');
  }

  preload() {
    this.load.spritesheet('town-ext', '/assets/tilesets/exterior/town.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('town-objs', '/assets/tilesets/exterior/objects.png', { frameWidth: 16, frameHeight: 16 });
  }

  create() {
    ensureTextures(this);

    // base grass (premium grass generated via textures.ts)
    this.add.tileSprite(0, 0, 800, 600, 'noiaGrass').setOrigin(0);

    // roads cross (using standard road for now)
    this.add.tileSprite(0, 280, 800, 64, 'noiaRoad').setOrigin(0);
    this.add.tileSprite(368, 0, 64, 600, 'noiaRoad').setOrigin(0);

    // plaza center (premium stones)
    for (let py = 150; py < 280; py += 32) {
      for (let px = 300; px < 500; px += 32) {
        this.add.image(px + 16, py + 16, 'noiaPlaza').setDepth(1).setScale(0.2); // use scaled plaza temporarily
      }
    }

    // sign
    this.add.image(120, 120, 'noiaSign').setDepth(5);
    this.add.text(88, 112, 'Nóia Land', { fontFamily: 'monospace', fontSize: '10px', color: '#000000' }).setDepth(6);

    // trees from tileset (16x16 scale 3)
    // Indexes 13/14 are often used for props in 16x16
    this.add.sprite(220, 420, 'town-objs', 13).setDepth(2).setScale(3.5);
    this.add.sprite(680, 140, 'town-objs', 13).setDepth(2).setScale(3.5);
    this.add.sprite(150, 430, 'town-objs', 14).setDepth(2).setScale(3.5); // bush

    // Buildings constructed via solid 16x16 tiles scaled by 2 (32x32 visually)
    const buildHouse = (x: integer, y: integer, signText: string) => {
      const scale = 2;
      const t = 16 * scale; // 32px

      const roofIdx = 88; // solid roof tile (row 3, col 4)
      const wallIdx = 172; // solid wall tile (row 6, col 4)
      const doorIdx = 200; // possible door tile (row 7, col 4)

      // Roof (3x2 tiles)
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          this.add.sprite(x + c * t, y - 32 + r * t, 'town-ext', roofIdx).setScale(scale).setDepth(3);
        }
      }

      // Wall (3x1 tiles)
      for (let c = 0; c < 3; c++) {
        const frame = (c === 1) ? doorIdx : wallIdx;
        this.add.sprite(x + c * t, y - 32 + 2 * t, 'town-ext', frame).setScale(scale).setDepth(3);
      }

      // Floating label
      this.add.text(x + t * 1.5, y - 56, signText, { fontFamily: 'monospace', fontSize: '10px', color: '#ffffff', backgroundColor: '#000000', padding: { x: 2, y: 2 } }).setOrigin(0.5).setDepth(6);
    };

    // Town Hall (Centro superior praça)
    buildHouse(368, 160, 'Prefeitura');
    // Police
    buildHouse(624, 180, 'Zero Trust');
    // Factory
    buildHouse(624, 420, 'Obra');
    // Dojo
    buildHouse(144, 420, 'Dojo');
    // Bridge (Sandbox)
    buildHouse(144, 180, 'Ponte Nolados');

    // doors zones (adjusted for new 96px width houses)
    this.doorTownHall = this.add.zone(416, 176, 40, 20);
    this.doorPolice = this.add.zone(672, 196, 40, 20);
    this.doorFactory = this.add.zone(672, 436, 40, 20);
    this.doorDojo = this.add.zone(192, 436, 40, 20);
    this.doorBridge = this.add.zone(192, 196, 40, 20);

    this.physics.add.existing(this.doorTownHall, true);
    this.physics.add.existing(this.doorPolice, true);
    this.physics.add.existing(this.doorFactory, true);
    this.physics.add.existing(this.doorDojo, true);
    this.physics.add.existing(this.doorBridge, true);

    // player
    this.player = this.physics.add.sprite(120, 320, 'player8');
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(10);

    // overlap all doors
    this.physics.add.overlap(this.player, this.doorTownHall);
    this.physics.add.overlap(this.player, this.doorPolice);
    this.physics.add.overlap(this.player, this.doorFactory);
    this.physics.add.overlap(this.player, this.doorDojo);
    this.physics.add.overlap(this.player, this.doorBridge);

    // controls
    this.cursors = this.input.keyboard.createCursorKeys();
    this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    this.tabKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TAB);

    // hint
    this.hintText = this.add.text(16, 16, '', { fontFamily: 'monospace', fontSize: '14px', color: '#ffffff' })
      .setScrollFactor(0).setDepth(200);

    // HUD
    this.hud = new HUDPanel(this);

    // runtime WS
    this.client.connectWS();
    this.client.onEvent = (msg) => {
      const line = JSON.stringify(msg).trim();
      this.eventLog.unshift(line);
      this.eventLog = this.eventLog.slice(0, 12);
      if (msg.type === 'task.checkpoint') {
        this.addToast(`Checkpoint: ${msg.data.progress}% — segura o chapéu, Nóia Master`);
      }
    };

    // NPCs
    this.ze = new RoutedNPC({
      scene: this,
      x: 520, y: 360,
      texture: 'npcWorker',
      name: 'Zé Pipeline',
      route: [
        { x: 520, y: 360 }, { x: 700, y: 360 }, { x: 700, y: 520 }, { x: 520, y: 520 },
      ],
    });

    this.officer = new RoutedNPC({
      scene: this,
      x: 600, y: 240,
      texture: 'npcOfficer',
      name: 'Capitã Zero Trust',
      route: [
        { x: 600, y: 240 }, { x: 740, y: 240 }, { x: 740, y: 320 }, { x: 600, y: 320 },
      ],
    });

    this.physics.world.setBounds(0, 0, 800, 600);

    // seed runtime on first load (best effort)
    fetch('http://127.0.0.1:7777/seed', { method: 'POST' }).catch(() => {
      this.addToast('Runtime offline. Liga com npm run runtime:dev (ou dev:all).');
    });
  }

  private addToast(text: string) {
    const t = this.add.text(16, 46, text, {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#f9fafb',
      backgroundColor: 'rgba(0,0,0,0.6)',
      padding: { left: 8, right: 8, top: 6, bottom: 6 },
    }).setDepth(999);

    this.time.delayedCall(2400, () => t.destroy());
  }

  update() {
    if (!this.player || !this.player.body) return;

    // movement
    const speed = 180;
    this.player.setVelocity(0);
    if (this.cursors.left?.isDown) this.player.setVelocityX(-speed);
    else if (this.cursors.right?.isDown) this.player.setVelocityX(speed);
    if (this.cursors.up?.isDown) this.player.setVelocityY(-speed);
    else if (this.cursors.down?.isDown) this.player.setVelocityY(speed);

    // HUD toggle
    if (Phaser.Input.Keyboard.JustDown(this.tabKey)) {
      this.hud.toggle();
    }

    // door logic + hint
    const door = this.getNearbyDoor();
    if (door) {
      this.hintText.setText(`ENTER: entrar em ${door.name} | TAB: HUD`);
      if (Phaser.Input.Keyboard.JustDown(this.enterKey)) {
        this.scene.start(door.sceneKey);
        this.hud.hide();
      }
    } else {
      this.hintText.setText('TAB: HUD');
    }

    // tick NPCs
    this.ze.tick(this);
    this.officer.tick(this);

    // update HUD contents
    if (this.hud.visible) {
      const lines = [
        '== Cidade (v1) ==',
        'Nóinha: idle (prefeitura) | Voz: slot',
        'Zé Pipeline: rota + checkpoints (obra)',
        'Capitã Zero Trust: patrulha + gates',
        '',
        '== Atalhos ==',
        'ENTER: entrar (se perto de porta)',
        'TAB: HUD',
        '',
        '== Eventos (runtime) ==',
        ...this.eventLog,
        '',
        '== Ação rápida ==',
        'Crie uma task no runtime:',
        'curl -X POST http://127.0.0.1:7777/tasks/create -H "content-type: application/json" -d "{\"title\":\"Brado: atualizar grafo\",\"description\":\"ingest 2018+\"}"',
      ];
      this.hud.setLines(lines);
    }
  }

  private getNearbyDoor(): null | { name: string; sceneKey: string } {
    if (!this.player || !this.player.body) return null;
    const b = this.player.getBounds();
    const doors = [
      { zone: this.doorTownHall, name: 'Prefeitura', sceneKey: 'InteriorTownHall' },
      { zone: this.doorPolice, name: 'Delegacia', sceneKey: 'InteriorPolice' },
      { zone: this.doorFactory, name: 'Fábrica', sceneKey: 'InteriorFactory' },
      { zone: this.doorDojo, name: 'Dojo', sceneKey: 'InteriorDojo' },
      { zone: this.doorBridge, name: 'Ponte dos Noiados', sceneKey: 'InteriorBridge' },
    ];

    for (const d of doors) {
      if (d.zone && Phaser.Geom.Intersects.RectangleToRectangle(b, (d.zone as Phaser.GameObjects.Zone).getBounds())) {
        return { name: d.name, sceneKey: d.sceneKey };
      }
    }
    return null;
  }
}

