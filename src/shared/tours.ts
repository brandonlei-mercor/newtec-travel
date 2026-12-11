/*
 * The packaged tours the agency sells. Each one is a fixed departure: the dates,
 * the flights, the hotels and the price are set by the agency, and the customer
 * only says who is coming and whether they want Business Class quoted. Words a
 * customer reads live in the message files under `Tours.<key>`; this file holds
 * what code needs to reason about: dates, the route the contract checks, the
 * price, and which photograph goes where.
 */

export const TOUR_SLUGS = ["vietnam-classic-discovery"] as const;
export type TourSlug = (typeof TOUR_SLUGS)[number];

export type TourRegion = {
  /** Message key under `Tours.<key>.regions`. */
  key: string;
  firstDay: number;
  lastDay: number;
  image: string;
  stars: number;
};

export type TourStop = { key: string; nights: number; sea?: boolean };

export type Tour = {
  slug: TourSlug;
  /** The product name, the same in both languages, for the email and the board. */
  name: string;
  /** Message namespace under `Tours`. */
  key: string;
  /** The whole package, per person, in US dollars. */
  priceFromUsd: number;
  /*
   * The flights the package is built around. A request for this tour must name
   * exactly these, so the board can never show a tour with somebody else's dates.
   */
  origin: "SFO";
  destination: "SGN";
  departureDate: string;
  returnDate: string;
  heroImage: string;
  closingImage: string;
  cabinImages: { economy: string; business: string };
  stops: TourStop[];
  regions: TourRegion[];
};

export const TOURS: Record<TourSlug, Tour> = {
  "vietnam-classic-discovery": {
    slug: "vietnam-classic-discovery",
    name: "Vietnam Classic Discovery",
    key: "classicDiscovery",
    priceFromUsd: 4200,
    origin: "SFO",
    destination: "SGN",
    departureDate: "2027-04-01",
    returnDate: "2027-04-14",
    heroImage: "/images/travel/halong-bay-sunset.jpg",
    closingImage: "/images/travel/hoi-an-night.jpg",
    cabinImages: {
      economy: "/images/travel/halong-bay-panorama.jpg",
      business: "/images/travel/golden-gate-sunset.jpg"
    },
    stops: [
      { key: "phuQuoc", nights: 3 },
      { key: "hanoi", nights: 1 },
      { key: "ninhBinh", nights: 1 },
      { key: "haLong", nights: 1, sea: true },
      { key: "hoiAn", nights: 4 },
      { key: "saigon", nights: 1 }
    ],
    regions: [
      {
        key: "phuQuoc",
        firstDay: 1,
        lastDay: 5,
        image: "/images/travel/phu-quoc-bai-kem.jpg",
        stars: 4
      },
      {
        key: "hanoi",
        firstDay: 6,
        lastDay: 7,
        image: "/images/tours/hanoi-one-pillar-pagoda.jpg",
        stars: 4
      },
      {
        key: "haLong",
        firstDay: 8,
        lastDay: 9,
        image: "/images/travel/halong-bay-panorama.jpg",
        stars: 5
      },
      {
        key: "hoiAn",
        firstDay: 10,
        lastDay: 12,
        image: "/images/tours/hoi-an-ancient-town.jpg",
        stars: 4
      },
      {
        key: "saigon",
        firstDay: 13,
        lastDay: 14,
        image: "/images/tours/saigon-central-post-office.jpg",
        stars: 4
      }
    ]
  }
};

export function isTourSlug(value: string): value is TourSlug {
  return (TOUR_SLUGS as readonly string[]).includes(value);
}

/** Every tour, in the order they are listed on the site. */
export const TOUR_LIST: Tour[] = TOUR_SLUGS.map((slug) => TOURS[slug]);

/*
 * A fixed departure stops taking requests the day before it leaves: the
 * contract refuses a departure date in the past, and a request on the morning
 * of the flight is one nobody can act on. Compared as calendar dates in UTC,
 * the same way the contract compares them.
 */
export function isTourOpen(tour: Tour, now: Date = new Date()): boolean {
  return now.toISOString().slice(0, 10) < tour.departureDate;
}

/** The tours still taking requests, for the listings. */
export function openTours(now: Date = new Date()): Tour[] {
  return TOUR_LIST.filter((tour) => isTourOpen(tour, now));
}
