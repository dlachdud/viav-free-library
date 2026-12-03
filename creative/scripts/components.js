export async function loadData(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Data load failed (${response.status})`);
  return response.json();
}

export function imageFrame(src, alt, { eager = false } = {}) {
  const frame = document.createElement('span');
  frame.className = 'image-frame';
  const fallback = document.createElement('span');
  fallback.className = 'image-placeholder';
  fallback.textContent = '이미지 준비 중';
  if (src) {
    const image = new Image();
    image.alt = alt;
    image.decoding = 'async';
    image.loading = eager ? 'eager' : 'lazy';
    image.addEventListener('error', () => image.remove());
    image.src = src;
    frame.append(image);
  }
  frame.append(fallback);
  return frame;
}

export function downloadText(text, filename) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
