import { strToU8, zipSync } from 'fflate';
import { loadDocument } from '../api/documents';
import type { ArchiveProgress, DocumentContent, DocumentInfo, ProjectDownloadOption, ProjectDownloadType } from '../types/document';
import { normalizeProjectIds } from './catalog';
import { documents } from './documents';

const ARCHIVE_BATCH_SIZE = 12;

export const PROJECT_DOWNLOAD_OPTIONS: readonly ProjectDownloadOption[] = [
  { type: 'both', label: '开题报告和完整功能清单', kinds: ['report', 'functions'] },
  { type: 'report', label: '开题报告', kinds: ['report'] },
  { type: 'functions', label: '完整功能清单', kinds: ['functions'] },
];

export function getProjectDownloadOption(type: ProjectDownloadType): ProjectDownloadOption {
  const option = PROJECT_DOWNLOAD_OPTIONS.find((item) => item.type === type);
  if (!option) throw new Error('请选择有效的下载资料类型。');
  return option;
}

export function saveFile(content: BlobPart, name: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadMarkdown(content: DocumentContent): void {
  saveFile(content.markdown, content.path.split('/').at(-1) ?? '资料.md', 'text/markdown;charset=utf-8');
}

async function createArchive(items: readonly DocumentInfo[], onProgress: ArchiveProgress, includeLegacy: boolean): Promise<Uint8Array<ArrayBuffer>> {
  const files: Record<string, Uint8Array> = {};
  let completed = 0;
  onProgress(0, items.length);
  for (let offset = 0; offset < items.length; offset += ARCHIVE_BATCH_SIZE) {
    await Promise.all(items.slice(offset, offset + ARCHIVE_BATCH_SIZE).map(async (item): Promise<void> => {
      const content = await loadDocument(item.id);
      files[content.path] = strToU8(content.markdown);
      if (includeLegacy) Object.entries(content.legacy ?? {}).forEach(([path, markdown]) => { files[path] = strToU8(markdown); });
      completed += 1;
      onProgress(completed, items.length);
    }));
  }
  return new Uint8Array(zipSync(files));
}

export function createDocumentArchive(onProgress: ArchiveProgress): Promise<Uint8Array<ArrayBuffer>> {
  return createArchive(documents, onProgress, true);
}

export async function createProjectArchive(ids: readonly number[], onProgress: ArchiveProgress, type: ProjectDownloadType = 'both'): Promise<Uint8Array<ArrayBuffer>> {
  const selected = normalizeProjectIds(ids);
  if (!selected.length) throw new Error('请先勾选需要下载的项目。');
  const option = getProjectDownloadOption(type);
  const items = selected.flatMap((id) => option.kinds.map((kind) => {
    const item = documents.find((document) => document.project === id && document.kind === kind);
    if (!item) throw new Error(`项目${String(id).padStart(3, '0')}的资料暂不可用，请刷新页面后重试。`);
    return item;
  }));
  return createArchive(items, onProgress, false);
}
