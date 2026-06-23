// src/pipeline/types.ts
export interface ProjectSpec {
  business: string;
  swagger?: string;
}

export interface ProjectUnderstanding {
  summary: string;
  entities: string[];
  features: string[];
  apiEndpoints: { method: string; path: string; description: string }[];
}

export interface Task {
  id: string;
  title: string;
  description: string;
  type: "scaffold" | "page" | "component" | "api-client" | "config" | "other";
  dependsOn: string[];
}

export interface Plan {
  tasks: Task[];
}

export interface GeneratedFile {
  path: string;
  content: string;
  reason: string;
}
