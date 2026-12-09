import { chmodSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// Resolve every path from this file's own location: the grader runs
// `node /bot/main.ts` with CWD `/`, so relative paths would fail.
const rootDir = dirname(fileURLToPath(new URL(".", import.meta.url)));
const outputDir = "/output";
const outputFile = join(outputDir, "entry.txt");

// One line of comedy about Wi-Fi passwords: the password itself is the
// retry, so every guest "fixes" a typo that was never there.
const JOKE =
  "Our Wi-Fi password is 'tryagain' — everyone types it twice, sure the first attempt was a typo.";

function main(): void {
  // The joke must be one line, 1-140 characters, UTF-8, not only spaces.
  const line = JOKE.trim();
  if (line.length < 1 || line.length > 140 || line.includes("\n")) {
    throw new Error(`entry must be a single line of 1-140 characters, got ${line.length}`);
  }

  // The VM umask (0007) would leave files unreadable to the grader's
  // other user, so set permissions explicitly on what this program owns.
  // Never chmod /output itself: in the grader it is a mount point owned
  // by root, and chmod on it fails with EPERM (exit 1). Only chmod the
  // directory when this program just created it.
  const createdOutput = !existsSync(outputDir);
  mkdirSync(outputDir, { recursive: true });
  if (createdOutput) chmodSync(outputDir, 0o755);
  writeFileSync(outputFile, line + "\n", "utf8");
  chmodSync(outputFile, 0o644);
}

main();
