import type { ProjectModule } from '../types/catalog';

const loaders = import.meta.glob<ProjectModule[]>('../data/modules/*.json', { import: 'default' });

export async function loadModules(id: number): Promise<ProjectModule[]> {
  const loader = loaders[`../data/modules/${String(id).padStart(3, '0')}.json`];
  if (!loader) throw new Error('未找到该选题的功能模块。');
  return loader();
}
