// src/pipeline/swaggerLoader.ts
import { readFileSync } from "node:fs";
import { extname } from "node:path";
import YAML from "yaml";

export interface LoadedSwagger {
  raw: string;
  parsed: unknown;
}

export function loadSwagger(path: string): LoadedSwagger {
  const content = readFileSync(path, "utf-8");
  const ext = extname(path).toLowerCase();

  let parsed: unknown;
  if (ext === ".yml" || ext === ".yaml") {
    parsed = YAML.parse(content);
  } else {
    parsed = JSON.parse(content);
  }

  return { raw: content, parsed };
}

/**
 * Build a compact summary of the API surface so we don't blow the token budget.
 * Sends paths, methods, operationIds and schema names to the LLM.
 */
export function summarizeSwagger(parsed: any): string {
  const lines: string[] = [];

  if (parsed?.info?.title) lines.push(`API: ${parsed.info.title}`);

  const paths = parsed?.paths ?? {};
  for (const [route, methods] of Object.entries<any>(paths)) {
    for (const [method, op] of Object.entries<any>(methods)) {
      if (typeof op !== "object") continue;
      const id = op.operationId ? ` (${op.operationId})` : "";
      const summary = op.summary ? ` - ${op.summary}` : "";
      lines.push(`${method.toUpperCase()} ${route}${id}${summary}`);
    }
  }

  const schemas =
    parsed?.components?.schemas ?? parsed?.definitions ?? {};
  const schemaNames = Object.keys(schemas);
  if (schemaNames.length) {
    lines.push("", "Schemas: " + schemaNames.join(", "));
  }

  return lines.join("\n");
}
ز