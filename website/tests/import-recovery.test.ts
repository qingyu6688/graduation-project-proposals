import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { reloadAfterImportFailure } from '../src/utils/importRecovery';
import { pageHref } from '../src/utils/navigation';
import { readPageRoute } from '../src/utils/routes';

const importError = new TypeError('Failed to fetch dynamically imported module: https://example.test/assets/DocumentReader-old.js');

function createBrowser(): { navigator: { onLine: boolean }; location: { pathname: string; href: string; reload: ReturnType<typeof vi.fn> }; sessionStorage: { getItem: ReturnType<typeof vi.fn>; setItem: ReturnType<typeof vi.fn> } } {
  const stored = new Map<string, string>();
  return {
    navigator: { onLine: true },
    location: { pathname: '/graduation-project-proposals/', href: '?compare=5%2C7%2C18%2C96&document=report-001&page=2#三研究目标', reload: vi.fn() },
    sessionStorage: {
      getItem: vi.fn((key: string): string | null => stored.get(key) ?? null),
      setItem: vi.fn((key: string, value: string): void => { stored.set(key, value); }),
    },
  };
}

describe('页面资源加载失败恢复', () => {
  beforeEach(() => { vi.spyOn(Date, 'now').mockReturnValue(1_000_000); });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it('失效资源触发一次原地址刷新，保留对比、资料、页码和章节', () => {
    const browser = createBrowser();
    const href = browser.location.href;
    vi.stubGlobal('window', browser);
    expect(reloadAfterImportFailure(importError)).toBe(true);
    expect(browser.location.reload).toHaveBeenCalledOnce();
    expect(browser.location.href).toBe(href);
    expect(browser.sessionStorage.setItem).toHaveBeenCalledOnce();
  });

  it('跨页面重新初始化后仍限制60秒内最多自动刷新一次', () => {
    const browser = createBrowser();
    vi.stubGlobal('window', browser);
    expect(reloadAfterImportFailure(importError)).toBe(true);
    vi.stubGlobal('window', { ...createBrowser(), sessionStorage: browser.sessionStorage });
    expect(reloadAfterImportFailure(importError)).toBe(false);
    vi.mocked(Date.now).mockReturnValue(1_060_000);
    expect(reloadAfterImportFailure(importError)).toBe(true);
  });

  it('兼容Firefox、Safari和样式资源的加载失败', () => {
    for (const message of ['error loading dynamically imported module', 'Importing a module script failed.', 'Unable to preload CSS for /assets/reader.css']) {
      vi.stubGlobal('window', createBrowser());
      expect(reloadAfterImportFailure(new TypeError(message))).toBe(true);
    }
  });

  it('离线、普通运行错误和不存在的资料交回原有错误界面', () => {
    const browser = createBrowser();
    vi.stubGlobal('window', browser);
    for (const error of [new Error('未找到这份资料'), new TypeError('读取字段失败'), null, '网络错误']) {
      expect(reloadAfterImportFailure(error)).toBe(false);
    }
    browser.navigator.onLine = false;
    expect(reloadAfterImportFailure(importError)).toBe(false);
    expect(browser.location.reload).not.toHaveBeenCalled();
    expect(browser.sessionStorage.setItem).not.toHaveBeenCalled();
  });

  it('会话存储读取或写入受限时不自动刷新，避免失去循环保护', () => {
    for (const operation of ['getItem', 'setItem'] as const) {
      const browser = createBrowser();
      browser.sessionStorage[operation].mockImplementation((): never => { throw new Error('浏览器禁止存储'); });
      vi.stubGlobal('window', browser);
      expect(reloadAfterImportFailure(importError)).toBe(false);
      expect(browser.location.reload).not.toHaveBeenCalled();
    }
  });

  it('损坏或未来时间的标记不会永久阻止恢复', () => {
    for (const value of ['无法解析', '2000000']) {
      const browser = createBrowser();
      browser.sessionStorage.getItem.mockReturnValue(value);
      vi.stubGlobal('window', browser);
      expect(reloadAfterImportFailure(importError)).toBe(true);
    }
  });

  it('资料说明入口在4题对比和目录筛选下仍指向001报告', () => {
    const href = pageHref('?document=report-001', '?compare=5%2C7%2C18%2C96&backend=Python&page=2#resources');
    expect(readPageRoute(href)).toEqual({ kind: 'document', id: 'report-001' });
    expect(new URLSearchParams(href).get('compare')).toBe('5,7,18,96');
    expect(new URLSearchParams(href).get('backend')).toBe('Python');
    expect(new URLSearchParams(href).get('page')).toBe('2');
    expect(href).not.toContain('#resources');
  });
});
