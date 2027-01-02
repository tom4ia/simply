// The web Tools step: a list of apps, and one open guide at a time.
//
// Nothing here says "connected" by itself. An installed simply memory has no call that
// lists its connections, and the app name it keeps with a memory is whatever the
// app called itself, so the last step gives the person a test and records their
// own answer as theirs.
import { IS_PREVIEW, invoke } from "../platform";
import type { ConnectionRole } from "../connection-role";
import { t } from "../i18n";
import { badge, copyText, h, icon, type ConnectionDetails } from "../shared";
import { w } from "../i18n/web-text";
import { panelUrl } from "./panel";
import { CODING_TOOLS, PERSONAL_AGENTS, WAITING_APPS, type ReadyApp, type StepAction } from "./apps";

const READY = [...PERSONAL_AGENTS, ...CODING_TOOLS];

interface Progress {
  open: string | null;
  /** The step each started guide is on. One past the last action is the question at the end. */
  at: Record<string, number>;
  /** Apps the person said work. */
  done: string[];
}

/**
 * Survives a reload, because a phone may drop this tab while the other app is in
 * front. Tab only, and it holds no password: the address and the ticks.
 */
const KEY = "mempal.tools.v1";

/** What the closing screen needs to know about the person, besides the address. */
export interface Session {
  details: ConnectionDetails;
  teamMode: boolean;
  role: ConnectionRole;
}

interface Saved extends Session {
  progress: Progress;
}

/** Where storage is off, this still carries the ticks over a change of language. */
let kept: Saved | null = null;

function load(): Saved | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Saved | null;
    if (saved?.details?.mcpUrl && saved.progress) return saved;
  } catch {
    // Storage is off.
  }
  return kept;
}

/** The simply memory whose Tools step this tab was on before it reloaded. */
export const savedSession = (): Session | null => load();

/** Bold for **names**, as text nodes: nothing here is parsed as HTML. */
const rich = (text: string): (Node | string)[] =>
  text.split("**").map((part, i) => (i % 2 ? h("strong", {}, [part]) : part));

/**
 * `next` is the screen's own way on. It is the highlighted button only while no
 * guide is asking for something, so there is one of those at any time.
 */
