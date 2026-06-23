// src/pipeline/plan.ts
import type { LLMClient } from "../llm/client.js";
import type { Plan, ProjectUnderstanding } from "./types.js";

const SYSTEM = `بر اساس درک پروژه، یک پلن اجرایی برای ساخت یک اپ Next.js (آخرین نسخه) با shadcn بساز.
نکات الزامی:
- از react-query برای data fetching استفاده شود.
- از react-multi-date-picker برای تمام ورودی‌های تاریخ و فیلترها استفاده شود.
- اسکلت اولیه با دستور رسمی create-next-app و shadcn init ساخته می‌شود (taskی از نوع scaffold).
خروجی فقط JSON با این ساختار:
{
  "tasks": [
    { "id": string, "title": string, "description": string,
      "type": "scaffold"|"page"|"component"|"api-client"|"config"|"other",
      "dependsOn": string[] }
  ]
}`;

export async function plan(
  llm: LLMClient,
  understanding: ProjectUnderstanding
): Promise<Plan> {
  return llm.completeJSON<Plan>(SYSTEM, JSON.stringify(understanding));
}
