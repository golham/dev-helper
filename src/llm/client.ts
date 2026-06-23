// src/llm/client.ts
import OpenAI from "openai";
import type { DevHelperConfig } from "../config/config.js";

export class LLMClient {
  private client: OpenAI;
  private model: string;

  constructor(config: DevHelperConfig) {
    this.client = new OpenAI({
      baseURL: config.baseURL,
      apiKey: config.apiKey,
    });
    this.model = config.model;
  }

  async complete(system: string, user: string): Promise<string> {
    const res = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    });
    return res.choices[0]?.message?.content ?? "";
  }

  /** خروجی را به صورت JSON می‌گیرد و parse می‌کند */
  async completeJSON<T>(system: string, user: string): Promise<T> {
    const res = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      response_format: { type: "json_object" },
    });
    const content = res.choices[0]?.message?.content ?? "{}";
    return JSON.parse(content) as T;
  }
}
