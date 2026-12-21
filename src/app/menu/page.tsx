import type { Metadata } from "next";
import { MenuView } from "@/components/pashtun/MenuView";
import { SiteFooter } from "@/components/pashtun/SiteFooter";
import { SiteHeader } from "@/components/pashtun/SiteHeader";
import { copy } from "@/content/copy";

export const metadata: Metadata = {
  title: copy.meta.menuTitle,
  description: copy.meta.description,
};

export default function MenuPage() {
  return (
    <>
      <SiteHeader current="menu" />
      <main id="main">
        <MenuView />
      </main>
      <SiteFooter />
    </>
  );
}
