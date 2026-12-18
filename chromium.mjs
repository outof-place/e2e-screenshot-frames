// Chromium started with --site-per-process (as on Linux by default), attached with web({ connect }).
// CHROMIUM names the binary: any Chromium or chrome-headless-shell, e.g. the one `npx e2e-web install chromium` put in
// the ms-playwright cache.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

let endpoint;

export async function isolatedChromium() {
  if (endpoint) return endpoint;
  const binary = process.env.CHROMIUM;
  if (!binary) throw new Error("set CHROMIUM to a Chromium or chrome-headless-shell binary");
  const profile = mkdtempSync(path.join(os.tmpdir(), "isolated-chromium-"));
  const child = spawn(binary, ["--headless", "--site-per-process", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "about:blank"], { stdio: "ignore" });
  process.on("exit", () => child.kill("SIGKILL"));
  const port = path.join(profile, "DevToolsActivePort");
  for (let i = 0; i < 200 && !existsSync(port); i += 1) await new Promise((done) => setTimeout(done, 50));
  const [number, wsPath] = readFileSync(port, "utf8").split("\n");
  endpoint = `ws://127.0.0.1:${number}${wsPath}`;
  return endpoint;
}
