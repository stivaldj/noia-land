"use client";

import { useEffect, useRef } from "react";

export default function Home() {
  const gameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let game: any = null;

    (async () => {
      const PhaserMod = await import("phaser");
      const Scenes = await import("../game/index");

      if (!gameRef.current) return;

      game = new PhaserMod.Game({
        type: PhaserMod.AUTO,
        width: 800,
        height: 600,
        parent: gameRef.current,
        pixelArt: true,
        physics: {
          default: "arcade",
          arcade: { debug: false },
        },
        scene: [
          Scenes.OverworldScene,
          Scenes.InteriorTownHall,
          Scenes.InteriorPolice,
          Scenes.InteriorFactory,
          Scenes.InteriorDojo,
          Scenes.InteriorBridge,
        ],
      });
    })();

    return () => {
      if (game) game.destroy(true);
    };
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      <div ref={gameRef} />
    </div>
  );
}

