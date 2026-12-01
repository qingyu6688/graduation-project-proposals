import type { DocumentContent } from '../types/document';

const loaders = import.meta.glob<DocumentContent>('../data/documents/*.json', { import: 'default' });

export async function loadDocument(id: string): Promise<DocumentContent> {
  const loader = loaders[`../data/documents/${id}.json`];
  if (!loader) throw new Error('未找到这份资料，请返回目录重新选择。');
  return loader();
}
