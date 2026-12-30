import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";

const read = (file: string) => readFileSync(resolve(import.meta.dirname, "../..", file), "utf8");

describe("README MCP troubleshooting (#223)", () => {
  it.each(["README.md", "README.es.md"])("%s points readers to the troubleshooting page", (file) => {
    expect(read(file)).toContain("(docs/troubleshooting.md)");
  });

  it("names the common failure modes covered there", () => {
    const page = read("docs/troubleshooting.md");
    expect(page).toMatch(/Opera warnings/i);
    expect(page).toMatch(/Cursor OAuth/i);
    expect(page).toMatch(/Claude Code tool visibility/i);
  });
});
