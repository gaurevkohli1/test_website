"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { copy } from "@/content/copy";
import { featuredDishes } from "@/content/media";
import {
  categories,
  dietaryOptions,
  formatPrice,
  menuItems,
  menuSource,
  type Dietary,
  type MenuItem,
} from "@/content/menu";
import { deliveryLinks } from "@/content/restaurant";
import { cancelFrame, scheduleFrame, type FrameJob } from "@/lib/frame";
import { loadMenuView, peekReturnDish, saveMenuView } from "@/lib/return-state";

const normalise = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

const categoryName = new Map(categories.map((c) => [c.id, c.name]));

function matches(item: MenuItem, query: string, dietary: Dietary[]) {
  if (dietary.some((d) => !item.dietary?.includes(d))) return false;
  if (!query) return true;
  const haystack = normalise(
    [item.name, item.description ?? "", categoryName.get(item.categoryId) ?? "", ...(item.dietary ?? [])].join(" "),
  );
  return normalise(query)
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

const dishIdFromHash = (hash: string) => (hash.startsWith("#dish-") ? hash.slice(6) : null);


export function MenuView() {
  const [query, setQuery] = useState("");
  const [dietary, setDietary] = useState<Dietary[]>([]);
  const [activeDish, setActiveDish] = useState<string | null>(null);
  const [returnDish, setReturnDish] = useState<string | null>(null);
  const [restored, setRestored] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollYRef = useRef(0);
  const pendingScroll = useRef<{ kind: "el"; id: string; focus: boolean } | { kind: "y"; y: number } | null>(null);

  const results = useMemo(() => menuItems.filter((item) => matches(item, query, dietary)), [query, dietary]);
  const visibleIds = useMemo(() => new Set(results.map((r) => r.id)), [results]);
  const filtering = query !== "" || dietary.length > 0;

  // Restore: a hash (dish or section) wins; otherwise the guest's last view.
  useEffect(() => {
    const saved = loadMenuView();
    const url = new URL(window.location.href);
    const urlQuery = url.searchParams.get("q");
    const hash = window.location.hash;
    const targetDish = menuItems.find((i) => `#dish-${i.id}` === hash);
    const targetCat = categories.find((c) => `#cat-${c.id}` === hash);
    let q = urlQuery ?? saved?.query ?? "";
    let diet = (saved?.dietary ?? []).filter((d): d is Dietary => dietaryOptions.includes(d as Dietary));
    const hidesTarget =
      (targetDish && !matches(targetDish, q, diet)) ||
      (targetCat && !menuItems.some((i) => i.categoryId === targetCat.id && matches(i, q, diet)));
    if (hidesTarget) {
      // Never hide the dish or section the guest came to see.
      q = "";
      diet = [];
    }
    const restoreY = saved && urlQuery === null ? saved.scrollY : 0;
    scrollYRef.current = restoreY;
    pendingScroll.current = targetDish
      ? { kind: "el", id: `dish-${targetDish.id}`, focus: true }
      : targetCat
        ? { kind: "el", id: `cat-${targetCat.id}`, focus: false }
        : { kind: "y", y: restoreY };
    /* eslint-disable react-hooks/set-state-in-effect -- one-time restore from URL and session storage */
    setQuery(q);
    setDietary(diet);
    setActiveDish(targetDish ? targetDish.id : (saved?.activeDish ?? null));
    setReturnDish(peekReturnDish());
    setRestored(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Apply the pending scroll after the restored state has rendered.
  useEffect(() => {
    if (!restored || !pendingScroll.current) return;
    const pending = pendingScroll.current;
    pendingScroll.current = null;
    const frame = requestAnimationFrame(() => {
      if (pending.kind === "el") {
        const el = document.getElementById(pending.id);
        el?.scrollIntoView({ block: "start" });
        if (pending.focus) el?.focus({ preventScroll: true });
      } else {
        window.scrollTo(0, pending.y);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [restored]);

  // Persist the view: query in the URL, everything else in the session.
  const persist = useCallback(() => {
    if (!restored) return;
    saveMenuView({ query, dietary, activeDish, scrollY: scrollYRef.current });
  }, [restored, query, dietary, activeDish]);
  const persistRef = useRef(persist);
  useEffect(() => {
    persistRef.current = persist;
  }, [persist]);

  // Track scroll through the shared frame scheduler (reads only). Ignore
  // scrolls once this view has left the document: they belong to the next page.
  useEffect(() => {
    let saveTimer = 0;
    const job: FrameJob = {
      read() {
        if (!rootRef.current?.isConnected) return;
        scrollYRef.current = window.scrollY;
        window.clearTimeout(saveTimer);
        saveTimer = window.setTimeout(() => persistRef.current(), 200);
      },
      write() {},
    };
    const onScroll = () => scheduleFrame(job);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(saveTimer);
      cancelFrame(job);
    };
  }, []);

  useEffect(() => {
    if (!restored) return;
    const url = new URL(window.location.href);
    if (query) url.searchParams.set("q", query);
    else url.searchParams.delete("q");
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
    persist();
  }, [restored, query, persist]);

  useEffect(() => {
    window.addEventListener("pagehide", persist);
    return () => {
      window.removeEventListener("pagehide", persist);
      persist();
    };
  }, [persist]);

  // In-page dish links (e.g. browser back between hashes).
  useEffect(() => {
    const onHash = () => {
      const id = dishIdFromHash(window.location.hash);
      if (!id) return;
      setActiveDish(id);
      if (!visibleIds.has(id)) {
        setQuery("");
        setDietary([]);
      }
      requestAnimationFrame(() => {
        const el = document.getElementById(`dish-${id}`);
        el?.scrollIntoView({ block: "start" });
        el?.focus({ preventScroll: true });
      });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [visibleIds]);

  const clearAll = () => {
    setQuery("");
    setDietary([]);
    searchRef.current?.focus();
  };

  const toggleDietary = (d: Dietary) =>
    setDietary((current) => (current.includes(d) ? current.filter((x) => x !== d) : [...current, d]));

  const visibleCategories = categories.filter((c) => results.some((r) => r.categoryId === c.id));
  const returnFeature = featuredDishes.find((f) => f.dishId === returnDish);
  const returnName = returnFeature ? menuItems.find((i) => i.id === returnFeature.dishId)?.name : undefined;

  return (
    <div ref={rootRef} className="on-linen bg-linen pb-24 text-clove">
      <div className="page-grid gap-y-6 pt-10 md:pt-16">
        <div className="col-span-4 md:col-span-7">
          {returnFeature && returnName ? (
            <Link
              href={`/#feature-${returnFeature.dishId}`}
              className="-ml-1 mb-4 inline-flex min-h-11 items-center gap-2 px-1 text-[0.95rem] uppercase tracking-[0.12em] text-ink-muted hover:text-clove"
            >
              <span aria-hidden="true">←</span> {copy.menu.backToHome} {returnName}
            </Link>
          ) : null}
          <h1 className="text-[length:var(--step-display)] leading-[0.95]">{copy.menu.heading}</h1>
          {menuSource === "specimen" ? (
            <p className="mt-4 max-w-[58ch] border-l-2 border-copper pl-4 text-[0.95rem] text-ink-muted">
              {copy.specimenNotice} Prices aren’t shown because none have been supplied.
            </p>
          ) : null}
        </div>
      </div>

      {/* Controls: search, dietary filters, section anchors */}
      <div className="z-30 mt-8 md:sticky md:top-[var(--header-h)] border-y border-clove/15 bg-linen/95 py-3 backdrop-blur-sm">
        <div className="page-grid gap-y-3">
          <form role="search" onSubmit={(e) => e.preventDefault()} className="col-span-4 flex items-end gap-3 md:col-span-5" action="/menu">
            <label className="flex-1">
              <span className="sr-only">{copy.menu.searchLabel}</span>
              <input
                ref={searchRef}
                type="search"
                name="q"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.menu.searchPlaceholder}
                autoComplete="off"
                className="block min-h-11 w-full border border-clove/40 bg-white/70 px-3 text-[1rem] text-clove placeholder:text-ink-muted"
              />
            </label>
            {filtering ? (
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex min-h-11 shrink-0 items-center border border-clove/50 px-4 text-[0.95rem] font-medium uppercase tracking-[0.1em] hover:bg-clove/5"
              >
                {copy.menu.clear}
              </button>
            ) : null}
          </form>
          {dietaryOptions.length > 0 ? (
            <fieldset className="col-span-4 flex flex-wrap items-center gap-2 md:col-span-7 md:justify-self-end">
              <legend className="sr-only">{copy.menu.dietaryLabel}</legend>
              {dietaryOptions.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={dietary.includes(d)}
                  onClick={() => toggleDietary(d)}
                  className="inline-flex min-h-11 items-center gap-2 border border-clove/40 px-4 text-[0.95rem] aria-pressed:border-clove aria-pressed:bg-clove aria-pressed:text-linen"
                >
                  <span aria-hidden="true">{dietary.includes(d) ? "✓" : "+"}</span>
                  {d}
                </button>
              ))}
            </fieldset>
          ) : null}
          <nav aria-label="Menu sections" className="col-span-4 -mx-5 overflow-x-auto px-5 md:col-span-12 md:mx-0 md:px-0">
            <ul className="flex gap-1 whitespace-nowrap">
              {visibleCategories.map((c) => (
                <li key={c.id}>
                  <a
                    href={`#cat-${c.id}`}
                    className="-ml-0 inline-flex min-h-11 items-center px-3 text-[0.95rem] uppercase tracking-[0.12em] underline-offset-8 hover:underline first:pl-0"
                  >
                    {c.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {restored ? `${results.length} ${results.length === 1 ? "dish" : "dishes"} shown` : ""}
      </p>

      <div className="page-grid pt-10">
        <div className="col-span-4 md:col-span-10 md:col-start-2 lg:col-span-8 lg:col-start-3">
          {results.length === 0 ? (
            <div className="border-t border-clove/20 py-12">
              <p className="font-serif text-[length:var(--step-h3)]">
                No dishes match {query ? <>“{query}”</> : "these filters"}.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-6 inline-flex min-h-11 items-center bg-clove px-6 text-[1rem] font-medium uppercase tracking-[0.12em] text-linen"
              >
                {query && dietary.length === 0 ? copy.menu.clearSearch : copy.menu.clear}
              </button>
            </div>
          ) : (
            visibleCategories.map((c) => (
              <section key={c.id} id={`cat-${c.id}`} aria-labelledby={`cat-${c.id}-title`} className="mb-14">
                <h2 id={`cat-${c.id}-title`} className="border-b border-copper pb-3 text-[length:var(--step-h2)] leading-tight">
                  {c.name}
                </h2>
                <ul>
                  {results
                    .filter((item) => item.categoryId === c.id)
                    .map((item) => (
                      <li
                        key={item.id}
                        id={`dish-${item.id}`}
                        tabIndex={-1}
                        aria-current={activeDish === item.id ? "true" : undefined}
                        className="relative border-b border-clove/15 py-5 outline-none focus-visible:outline-2 focus-visible:outline-copper aria-[current=true]:bg-[#efe4cf] aria-[current=true]:before:absolute aria-[current=true]:before:inset-y-0 aria-[current=true]:before:-left-4 aria-[current=true]:before:w-[3px] aria-[current=true]:before:bg-copper"
                      >
                        <div className="flex items-baseline gap-4">
                          <h3 className="font-serif text-[length:var(--step-h3)] leading-tight">{item.name}</h3>
                          {item.price !== undefined ? (
                            <>
                              <span aria-hidden="true" className="flex-1 translate-y-[-0.3em] border-b border-dotted border-clove/40" />
                              <span className="tabular shrink-0 font-sans text-[1.05rem] font-medium">{formatPrice(item.price)}</span>
                            </>
                          ) : null}
                        </div>
                        {item.description ? <p className="mt-1 max-w-[56ch] text-ink-muted">{item.description}</p> : null}
                        {item.dietary?.length ? (
                          <p className="mt-2 text-[0.85rem] uppercase tracking-[0.12em] text-copper">{item.dietary.join(" · ")}</p>
                        ) : null}
                        {activeDish === item.id ? <span className="sr-only">(selected dish)</span> : null}
                      </li>
                    ))}
                </ul>
              </section>
            ))
          )}

          {deliveryLinks.length > 0 ? (
            <section aria-labelledby="delivery-title" className="border-t border-clove/20 pt-8">
              <h2 id="delivery-title" className="text-[length:var(--step-h3)]">
                {copy.menu.deliveryHeading}
              </h2>
              <ul className="mt-3 flex flex-wrap gap-x-6">
                {deliveryLinks.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">
                      {l.label}
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
