#!/usr/bin/env node
import { Command } from "commander";
import { readFileSync } from "node:fs";
import ora from "ora";
import chalk from "chalk";
import prompts from "prompts";
import { loadConfig } from "./config/config.js";
import { LLMClient } from "./llm/client.js";
import { understand } from "./pipeline/understand.js";
import { plan } from "./pipeline/plan.js";
import { scaffold } from "./pipeline/scaffold.js";
import { execute } from "./pipeline/execute.js";
import { loadSwagger, summarizeSwagger } from "./pipeline/swaggerLoader.js";

const program = new Command();

program
  .name("dev-helper")
  .description("CLI coding agent for building Next.js + shadcn projects")
  .version("0.1.0");

program
  .command("build")
  .description("Build a project from business description and swagger")
  .option("-b, --business <file>", "Business description text file")
  .option("-s, --swagger <file>", "Swagger file (json/yaml)")
  .option("-n, --name <name>", "Project name", "my-app")
  .option("--skip-scaffold", "Skip scaffold step (for testing)")
  .action(async (opts) => {
    try {
      const config = loadConfig();
      const llm = new LLMClient(config);

      // Get business
      let business: string;
      if (opts.business) {
        business = readFileSync(opts.business, "utf-8");
      } else {
        const res = await prompts({
          type: "text",
          name: "v",
          message: "Describe your business:",
        });
        business = res.v;
      }

      const swagger = opts.swagger ? readFileSync(opts.swagger, "utf-8") : undefined;

      // 1. Understand
      const s1 = ora("Understanding project...").start();
      const understanding = await understand(llm, { business, swagger });
      s1.succeed("Project understood");
      console.log(chalk.gray(`Summary: ${understanding.summary}`));
      console.log(chalk.gray(`Entities: ${understanding.entities.join(", ")}`));
      console.log(chalk.gray(`Features: ${understanding.features.join(", ")}`));

      // 2. Plan
      const s2 = ora("Building plan...").start();
      const projectPlan = await plan(llm, understanding);
      s2.succeed(`${projectPlan.tasks.length} tasks identified`);

      projectPlan.tasks.forEach((task, i) => {
        console.log(chalk.gray(`  ${i + 1}. [${task.type}] ${task.title}`));
      });

      // 3. Scaffold
      let projectDir: string;
      if (opts.skipScaffold) {
        projectDir = `${process.cwd()}/${opts.name}`;
        console.log(chalk.yellow("Scaffold skipped"));
      } else {
        const s3 = ora("Scaffolding Next.js + shadcn...").start();
        s3.stop();
        projectDir = await scaffold(opts.name, process.cwd());
        console.log(chalk.green(`Scaffold ready at ${projectDir}`));
      }

      // 4. Execute
      await execute(llm, projectPlan, understanding, projectDir);

      console.log(chalk.green("\nProject built successfully!"));
      console.log(chalk.cyan(`\nTo run:\n  cd ${opts.name}\n  npm run dev`));
    } catch (err) {
      console.error(chalk.red(`Error: ${(err as Error).message}`));
      process.exit(1);
    }
  });

program.parseAsync();
