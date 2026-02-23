import * as Phaser from 'phaser';

export class HUDPanel {
  visible = false;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Rectangle;
  title: Phaser.GameObjects.Text;
  lines: Phaser.GameObjects.Text[] = [];

  constructor(scene: Phaser.Scene) {
    this.bg = scene.add.rectangle(400, 300, 720, 520, 0x000000, 0.75).setDepth(200);
    this.title = scene.add.text(80, 60, 'Nóia HUD', {
      fontFamily: 'monospace',
      fontSize: '18px',
      color: '#ffffff',
    }).setDepth(201);

    this.container = scene.add.container(0, 0, [this.bg, this.title]).setDepth(200);
    this.container.setVisible(false);

    for (let i = 0; i < 14; i++) {
      const t = scene.add.text(80, 100 + i * 26, '', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#d1d5db',
      }).setDepth(201);
      this.lines.push(t);
      this.container.add(t);
    }
  }

  setLines(lines: string[]) {
    for (let i = 0; i < this.lines.length; i++) {
      this.lines[i].setText(lines[i] ?? '');
    }
  }

  toggle() {
    this.visible = !this.visible;
    this.container.setVisible(this.visible);
  }

  hide() {
    this.visible = false;
    this.container.setVisible(false);
  }
}

