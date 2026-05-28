import { getLanHostnames } from "./get-lan-hostnames.mjs";

const port = process.argv[2] ?? process.env.PORT ?? "3002";

function getPrimaryLanAddress() {
  for (const ip of getLanHostnames()) {
    if (ip.startsWith("192.168.")) return ip;
  }

  return getLanHostnames().find((ip) => ip !== "127.0.0.1") ?? null;
}

const ip = getPrimaryLanAddress();

console.log("");
console.log("Телефон (та же Wi‑Fi):");
if (ip) {
  console.log(`  http://${ip}:${port}`);
} else {
  console.log("  IP не найден — проверь ipconfig и открой http://<IPv4>:3000");
}
console.log("ПК:");
console.log(`  http://localhost:${port}`);
console.log("");
