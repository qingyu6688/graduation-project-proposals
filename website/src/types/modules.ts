export interface DesignField { name: string; type: string; rule: string }
export interface FeaturePermission { role: string; access: string }
export interface FeatureTest { name: string; steps: string; expected: string }
export interface FeatureDesign {
  id: string;
  permission: FeaturePermission[];
  validation: string[];
  entry: string;
  data: string;
  tests: FeatureTest[];
}
export interface ModuleDesign {
  storage: string;
  fields: DesignField[];
  note: string;
  features: FeatureDesign[];
}
export interface ModuleFilters { query: string; priority: string; role: string; kind: string; status: string }
export interface FeatureIdentity { id: string; text: string; required: boolean }
export interface ProgressBackup {
  format: 'graduation-project-progress';
  version: 1;
  projectId: number;
  exportedAt: string;
  features: Array<{ id: string; text: string; done: boolean }>;
}
export interface ProgressSnapshot { completed: readonly string[]; temporary: boolean; warning: string }
