import { InteriorBase } from './InteriorBase';
import Dungeon from '@mikewesthad/dungeon';
import * as Phaser from 'phaser';

export class InteriorBridge extends InteriorBase {
  private walls!: Phaser.Physics.Arcade.StaticGroup;
  private decorators!: Phaser.Physics.Arcade.StaticGroup;

  constructor() {
    super('InteriorBridge');
    this.title = 'Ponte dos Noiados';
    this.subtitle = 'ESC pra sair | Night Shift Sandbox (Pixel Art HD)';
  }

  preload() {
    this.load.spritesheet('tiles-floor-wall', '/assets/tilesets/floors_walls.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('tiles-furniture1', '/assets/tilesets/furniture_1.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('tiles-smallitems', '/assets/tilesets/small_items.png', { frameWidth: 16, frameHeight: 16 });
  }

  create() {
    super.create();

    const dungeon = new Dungeon({
      width: 50,
      height: 37,
      doorPadding: 2,
      rooms: {
        width: { min: 7, max: 15, onlyOdd: true },
        height: { min: 7, max: 15, onlyOdd: true },
        maxRooms: 12
      }
    });

    this.walls = this.physics.add.staticGroup();
    this.decorators = this.physics.add.staticGroup();
    const TILE_SIZE = 16;

    for (let y = 0; y < dungeon.height; y++) {
      for (let x = 0; x < dungeon.width; x++) {
        // @mikewesthad/dungeon ENUM: EMPTY=0, WALL=1, FLOOR=2, DOOR=3
        const tile = dungeon.tiles[y][x];

        if (tile === 0 || tile === 1) { // Paredes e vazio exterior
          const w = this.add.sprite(x * TILE_SIZE + 8, y * TILE_SIZE + 8, 'tiles-floor-wall', 18); // Tile 18 costuma ser parede solida
          w.setDepth(2);
          this.walls.add(w);
        } else if (tile === 2 || tile === 3) { // Chão ou Porta
          const floorIndex = Phaser.Math.Between(0, 5) === 0 ? 5 : 4; // Tile 4 e 5 chão generico de madeira/pedra
          const f = this.add.sprite(x * TILE_SIZE + 8, y * TILE_SIZE + 8, 'tiles-floor-wall', floorIndex);
          f.setDepth(0);
        }
      }
    }

    // Gerar algumas decorações dentro das salas
    dungeon.rooms.forEach(room => {
      // Baús e mesas aleatórias usando os outros spritesheets
      if (Phaser.Math.Between(0, 1) === 0) {
        const d = this.add.sprite((room.centerX) * TILE_SIZE + 8, (room.centerY) * TILE_SIZE + 8, 'tiles-furniture1', 20); // Tile mesa
        d.setDepth(1);
        this.decorators.add(d);
      }
    });

    this.player.setDepth(10);
    this.physics.add.collider(this.player, this.walls);
    this.physics.add.collider(this.player, this.decorators);

    if (dungeon.rooms.length > 0) {
      const room = dungeon.rooms[0];
      this.player.setPosition(
        room.centerX * TILE_SIZE + 8,
        room.centerY * TILE_SIZE + 8
      );
    }
  }
}