import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GamePage } from '../pages/game/GamePage';
import './styles.css';

const root = document.getElementById('root');
if (!root) {
  throw new Error('Missing React root element');
}

createRoot(root).render(
  <StrictMode>
    <GamePage />
  </StrictMode>,
);
