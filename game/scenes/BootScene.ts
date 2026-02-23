import * as Phaser from "phaser";
export default class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload() {
    this.load.image("grass", "/assets/tiles/grass.png");
    this.load.image("player", "/assets/npcs/player.png");
  }

  create() {
    // Placeholder: troca isso na próxima fase pelo PrivateWorldScene + GlobalHubScene
    for (let x = 0; x < 50; x++) {
      for (let y = 0; y < 40; y++) {
        this.add.image(x * 16, y * 16, "grass").setOrigin(0);
      }
    }
    const p = this.physics.add.sprite(200, 200, "player");
    p.setCollideWorldBounds(true);

    const cursors = this.input.keyboard.createCursorKeys();
    this.events.on("update", () => {
      p.setVelocity(0);
      if (cursors.left?.isDown) p.setVelocityX(-150);
      if (cursors.right?.isDown) p.setVelocityX(150);
      if (cursors.up?.isDown) p.setVelocityY(-150);
      if (cursors.down?.isDown) p.setVelocityY(150);
    });
  }
}
