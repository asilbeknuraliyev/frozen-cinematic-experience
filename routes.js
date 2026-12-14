import { copyFileSync, mkdirSync } from "node:fs";
for (const name of ["characters", "story", "soundtrack", "world"]) {
  mkdirSync("dist/" + name, { recursive: true });
  copyFileSync("dist/index.html", "dist/" + name + "/index.html");
}
