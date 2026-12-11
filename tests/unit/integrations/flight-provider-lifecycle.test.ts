import { afterEach, describe, expect, it, vi } from "vitest";

/*
 * `next build` imports every route to collect its page data, and CI builds with
 * no Duffel token, so the routes take their provider from getFlightSearchProvider
 * on first use instead of building one when the module loads. CI's own build step
 * is what catches a route that goes back to building at import. These pin the
 * rest: no token still means no provider, and every request shares one.
 */

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("getFlightSearchProvider", () => {
  it("still refuses to build a provider without a token", async () => {
    vi.stubEnv("APP_ENV", "test");
    vi.stubEnv("DUFFEL_ACCESS_TOKEN", "");
    vi.resetModules();

    // Loading the module is fine; asking it for a provider is not.
    const { getFlightSearchProvider } =
      await import("../../../src/server/integrations/flight-search");

    expect(() => getFlightSearchProvider()).toThrowError(/Duffel access token is required/);
  });

  it("builds one provider per process and hands it to every caller", async () => {
    vi.stubEnv("APP_ENV", "test");
    vi.stubEnv("DUFFEL_ACCESS_TOKEN", "duffel_test_placeholder");
    vi.resetModules();

    const { getFlightSearchProvider } =
      await import("../../../src/server/integrations/flight-search");
    const { DuffelFlightSearchProvider } =
      await import("../../../src/server/integrations/duffel-flight-search");

    const first = getFlightSearchProvider();
    expect(first).toBeInstanceOf(DuffelFlightSearchProvider);
    // One client means one view of Duffel's rate limit across every request.
    expect(getFlightSearchProvider()).toBe(first);
  });
});
