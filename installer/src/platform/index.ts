// The one import site for host calls. The web build resolves "./desktop" to
// "./web" (vite.web.config.ts), so no Tauri code reaches the browser bundle.
export { IS_PREVIEW, IS_WEB, invoke, listen, setWindowTitle } from "./desktop";
