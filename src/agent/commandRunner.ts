// src/agent/commandRunner.ts
import { spawn } from "node:child_process";
import chalk from "chalk";

const isWindows = process.platform === "win32";

export function runCommand(
  command: string,
  args: string[],
  cwd: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    // On Windows, npm/npx/shadcn are .cmd files and need the shell to resolve.
    const resolvedCommand = isWindows ? `${command}.cmd` : command;

    console.log(chalk.cyan(`$ ${command} ${args.join(" ")}`));

    const child = spawn(resolvedCommand, args, {
      cwd,
      stdio: "inherit",
      // shell true on Windows handles .cmd shims reliably
      shell: isWindows,
    });

    child.on("error", (err) => {
      reject(new Error(`Failed to start "${command}": ${err.message}`));
    });

    child.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Command "${command}" exited with code ${code}`));
      }
    });
  });
}
