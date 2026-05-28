import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const deployEnvPath = path.join(root, "deploy", ".deploy.local");

function loadDeployEnv() {
  if (!existsSync(deployEnvPath)) return;
  for (const line of readFileSync(deployEnvPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: false,
    ...options,
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

loadDeployEnv();

const host = process.env.DEPLOY_HOST ?? "92.242.61.6";
const user = process.env.DEPLOY_USER ?? "root";
const password = process.env.DEPLOY_SSH_PASSWORD;
const hostKey =
  process.env.DEPLOY_HOST_KEY ??
  "ssh-ed25519 255 SHA256:2KmTJY/psePZrCJz3izXU1YZEBUqVX3eFtIoECg4V84";
const remoteDir = process.env.DEPLOY_REMOTE_DIR ?? "/opt/garpium";
const plink =
  process.env.PLINK_PATH ?? "C:\\Program Files\\PuTTY\\plink.exe";
const pscp = process.env.PSCP_PATH ?? "C:\\Program Files\\PuTTY\\pscp.exe";
const archive = path.join(tmpdir(), "garpium-deploy.tar.gz");

if (!password) {
  console.error(
    "Missing DEPLOY_SSH_PASSWORD. Set env var or create deploy/.deploy.local",
  );
  process.exit(1);
}

if (!existsSync(plink) || !existsSync(pscp)) {
  console.error("PuTTY plink/pscp not found. Install PuTTY or set PLINK_PATH.");
  process.exit(1);
}

console.log(`Deploying to ${user}@${host}:${remoteDir}`);

run("tar", [
  "-czf",
  archive,
  "--exclude=node_modules",
  "--exclude=.next",
  "--exclude=.git",
  "--exclude=deploy/.env.production",
  "--exclude=deploy/.deploy.local",
  "-C",
  root,
  ".",
]);

run(pscp, [
  "-batch",
  "-hostkey",
  hostKey,
  "-pw",
  password,
  archive,
  `${user}@${host}:/tmp/garpium-deploy.tar.gz`,
]);

const remoteScript = [
  `mkdir -p ${remoteDir}`,
  `tar -xzf /tmp/garpium-deploy.tar.gz -C ${remoteDir}`,
  `rm -f ${remoteDir}/src/components/marketing/smooth-scroll.tsx`,
  `cd ${remoteDir}`,
  "docker compose -f docker-compose.prod.yml up -d --build --wait",
  "docker compose -f docker-compose.prod.yml ps",
].join(" && ");

run(plink, [
  "-batch",
  "-hostkey",
  hostKey,
  "-pw",
  password,
  `${user}@${host}`,
  remoteScript,
]);

console.log("Deploy finished.");
