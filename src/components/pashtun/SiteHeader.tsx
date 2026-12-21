import Image from "next/image";
import Link from "next/link";
import { restaurant } from "@/content/restaurant";

const navLink =
  "inline-flex min-h-11 min-w-11 items-center justify-center px-3 text-[0.95rem] font-medium uppercase tracking-[0.14em] text-linen hover:text-copper-on-dark aria-[current=page]:underline aria-[current=page]:decoration-copper aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8";

export function SiteHeader({ current }: { current: "home" | "menu" }) {
  return (
    <>
      <a href="#main" className="skip-link bg-linen px-4 py-3 font-medium text-clove">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-linen/15 bg-clove/95 backdrop-blur-sm">
        <div className="page-grid h-[var(--header-h)] items-center">
          <Link
            href="/"
            className="col-span-2 inline-flex min-h-11 items-center self-center md:col-span-4"
            aria-current={current === "home" ? "page" : undefined}
          >
            {restaurant.logo ? (
              <Image
                src={restaurant.logo.src}
                width={restaurant.logo.width}
                height={restaurant.logo.height}
                alt={restaurant.logo.alt}
                className="h-8 w-auto"
                priority
              />
            ) : (
              <span className="font-serif text-[1.6rem] leading-none tracking-[0.01em]">{restaurant.name}</span>
            )}
          </Link>
          <nav aria-label="Primary" className="col-span-2 justify-self-end md:col-span-8">
            <ul className="-mr-3 flex items-center">
              <li>
                <Link href="/menu" scroll={false} className={navLink} aria-current={current === "menu" ? "page" : undefined}>
                  Menu
                </Link>
              </li>
              <li>
                <Link href="/#visit" className={navLink}>
                  Visit
                </Link>
              </li>
              {restaurant.bookingChannel ? (
                <li className="ml-2">
                  <a
                    href={restaurant.bookingChannel.href}
                    className="inline-flex min-h-11 items-center bg-copper px-4 text-[0.95rem] font-medium uppercase tracking-[0.14em] text-linen hover:bg-[#8f3e1b]"
                  >
                    {restaurant.bookingChannel.label}
                  </a>
                </li>
              ) : null}
            </ul>
          </nav>
        </div>
      </header>
    </>
  );
}
