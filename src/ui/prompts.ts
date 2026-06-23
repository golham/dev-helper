// src/ui/prompts.ts
import prompts from "prompts";
import chalk from "chalk";
import type { GeneratedFile } from "../pipeline/types.js";

export class InteractionSession {
  private alwaysAccept = false;
  private autoKeep = false;

  async confirmWrite(file: GeneratedFile): Promise<boolean> {
    if (this.alwaysAccept) return true;

    console.log(chalk.bold(`\nFile: ${file.path}`));
    if (file.reason) console.log(chalk.gray(`Reason: ${file.reason}`));
    console.log(chalk.gray("--- preview ---"));
    console.log(file.content.slice(0, 600));
    if (file.content.length > 600) console.log(chalk.gray("... (truncated)"));
    console.log(chalk.gray("---------------"));

    const res = await prompts({
      type: "select",
      name: "action",
      message: "Write this file?",
      choices: [
        { title: "Accept", value: "accept" },
        { title: "Reject", value: "reject" },
        { title: "Always accept", value: "always" },
      ],
    });

    if (res.action === "always") {
      this.alwaysAccept = true;
      return true;
    }
    return res.action === "accept";
  }

  async confirmRemove(path: string): Promise<boolean> {
    if (this.autoKeep) return false;

    const res = await prompts({
      type: "select",
      name: "action",
      message: `Remove ${path}?`,
      choices: [
        { title: "Keep", value: "keep" },
        { title: "Remove", value: "remove" },
        { title: "Auto keep", value: "auto-keep" },
      ],
    });

    if (res.action === "auto-keep") {
      this.autoKeep = true;
      return false;
    }
    return res.action === "remove";
  }
}
