// The desktop half of the adapter: a pass-through to Tauri, with no behaviour
// of its own. The only file under src/ that imports `@tauri-apps/api`.
import { invoke as tauriInvoke } from "@tauri-apps/api/core";
import { listen as tauriListen } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";
import type { Platform } from "./types";

// Typed as `boolean` so both sides of `if (IS_WEB)` type-check in either build.
export const IS_WEB = false as boolean;
export const IS_PREVIEW = false as boolean;

export const invoke: Platform["invoke"] = (command, args) => tauriInvoke(command, args);
export const listen: Platform["listen"] = (event, handler) => tauriListen(event, handler);
export const setWindowTitle: Platform["setWindowTitle"] = (title) =>
  getCurrentWindow().setTitle(title);
