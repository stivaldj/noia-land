import * as Phaser from 'phaser';
import { ensureTextures } from '../assets/textures';

export class InteriorBase extends Phaser.Scene {
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  escKey!: Phaser.Input.Keyboard.Key;
  player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;

  title = 'Interior';
  subtitle = 'ESC pra sair';

  constructor(key: string) {
    super(key);
  }

  create() {
    ensureTextures(this);
    this.add.rectangle(400, 300, 800, 600, 0x111111);
    this.add.tileSprite(0, 0, 800, 600, 'floorTile').setOrigin(0).setAlpha(0.85);

    this.add.text(16, 16, `${this.title}\n${this.subtitle}`, {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#ffffff',
    }).setDepth(50);

    this.player = this.physics.add.sprite(400, 450, 'player8');
    this.player.setCollideWorldBounds(true);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

    this.physics.world.setBounds(0, 0, 800, 600);
  }

  update() {
    const speed = 180;
    this.player.setVelocity(0);
    if (this.cursors.left?.isDown) this.player.setVelocityX(-speed);
    else if (this.cursors.right?.isDown) this.player.setVelocityX(speed);
    if (this.cursors.up?.isDown) this.player.setVelocityY(-speed);
    else if (this.cursors.down?.isDown) this.player.setVelocityY(speed);

    if (Phaser.Input.Keyboard.JustDown(this.escKey)) {
      this.scene.start('Overworld');
    }
  }
}

