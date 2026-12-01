import { useEffect, useRef, useState } from 'react';
import type { ProjectDownload } from '../types/document';
import { normalizeProjectIds } from '../utils/catalog';
import { createProjectArchive, saveFile } from '../utils/download';
import { documentVersion } from '../utils/documents';

export function useProjectDownload(): ProjectDownload {
  const [state, setState] = useState({ busy: false, failed: false, message: '' });
  const request = useRef<symbol | null>(null);
  useEffect(() => (): void => { request.current = null; }, []);
  const download = async (ids: readonly number[]): Promise<void> => {
    const selected = normalizeProjectIds(ids);
    if (request.current || !selected.length) return;
    const current = Symbol();
    request.current = current;
    setState({ busy: true, failed: false, message: `正在准备${selected.length}个项目的资料…` });
    try {
      const bytes = await createProjectArchive(selected, (completed, total): void => {
        if (request.current === current) setState({ busy: true, failed: false, message: `正在整理资料 ${completed} / ${total}` });
      });
      if (request.current !== current) return;
      saveFile(bytes, `毕设收藏资料-${selected.length}题-v${documentVersion}.zip`, 'application/zip');
      setState({ busy: false, failed: false, message: `已生成${selected.length}个项目的开题报告和完整功能清单，请在浏览器下载列表中查看。` });
    } catch {
      if (request.current === current) setState({ busy: false, failed: true, message: '资料打包或下载未完成，请检查网络后重新点击“批量下载资料”。' });
    } finally {
      // 失败后仍在返回的读取结果，以及离开页面后的任务，不再更新当前状态。
      if (request.current === current) request.current = null;
    }
  };
  return { ...state, download };
}
