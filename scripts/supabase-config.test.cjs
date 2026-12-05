"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const { getSupabaseConfig } = require("./supabase-config.cjs");

test("allows local mode without Supabase values", () => {
  assert.deepEqual(getSupabaseConfig({}), { url: "", anonKey: "" });
});

test("requires a complete Supabase public configuration", () => {
  assert.throws(() => getSupabaseConfig({ SUPABASE_URL: "https://example.supabase.co" }), /Set both/);
  assert.throws(() => getSupabaseConfig({
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_ANON_KEY: "sb_secret_not-public",
  }), /public anon\/publishable key/);
});

test("rejects privileged JWTs and non-HTTPS production endpoints", () => {
  const serviceRole = `header.${Buffer.from(JSON.stringify({ role: "service_role" })).toString("base64url")}.signature`;
  assert.throws(() => getSupabaseConfig({
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_ANON_KEY: serviceRole,
  }), /service-role key/);
  assert.throws(() => getSupabaseConfig({
    SUPABASE_URL: "http://example.supabase.co",
    SUPABASE_ANON_KEY: "public-key",
  }), /HTTPS/);
});
