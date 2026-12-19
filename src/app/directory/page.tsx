import Link from "next/link";
import { headers } from "next/headers";
import {
  fallbackDirectoryRegions,
  getDirectoryRegions,
  getFilteredListingsPaged,
  getListingsCount,
  getSpecializations,
  specializationsEnabled,
  type DirectoryListing,
  type DirectoryRegion,
} from "@/lib/directory-hub";
import SearchBar from "@/components/SearchBar";
import Pagination from "@/components/Pagination";
import ListingCard from "@/components/ListingCard";
import { JURISDICTION } from "@/lib/jurisdiction";
import { SITE_URL } from "@/lib/constants";
import { getUkAllTownHubs, getUkCounties } from "@/lib/uk-mortgage";
import { selfAlternates } from "@/lib/seo-alternates";

// Soft-shell + bounded queries: a 57014 must not 500 or hang ~25s. Root layout
// still forces dynamic via headers(); keep force-dynamic explicit for searchParams.
export const dynamic = "force-dynamic";

// Country-aware via JURISDICTION (keyed on NEXT_PUBLIC_COUNTRY) + SITE_URL
// (per-project domain). Keeps Canada wording on .ca, US wording on .com.
const PAGE_TITLE = "Find a Mortgage Broker | Directory";
const PAGE_DESC = `Browse and compare licensed mortgage brokers across ${JURISDICTION.countryName}. Filter by location and read ratings and reviews.`;
const DIRECTORY_URL = `${SITE_URL}/directory`;

export const metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESC,
  // Self-canonical already; selfAlternates() adds the per-path hreflang pair the
  // layout used to supply (overriding `alternates` replaces the parent wholesale).
  alternates: selfAlternates("/directory"),
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESC,
    type: "website",
    url: DIRECTORY_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESC,
  },
};

function hostAllowsUkDiscovery(hostHeader: string | null): boolean {
  const host = (hostHeader || "").split(":")[0].toLowerCase();
  if (!host) return false;
  if (host === "doineedamortgagebroker.com") return true;
  if (host.endsWith(".doineedamortgagebroker.com")) return true;
  if (host.includes("doineedamortgagebroker") && host.endsWith(".vercel.app")) {
    return true;
  }
  if (host === "localhost" || host === "127.0.0.1") return true;
  return false;
}

type SP = {
  region?: string;
  city?: string;
  type?: string;
  q?: string;
  page?: string;
};

function DirectorySoftShell({
  regions,
  specializations,
  sp,
}: {
  regions: DirectoryRegion[];
  specializations: Awaited<ReturnType<typeof getSpecializations>>;
  sp: SP;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Mortgage Broker Directory",
    description: PAGE_DESC,
    url: DIRECTORY_URL,
  };
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          Find a Mortgage Broker
        </h1>
        <p className="mt-2 text-gray-600">
          Listings are temporarily unavailable. Please refresh in a moment.
        </p>
      </header>
      <SearchBar
        regions={regions}
        specializations={specializations}
        ukCounties={[]}
        ukTowns={[]}
      />
      {sp.region && (
        <p className="mt-4 text-sm text-gray-500">
          Filter: {sp.region}
          {sp.city ? ` / ${sp.city}` : ""}
        </p>
      )}
    </main>
  );
}