export function webToolRows(session: Session, next: HTMLButtonElement): HTMLElement {
  const { details } = session;
  const saved = load();
  const progress: Progress = saved?.details.mcpUrl === details.mcpUrl ? saved.progress : { open: null, at: {}, done: [] };
  const list = h("div", { class: "card apps" });
  const said = h("p", { class: "sr-only", role: "status" });

  const save = () => {
    kept = { ...session, progress };
    try {
      sessionStorage.setItem(KEY, JSON.stringify(kept));
    } catch {
      // Storage is off. The page still works for as long as it stays open.
    }
  };
  const isDone = (name: string) => progress.done.includes(name);
  const coveredBy = (app: ReadyApp) => (app.shares && !isDone(app.name) && isDone(app.shares.app) ? app.shares : null);
  const slug = (name: string) => name.toLowerCase().replace(/\W+/g, "-");

  /** Redraws, then puts focus on what `focus` finds, so a keyboard never loses its place. */
  const draw = (focus?: string) => {
    save();
    const highlighted = !progress.open && progress.done.length > 0;
    next.className = highlighted ? "btn-primary" : "btn-secondary btn-stack";
    list.replaceChildren(
      h("h2", { class: "group-head" }, [w("guide.personalAgents")]),
      ...PERSONAL_AGENTS.map(row),
      h("h2", { class: "group-head" }, [w("guide.codingTools")]),
      ...CODING_TOOLS.map(row),
      h("h2", { class: "group-head" }, [w("guide.notReady")]),
      ...WAITING_APPS.map((app) =>
        h("div", { class: "row" }, [
          h("div", {}, [
            h("h3", { class: "row-title" }, [app.name, badge(w(`guide.${app.status}`))]),
            h("p", { class: "row-sub" }, [app.reason]),
          ]),
        ]),
      ),
      said,
    );
    if (!focus) return;
    const target = list.querySelector<HTMLElement>(focus);
    target?.focus({ preventScroll: true });
    (target?.closest(".guide-step, .row") ?? target)?.scrollIntoView({ block: "nearest" });
  };

  const goTo = (app: ReadyApp, step: number, announce = "") => {
    progress.at[app.name] = step;
    draw(".guide .is-current .guide-next");
    said.textContent = announce;
  };

  const act = async (app: ReadyApp, step: number, action: StepAction, button: HTMLButtonElement) => {
    // Repeating an earlier step does not lose the place.
    const onward = Math.max(progress.at[app.name] ?? 0, step + 1);
    const moves = onward !== progress.at[app.name];
    if (action.kind === "open") {
      void invoke("open_external", { url: action.url });
      if (moves) goTo(app, onward);
      return;
    }
    try {
      await copyText(action.text, moves ? undefined : button);
    } catch {
      const failed = button.closest(".guide-step")?.querySelector(".guide-failed");
      if (failed) failed.textContent = w("guide.copyFailed");
      return;
    }
    if (moves) goTo(app, onward, t("common.copied"));
  };

  const guide = (app: ReadyApp): HTMLElement => {
    const steps = app.steps(details.mcpUrl);
    const at = Math.min(progress.at[app.name] ?? 0, steps.length);
    const finished = isDone(app.name);

    const item = (index: number, text: string, body: (Node | string)[]) => {
      const state = finished || index < at ? "is-done" : index === at ? "is-current" : "is-todo";
      const mark = state === "is-done" ? icon("check", "icon icon--sm") : String(index + 1);
      const goToStep = w("guide.goToStep", { n: String(index + 1) });
      // Someone who did several steps in the other app can come straight here.
      const marker = state === "is-current" || finished
        ? h("span", { class: "steprail-mark" }, [mark])
        : h("button", { class: "steprail-mark", type: "button", "aria-label": goToStep, title: goToStep }, [mark]);
      if (marker instanceof HTMLButtonElement) marker.addEventListener("click", () => goTo(app, index));
      const li = h("li", { class: `guide-step ${state}` }, [
        marker,
        h("div", { class: "guide-body" }, [
          h("p", { class: "guide-text", id: `step-${slug(app.name)}-${index}` }, [
            h("span", { class: "sr-only" }, [w(state === "is-done" ? "guide.stepDone" : "guide.step", { n: String(index + 1) })]),
            ...rich(text),
          ]),
          ...body,
        ]),
      ]);
      if (state === "is-current") li.setAttribute("aria-current", "step");
      return li;
    };
    const button = (index: number, label: string) =>
      h("button", {
        type: "button",
        class: index === at && !finished ? "btn-primary guide-next" : "btn-secondary",
        "aria-describedby": `step-${slug(app.name)}-${index}`,
      }, [label]);

    const items = steps.map((step, index) => {
      const current = index === at && !finished;
      const body: (Node | string)[] = [];
      if (step.note) body.push(h("p", { class: "row-sub" }, rich(step.note)));
      const { action } = step;
      if (action?.kind === "copy") {
        body.push(h("div", { class: "url-value guide-value", tabindex: "0", role: "group", "aria-label": w("guide.textToCopy") }, [action.text]));
      }
      if (action) {
        const copied = action.kind === "copy" && !finished && index < at;
        const run = button(index, copied ? w("guide.copyAgain", { copied: t("common.copied") }) : action.label);
        run.addEventListener("click", () => void act(app, index, action, run));
        body.push(run, h("p", { class: "hint error guide-failed", role: "alert" }));
      } else if (current) {
        const ticked = button(index, w("guide.next"));
        ticked.addEventListener("click", () => goTo(app, index + 1));
        body.push(ticked);
      }
      return item(index, step.text, body);
    });

    const signIn = steps.findIndex((step) => step.signsIn) + 1;
    const works = button(steps.length, w("guide.works"));
    works.addEventListener("click", () => {
      progress.done.push(app.name);
      progress.open = null;
      draw(`#app-${slug(app.name)} button`);
      said.textContent = w("guide.saidWorks", { app: app.name });
    });
    items.push(item(steps.length, w("guide.didItReply"), finished ? [] : [
      h("p", { class: "row-sub" }, [w("guide.didItReplyNote", { app: app.name, n: String(signIn) })]),
      ...(at === steps.length ? [works] : []),
    ]));

    const undo = h("button", { class: "btn-ghost", type: "button" }, [w("guide.startAgain")]);
    undo.addEventListener("click", () => {
      progress.done = progress.done.filter((name) => name !== app.name);
      goTo(app, 0);
    });
    return h("section", { class: "guide", id: `guide-${slug(app.name)}`, "aria-label": w("guide.howTo", { app: app.name }) }, [
      ...(app.before ? [h("p", { class: "notice" }, [app.before])] : []),
      h("ol", { role: "list" }, items),
      ...(finished ? [undo] : []),
    ]);
  };

  const row = (app: ReadyApp): HTMLElement => {
    const open = progress.open === app.name;
    const covered = coveredBy(app);
    const started = (progress.at[app.name] ?? 0) > 0;
    const status = isDone(app.name)
      ? badge(w("guide.markedWorking"), true)
      : covered
        ? badge(w("guide.coveredBy", { app: covered.app }), true)
        : badge(w(started ? "guide.started" : "guide.notStarted"));
    const label = w(open ? "guide.close" : isDone(app.name) || covered ? "guide.showSteps" : started ? "guide.continue" : "guide.connect");
    // Until one app works, the next thing to do is the one already started, or the first.
    const begun = READY.find((other) => (progress.at[other.name] ?? 0) > 0) ?? READY[0];
    const first = !progress.open && progress.done.length === 0 && app === begun;
    const toggle = h("button", {
      type: "button",
      class: first ? "btn-primary" : "btn-secondary",
      "aria-label": `${label} ${app.name}`,
      "aria-expanded": String(open),
    }, [label]);
    if (open) toggle.setAttribute("aria-controls", `guide-${slug(app.name)}`);
    toggle.addEventListener("click", () => {
      progress.open = open ? null : app.name;
      draw(`#app-${slug(app.name)} button`);
      if (!open) list.querySelector(`#app-${slug(app.name)}`)?.scrollIntoView({ block: "start" });
    });
    return h("div", { class: open ? "app is-open" : "app", id: `app-${slug(app.name)}` }, [
      h("div", { class: "row" }, [
        h("div", {}, [
          h("h3", { class: "row-title" }, [app.name, status]),
          ...(covered ? [h("p", { class: "row-sub" }, [covered.because])] : []),
        ]),
        h("div", { class: "row-actions" }, [toggle]),
      ]),
      ...(open ? [guide(app)] : []),
    ]);
  };

  draw();
  return list;
}

/** Opens the hosted dashboard by address: after a reload the page holds no connection of its own. */
export const openDashboard = (details: ConnectionDetails) =>
  IS_PREVIEW ? invoke("open_dashboard") : invoke("open_external", { url: panelUrl(details.workerUrl) });
