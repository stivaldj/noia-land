import * as Phaser from 'phaser';

export type RoutePoint = { x: number; y: number };
export type NPCState = 'idle' | 'working' | 'patrolling';

export class RoutedNPC {
  sprite: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  label: Phaser.GameObjects.Text;
  route: RoutePoint[];
  routeIndex = 0;
  state: NPCState = 'patrolling';
  nextWorkAt = 0;
  workUntil = 0;

  constructor(params: {
    scene: Phaser.Scene;
    x: number; y: number;
    texture: string;
    name: string;
    route: RoutePoint[];
  }) {
    const { scene, x, y, texture, name, route } = params;
    this.sprite = scene.physics.add.sprite(x, y, texture);
    this.sprite.setCollideWorldBounds(true);
    this.sprite.setDepth(6);
    this.label = scene.add.text(x - 22, y - 28, name, {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#ffffff',
    }).setDepth(50);
    this.route = route;
    this.nextWorkAt = scene.time.now + 2000;
  }

  tick(scene: Phaser.Scene) {
    const now = scene.time.now;
    this.label.setPosition(this.sprite.x - 22, this.sprite.y - 28);

    if (this.state === 'working') {
      this.sprite.setVelocity(0);
      this.sprite.x += Math.sin(now / 40) * 0.3;
      if (now >= this.workUntil) {
        this.state = 'patrolling';
        this.sprite.setTint(0xffffff);
        this.nextWorkAt = now + 4000;
      }
      return;
    }

    if (now >= this.nextWorkAt) {
      this.state = 'working';
      this.sprite.setTint(0xff4d6d);
      this.workUntil = now + 1800;
      return;
    }

    const t = this.route[this.routeIndex];
    const dx = t.x - this.sprite.x;
    const dy = t.y - this.sprite.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const speed = 80;

    if (dist < 6) {
      this.routeIndex = (this.routeIndex + 1) % this.route.length;
      this.sprite.setVelocity(0);
    } else {
      this.sprite.setVelocity((dx / dist) * speed, (dy / dist) * speed);
    }
  }
}

