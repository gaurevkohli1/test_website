import Link from "next/link";
import { copy } from "@/content/copy";
import { heroImage } from "@/content/media";
import { restaurant } from "@/content/restaurant";
import { KitchenPassArt, PinMark } from "./drawings";

export const primaryButton =
  "inline-flex min-h-11 items-center justify-center gap-2 bg-copper px-6 text-[1rem] font-medium uppercase tracking-[0.12em] text-linen transition-colors hover:bg-[#8f3e1b]";
export const secondaryButton =
  "inline-flex min-h-11 items-center justify-center gap-2 border border-linen/50 px-6 text-[1rem] font-medium uppercase tracking-[0.12em] text-linen transition-colors hover:border-linen hover:bg-linen/10";

function HeroMedia() {
  if (!heroImage) {
    return <KitchenPassArt className="h-full w-full" />;
  }
  // Approved photograph: one <picture>, so only the matching breakpoint's
  // source is fetched, eagerly and at high priority.
  return (
    <picture>
      {heroImage.sources.map((s) => (
        <source key={s.media} media={s.media} srcSet={s.srcSet} width={s.width} height={s.height} />
      ))}
      <img
        src={heroImage.fallbackSrc}
        alt={heroImage.alt}
        width={heroImage.width}
        height={heroImage.height}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className="h-full w-full object-cover object-right"
      />
    </picture>
  );
}

const breakAt = copy.hero.title.lastIndexOf(" ");
const titleLead = copy.hero.title.slice(0, breakAt);
const titleLast = copy.hero.title.slice(breakAt + 1);

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden lg:h-[clamp(440px,42vw,780px)]">
      {/* Media: below the text on phones and tablets, full-bleed behind it from lg up. */}
      <div className="relative z-10 page-grid pt-10 pb-8 md:pt-16 lg:h-full lg:content-center lg:py-0">
        <div className="col-span-4 md:col-span-8 lg:col-span-5">
          <h1 id="hero-title" className="text-[length:var(--step-display)] leading-[0.95] tracking-[-0.01em]">
            {titleLead}
            <br />
            {titleLast}
          </h1>
          <p className="mt-5 max-w-[30ch] text-[1.15rem] text-linen-muted">{copy.hero.lede}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/menu" scroll={false} className={primaryButton}>
              {copy.hero.menuAction}
            </Link>
            <Link href="/#visit" className={secondaryButton}>
              {copy.hero.visitAction}
            </Link>
          </div>
          <p className="mt-6 flex items-center gap-2 text-[0.95rem] uppercase tracking-[0.14em] text-linen-muted">
            <PinMark className="pin h-5 w-4 shrink-0 text-copper-on-dark" />
            {restaurant.address.lines.join(", ")}
          </p>
        </div>
      </div>
      <div className="relative aspect-[16/10] w-full md:aspect-[2/1] lg:absolute lg:inset-0 lg:aspect-auto">
        <HeroMedia />
        {/* local text backing over the dark left of the frame */}
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden bg-[linear-gradient(90deg,#201512_0%,#201512cc_34%,#20151200_58%)] lg:block"
        />
      </div>
      <div aria-hidden="true" className="copper-rule absolute inset-x-0 bottom-0 z-20" />
    </section>
  );
}
