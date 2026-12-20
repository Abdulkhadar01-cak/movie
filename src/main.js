import '@fortawesome/fontawesome-free/css/all.min.css';
import '@styles/global.css';

import { CineVaultWorld } from '@world/CineVaultWorld.js';
import { FloatingHud } from '@ui/FloatingHud.js';

const appEl = document.getElementById('app');
appEl.innerHTML = `
  <div id="cinevault-world"></div>
  <div id="hud-layer"></div>
`;

const worldContainer = document.getElementById('cinevault-world');
const hudRoot = document.getElementById('hud-layer');

let hud;

const world = new CineVaultWorld(worldContainer, {
  onStateChange: (state) => {
    hud.render(state);
  },
});

hud = new FloatingHud(hudRoot, world);
hud.render({ mode: 'ENTRANCE' });
