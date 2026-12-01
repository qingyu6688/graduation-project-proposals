export type ProjectSection = 'overview' | 'report' | 'functions';

export type PageRoute =
  | { kind: 'home' }
  | { kind: 'project'; id: number | null }
  | { kind: 'document'; id: string }
  | { kind: 'resource'; view: 'downloads' | 'feedback' };
