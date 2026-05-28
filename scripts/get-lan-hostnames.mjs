import { networkInterfaces } from "node:os";

export function getLanHostnames() {
  const hosts = new Set(["127.0.0.1"]);

  for (const entries of Object.values(networkInterfaces())) {
    for (const net of entries ?? []) {
      if (net.family !== "IPv4" || net.internal) continue;
      if (net.address.startsWith("169.254.")) continue;
      hosts.add(net.address);
    }
  }

  return [...hosts];
}
