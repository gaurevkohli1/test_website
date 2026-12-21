"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { copy } from "@/content/copy";
import { restaurant } from "@/content/restaurant";
import { primaryButton } from "./Hero";

function todayISO() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(y, m - 1, d));
}

function formatTime(hhmm: string) {
  const [h, min] = hhmm.split(":").map(Number);
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })
    .format(new Date(2000, 0, 1, h, min));
}

export function buildRequestText(date: string, time: string, party: number) {
  if (!date || !time || !party) return "";
  const people = party === 1 ? "1 person" : `${party} people`;
  return [
    `Hello ${restaurant.name},`,
    "",
    `I’d like to request a table for ${people} on ${formatDate(date)} at ${formatTime(time)}.`,
    "Please let me know whether you can seat us.",
    "",
    "I understand this is a request, not a confirmed reservation.",
  ].join("\n");
}

const field =
  "mt-2 block min-h-11 w-full border border-clove/40 bg-white/60 px-3 text-[1rem] text-clove focus-visible:border-copper";

export function TableRequest() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("20:00");
  const [party, setParty] = useState(2);
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [minDate, setMinDate] = useState<string | undefined>(undefined);
  const ids = useId();
  // Disabled until hydrated, so the button is never a dead control.
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const text = useMemo(() => buildRequestText(date, time, party), [date, time, party]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    // Restore focus to whatever opened the dialog.
    const onClose = () => {
      openerRef.current?.focus();
      setStatus("idle");
    };
    // Keep Tab cycling inside the dialog.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>("button, input, select, textarea, a[href]"),
      ).filter((el) => !el.hasAttribute("disabled"));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    dialog.addEventListener("close", onClose);
    dialog.addEventListener("keydown", onKeyDown);
    return () => {
      dialog.removeEventListener("close", onClose);
      dialog.removeEventListener("keydown", onKeyDown);
      if (dialog.open) dialog.close();
    };
  }, []);

  const open = (event: React.MouseEvent<HTMLButtonElement>) => {
    openerRef.current = event.currentTarget;
    setMinDate(todayISO());
    dialogRef.current?.showModal();
  };

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
      const area = dialogRef.current?.querySelector("textarea");
      area?.focus();
      area?.select();
    }
  };

  return (
    <>
      <button type="button" onClick={open} disabled={!hydrated} className={`${primaryButton} disabled:opacity-60`}>
        {copy.visit.requestAction}
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={`${ids}-title`}
        aria-describedby={`${ids}-intro`}
        className="on-linen m-auto w-[min(100vw-24px,560px)] max-h-[calc(100svh-24px)] overflow-y-auto bg-linen p-0 text-clove backdrop:bg-clove/80"
      >
        <form method="dialog" onSubmit={(e) => e.preventDefault()} className="p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <h2 id={`${ids}-title`} className="text-[length:var(--step-h3)] leading-tight">
              {copy.request.title}
            </h2>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="-mr-2 -mt-2 inline-flex min-h-11 min-w-11 items-center justify-center text-[1.5rem]"
              aria-label={copy.request.close}
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
          <p id={`${ids}-intro`} className="mt-3 text-[0.95rem] text-ink-muted">
            {copy.request.intro}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <label className="col-span-2 text-[0.9rem] font-medium uppercase tracking-[0.1em] sm:col-span-1">
              Date
              <input type="date" required min={minDate} value={date} onChange={(e) => setDate(e.target.value)} className={field} />
            </label>
            <label className="text-[0.9rem] font-medium uppercase tracking-[0.1em]">
              Time
              <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} className={field} />
            </label>
            <label className="text-[0.9rem] font-medium uppercase tracking-[0.1em]">
              Party size
              <select value={party} onChange={(e) => setParty(Number(e.target.value))} className={field}>
                {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="mt-6 block text-[0.9rem] font-medium uppercase tracking-[0.1em]">
            Your request
            <textarea
              readOnly
              rows={7}
              value={text || "Choose a date to complete your request."}
              className="mt-2 block w-full resize-none border border-clove/30 bg-white/60 p-3 font-sans text-[1rem] normal-case tracking-normal text-clove"
            />
          </label>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <button type="button" onClick={copyText} disabled={!text} className={`${primaryButton} disabled:opacity-50`}>
              {copy.request.copyAction}
            </button>
            <p role="status" className="min-h-6 flex-1 text-[0.95rem]">
              {status === "copied" ? copy.request.copied : status === "failed" ? copy.request.copyFailed : ""}
            </p>
          </div>
          <p className="mt-5 border-t border-clove/20 pt-4 text-[0.85rem] text-ink-muted">
            {restaurant.phone
              ? `Send it to ${restaurant.name} on ${restaurant.phone.display}.`
              : `${restaurant.name} hasn’t confirmed a booking phone or channel for this site yet, so send it through a channel you know is theirs.`}
          </p>
        </form>
      </dialog>
    </>
  );
}
