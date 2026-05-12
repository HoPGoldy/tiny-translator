/**
 * Validates that every Tauri window that uses the SQL plugin is listed in
 * capabilities/default.json.  The history window was omitted, which caused
 * Database.load() to throw a silent permissions error and always show an empty
 * history list.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";

interface CapabilitiesConfig {
  windows: string[];
  permissions: string[];
}

const capabilities: CapabilitiesConfig = JSON.parse(
  readFileSync(resolve(__dirname, "../../src-tauri/capabilities/default.json"), "utf-8"),
);

describe("Tauri capabilities – SQL-enabled windows", () => {
  it("history window is listed so it can access the SQL plugin", () => {
    // Without "history" in this list the History window lacks sql:allow-load /
    // sql:allow-select, which makes Database.load() throw and leaves the
    // history panel permanently empty.
    expect(capabilities.windows).toContain("history");
  });
});
