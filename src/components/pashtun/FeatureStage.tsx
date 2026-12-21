"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { copy } from "@/content/copy";
import type { FeaturedDish } from "@/content/media";
import { dishHref, getDish, menuSource } from "@/content/menu";
import { cancelFrame, scheduleFrame, type FrameJob } from "@/lib/frame";
import { rememberReturnDish, takeReturnDish } from "@/lib/return-state";
import { HandiArt, SkewersArt, TableArt } from "./drawings";

/** Where each dish sits on the 0–1 stage, and where to land when jumping to it. */
const PHASES = [
  { until: 0.3, land: 0.14 },
  { until: 0.62, land: 0.5 },
  { until: 1, land: 0.8 },
];

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const drawings = { skewers: SkewersArt, handi: HandiArt, table: TableArt } as const;
const panelTone = {
  fire: "bg-clove text-linen",
  finish: "bg-clove-raised text-linen",
  table: "on-linen bg-linen text-clove",
} as const;

export function FeatureStage({ dishes }: { dishes: FeaturedDish[] }) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const panels = Array.from(root.querySelectorAll<HTMLElement>(".stage-panel"));
    const chrome = root.querySelector<HTMLElement>(".stage-chrome");
    const chapters = Array.from(root.querySelectorAll<HTMLAnchorElement>("a[data-chapter]"));
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let top = 0;
    let height = 0;
    let vh = 0;
    let chromeTop = 0;
    let chromeBottom = 0;
    let active = -1;
    let motion = false;

    const job: FrameJob = {
      read() {
        const rect = root.getBoundingClientRect();
        top = rect.top;
        height = rect.height;
        vh = window.innerHeight;
        if (chrome) {
          const c = chrome.getBoundingClientRect();
          chromeTop = c.top;
          chromeBottom = c.bottom;
        }
      },
      write() {
        const p = clamp01(-top / Math.max(1, height - vh));
        const mask = smooth(0.3, 0.4, p);
        const linen = smooth(0.62, 0.72, p);
        const style = root.style;
        style.setProperty("--mask", mask.toFixed(4));
        style.setProperty("--ring-on", mask > 0.001 && mask < 0.999 ? "1" : "0");
        style.setProperty("--linen", linen.toFixed(4));
        style.setProperty("--edge-on", linen > 0.001 ? "1" : "0");
        style.setProperty("--settle", smooth(0.9, 1, p).toFixed(4));
        // Chapter text: light over the dark scenes, a local backing while the
        // linen edge passes beneath it, dark once it sits on linen.
        const edge = (1 - linen) * vh;
        const chromeState = edge <= chromeTop ? "dark" : edge < chromeBottom ? "crossing" : "light";
        if (root.dataset.chrome !== chromeState) root.dataset.chrome = chromeState;
        const next = PHASES.findIndex((ph) => p <= ph.until);
        if (next !== active) {
          active = next;
          root.dataset.active = String(active);
          // Only the visible panel stays in the focus and reading order.
          panels.forEach((panel, i) => {
            panel.inert = i !== active;
          });
          chapters.forEach((link, i) => {
            if (i === active) link.setAttribute("aria-current", "step");
            else link.removeAttribute("aria-current");
          });
        }
      },
    };

    const onScroll = () => scheduleFrame(job);

    const enableMotion = () => {
      motion = true;
      root.dataset.mode = "motion";
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      active = -1;
      scheduleFrame(job);
    };

    const disableMotion = () => {
      motion = false;
      root.dataset.mode = "flow";
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelFrame(job);
      panels.forEach((panel) => {
        panel.inert = false;
      });
      chapters.forEach((link) => link.removeAttribute("aria-current"));
      delete root.dataset.active;
      delete root.dataset.chrome;
    };

    const scrollToDish = (index: number, behavior: ScrollBehavior) => {
      let targetTop: number | null = null;
      if (motion) {
        const trackTop = root.getBoundingClientRect().top + window.scrollY;
        const range = root.offsetHeight - window.innerHeight;
        targetTop = Math.round(trackTop + PHASES[index].land * range);
        window.scrollTo({ top: targetTop, behavior });
      } else {
        panels[index].scrollIntoView({ block: "start", behavior });
      }
      // Focus the dish once the scroll has landed and its panel is live.
      const focusTarget = (event?: Event) => {
        // Ignore a scrollend from some other, earlier scroll.
        if (event && targetTop !== null && Math.abs(window.scrollY - targetTop) > 2) return;
        window.clearTimeout(fallback);
        window.removeEventListener("scrollend", focusTarget);
        job.read();
        job.write();
        panels[index].querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
      };
      const fallback = window.setTimeout(() => focusTarget(), behavior === "smooth" ? 1200 : 0);
      if (behavior === "smooth") window.addEventListener("scrollend", focusTarget);
    };

    const indexForHash = (hash: string) => dishes.findIndex((d) => `#feature-${d.dishId}` === hash);

    const onHashChange = () => {
      const index = indexForHash(window.location.hash);
      if (index >= 0) scrollToDish(index, "auto");
    };

    const onChapterClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>("a[data-chapter]");
      if (!link) return;
      const index = Number(link.dataset.chapter);
      event.preventDefault();
      window.history.pushState(window.history.state, "", `#feature-${dishes[index].dishId}`);
      scrollToDish(index, motionQuery.matches ? "auto" : "smooth");
    };

    const onMotionPreference = () => (motionQuery.matches ? disableMotion() : enableMotion());

    if (motionQuery.matches) disableMotion();
    else enableMotion();
    motionQuery.addEventListener("change", onMotionPreference);
    window.addEventListener("hashchange", onHashChange);
    root.addEventListener("click", onChapterClick);

    // Returning from the menu: land on the dish the guest left from.
    let restoreFrame = requestAnimationFrame(() => {
      restoreFrame = requestAnimationFrame(() => {
        const fromHash = indexForHash(window.location.hash);
        const returnId = takeReturnDish();
        const index = fromHash >= 0 ? fromHash : dishes.findIndex((d) => d.dishId === returnId);
        if (index >= 0) scrollToDish(index, "auto");
      });
    });

    return () => {
      cancelAnimationFrame(restoreFrame);
      disableMotion();
      motionQuery.removeEventListener("change", onMotionPreference);
      window.removeEventListener("hashchange", onHashChange);
      root.removeEventListener("click", onChapterClick);
    };
  }, [dishes]);

  return (
    <section
      ref={rootRef}
      aria-labelledby="feature-heading"
      className="stage relative"
      data-mode="flow"
    >
      <div className="stage-viewport">
        <div className="stage-chrome page-grid relative z-30 pt-12">
          <h2 id="feature-heading" className="col-span-4 text-[1.15rem] font-sans font-medium uppercase tracking-[0.16em] md:col-span-6">
            {copy.feature.heading}
          </h2>
          <nav aria-label="Featured dishes" className="col-span-4 md:col-span-6 md:justify-self-end">
            <ol className="-ml-3 flex flex-wrap md:ml-0 md:-mr-3">
              {dishes.map((d, i) => (
                <li key={d.dishId}>
                  <a
                    href={`#feature-${d.dishId}`}
                    data-chapter={i}
                    className="inline-flex min-h-11 items-center gap-2 px-3 text-[0.95rem] uppercase tracking-[0.12em] underline-offset-8 hover:underline aria-[current=step]:underline aria-[current=step]:decoration-2"
                  >
                    <span className="tabular text-[0.8rem]">0{i + 1}</span>
                    {d.stage}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          {menuSource === "specimen" ? (
            <p className="col-span-4 mt-1 max-w-[60ch] text-[0.85rem] md:col-span-8">{copy.specimenNotice}</p>
          ) : null}
        </div>

        {dishes.map((d, i) => {
          const dish = getDish(d.dishId);
          const Drawing = drawings[d.drawing];
          return (
            <article
              key={d.dishId}
              id={`feature-${d.dishId}`}
              data-stage={d.stage}
              aria-labelledby={`feature-${d.dishId}-name`}
              className={`stage-panel ${panelTone[d.stage]} page-grid content-center gap-y-6`}
            >
              {d.stage === "fire" ? (
                // The handi's rim: its expanding edge masks the cut to the pass.
                // It sits under this panel's text so it never crosses copy.
                <div aria-hidden="true" className="stage-ring">
                  <div className="stage-rim" />
                </div>
              ) : null}
              <div className="stage-settle relative col-span-4 self-center md:col-span-5">
                <p className="text-[0.95rem] uppercase tracking-[0.16em] opacity-80">
                  <span className="tabular">0{i + 1}</span> · {d.stage}
                </p>
                <h3
                  id={`feature-${d.dishId}-name`}
                  tabIndex={-1}
                  className="mt-3 text-[length:var(--step-dish)] leading-[0.95] tracking-[-0.01em] outline-none"
                >
                  {dish.name}
                </h3>
                <p className="mt-4 max-w-[34ch] text-[1.05rem] opacity-90">{d.caption}</p>
                <Link
                  href={dishHref(dish.id)}
                  onClick={() => rememberReturnDish(dish.id)}
                  className={`mt-6 inline-flex min-h-11 items-center gap-3 border-b-2 pb-1 text-[1rem] font-medium uppercase tracking-[0.12em] ${
                    d.stage === "table" ? "border-copper text-clove" : "border-copper-on-dark text-linen"
                  }`}
                >
                  {copy.feature.menuLink}
                  <span className="sr-only">: {dish.name}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
              <div className="stage-settle relative col-span-4 flex items-center justify-center md:col-span-6 md:col-start-7">
                <Drawing className="h-auto max-h-[38svh] w-full md:max-h-[64svh]" />
              </div>
            </article>
          );
        })}

        {/* The linen edge, which settles onto the menu paper below. */}
        <div aria-hidden="true" className="stage-edge z-20" />
      </div>
    </section>
  );
}
