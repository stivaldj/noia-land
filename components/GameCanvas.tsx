"use client";

import { useEffect, useRef } from "react";

export default function GameCanvas() {
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    (async () => {
      const { initGame } = await import("@/game");
      initGame();
    })();
  }, []);

  return <div id="game-container" />;
}
