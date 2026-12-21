# Wave 8 | Mortgage sites

GitHub `1terryshaw/doineedamortgagebroker` | Branch `feat/wave8-canary-dec21` | December 21, 2026

Fresh clone of master `7d80711`. Both Vercel projects passed the production branch check against this GitHub repo. The shared application already provides country-specific branding, owner authentication and `/claim`. Neither market had a central bridge or a dedicated pricing page.

| Vercel project | Registry host | Slug | Market |
| --- | --- | --- | --- |
| findyourmortgagebroker | www.findmymortgagebroker.ca | mortgage | CA |
| doineedamortgagebroker | www.doineedamortgagebroker.com | mortgage-us | US |

## Files changed

- `src/app/api/owner-central-redirect/route.ts` reads the owner cookie with `getAuthFromCookies` and checks `verifyOwnerAccess`. A failed check returns a 303 to the local owner login. A valid session returns a 303 to the configured billing service at `/api/owner-entry` carrying the configured vertical, listing slug and token.
- `src/app/owner/[slug]/page.tsx` adds the barber POST form above the existing owner controls.
- `src/app/pricing/page.tsx` adds the claim-first heading and page metadata using the site's canonical and language helper.
- `src/components/PricingTable.tsx` ports the three barber cards, trial and buyer-country terms. The sample request names the mortgage brokerage and uses the registry domain for the current market. The banner heading uses white text to override the site's navy heading style.
- `tests/pricing-gate1.test.ts` ports the three barber checks and renders the page to check the tier names, prices, claim links, trial labels and domain.
- `package.json` and `package-lock.json` declare the missing development dependency `tsx` used by the existing test script.
- `tests/sitemap-build-timeout.test.ts` checks 13 regions and Ontario in Canada. The original US assertions for at least 50 regions and Arizona remain in the US case.
- `BUILD-REPORT.md` records scope and verification.

## Results

| Local check | Canada | US |
| --- | --- | --- |
| `npm test` after fresh install | 11/11 passed | 11/11 passed |
| `npm run type-check -- --incremental false` | Passed | Passed |
| `npm run build` via empire-build-lock, sequential | Passed | Passed |
| Production server GET `/pricing` and `/claim` | 200 for both | 200 for both |
| Chromium at 1280 and 390 pixels | Passed | Passed |
| Bridge POST fixtures | 10/10 passed | 10/10 passed |

Full route HTML with and without a fixture cookie had one pricing grid and exactly three cards. Chromium confirmed Free ($0), Sales Team ($49) and Sales Team + Agentic Growth Engine ($199), with no horizontal overflow. No legacy labels, legacy prices, mailto links, prohibited phrases or long dashes appeared. All three "Claim Your Free Listing" links point to `/claim`. Only the paid cards show "7-day free trial included."

The subheading reads "Start free. Claim your listing, then upgrade from your dashboard when you are ready." The terms cover CA$49 or CA$199 plus HST in Canada, US$49 or US$199 with no HST in the United States, claiming free before a dashboard upgrade and a 7-day trial with a card required up front.

The fixture dashboard rendered one POST form and exposed no token. A different listing slug redirected away. GET on the bridge returned 405. Missing, malformed, mismatched, invalid and revoked credentials and lookup failures redirected to login. Valid POSTs sent exactly the configured vertical, slug and encoded token to the billing endpoint. The checks stopped at the 303 response.

## Deviations

The separate `1terryshaw/findyourmortgagebroker` clone lacks the live claim and owner-token implementation. Both sites use the single branch here. Routes follow the existing `src/app` layout and use the site's own `SITE_URL` for login. The two test setup fixes above allow the full suite to run independently for both markets.

Builds and route checks used loopback fixtures and placeholder credentials. No project database access, push, merge or deployment.

## Production site bridge variables

- `BILLING_SERVICE_URL`
- `BILLING_VERTICAL_SLUG`
- `NEXT_PUBLIC_COUNTRY`
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
