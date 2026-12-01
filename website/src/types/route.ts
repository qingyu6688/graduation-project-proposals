export type ProjectSection = 'overview' | 'report' | 'functions';

export type PageRoute =
  | { kind: 'home' }
  | { kind: 'project'; id: number | null }
  | { kind: 'document'; id: string }
  | { kind: 'collection'; view: 'favorites' | 'compare' }
  | { kind: 'resource'; view: 'downloads' | 'feedback' };
