import { downloadText, imageFrame } from './components.js';
import { copyPrompt } from './clipboard.js';
import { DEFAULTS, RATIOS, generatePrompt } from './prompt-engine.js';

const byId = id => document.getElementById(id);
const filterNames = ['all', 'soft', 'natural', 'dramatic', 'warm', 'cool', 'creative'];
const ratioLabels = ['9:16 · 릴스/스토리', '4:5 · 피드', '1:1 · 정사각형', '16:9 · 가로형', 'ORIGINAL · 원본'];
const storageKey = 'viav-lighting-v1';

function initLighting(styles, resolveImage) {
  if (!Array.isArray(styles) || !styles.length) throw new Error('No lighting styles');
  const state = { ...DEFAULTS };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (styles.some(style => style.id === saved?.id)) state.id = saved.id;
    if (RATIOS.includes(saved?.ratio)) state.ratio = saved.ratio;
    if (['ko','en'].includes(saved?.language)) state.language = saved.language;
    if (['basic','pro'].includes(saved?.type)) state.type = saved.type;
  } catch { /* Private and embedded browsers may disable storage. */ }
  const masterPath = 'assets/images/lighting/00_master.webp';
  const textarea = byId('prompt');
  const grid = byId('light-grid');
  const search = byId('search');
  let category = 'all';
  let selected = styles.find(style => style.id === state.id) || styles[0];
  let previewRevision = 0;
  let copyTimer;
  const canLoad = new Map();
  function available(path) {
    const url = resolveImage(path);
    if (!url) return Promise.resolve(false);
    if (!canLoad.has(url)) {
      canLoad.set(url, new Promise(resolve => {
        const image = new Image();
        image.onload = () => resolve(true);
        image.onerror = () => resolve(false);
        image.src = url;
      }));
    }
    return canLoad.get(url);
  }

  for (const [index, ratio] of RATIOS.entries()) {
    const label = document.createElement('label');
    const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'ratio', value: ratio });
    const text = document.createElement('span');
    text.textContent = ratioLabels[index];
    label.append(input, text);
    byId('ratios').append(label);
  }

  for (const name of filterNames) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.category = name;
    button.textContent = name.toUpperCase();
    button.setAttribute('aria-pressed', String(name === category));
    button.addEventListener('click', () => {
      category = name;
      renderGallery();
    });
    byId('filters').append(button);
  }

  function showFeedback(message = '') {
    byId('copy-status').textContent = message;
    const mobileButton = byId('mobile-copy');
    mobileButton.textContent = message === '프롬프트를 복사했어요.' ? '복사 완료' : '프롬프트 복사';
    clearTimeout(copyTimer);
    if (message === '프롬프트를 복사했어요.') {
      copyTimer = setTimeout(() => { mobileButton.textContent = '프롬프트 복사'; }, 2200);
    }
  }

  function refreshPrompt() {
    textarea.value = generatePrompt(selected, state);
    textarea.lang = state.language;
    for (const input of document.querySelectorAll('.builder input[type="radio"]')) {
      input.checked = state[input.name] === input.value;
    }
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* Optional setting storage. */ }
    showFeedback();
  }

  function markSelection() {
    for (const button of grid.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.style === selected.id));
    }
  }

  function renderGallery() {
    for (const button of byId('filters').children) {
      button.setAttribute('aria-pressed', String(button.dataset.category === category));
    }
    const normalize = text => text.toLocaleLowerCase().replace(/\s+/g, '');
    const query = normalize(search.value);
    const results = styles.filter(style =>
      (category === 'all' || style.categories.includes(category)) &&
      [style.englishName, style.koreanName, style.number].some(value => normalize(value).includes(query))
    );
    grid.replaceChildren();
    for (const style of results) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'light-card';
      button.dataset.style = style.id;
      const meta = document.createElement('span');
      meta.className = 'card-meta';
      meta.textContent = style.number;
      const check = document.createElement('span');
      check.className = 'check';
      check.setAttribute('aria-hidden', 'true');
      check.textContent = '✓';
      const name = document.createElement('strong');
      name.lang = 'en';
      name.textContent = style.englishName;
      const ko = document.createElement('small');
      ko.textContent = style.koreanName;
      const desc = document.createElement('span');
      desc.className = 'light-description';
      desc.textContent = style.shortDescriptionKo;
      button.append(imageFrame(resolveImage(style.imagePath), style.imageAlt), check, meta, name, ko, desc);
      button.addEventListener('click', () => choose(style));
      grid.append(button);
    }
    markSelection();
    byId('no-results').hidden = Boolean(results.length);
    byId('results-count').textContent = `조명 ${results.length}개` + (results.some(item => item.id === selected.id) ? '' : ` · 선택 유지: ${selected.koreanName}`);
  }

  function showPreview(original) {
    byId('preview-frame').replaceChildren(imageFrame(
      resolveImage(original ? masterPath : selected.imagePath),
      original ? 'WAY To YOU 캔들과 성냥병 원본 사진' : selected.imageAlt,
      { eager: true },
    ));
    byId('show-master').setAttribute('aria-pressed', String(original));
    byId('show-result').setAttribute('aria-pressed', String(!original));
  }

  async function updateComparison(style) {
    const revision = ++previewRevision;
    const note = byId('compare-note');
    byId('show-master').disabled = true;
    byId('show-result').disabled = true;
    note.textContent = '비교 사진 확인 중';
    showPreview(false);
    const [result, master] = await Promise.all([available(style.imagePath), available(masterPath)]);
    if (revision !== previewRevision) return;
    byId('show-master').disabled = !(result && master);
    byId('show-result').disabled = !(result && master);
    note.textContent = result && master ? '' : '원본 또는 조명 이미지가 준비되면 비교할 수 있어요.';
  }

  function choose(style) {
    selected = style;
    state.id = style.id;
    byId('selected-title').textContent = style.englishName;
    byId('selected-title').lang = 'en';
    byId('selected-name').textContent = `${style.number} · ${style.koreanName}`;
    byId('mobile-selected').textContent = `${style.number} ${style.koreanName}`;
    byId('mobile-selected').setAttribute('aria-label', `${style.koreanName} 프롬프트 설정`);
    byId('selected-description').textContent = style.detailedPromptKo;
    byId('industries').replaceChildren(...style.recommendedIndustries.map(industry => {
      const item = document.createElement('li');
      item.textContent = industry;
      return item;
    }));
    markSelection();
    updateComparison(style);
    refreshPrompt();
  }

  search.addEventListener('input', renderGallery);
  byId('show-result').addEventListener('click', () => showPreview(false));
  byId('show-master').addEventListener('click', () => showPreview(true));
  for (const input of document.querySelectorAll('.builder input[type="radio"]')) {
    input.addEventListener('change', () => {
      state[input.name] = input.value;
      refreshPrompt();
    });
  }
  textarea.addEventListener('input', () => showFeedback());
  const copy = async () => {
    if (!textarea.value.trim()) {
      textarea.focus();
      showFeedback('복사할 프롬프트를 적어주세요.');
      return;
    }
    if (await copyPrompt(textarea)) showFeedback('프롬프트를 복사했어요.');
    else showFeedback('텍스트를 선택했어요. 기기의 복사 메뉴를 사용하세요.');
  };
  byId('copy').addEventListener('click', copy);
  byId('mobile-copy').addEventListener('click', copy);
  byId('download').addEventListener('click', () => downloadText(textarea.value, `VIAV_${selected.number}_${selected.slug}_${state.language}.txt`));
  byId('reset').addEventListener('click', () => {
    Object.assign(state, DEFAULTS);
    category = 'all';
    search.value = '';
    choose(styles.find(style => style.id === state.id) || styles[0]);
    renderGallery();
  });

  choose(selected);
  renderGallery();
  byId('lighting-workspace').hidden = false;
}

export async function startLighting(loader, resolveImage) {
  try {
    initLighting(await loader(), resolveImage);
  } catch {
    byId('data-error').hidden = false;
  }
  byId('retry').addEventListener('click', () => location.reload());
}

