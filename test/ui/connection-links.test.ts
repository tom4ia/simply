/** The two links in Settings: built from the page's own origin, and copied or, failing that, selected. */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import vm from "node:vm";
import { describe, it, expect } from "vitest";
import { installI18n } from "./_i18n-harness";

const ROOT = resolve(import.meta.dirname, "../..");
const read = (file: string) => readFileSync(resolve(ROOT, file), "utf8");

function load(writeText: (text: string) => Promise<void>) {
  const els = new Map<string, any>();
  const seen = { toasts: [] as string[], selected: [] as any[] };
  const ctx: any = {
    console,
    navigator: { clipboard: { writeText } },
    location: { origin: "https://mempal.example.com" },
    getSelection: () => ({ selectAllChildren: (el: any) => seen.selected.push(el) }),
    showToast: (message: string) => seen.toasts.push(message),
    WORKER_URL: "https://other.example.com",
    AUTH_TOKEN: "",
    fetch: () => Promise.reject(new Error("no network here")),
    document: {
      getElementById: (id: string) => {
        if (!els.has(id)) els.set(id, { textContent: "", style: {}, classList: { add() {}, remove() {} } });
        return els.get(id);
      },
      addEventListener() {},
      querySelectorAll: () => [],
    },
  };
  ctx.globalThis = ctx;
  ctx.window = ctx;
  vm.createContext(ctx);
  installI18n(ctx, "en");
  for (const file of ["public/utils.js", "public/js/settings.js"]) vm.runInContext(read(file), ctx);
  ctx.openMenu();
  return { ctx, els, seen };
}

describe("the links in Settings", () => {
  it("come from the page's own origin, and Copy copies the one beside it", async () => {
    const copied: string[] = [];
    const { ctx, els, seen } = load(async (text) => void copied.push(text));
    expect(els.get("mempal-address").textContent).toBe("https://mempal.example.com");
    expect(els.get("connection-link").textContent).toBe("https://mempal.example.com/mcp");
    await ctx.copyConnectionLink("mempal-address");
    await ctx.copyConnectionLink("connection-link");
    expect(copied).toEqual(["https://mempal.example.com", "https://mempal.example.com/mcp"]);
    expect(seen.toasts).toEqual(["Link copied", "Link copied"]);
  });

  it("selects the link and says so when copying is refused", async () => {
    const { ctx, els, seen } = load(() => Promise.reject(new Error("denied")));
    await ctx.copyConnectionLink("connection-link");
    expect(seen.selected).toEqual([els.get("connection-link")]);
    expect(seen.toasts[0]).toContain("Copying didn't work");
  });

  it("gives each Copy button the name of its link", () => {
    const html = read("public/index.html");
    for (const [id, label] of [["mempal-address", "mempal-address-label"], ["connection-link", "connection-link-label"]]) {
      expect(html).toContain(`onclick="copyConnectionLink('${id}')" aria-describedby="${label}"`);
      expect(html).toContain(`id="${label}"`);
    }
  });
});
