/**
 * Everything the setup screens need from whatever is hosting them.
 *
 * The screens call these three functions and nothing else, so the same screens
 * run in the desktop app (`desktop.ts`, a pass-through to Tauri) and in a
 * browser (`web.ts`). `vite.web.config.ts` swaps one for the other at build
 * time; nothing is decided at runtime.
 */
export interface Platform {
  /** Runs one named command. Rejects exactly as the desktop core rejects. */
  invoke<T>(command: string, args?: Record<string, unknown>): Promise<T>;
  /** Subscribes to a progress event; resolves to the unsubscribe function. */
  listen<T>(event: string, handler: (event: { payload: T }) => void): Promise<() => void>;
  setWindowTitle(title: string): Promise<void>;
}
