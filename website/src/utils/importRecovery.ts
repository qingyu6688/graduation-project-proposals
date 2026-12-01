const RELOAD_INTERVAL_MS = 60_000;
const RELOAD_KEY_PREFIX = 'graduation-project-import-reload:';
const IMPORT_FAILURE = /failed to fetch dynamically imported module|error loading dynamically imported module|importing a module script failed|unable to preload css/i;

export function reloadAfterImportFailure(error: unknown): boolean {
  if (!(error instanceof Error) || !IMPORT_FAILURE.test(error.message) || !window.navigator.onLine) return false;
  try {
    const key = RELOAD_KEY_PREFIX + window.location.pathname;
    const now = Date.now();
    const previous = Number(window.sessionStorage.getItem(key));
    if (previous > 0 && now >= previous && now - previous < RELOAD_INTERVAL_MS) return false;
    // 标记跨刷新保留，避免网络持续失败或旧首页缓存导致循环刷新。
    window.sessionStorage.setItem(key, String(now));
    window.location.reload();
    return true;
  } catch {
    // 无法保存重试标记时交回原有错误界面，让用户决定何时重试。
    return false;
  }
}
