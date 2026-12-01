import { strToU8, zipSync } from 'fflate';
import { loadDocument } from '../api/documents';
import { documents } from './documents';
import type { DocumentContent } from '../types/document';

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

export async function createDocumentArchive(onProgress: (completed: number, total: number) => void): Promise<Uint8Array<ArrayBuffer>> {
  const files: Record<string, Uint8Array> = {};
  let completed = 0;
  const batchSize = 12;
  for (let offset = 0; offset < documents.length; offset += batchSize) {
    await Promise.all(documents.slice(offset, offset + batchSize).map(async (item): Promise<void> => {
      const content = await loadDocument(item.id);
      files[content.path] = strToU8(content.markdown);
      Object.entries(content.legacy ?? {}).forEach(([path, markdown]) => { files[path] = strToU8(markdown); });
      completed += 1;
      onProgress(completed, documents.length);
    }));
  }
  return new Uint8Array(zipSync(files));
}
