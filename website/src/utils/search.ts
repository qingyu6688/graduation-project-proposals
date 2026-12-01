import type { Project } from '../types/catalog';

const TECHNOLOGY_NAMES = [
  ['typescript', 'ts'], ['python', 'py'], ['node.js', 'node', 'nodejs'], ['go', 'golang'],
  ['react', 'reactjs', 'react.js'], ['vue', 'vuejs', 'vue.js', 'vue3'], ['pyside6', 'pyside'],
  ['ruoyi', 'ruoyi-plus', 'ruoyiplus', 'ruoyi-vue-plus', '若依', '若依plus'], ['java'], ['rust'],
];
const TECHNOLOGY_ALIASES = new Map(TECHNOLOGY_NAMES.flatMap(([name, ...aliases]) =>
  [name, ...aliases].map((alias) => [alias, name] as const)));
const PRIMARY_TECHNOLOGIES = new Set(['python', 'node.js', 'go', 'react', 'vue', 'pyside6', 'java', 'rust']);

function normalizeSearch(value: string): string {
  return value.normalize('NFKC').toLowerCase();
}

export function createProjectMatcher(query: string): (project: Project) => boolean {
  const words = normalizeSearch(query).trim().split(/\s+/).filter(Boolean);
  if (!words.length) return (): boolean => true;
  return (project): boolean => {
    const content = normalizeSearch([String(project.id).padStart(3, '0'), project.title, project.problem,
      project.category, project.backendLabel, project.frontendLabel, ...project.modules].join(' '));
    const primary = new Set([normalizeSearch(project.backend), normalizeSearch(project.frontend)]);
    const labels = normalizeSearch(`${project.backendLabel} ${project.frontendLabel}`);
    const tokens = new Set((labels.match(/[a-z][a-z0-9]*(?:\.[a-z][a-z0-9]*)*|若依/g) ?? [])
      .map((token) => TECHNOLOGY_ALIASES.get(token) ?? token));
    return words.every((word) => {
      const technology = TECHNOLOGY_ALIASES.get(word);
      if (!technology) return content.includes(word);
      // 推荐技术以结构化字段为准，避免框架名称或普通单词误命中。
      return PRIMARY_TECHNOLOGIES.has(technology) ? primary.has(technology) : tokens.has(technology);
    });
  };
}
