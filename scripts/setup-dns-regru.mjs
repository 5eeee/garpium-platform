#!/usr/bin/env node
/**
 * Add A records for GARPIUM subdomains via REG.RU API v2.
 *
 * Required env:
 *   REGRU_USERNAME
 *   REGRU_PASSWORD
 *
 * Optional:
 *   REGRU_DOMAIN=garpium.com
 *   REGRU_IP=92.242.61.6
 *   REGRU_SUBDOMAINS=admin,client,corp
 *
 * REG.RU: enable API at https://www.reg.ru/user/account/#/settings/api/
 * and whitelist the IP you run this script from.
 */

const API_URL = "https://api.reg.ru/api/regru2/zone/add_alias";

const username = process.env.REGRU_USERNAME;
const password = process.env.REGRU_PASSWORD;
const domain = process.env.REGRU_DOMAIN ?? "garpium.com";
const ipaddr = process.env.REGRU_IP ?? "92.242.61.6";
const subdomains = (process.env.REGRU_SUBDOMAINS ?? "admin,client,corp")
  .split(",")
  .map((item) => item.trim())
  .filter(Boolean);

if (!username || !password) {
  console.error(
    "Missing REGRU_USERNAME or REGRU_PASSWORD.\n" +
      "Set them in deploy/.deploy.local or pass inline:\n" +
      "  REGRU_USERNAME=... REGRU_PASSWORD=... npm run setup:dns",
  );
  process.exit(1);
}

async function addAlias(subdomain) {
  const body = new URLSearchParams({
    username,
    password,
    domains: JSON.stringify([{ dname: domain }]),
    subdomain,
    ipaddr,
    output_content_type: "plain",
  });

  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Invalid JSON for ${subdomain}: ${text.slice(0, 200)}`);
  }

  if (data.result !== "success") {
    const errorText = data.error_text ?? data.error_code ?? text;
    throw new Error(`${subdomain}.${domain}: ${errorText}`);
  }

  const domainResult = data.answer?.domains?.[0];
  if (domainResult?.result !== "success") {
    const errorText = domainResult?.error_text ?? domainResult?.error_code ?? text;
    throw new Error(`${subdomain}.${domain}: ${errorText}`);
  }

  return domainResult;
}

async function main() {
  console.log(`Domain: ${domain}`);
  console.log(`IP: ${ipaddr}`);
  console.log(`Subdomains: ${subdomains.join(", ")}`);
  console.log("");

  for (const subdomain of subdomains) {
    process.stdout.write(`Adding A ${subdomain}.${domain} -> ${ipaddr} ... `);
    try {
      await addAlias(subdomain);
      console.log("OK");
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (/already|exists|duplicate/i.test(message)) {
        console.log("already exists");
        continue;
      }
      console.log("FAILED");
      console.error(message);
      process.exitCode = 1;
    }
  }

  console.log("\nDone. DNS may take 5–30 minutes to propagate.");
  console.log("Check: nslookup admin.garpium.com 8.8.8.8");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
