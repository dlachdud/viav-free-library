import { loadData } from './components.js';
import { startLighting } from './lighting.js';

startLighting(
  () => loadData(new URL('../data/lighting.json', import.meta.url)),
  path => path ? '../' + path : null,
);
