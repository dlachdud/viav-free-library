import { imageFrame, loadData } from './components.js';

const list = document.querySelector('#tool-list');
try {
  const tools = await loadData(new URL('../data/tools.json', import.meta.url));
  for (const tool of tools) {
    const card = document.createElement(tool.status === 'available' ? 'a' : 'article');
    card.className = `tool-card ${tool.status}`;
    if (card instanceof HTMLAnchorElement) card.href = tool.route;
    card.append(imageFrame(tool.coverImage, 'VIAV 캔들 제품 사진'));
    const meta = document.createElement('div');
    meta.className = 'card-meta';
    meta.innerHTML = `<span>VOL. ${tool.volume} / ${tool.category.toUpperCase()}</span><span class="state">${tool.status === 'available' ? 'FREE' : 'COMING SOON'}</span>`;
    const title = document.createElement('h3');
    title.textContent = tool.title;
    const desc = document.createElement('p');
    desc.textContent = tool.description;
    card.append(meta, title, desc);
    list.append(card);
  }
} catch {
  document.querySelector('#library-error').hidden = false;
}
