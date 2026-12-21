import Link from "next/link";
import { restaurant } from "@/content/restaurant";

export function SiteFooter() {
  return (
    <footer className="border-t border-linen/15 bg-clove py-10 text-[0.95rem] text-linen-muted">
      <div className="page-grid gap-y-4">
        <p className="col-span-4 md:col-span-6">
          <span className="font-serif text-[1.25rem] text-linen">{restaurant.name}</span>
          <span className="mx-3" aria-hidden="true">·</span>
          {restaurant.address.lines.join(", ")}
        </p>
        <nav aria-label="Footer" className="col-span-4 md:col-span-6 md:justify-self-end">
          <ul className="-ml-3 flex md:-mr-3 md:ml-0">
            <li>
              <Link href="/menu" scroll={false} className="inline-flex min-h-11 items-center px-3 hover:text-linen">
                Menu
              </Link>
            </li>
            <li>
              <Link href="/#visit" className="inline-flex min-h-11 items-center px-3 hover:text-linen">
                Visit
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
