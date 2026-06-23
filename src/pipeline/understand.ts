// src/pipeline/understand.ts
import type { LLMClient } from "../llm/client.js";
import type { ProjectSpec, ProjectUnderstanding } from "./types.js";

const SYSTEM = `تو یک معمار ارشد فرانت‌اند هستی که با Next.js و shadcn کار می‌کنی.
ورودی شامل توضیح بیزینس و (اختیاری) فایل swagger است.
خروجی را فقط به صورت JSON با این ساختار بده:
{
  "summary": string,
  "entities": string[],
  "features": string[],
  "apiEndpoints": [{ "method": string, "path": string, "description": string }]
}`;

export async function understand(
  llm: LLMClient,
  spec: ProjectSpec
): Promise<ProjectUnderstanding> {
  const user = [
    `# Business\n${spec.business}`,
    spec.swagger ? `# Swagger\n${spec.swagger}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  return llm.completeJSON<ProjectUnderstanding>(SYSTEM, user);
}
