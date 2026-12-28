import { existsSync } from "node:fs";
import { join, resolve } from "node:path";

if (!Deno.env.get("QUARTO_PROJECT_RENDER_ALL")) {
  Deno.exit(0);
}

const destDir = resolve("final_project");
const sourceDir = resolve("../DefuseTheFSM/defusethefsm");

if (existsSync(destDir)) {
  await Deno.remove(destDir, { recursive: true });
}

await copyDir(sourceDir, destDir);

async function copyDir(src: string, dst: string): Promise<void> {
  await Deno.mkdir(dst, { recursive: true });

  for await (const entry of Deno.readDir(src)) {
    const srcPath = join(src, entry.name);
    const dstPath = join(dst, entry.name);

    if (entry.isSymlink) {
      const target = await Deno.readLink(srcPath);
      await Deno.symlink(target, dstPath);
    } else if (entry.isDirectory) {
      await copyDir(srcPath, dstPath);
    } else if (entry.isFile) {
      await Deno.copyFile(srcPath, dstPath);
    }
  }
}
