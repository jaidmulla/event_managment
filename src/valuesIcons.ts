const ICONS: Record<string, string> = {
  'purpose & principles': '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.500l-2 5-5 2 2-5z"/>',
  'our vision': '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.500 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.500"/>',
  'our mission': '<path d="M5 21V4"/><path d="M5 4h13l-3 4 3 4H5"/>',
  'strategic clarity': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  'execution discipline': '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 13l2 2 4-4"/>',
  'elevated taste': '<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 9l3 11 3-11-3-5z"/>',
  'long-term growth': '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
};

const toUrl = (body: string) =>
  'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#C2620F" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>'
  );

function applyIcons() {
  document.querySelectorAll<HTMLImageElement>('#values img').forEach((img) => {
    let box = img.parentElement;
    while (box) {
      const text = (box.textContent ?? '').toLowerCase();
      const found = Object.keys(ICONS).filter((title) => text.includes(title));
      if (found.length) {
        const url = toUrl(ICONS[found[0]]);
        if (found.length === 1 && img.getAttribute('src') !== url) {
          img.removeAttribute('srcset');
          img.src = url;
          img.style.filter = 'none';
        }
        return;
      }
      box = box.parentElement;
    }
  });
}

new MutationObserver(applyIcons).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
applyIcons();

function alignValueHeadings() {
  document.querySelectorAll<HTMLElement>('#values *').forEach((el) => {
    const title = (el.textContent ?? '').trim().toLowerCase();
    if (title !== 'our vision' && title !== 'our mission') return;
    let row = el.parentElement;
    while (row && !row.querySelector('img')) row = row.parentElement;
    if (row && row.querySelectorAll('img').length === 1) row.dataset.iconRow = '';
  });
}

new MutationObserver(alignValueHeadings).observe(document.body, { childList: true, subtree: true });
alignValueHeadings();

function pinValueHeadings() {
  const set = (el: HTMLElement, styles: Record<string, string>) =>
    Object.entries(styles).forEach(([name, value]) => el.style.setProperty(name, value, 'important'));

  document.querySelectorAll<HTMLElement>('#values :is(h2, h3, h4, h5)').forEach((heading) => {
    const title = (heading.textContent ?? '').trim().toLowerCase();
    if (title !== 'our vision' && title !== 'our mission') return;
    let el: HTMLElement | null = heading;
    while (el && !el.querySelector('img')) {
      set(el, { 'text-align': 'left', 'justify-self': 'start', 'justify-content': 'flex-start', flex: '0 0 auto', width: 'auto', margin: '0', padding: '0' });
      el = el.parentElement;
    }
    if (!el || el.querySelectorAll('img').length !== 1) return;
    set(el, { 'justify-content': 'flex-start', 'column-gap': '16px', 'grid-template-columns': 'auto minmax(0, 1fr)', 'text-align': 'left' });
  });
}

new MutationObserver(pinValueHeadings).observe(document.body, { childList: true, subtree: true });
pinValueHeadings();
