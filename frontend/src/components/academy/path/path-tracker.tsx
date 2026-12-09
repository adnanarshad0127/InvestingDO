"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Clock, Layers, Lock, Unlock } from "lucide-react";
import type { Phase, RoadmapEntry, SlideImage } from "@/content/academy/modules";
import { Kinetic } from "@/components/fx-text";
import { cn } from "@/lib/utils";
import { Art } from "./art";
import { moduleState, phaseOpen, resetPath, unlockPhase, usePathProgress, type ModuleState, type PathStore } from "./path-progress";

/** One roadmap entry, plus what the page knows about it when its slides are written. */
export type TrackerItem = RoadmapEntry & { ready: boolean; slides: number; minutes: number; cover: SlideImage | null };

const STATE_LABEL: Record<ModuleState, string> = { new: "Not started", progress: "In progress", done: "Done" };

/** The module to offer next: the one the reader was on, else the first unfinished one in a phase that is open. */
function pickNext(items: TrackerItem[], store: PathStore): TrackerItem | null {
  const open = items.filter((i) => i.ready && phaseOpen(i.phase, store) && moduleState(store.modules[i.id]) !== "done");
  const last = open.find((i) => i.id === store.last);
  return last ?? open[0] ?? null;
}

/** Progress bar and the "resume" button, shown in the banner at the top of the page. */
export function PathHeroProgress({ items }: { items: TrackerItem[] }) {
  const store = usePathProgress();
  const [sure, setSure] = useState(false);
  const done = items.filter((i) => moduleState(store.modules[i.id]) === "done").length;
  const started = items.some((i) => store.modules[i.id]?.seen);
  const next = pickNext(items, store);
  const pct = Math.round((done / items.length) * 100);
  const ready = items.filter((i) => i.ready);
  const allWrittenDone = ready.length > 0 && ready.every((i) => moduleState(store.modules[i.id]) === "done");
  const inProgress = next ? moduleState(store.modules[next.id]) === "progress" : false;

  return (
    <div className="max-w-xl">
      <div className="flex items-center justify-between text-sm font-semibold text-white/80">
        <span>
          {done} of {items.length} modules done
        </span>
        <span>{pct}%</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-label="Academy progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
        <div className="h-full rounded-full bg-emerald transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {next ? (
          <Link href={`/academy/${next.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald px-6 text-sm font-bold text-forest hover:bg-white">
            {inProgress ? "Resume where you left off" : started ? "Continue" : "Start the first module"}: Module {next.number}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : allWrittenDone ? (
          <p className="text-sm text-white/80">You have finished every module written so far. The rest are on their way.</p>
        ) : null}
        {started && (
          <button
            type="button"
            onClick={() => {
              if (!sure) {
                setSure(true);
                return;
              }
              resetPath();
              setSure(false);
            }}
            onBlur={() => setSure(false)}
            className="inline-flex min-h-11 items-center rounded-full border border-white/30 px-5 text-sm font-semibold text-white/90 hover:border-emerald"
          >
            {sure ? "Press again to clear my progress" : "Start over"}
          </button>
        )}
      </div>
      <p className="mt-3 text-xs text-white/60">Progress is saved in this browser only. No account, nothing sent to us.</p>
    </div>
  );
}

function Node({ state, number, locked, soon }: { state: ModuleState; number: number; locked: boolean; soon: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute left-0 top-5 grid h-11 w-11 place-items-center rounded-full border-2 bg-white font-display text-base font-bold",
        state === "done" && "border-emerald bg-emerald text-forest",
        state === "progress" && "border-emerald text-emerald-dark",
        state === "new" && !locked && !soon && "border-forest text-forest",
        (locked || soon) && "border-dashed border-line bg-sage text-muted",
      )}
    >
      {state === "done" ? <Check className="h-5 w-5" /> : locked && !soon ? <Lock className="h-4 w-4" /> : number}
    </span>
  );
}

function ModuleRow({ item, state, locked, isNext, entry }: { item: TrackerItem; state: ModuleState; locked: boolean; isNext: boolean; entry?: { seen: number; quiz?: { score: number; total: number } } }) {
  const soon = !item.ready;
  const body = (
    <>
      {item.cover && (
        <span className="hidden w-32 shrink-0 overflow-hidden rounded-xl border border-line sm:block lg:w-40">
          <span className="block aspect-[3/2]">
            <Art art={item.cover.art} alt={item.cover.alt} decorative />
          </span>
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">Module {item.number}</span>
          {isNext && <span className="rounded-full bg-emerald px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-forest">Up next</span>}
          {soon && <span className="rounded-full border border-line px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-muted">Coming soon</span>}
          {!soon && locked && <span className="rounded-full border border-line px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-muted">Locked</span>}
          {!soon && !locked && state !== "new" && (
            <span className={cn("rounded-full px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider", state === "done" ? "bg-emerald text-forest" : "border border-emerald text-emerald-dark")}>
              {STATE_LABEL[state]}
              {state === "done" && entry?.quiz ? ` · ${entry.quiz.score}/${entry.quiz.total}` : ""}
            </span>
          )}
        </span>
        <span className="mt-1 block font-display text-xl leading-snug">
          <Kinetic block from={700} to={800} className="fx-fill">
            {item.title}
          </Kinetic>
        </span>
        <span className="mt-1 block text-sm text-muted">{item.topics}</span>
        {item.ready && (
          <span className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" /> About {item.minutes} min
            </span>
            <span className="flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" /> {item.slides} slides and a checkpoint
            </span>
          </span>
        )}
      </span>
      {item.ready && !locked && <ArrowRight className="mt-1 hidden h-5 w-5 shrink-0 self-center text-emerald-dark sm:block" aria-hidden="true" />}
    </>
  );
  const box = "flex items-start gap-4 rounded-2xl border bg-white p-4 sm:p-5";
  return (
    <li className="relative pb-5 pl-16 last:pb-0">
      <Node state={state} number={item.number} locked={locked} soon={soon} />
      {item.ready && !locked ? (
        <Link href={`/academy/${item.id}`} className={cn(box, "group transition-shadow hover:shadow-lift", isNext ? "border-emerald" : "border-line")}>
          {body}
        </Link>
      ) : (
        <div className={cn(box, "border-dashed border-line bg-sage/40")} aria-disabled={locked || soon ? true : undefined}>
          {body}
        </div>
      )}
    </li>
  );
}

function PhaseBlock({ phase, items, store, nextId }: { phase: Phase; items: TrackerItem[]; store: PathStore; nextId: string | null }) {
  const open = phaseOpen(phase.n, store);
  const done = items.filter((i) => moduleState(store.modules[i.id]) === "done").length;
  return (
    <section aria-labelledby={`phase-${phase.n}`} className="mt-14 first:mt-0">
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl bg-forest p-5 text-white sm:p-6">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald">
            Phase {phase.n} · {phase.label}
            {!open && (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/30 px-2.5 py-0.5 text-[0.65rem] text-white/80">
                <Lock className="h-3 w-3" aria-hidden="true" /> Locked
              </span>
            )}
          </p>
          <h2 id={`phase-${phase.n}`} className="mt-2 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
            {phase.name}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-white/75">{phase.blurb}</p>
        </div>
        <div className="text-sm text-white/80">
          <p className="font-semibold">
            {done} of {items.length} done
          </p>
        </div>
        {!open && (
          <div className="flex w-full flex-wrap items-center gap-3 border-t border-white/10 pt-4 text-sm">
            <p className="text-white/80">Opens when you finish the checkpoints in Phase {phase.n - 1}.</p>
            <button type="button" onClick={() => unlockPhase(phase.n)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 px-5 font-semibold text-white hover:border-emerald">
              <Unlock className="h-4 w-4" aria-hidden="true" /> I already know this: open Phase {phase.n}
            </button>
          </div>
        )}
      </div>
      <ol data-fx="stagger" className="relative mt-6 before:absolute before:bottom-8 before:left-[21px] before:top-8 before:w-0.5 before:bg-line">
        {items.map((it) => (
          <ModuleRow key={it.id} item={it} state={moduleState(store.modules[it.id])} locked={!open} isNext={it.id === nextId} entry={store.modules[it.id]} />
        ))}
      </ol>
    </section>
  );
}

/** The roadmap as a node timeline: three phases, each with its modules, status and a soft lock. */
export function PathTimeline({ items, phases }: { items: TrackerItem[]; phases: Phase[] }) {
  const store = usePathProgress();
  const nextId = pickNext(items, store)?.id ?? null;
  return (
    <div>
      {phases.map((p) => (
        <PhaseBlock key={p.n} phase={p} items={items.filter((i) => i.phase === p.n)} store={store} nextId={nextId} />
      ))}
    </div>
  );
}
