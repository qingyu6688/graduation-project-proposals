export interface DocumentInfo {
  id: string;
  title: string;
  path: string;
  aliases: string[];
  project?: number;
  kind?: string;
}

export interface DocumentContent extends DocumentInfo {
  markdown: string;
  legacy?: Record<string, string>;
}

export interface DocumentHeading {
  id: string;
  title: string;
  depth: number;
}

export type ResolvedLink = { kind: 'internal'; href: string } | { kind: 'reference'; address: string };

export type ArchiveProgress = (completed: number, total: number) => void;

export type ProjectDocumentKind = 'report' | 'functions';
export type ProjectDownloadType = 'both' | ProjectDocumentKind;

export interface ProjectDownloadOption {
  type: ProjectDownloadType;
  label: string;
  kinds: readonly ProjectDocumentKind[];
}

export interface ProjectDownload {
  busy: boolean;
  failed: boolean;
  message: string;
  download: (ids: readonly number[], type?: ProjectDownloadType) => Promise<void>;
}
