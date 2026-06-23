// src/agent/shadcnInstaller.ts
import { runCommand } from "./commandRunner.js";
import chalk from "chalk";

const COMMON_COMPONENTS = [
  "button",
  "input",
  "label",
  "form",
  "card",
  "table",
  "dialog",
  "select",
  "textarea",
  "checkbox",
  "radio-group",
  "switch",
  "toast",
  "dropdown-menu",
  "tabs",
];

export async function installShadcnComponents(
  projectDir: string,
  components: string[] = COMMON_COMPONENTS
): Promise<void> {
  console.log(chalk.cyan("\nInstalling shadcn components...\n"));

  for (const comp of components) {
    try {
      await runCommand("npx", ["shadcn@latest", "add", comp, "-y"], projectDir);
      console.log(chalk.green(`✔ ${comp} installed`));
    } catch (err) {
      console.log(chalk.yellow(`⚠ ${comp} already installed or unavailable`));
    }
  }
}
