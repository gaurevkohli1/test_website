/**
 * Restaurant facts. Only values the client has approved belong here.
 * A `null` means "not supplied": the UI hides that line or uses its stated
 * fallback. Never fill these from guesswork or third-party listings.
 */

export interface RestaurantFacts {
  name: string;
  /** Approved logo file in /public. null = not supplied, wordmark is typeset. */
  logo: { src: string; width: number; height: number; alt: string } | null;
  address: {
    lines: string[];
    /** Query used to open a map search. Built only from supplied address text. */
    mapQuery: string;
  };
  /** Approved opening hours, e.g. [{ days: "Daily", hours: "12:00–23:00" }] */
  hours: { days: string; hours: string }[] | null;
  phone: { display: string; href: string } | null;
  email: string | null;
  /** A verified booking channel (URL or tel:). null = no reservation action. */
  bookingChannel: { label: string; href: string } | null;
  social: {
    instagram: string | null;
    facebook: string | null;
  };
  /** Delivery links. Rendered on /menu only, never on the homepage. */
  delivery: {
    zomato: string | null;
    swiggy: string | null;
  };
}

export const restaurant: RestaurantFacts = {
  name: "Pashtun",
  logo: null,
  address: {
    lines: ["Sector 35B", "Chandigarh"],
    mapQuery: "Pashtun, Sector 35B, Chandigarh",
  },
  hours: null,
  phone: null,
  email: null,
  bookingChannel: null,
  social: {
    instagram: null,
    facebook: null,
  },
  delivery: {
    zomato: null,
    swiggy: null,
  },
};

export const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  restaurant.address.mapQuery,
)}`;

export const followLinks = (
  [
    ["Instagram", restaurant.social.instagram],
    ["Facebook", restaurant.social.facebook],
  ] as const
).flatMap(([label, href]) => (href ? [{ label, href }] : []));

export const deliveryLinks = (
  [
    ["Zomato", restaurant.delivery.zomato],
    ["Swiggy", restaurant.delivery.swiggy],
  ] as const
).flatMap(([label, href]) => (href ? [{ label, href }] : []));
