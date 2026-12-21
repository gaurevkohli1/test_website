import Link from "next/link";
import { copy } from "@/content/copy";
import { categories, menuItems, menuSource } from "@/content/menu";
import { primaryButton } from "./Hero";

/** Linen "menu paper" the featured sequence settles onto. Type-led, no photos. */
export function MenuPaper() {
  return (
    <section aria-labelledby="menu-paper-title" className="on-linen relative bg-linen pb-20 pt-14 text-clove md:pb-28 md:pt-20">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-copper" />
      <div className="page-grid gap-y-10">
        <div className="col-span-4 md:col-span-4">
          <h2 id="menu-paper-title" className="text-[length:var(--step-h2)] leading-[1.02]">
            The menu
          </h2>
          <p className="mt-4 max-w-[34ch] text-ink-muted">
            Search by dish or ingredient, filter, and jump straight to a section.
          </p>
          <Link href="/menu" scroll={false} className={`${primaryButton} mt-7`}>
            {copy.hero.menuAction}
          </Link>
          {menuSource === "specimen" ? (
            <p className="mt-6 max-w-[40ch] text-[0.85rem] text-ink-muted">{copy.specimenNotice}</p>
          ) : null}
        </div>
        <nav aria-label="Menu sections" className="col-span-4 md:col-span-7 md:col-start-6">
          <ol className="border-t border-clove/20">
            {categories.map((category, i) => {
              const count = menuItems.filter((item) => item.categoryId === category.id).length;
              return (
                <li key={category.id} className="border-b border-clove/20">
                  <Link
                    href={`/menu#cat-${category.id}`}
                    className="group flex min-h-16 items-baseline gap-4 py-4 hover:text-copper"
                  >
                    <span className="tabular w-8 shrink-0 text-[0.9rem] text-ink-muted">0{i + 1}</span>
                    <span className="font-serif text-[length:var(--step-h3)] leading-tight">{category.name}</span>
                    <span
                      aria-hidden="true"
                      className="mx-2 hidden flex-1 translate-y-[-0.3em] border-b border-dotted border-clove/40 sm:block"
                    />
                    <span className="tabular ml-auto shrink-0 text-[0.9rem] text-ink-muted sm:ml-0">
                      {count} {count === 1 ? "dish" : "dishes"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </section>
  );
}
