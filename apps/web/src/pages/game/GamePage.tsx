import type { NavigationLevel } from '@browser-rpg/shared';
import { useEffect, useRef, useState } from 'react';
import { mountGame } from '../../game/mountGame';
import { getHealth } from '../../shared/api/health';

const levels: NavigationLevel[] = ['world', 'location', 'battle'];

export function GamePage() {
  const host = useRef<HTMLDivElement>(null);
  const [health, setHealth] = useState('Connecting to API...');

  useEffect(() => {
    if (!host.current) {
      throw new Error('Missing Phaser host element');
    }
    const runtime = mountGame(host.current);
    return () => runtime.destroy();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    getHealth(controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) {
          setHealth(`API: ${response.status} (${response.service})`);
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error('Health request failed:', error);
        setHealth('API unavailable. Start the server and reload this page.');
      });
    return () => controller.abort();
  }, []);

  return (
    <main>
      <h1>Browser RPG</h1>
      <p>React UI + Phaser runtime. Navigation: {levels.join(' / ')}.</p>
      <p role="status">{health}</p>
      <div className="game-host" ref={host} aria-label="Game canvas" />
    </main>
  );
}
