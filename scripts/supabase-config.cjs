"use strict";

const fs = require("node:fs");

function getSupabaseConfig(environment = process.env) {
  const url = (environment.SUPABASE_URL || "").trim();
  const anonKey = (environment.SUPABASE_ANON_KEY || "").trim();
  if (!url && !anonKey) return { url: "", anonKey: "" };
  if (!url || !anonKey) {
    throw new Error("Set both SUPABASE_URL and SUPABASE_ANON_KEY, or leave both unset.");
  }

  let endpoint;
  try {
    endpoint = new URL(url);
  } catch {
    throw new Error("SUPABASE_URL must be a valid HTTPS URL.");
  }
  const localHttp = endpoint.protocol === "http:" &&
    ["localhost", "127.0.0.1"].includes(endpoint.hostname);
  if ((endpoint.protocol !== "https:" && !localHttp) ||
      endpoint.pathname !== "/" || endpoint.username || endpoint.password ||
      endpoint.search || endpoint.hash) {
    throw new Error("SUPABASE_URL must be an HTTPS origin without a path, credentials, query, or fragment.");
  }

  if (anonKey.startsWith("sb_secret_")) {
    throw new Error("SUPABASE_ANON_KEY must be a public anon/publishable key, not a secret key.");
  }
  const jwtPayload = anonKey.split(".")[1];
  if (jwtPayload) {
    try {
      const payload = JSON.parse(Buffer.from(jwtPayload, "base64url").toString("utf8"));
      if (payload.role === "service_role") {
        throw new Error("SUPABASE_ANON_KEY must not be a service-role key.");
      }
    } catch (error) {
      if (error.message.includes("service-role")) throw error;
    }
  }

  return { url: endpoint.origin, anonKey };
}

function writeSupabaseConfig(filePath, environment = process.env) {
  const config = getSupabaseConfig(environment);
  fs.writeFileSync(
    filePath,
    `"use strict";\n\nwindow.motionOrganizerSupabaseConfig = Object.freeze(${JSON.stringify(config)});\n`,
  );
  return config;
}

module.exports = { getSupabaseConfig, writeSupabaseConfig };
