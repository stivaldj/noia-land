import * as Phaser from "phaser";
import { gameConfig } from "./config";
import BootScene from "./scenes/BootScene";

let game: Phaser.Game | null = null;

export function initGame() {
  if (game) return game;
  gameConfig.scene = [BootScene];
  game = new Phaser.Game(gameConfig);
  return game;
}
