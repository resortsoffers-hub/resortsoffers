/**
 * Published packages: the list behind /packages.
 *
 * Rule (owner, Dec 2026): a package with a current rate shows its rate; anything
 * without one shows "Price on request". Rates change daily, so:
 *   - only enter rates the owner has supplied, never estimates;
 *   - `rateValidUntil` is required with a rate. After that date (Dubai time) the
 *     card switches to "Price on request" by itself;
 *   - `hideAfter` removes the card completely (e.g. the travel period is over).
 */
export interface PackageRate {
  amount: number;
  currency: "USD" | "AED" | "SAR" | "EUR";
  /** What the amount covers, e.g. "per villa, 2 adults". */
  basis_en: string;
  basis_ar?: string;
}

interface PackageBase {
  id: string;
  title_en: string;
  title_ar?: string;
  /** Slug from src/lib/destinations.ts, e.g. "maldives". */
  destination: string;
  nights?: number;
  /** Travel period as supplied, e.g. "5 Jan – 31 Mar 2027". */
  travel_en?: string;
  travel_ar?: string;
  includes_en: string[];
  includes_ar?: string[];
  /** Image or flyer: a file in /public or an imported asset. */
  image?: string;
  /** YYYY-MM-DD */
  hideAfter?: string;
}

export type TravelPackage = PackageBase &
  ({ rate: PackageRate; rateValidUntil: string } | { rate?: undefined; rateValidUntil?: undefined });

/** Newest first. */
export const PACKAGES: TravelPackage[] = [];

/** Today's date in Dubai as YYYY-MM-DD. */
export const dubaiToday = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dubai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);

export const visiblePackages = (list: TravelPackage[], today = dubaiToday()) =>
  list.filter((p) => !p.hideAfter || p.hideAfter >= today);

/** The rate if it is still valid, otherwise null ("Price on request"). */
export const currentRate = (p: TravelPackage, today = dubaiToday()): PackageRate | null =>
  p.rate && p.rateValidUntil >= today ? p.rate : null;
