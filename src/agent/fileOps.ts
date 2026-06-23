// src/agent/fileOps.ts
import { writeFileSync, unlinkSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import chalk from "chalk";
import type { GeneratedFile } from "../pipeline/types.js";
import type { InteractionSession } from "../ui/prompts.js";

export async function applyFile(
  projectDir: string,
  file: GeneratedFile,
  session: InteractionSession
): Promise<void> {
  const fullPath = join(projectDir, file.path);

  const accepted = await session.confirmWrite(file);
  if (!accepted) {
    console.log(chalk.yellow(`Skipped: ${file.path}`));
    return;
  }

  const dir = dirname(fullPath);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }

  writeFileSync(fullPath, file.content, "utf-8");
  console.log(chalk.green(`Written: ${file.path}`));
}

export async function removeFile(
  projectDir: string,
  path: string,
  session: InteractionSession
): Promise<void> {
  const fullPath = join(projectDir, path);

  const shouldRemove = await session.confirmRemove(path);
  if (shouldRemove && existsSync(fullPath)) {
    unlinkSync(fullPath);
    console.log(chalk.green(`Removed: ${path}`));
  } else {
    console.log(chalk.gray(`Kept: ${path}`));
  }
}
