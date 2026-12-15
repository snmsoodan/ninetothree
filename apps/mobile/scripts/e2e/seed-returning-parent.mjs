#!/usr/bin/env node
/**
 * Seed a returning parent at week 28 on a booted simulator or emulator.
 *
 * The native UX flows start from the state a parent has after onboarding,
 * because onboarding is a separate journey with its own tests. The seed is
 * written with the same two AsyncStorage keys the JS adapter uses, so the
 * app boots through `/` into `/today` exactly as it would for a returning
 * parent.
 *
 * Usage:
 *   node scripts/e2e/seed-returning-parent.mjs --platform ios [--device <udid>]
 *   node scripts/e2e/seed-returning-parent.mjs --platform android [--device <serial>]
 *   node scripts/e2e/seed-returning-parent.mjs --print
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";

const APP_ID = "com.ninetothree.app";
const STORAGE_KEY = "ninetothree.v1";
const ONBOARDED_KEY = "ninetothree.onboarded";
const INLINE_THRESHOLD = 1024;
const WEEK_28_DAYS_UNTIL_DUE = 84; // 280 - 28 * 7

function parseArgs(argv) {
  const args = { platform: null, device: null, print: false, appId: APP_ID };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--platform") args.platform = argv[++i] ?? null;
    else if (arg === "--device") args.device = argv[++i] ?? null;
    else if (arg === "--app-id") args.appId = argv[++i] ?? APP_ID;
    else if (arg === "--print") args.print = true;
    else if (arg === "--help" || arg === "-h") {
      console.log(
        "Usage: seed-returning-parent.mjs --platform ios|android [--device <id>] [--print]",
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  if (!args.print && args.platform !== "ios" && args.platform !== "android") {
    throw new Error("Pass --platform ios or --platform android (or --print to inspect the state).");
  }
  return args;
}

function localDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12);
}

/** The shape `EMPTY_STATE` writes, with the onboarding answers set. */
export function returningParentState(now = new Date()) {
  const dueDate = localDate(addDays(now, WEEK_28_DAYS_UNTIL_DUE));
  return {
    version: 1,
    onboarded: true,
    status: "pregnant",
    dueDate,
    profile: { country: "US", firstBaby: true },
    progress: {},
    pins: [],
    appointments: [],
    snoozed: {},
    completed: {},
    choices: {},
    notices: {},
    notifications: {
      email: false,
      push: false,
      frequency: "weekly",
      paused: false,
      quietFrom: 21,
      quietTo: 8,
    },
    reminded: {},
    reading: { contrast: "default", motion: "default", letters: "default" },
    persona: "parent",
    humour: false,
  };
}

function adbPath() {
  if (process.env.ADB) return process.env.ADB;
  const sdk = process.env.ANDROID_HOME ?? process.env.ANDROID_SDK_ROOT ?? "";
  if (sdk) {
    const candidate = join(sdk, "platform-tools", "adb");
    if (existsSync(candidate)) return candidate;
  }
  return "adb";
}

function adb(args, device) {
  const full = device ? ["-s", device, ...args] : args;
  return execFileSync(adbPath(), full, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

function seedAndroid({ device, appId, stateJson }) {
  const dir = mkdtempSync(join(tmpdir(), "ntt-seed-"));
  const dbPath = join(dir, "RKStorage.db");
  try {
    const db = new DatabaseSync(dbPath);
    db.exec("CREATE TABLE catalystLocalStorage (key TEXT PRIMARY KEY, value TEXT NOT NULL);");
    db.exec("PRAGMA user_version = 1;");
    const insert = db.prepare(
      "INSERT OR REPLACE INTO catalystLocalStorage (key, value) VALUES (?, ?)",
    );
    insert.run(STORAGE_KEY, stateJson);
    insert.run(ONBOARDED_KEY, "1");
    db.close();

    adb(["shell", "am", "force-stop", appId], device);
    adb(["push", dbPath, "/data/local/tmp/ntt-seed.db"], device);
    if (!/^[A-Za-z0-9._]+$/.test(appId)) throw new Error(`Unsafe app id: ${appId}`);
    const remote =
      `run-as ${appId} sh -c 'mkdir -p databases && ` +
      "rm -f databases/RKStorage-wal databases/RKStorage-shm databases/RKStorage-journal databases/RKStorage.db && " +
      "cat /data/local/tmp/ntt-seed.db > databases/RKStorage'";
    adb(["shell", remote], device);
    adb(["shell", "rm", "-f", "/data/local/tmp/ntt-seed.db"], device);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function seedIos({ device, appId, stateJson }) {
  const simulator = device ?? "booted";
  try {
    execFileSync("xcrun", ["simctl", "terminate", simulator, appId], { stdio: "ignore" });
  } catch {
    // Not running; fine.
  }
  const container = execFileSync(
    "xcrun",
    ["simctl", "get_app_container", simulator, appId, "data"],
    { encoding: "utf8" },
  ).trim();
  const storageDir = join(
    container,
    "Library",
    "Application Support",
    appId,
    "RCTAsyncLocalStorage_V1",
  );
  mkdirSync(storageDir, { recursive: true });
  const manifestPath = join(storageDir, "manifest.json");
  let manifest = {};
  if (existsSync(manifestPath)) {
    try {
      const parsed = JSON.parse(readFileSync(manifestPath, "utf8"));
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) manifest = parsed;
    } catch {
      manifest = {};
    }
  }
  const entries = [
    [STORAGE_KEY, stateJson],
    [ONBOARDED_KEY, "1"],
  ];
  for (const [key, value] of entries) {
    const filePath = join(storageDir, createHash("md5").update(key).digest("hex"));
    if (value.length <= INLINE_THRESHOLD) {
      manifest[key] = value;
      if (existsSync(filePath)) rmSync(filePath, { force: true });
    } else {
      writeFileSync(filePath, value, "utf8");
      manifest[key] = null;
    }
  }
  writeFileSync(manifestPath, JSON.stringify(manifest), "utf8");
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const state = returningParentState();
  const stateJson = JSON.stringify(state);
  if (args.print) {
    console.log(JSON.stringify(state, null, 2));
    return;
  }
  if (args.platform === "ios") {
    seedIos({ device: args.device, appId: args.appId, stateJson });
    console.log(`Seeded iOS ${args.appId} (week 28, due ${state.dueDate})`);
  } else {
    seedAndroid({ device: args.device, appId: args.appId, stateJson });
    console.log(`Seeded Android ${args.appId} (week 28, due ${state.dueDate})`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
