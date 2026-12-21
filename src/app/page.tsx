import { FeatureStage } from "@/components/pashtun/FeatureStage";
import { Hero } from "@/components/pashtun/Hero";
import { MenuPaper } from "@/components/pashtun/MenuPaper";
import { SiteFooter } from "@/components/pashtun/SiteFooter";
import { SiteHeader } from "@/components/pashtun/SiteHeader";
import { Visit } from "@/components/pashtun/Visit";
import { featuredDishes } from "@/content/media";

// Delivery-platform links are deliberately not imported here: they belong on /menu only.
export default function Home() {
  return (
    <>
      <SiteHeader current="home" />
      <main id="main">
        <Hero />
        <FeatureStage dishes={featuredDishes} />
        <MenuPaper />
        <Visit />
      </main>
      <SiteFooter />
    </>
  );
}
