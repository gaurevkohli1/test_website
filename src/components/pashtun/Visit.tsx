import { copy } from "@/content/copy";
import { followLinks, mapHref, restaurant } from "@/content/restaurant";
import { PinMark } from "./drawings";
import { secondaryButton } from "./Hero";
import { TableRequest } from "./TableRequest";

export function Visit() {
  return (
    <section id="visit" aria-labelledby="visit-title" className="bg-clove py-20 md:py-28">
      <div className="page-grid gap-y-12">
        <div className="col-span-4 md:col-span-5">
          <h2 id="visit-title" className="text-[length:var(--step-h2)] leading-[1.02]">
            {copy.visit.heading}
          </h2>
          <div className="mt-8 flex gap-4">
            <PinMark className="pin mt-1 h-10 w-8 shrink-0 text-copper-on-dark" />
            <address className="not-italic">
              <span className="block font-serif text-[length:var(--step-h3)] leading-tight">{restaurant.name}</span>
              {restaurant.address.lines.map((line) => (
                <span key={line} className="block text-[1.15rem] text-linen-muted">
                  {line}
                </span>
              ))}
            </address>
          </div>
          <a href={mapHref} target="_blank" rel="noopener noreferrer" className={`${secondaryButton} mt-8`}>
            {copy.visit.mapAction}
            <span className="sr-only">(opens in a new tab)</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="col-span-4 md:col-span-6 md:col-start-7">
          {restaurant.hours || restaurant.phone || restaurant.email ? (
            <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-3 border-t border-linen/20 pt-6">
              {restaurant.hours?.map((h) => (
                <div key={h.days} className="contents">
                  <dt className="text-linen-muted">{h.days}</dt>
                  <dd className="tabular">{h.hours}</dd>
                </div>
              ))}
              {restaurant.phone ? (
                <div className="contents">
                  <dt className="text-linen-muted">Phone</dt>
                  <dd>
                    <a href={restaurant.phone.href} className="inline-flex min-h-11 items-center underline underline-offset-4">
                      {restaurant.phone.display}
                    </a>
                  </dd>
                </div>
              ) : null}
              {restaurant.email ? (
                <div className="contents">
                  <dt className="text-linen-muted">Email</dt>
                  <dd>
                    <a href={`mailto:${restaurant.email}`} className="inline-flex min-h-11 items-center underline underline-offset-4">
                      {restaurant.email}
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>
          ) : (
            <p className="border-t border-linen/20 pt-6 text-linen-muted">{copy.visit.detailsPending}</p>
          )}

          <div className="mt-12 border-t border-linen/20 pt-6">
            <h3 className="text-[length:var(--step-h3)] leading-tight">{copy.visit.requestHeading}</h3>
            <p className="mt-3 max-w-[48ch] text-linen-muted">{copy.visit.requestBody}</p>
            <div className="mt-6">
              <TableRequest />
            </div>
          </div>

          {followLinks.length > 0 ? (
            <div className="mt-12 border-t border-linen/20 pt-6">
              <h3 className="text-[length:var(--step-h3)] leading-tight">{copy.follow.heading}</h3>
              <ul className="mt-3 flex flex-wrap gap-x-6">
                {followLinks.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} rel="noopener noreferrer" target="_blank" className="inline-flex min-h-11 items-center underline underline-offset-4">
                      {l.label}
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
