import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';

export interface GameRuntime {
  destroy(): void;
}

export function mountGame(parent: HTMLElement): GameRuntime {
  let game: Phaser.Game | undefined;
  // StrictMode can clean up before this frame; do not boot a discarded runtime.
  const frame = requestAnimationFrame(() => {
    game = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      width: 960,
      height: 540,
      backgroundColor: '#1e293b',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [BootScene],
    });
  });

  let destroyed = false;
  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelAnimationFrame(frame);
      if (game) {
        // Remove the canvas now; Phaser releases its systems on the next frame.
        game.canvas.remove();
        game.destroy(true);
      }
    },
  };
}
