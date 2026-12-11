import { searchFlightOffers } from "@/modules/search/service";
import { getDatabase } from "@/server/db";
import { handleRouteError, ok } from "@/server/http/responses";
import { SystemClock, getFlightSearchProvider } from "@/server/integrations";

const clock = new SystemClock();

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const result = await searchFlightOffers(
      { db: getDatabase(), flightSearch: getFlightSearchProvider(), clock },
      params
    );
    return ok(result);
  } catch (error) {
    return handleRouteError(error);
  }
}
