import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create(): void {
    this.add
      .text(480, 230, 'Browser RPG', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '48px',
        color: '#e2e8f0',
      })
      .setOrigin(0.5);

    this.add
      .text(480, 300, 'Phaser is ready. Gameplay comes next.', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '22px',
        color: '#94a3b8',
      })
      .setOrigin(0.5);
  }
}
