export function pageHref(target: string, search = ''): string {
  const params = new URLSearchParams(search);
  params.delete('document');
  params.delete('view');
  params.delete('project');
  const [query, hash] = target.split('#');
  new URLSearchParams(query).forEach((value, key) => params.set(key, value));
  return `?${params.toString()}${hash ? `#${hash}` : ''}`;
}

export function navigate(href: string): void {
  const url = new URL(href, window.location.href);
  if (url.origin !== window.location.origin) return;
  window.history.replaceState({ ...window.history.state, scrollY: window.scrollY }, '');
  window.history.pushState({ scrollY: 0 }, '', url);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

export function restorePosition(): void {
  if (window.location.hash) {
    let anchor = window.location.hash.slice(1);
    try { anchor = decodeURIComponent(anchor); } catch { /* 无效编码按原始锚点处理。 */ }
    const element = document.getElementById(anchor);
    if (element) { element.scrollIntoView({ behavior: 'instant', block: 'start' }); return; }
  }
  window.scrollTo({ top: Number(window.history.state?.scrollY) || 0, behavior: 'instant' });
}
