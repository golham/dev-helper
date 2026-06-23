// src/config/config.ts
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

export interface DevHelperConfig {
  baseURL: string;
  apiKey: string;
  model: string;
}

const CONFIG_FILE = ".dev-helper.json";

export function loadConfig(cwd: string = process.cwd()): DevHelperConfig {
  let fileConfig: Partial<DevHelperConfig> = {};
  const path = join(cwd, CONFIG_FILE);

  if (existsSync(path)) {
    try {
      fileConfig = JSON.parse(readFileSync(path, "utf-8"));
    } catch {
      throw new Error(`Invalid ${CONFIG_FILE} (broken JSON).`);
    }
  }

  const config: DevHelperConfig = {
    baseURL: process.env.AVALAI_BASE_URL ?? fileConfig.baseURL ?? "https://api.avalai.ir/v1",
    apiKey: process.env.AVALAI_API_KEY ?? fileConfig.apiKey ?? "",
    model: process.env.DEV_HELPER_MODEL ?? fileConfig.model ?? "gpt-5.4",
  };

  if (!config.apiKey) {
    throw new Error(
      "API key not found. Set AVALAI_API_KEY env var or add it to .dev-helper.json"
    );
  }

  return config;
}
