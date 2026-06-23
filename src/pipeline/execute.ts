// src/pipeline/execute.ts
import ora from "ora";
import chalk from "chalk";
import type { LLMClient } from "../llm/client.js";
import type { Plan, ProjectUnderstanding, Task } from "./types.js";
import { InteractionSession } from "../ui/prompts.js";
import { applyFile } from "../agent/fileOps.js";
import { generateTaskFiles } from "./generators.js";
import { BASE_TEMPLATES } from "./templates.js";

export async function execute(
  llm: LLMClient,
  plan: Plan,
  understanding: ProjectUnderstanding,
  projectDir: string
): Promise<void> {
  const session = new InteractionSession();
  const completed = new Set<string>();

  // Apply base templates first
  console.log(chalk.cyan("\nInstalling base files...\n"));
  for (const template of BASE_TEMPLATES) {
    await applyFile(projectDir, template, session);
  }

  // Execute tasks in dependency order
  const queue = [...plan.tasks];
  const maxRetries = queue.length * 2;
  let retries = 0;

  while (queue.length > 0 && retries < maxRetries) {
    const task = queue.shift()!;

    const ready = task.dependsOn.every((dep) => completed.has(dep));
    if (!ready) {
      queue.push(task);
      retries++;
      continue;
    }

    retries = 0;
    await executeTask(llm, task, understanding, projectDir, session);
    completed.add(task.id);
  }

  if (queue.length > 0) {
    console.log(
      chalk.yellow(`${queue.length} task(s) skipped due to unresolved dependencies`)
    );
  }

  console.log(chalk.green("\nAll tasks executed"));
}

async function executeTask(
  llm: LLMClient,
  task: Task,
  understanding: ProjectUnderstanding,
  projectDir: string,
  session: InteractionSession
): Promise<void> {
  console.log(chalk.cyan(`\nTask: ${task.title}`));
  console.log(chalk.gray(task.description));

  const spinner = ora("Generating files...").start();

  try {
    const files = await generateTaskFiles(llm, task, understanding);
    spinner.succeed(`${files.length} file(s) generated`);

    for (const file of files) {
      await applyFile(projectDir, file, session);
    }
  } catch (err) {
    spinner.fail("Failed to generate or apply files");
    console.error(chalk.red((err as Error).message));
  }
}
