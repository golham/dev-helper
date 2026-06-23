// src/pipeline/generators.ts
import type { LLMClient } from "../llm/client.js";
import type { Task, GeneratedFile, ProjectUnderstanding } from "./types.js";

const CODE_GENERATION_SYSTEM = `تو یک توسعه‌دهنده ارشد Next.js هستی که با TypeScript، shadcn، react-query و react-multi-date-picker کار می‌کنی.

قوانین الزامی:
- از App Router استفاده کن (نه pages)
- تمام فایل‌ها TypeScript باشند
- از shadcn components استفاده کن (فرض کن قبلاً init شده)
- برای data fetching از @tanstack/react-query استفاده کن
- برای تمام inputهای تاریخ و فیلترهای تاریخ از react-multi-date-picker استفاده کن
- کد کامل و production-ready بنویس
- از Server Components و Client Components به درستی استفاده کن

خروجی را فقط به صورت JSON با این ساختار بده:
{
  "files": [
    {
      "path": "src/app/...",
      "content": "کد کامل فایل",
      "reason": "توضیح کوتاه چرا این فایل لازم است"
    }
  ]
}`;

export async function generateTaskFiles(
  llm: LLMClient,
  task: Task,
  understanding: ProjectUnderstanding
): Promise<GeneratedFile[]> {
  const userPrompt = `
# Task
${task.title}
${task.description}

# Project Understanding
${JSON.stringify(understanding, null, 2)}

# Instructions
این task را با فایل‌های کامل و آماده اجرا پیاده‌سازی کن.
اگر نیاز به shadcn component جدید هست، فرض کن دستور add آن قبلاً اجرا شده.
`;

  const result = await llm.completeJSON<{ files: GeneratedFile[] }>(
    CODE_GENERATION_SYSTEM,
    userPrompt
  );

  return result.files;
}
