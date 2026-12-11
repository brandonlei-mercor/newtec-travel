import { env } from "../../shared/env";
import type { FlightOffer, FlightOffersQuery, SearchSource } from "../../shared/contracts/search";
import { DuffelClient } from "./duffel-client";
import { DuffelFlightSearchProvider } from "./duffel-flight-search";

/**
 * Shopping-preview boundary. Results are estimates for display only; the site
 * never books or charges, and staff reprice by hand in Sabre. See ADR 0002.
 */
export interface FlightSearchProvider {
  readonly source: SearchSource;
  searchOffers(query: FlightOffersQuery): Promise<FlightOffer[]>;
}

/**
 * Duffel is the only provider. There is deliberately no fabricated fallback: a
 * wrong price shown as real is worse than no price, so a missing token fails at
 * startup rather than degrading to invented numbers. The deterministic stand-in
 * the tests use lives in tests/helpers/fake-flight-search.ts, out of src/, so
 * no production code path can reach it.
 */
export function createFlightSearchProvider(): FlightSearchProvider {
  // Outside tests env.ts already fails startup without a token. Under APP_ENV=test
  // this is the check, and it fails the request rather than inventing a price.
  if (!env.DUFFEL_ACCESS_TOKEN) {
    throw new Error("A Duffel access token is required to search for flights");
  }
  return new DuffelFlightSearchProvider(
    new DuffelClient({
      accessToken: env.DUFFEL_ACCESS_TOKEN,
      apiUrl: env.DUFFEL_API_URL,
      supplierTimeoutMs: env.DUFFEL_SUPPLIER_TIMEOUT_MS
    })
  );
}

let shared: FlightSearchProvider | undefined;

/**
 * The provider the routes use, built the first time a request needs it rather
 * than when a module loads. `next build` imports every route to collect its page
 * data, and CI builds with no token, so building at import failed the build for
 * a request that never happens. Outside tests, env.ts still refuses to start
 * without a token, so this changes when the provider is built, not whether.
 *
 * One instance per process, because the Duffel client spaces its own requests to
 * Duffel's rate limit and a client per request would each think it was alone.
 */
export function getFlightSearchProvider(): FlightSearchProvider {
  shared ??= createFlightSearchProvider();
  return shared;
}
