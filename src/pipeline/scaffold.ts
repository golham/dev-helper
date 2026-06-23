import { runCommand } from "../agent/commandRunner.js";
import { installShadcnComponents } from "../agent/shadcnInstaller.js";

export async function scaffold(projectName: string, parentDir: string) {
  // آخرین نسخه Next.js
  await runCommand(
    "npx",
    [
      "create-next-app@latest",
      projectName,
      "--typescript",
      "--tailwind",
      "--eslint",
      "--app",
      "--src-dir",
      "--use-npm",
      "--no-import-alias",
    ],
    parentDir
  );

  const projectDir = `${parentDir}/${projectName}`;

  // shadcn init
  await runCommand("npx", ["shadcn@latest", "init", "-d"], projectDir);

  // نصب componentهای پایه
  await installShadcnComponents(projectDir);

  // وابستگی‌های ثابت
  await runCommand(
    "npm",
    [
      "install",
      "@tanstack/react-query",
      "react-multi-date-picker",
      "react-date-object",
    ],
    projectDir
  );

  return projectDir;
}