export default async function DirectoryPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const sp = await searchParams;
  const allowUkDiscovery = hostAllowsUkDiscovery((await headers()).get("host"));
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const isFiltered = !!(sp.region || sp.city || sp.type || sp.q);

  let regions: DirectoryRegion[] = fallbackDirectoryRegions();
  let specsEnabled = false;
  let listings: DirectoryListing[] = [];
  let hasMore = false;
  let totalCount: number | null = null;
  let ukCounties: Array<{ slug: string; name: string; count: number }> = [];
  let ukTowns: Array<{ countySlug: string; slug: string; name: string }> = [];
  let specializations: Awaited<ReturnType<typeof getSpecializations>> = [];

  try {
    const [regionsRes, specsEnabledRes, paged, countRes, ukResults] =
      await Promise.all([
        getDirectoryRegions(),
        specializationsEnabled(),
        getFilteredListingsPaged({
          region: sp.region,
          citySlug: sp.city,
          specSlug: sp.type,
          query: sp.q,
          page,
        }),
        isFiltered ? Promise.resolve(null) : getListingsCount(),
        allowUkDiscovery
          ? Promise.allSettled([getUkCounties(), getUkAllTownHubs()])
          : Promise.resolve(null),
      ]);

    regions = regionsRes;
    specsEnabled = specsEnabledRes;
    listings = paged.listings;
    hasMore = paged.hasMore;
    totalCount = countRes;

    const countyStats =
      ukResults?.[0]?.status === "fulfilled" ? ukResults[0].value : [];
    const townStats =
      ukResults?.[1]?.status === "fulfilled" ? ukResults[1].value : [];
    ukCounties = countyStats.map((county) => ({
      slug: county.county_slug,
      name: county.county,
      count: county.firm_count,
    }));
    ukTowns = townStats.map((town) => ({
      countySlug: town.county_slug,
      slug: town.town_slug,
      name: town.town,
    }));

    specializations = specsEnabled ? await getSpecializations() : [];
  } catch (err) {
    console.error("[directory] DB fault — soft shell (no 500):", err);
    return (
      <DirectorySoftShell
        regions={fallbackDirectoryRegions()}
        specializations={[]}
        sp={sp}
      />
    );
  }

  // Active-filter chip labels
  const chips: Array<{ label: string; href: string }> = [];
  if (sp.region) {
    const r = regions.find((x) => x.province === sp.region);
    chips.push({
      label: `Province: ${r?.name ?? sp.region}`,
      href: buildHrefWithout(sp, "region", "city"),
    });
  }
  if (sp.city) {
    const r = regions.find((x) => x.province === sp.region);
    const c = r?.cities.find((x) => x.city_slug === sp.city);
    chips.push({
      label: `City: ${c?.city ?? sp.city}`,
      href: buildHrefWithout(sp, "city"),
    });
  }
  if (sp.type) {
    const s = specializations.find((x) => x.slug === sp.type);
    chips.push({
      label: `Specialization: ${s?.name ?? sp.type}`,
      href: buildHrefWithout(sp, "type"),
    });
  }
  if (sp.q) {
    chips.push({
      label: `Search: "${sp.q}"`,
      href: buildHrefWithout(sp, "q"),
    });
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Mortgage Broker Directory",
    description: PAGE_DESC,
    url: DIRECTORY_URL,
  };

  // Pagination needs string-only searchParams (no `page` key — Pagination owns it)
  const paginationParams: Record<string, string> = {};
  if (sp.region) paginationParams.region = sp.region;
  if (sp.city) paginationParams.city = sp.city;
  if (sp.type) paginationParams.type = sp.type;
  if (sp.q) paginationParams.q = sp.q;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          Find a Mortgage Broker
        </h1>
        <p className="mt-2 text-gray-600">
          {totalCount !== null
            ? `${totalCount.toLocaleString()} brokers across ${JURISDICTION.countryName}`
            : "Browse by location and specialization"}
        </p>
      </header>

      <SearchBar
        regions={regions}
        specializations={specializations}
        ukCounties={ukCounties}
        ukTowns={ukTowns}
      />

      {chips.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {chips.map((chip, i) => (
            <Link prefetch={false}
              key={i}
              href={chip.href}
              className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-700 hover:bg-blue-100"
            >
              {chip.label}
              <span className="ml-2 text-blue-500">×</span>
            </Link>
          ))}
          <Link prefetch={false}
            href="/directory"
            className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700 hover:bg-gray-200"
          >
            Reset all
          </Link>
        </div>
      )}

      <div className="mt-6">
        {listings.length === 0 ? (
          <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
            <p className="text-gray-600">No brokers match your filters.</p>
            <Link prefetch={false}
              href="/directory"
              className="mt-3 inline-block text-blue-600 hover:underline"
            >
              Reset filters
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {listings.map((l) => (
              <ListingCard key={l.id} listing={l as never} />
            ))}
          </div>
        )}
      </div>

      <Pagination
        currentPage={page}
        hasMore={hasMore}
        basePath="/directory"
        searchParams={paginationParams}
      />
    </main>
  );
}

function buildHrefWithout(sp: SP, ...keysToRemove: string[]): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    if (v && k !== "page" && !keysToRemove.includes(k)) params.set(k, v);
  }
  const qs = params.toString();
  return qs ? `/directory?${qs}` : "/directory";
}
