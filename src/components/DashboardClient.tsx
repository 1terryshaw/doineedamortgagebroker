"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import OwnerEditForm from "@/components/OwnerEditForm";
import ListingStrengthCard from "@/components/ListingStrengthCard";
import { computeListingHealth } from "@/lib/listing-health";
import { canonical } from "@/lib/vertical-canonical";
import type { ListingPhoto, HoursJson } from "@/lib/listing-extras";

type PhotoBundle = { photos: ListingPhoto[]; logo: ListingPhoto | null };

interface Listing {
  id: string;
  slug: string;
  name: string;
  bio: string | null;
  short_description?: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  province_state?: string | null;
  services?: string[] | null;
  service_area?: string[] | null;
  gbp_url?: string | null;
  hours_json?: HoursJson | null;
  tier?: string | null;
  subscription_tier?: string | null;
  hero_image_url?: string | null;
  google_review_count?: number | null;
  updated_at?: string | null;
  claimed_by: string | null;
  [key: string]: unknown;
}

interface DashboardClientProps {
  user: { id: string; email: string };
  listings: Listing[];
  photosByListing?: Record<string, PhotoBundle>;
}

export default function DashboardClient({
  user,
  listings: initialListings,
  photosByListing = {},
}: DashboardClientProps) {
  const [listings, setListings] = useState<Listing[]>(initialListings);
  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Claim listing state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Listing[]>([]);
  const [searching, setSearching] = useState(false);
  const [claiming, setClaiming] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchResults([]);

    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("mortgage_listings")
        // 🔴 EXPLICIT PROJECTION — this runs in the BROWSER on the anon key plus the
        // signed-in user's session, i.e. as role `authenticated`. `select("*")` here
        // did two bad things: it shipped whole listing rows (including
        // owner_auth_token and outreach_unsub_token) to any logged-in user's browser
        // for up to 10 unclaimed listings per search, and once those columns are
        // revoked it raises 42501 and the claim search silently returns nothing.
        // These are exactly the fields the results list renders, plus the filter key.
        // (`state` is NOT a column on this table — the render's listing.state has
        // always been undefined. Do not add it: PostgREST 400s on unknown columns.)
        .select("id, name, city, province, claimed_by")
        .is("claimed_by", null)
        .ilike("name", `%${searchQuery}%`)
        .limit(10);

      if (error) throw error;
      // Cast through `unknown`: the projection above is a strict SUBSET of Listing.
      // select("*") inferred `any`; a named projection infers a precise 5-field row.
      // The results list only reads id/name/city/province.
      setSearchResults((data as unknown as Listing[]) ?? []);
    } catch {
      setSaveMessage("Error searching listings. Please try again.");
    } finally {
      setSearching(false);
    }
  };

  const handleClaim = async (listingId: string) => {
    setClaiming(listingId);
    setSaveMessage(null);

    try {
      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listing_id: listingId }),
      });

      const result = await res.json();

      if (!res.ok) {
        setSaveMessage(result.error || "Failed to claim listing.");
        return;
      }

      // Add the claimed listing to local state
      setListings((prev) => [result.listing, ...prev]);
      setSearchResults((prev) => prev.filter((l) => l.id !== listingId));
      setSaveMessage("Listing claimed successfully!");
      setSearchQuery("");
    } catch {
      setSaveMessage("An error occurred. Please try again.");
    } finally {
      setClaiming(null);
    }
  };

  // Enter inline edit mode for a listing, optionally scrolling to a form
  // section anchor (#photos, #services, …) once the form has rendered.
  const enterEdit = (listing: Listing, anchor?: string) => {
    setEditingListing({ ...listing });
    setSaveMessage(null);
    if (anchor) {
      setTimeout(() => {
        document.querySelector(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    }
  };

  // OwnerEditForm POSTs to /api/owner/update itself; on success it calls this.
  // The form already triggered router.refresh() (re-fetches server listings +
  // photos), so we just exit edit mode and surface a confirmation.
  const handleOwnerSaved = () => {
    setEditingListing(null);
    setSaveMessage("Listing updated successfully!");
  };

  const hasListings = listings.length > 0;

  return (
    <div>
      {/* Status Message */}
      {saveMessage && (
        <div
          className={`mb-6 p-4 rounded-lg text-sm font-medium ${
            saveMessage.includes("success") || saveMessage.includes("Success")
              ? "bg-teal-50 border border-teal-200 text-teal-800"
              : "bg-red-50 border border-red-200 text-red-700"
          }`}
        >
          {saveMessage}
          <button
            onClick={() => setSaveMessage(null)}
            className="ml-3 text-sm underline opacity-70 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {!hasListings ? (
        /* ========== No Listings - Claim Flow ========== */
        <div className="bg-white rounded-2xl shadow-sm border border-navy-100 p-6 sm:p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-teal-50 mb-4">
              <svg
                className="w-8 h-8 text-teal-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-navy-900">
              Claim Your Listing
            </h2>
            <p className="mt-2 text-navy-500 max-w-md mx-auto">
              Search for your brokerage below to claim and manage your listing.
              Once claimed, you can edit your information.
            </p>
          </div>

          <div className="max-w-lg mx-auto">
            <div className="flex gap-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                placeholder="Search by brokerage name..."
                className="flex-1 px-4 py-3 rounded-lg border border-navy-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none transition text-navy-900 placeholder:text-navy-400"
              />
              <button
                onClick={handleSearch}
                disabled={searching || !searchQuery.trim()}
                className="px-6 py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-600/50 text-white font-semibold rounded-lg transition"
              >
                {searching ? "Searching..." : "Search"}
              </button>
            </div>

            {/* Search Results */}
            {searchResults.length > 0 && (
              <div className="mt-6 space-y-3">
                <p className="text-sm text-navy-500 font-medium">
                  {searchResults.length} listing
                  {searchResults.length !== 1 ? "s" : ""} found
                </p>
                {searchResults.map((listing) => (
                  <div
                    key={listing.id}
                    className="flex items-center justify-between p-4 bg-navy-50 rounded-xl border border-navy-100"
                  >
                    <div>
                      <h3 className="font-semibold text-navy-900">
                        {listing.name}
                      </h3>
                      <p className="text-sm text-navy-500">
                        {[listing.city, listing.state]
                          .filter(Boolean)
                          .join(", ") || "No location listed"}
                      </p>
                    </div>
                    <button
                      onClick={() => handleClaim(listing.id)}
                      disabled={claiming === listing.id}
                      className="px-4 py-2 bg-navy-800 hover:bg-navy-900 disabled:bg-navy-600/50 text-white text-sm font-semibold rounded-lg transition"
                    >
                      {claiming === listing.id ? "Claiming..." : "Claim"}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {searchResults.length === 0 &&
              searchQuery.trim() &&
              !searching && (
                <p className="mt-4 text-center text-navy-400 text-sm">
                  No unclaimed listings found matching your search. Try a
                  different search term.
                </p>
              )}
          </div>
        </div>
      ) : (
        <section>
          <h2 className="mb-6 font-semibold">My Listings ({listings.length})</h2>
          <div className="space-y-4">
              {listings.map((listing) => (
                <div
                  key={listing.id}
                  className="bg-white rounded-2xl shadow-sm border border-navy-100 p-6"
                >
                  {editingListing?.id === listing.id ? (
                    /* Inline owner edit form — ported accountant OwnerEditForm v1 (TDL #620).
                       Self-submits to /api/owner/update; far richer than the old 5-field form. */
                    <OwnerEditForm
                      listing={editingListing}
                      initialPhotos={photosByListing[listing.id]?.photos ?? []}
                      initialLogo={photosByListing[listing.id]?.logo ?? null}
                      onSaved={handleOwnerSaved}
                      onCancel={() => setEditingListing(null)}
                    />
                  ) : (
                    /* Listing Display + inline strength card (TDL #620) */
                    <>
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-bold text-navy-900">
                          {listing.name}
                        </h3>
                        {listing.bio && (
                          <p className="mt-1 text-navy-600 text-sm line-clamp-2">
                            {listing.bio}
                          </p>
                        )}
                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-navy-500">
                          {listing.phone && (
                            <span className="flex items-center gap-1">
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                                />
                              </svg>
                              {listing.phone}
                            </span>
                          )}
                          {listing.email && (
                            <span className="flex items-center gap-1">
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                />
                              </svg>
                              {listing.email}
                            </span>
                          )}
                          {listing.website && (
                            <span className="flex items-center gap-1">
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                                />
                              </svg>
                              {listing.website}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => enterEdit(listing)}
                        className="shrink-0 px-5 py-2.5 bg-navy-800 hover:bg-navy-900 text-white text-sm font-semibold rounded-lg transition"
                      >
                        Edit Listing
                      </button>
                    </div>
                    <div className="mt-6 border-t border-navy-100 pt-6">
                      <ListingStrengthCard
                        health={computeListingHealth(
                          {
                            bio: listing.bio,
                            services: listing.services,
                            service_area: listing.service_area,
                            gbp_url: listing.gbp_url,
                            google_review_count: listing.google_review_count,
                            updated_at: listing.updated_at,
                          },
                          photosByListing[listing.id]?.photos.length ?? 0
                        )}
                        primaryColor={canonical.primaryColor}
                        onEdit={(anchor) => enterEdit(listing, anchor)}
                      />
                    </div>
                    </>
                  )}
                </div>
              ))}

              {/* Claim Additional Listing */}
              <div className="bg-white rounded-2xl shadow-sm border border-navy-100 p-6">
                <h3 className="text-lg font-bold text-navy-900 mb-3">
                  Claim Another Listing
                </h3>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    placeholder="Search by brokerage name..."
                    className="flex-1 px-4 py-3 rounded-lg border border-navy-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none transition text-navy-900 placeholder:text-navy-400"
                  />
                  <button
                    onClick={handleSearch}
                    disabled={searching || !searchQuery.trim()}
                    className="px-6 py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-600/50 text-white font-semibold rounded-lg transition"
                  >
                    {searching ? "..." : "Search"}
                  </button>
                </div>

                {searchResults.length > 0 && (
                  <div className="mt-4 space-y-3">
                    {searchResults.map((listing) => (
                      <div
                        key={listing.id}
                        className="flex items-center justify-between p-4 bg-navy-50 rounded-xl border border-navy-100"
                      >
                        <div>
                          <h4 className="font-semibold text-navy-900">
                            {listing.name}
                          </h4>
                          <p className="text-sm text-navy-500">
                            {[listing.city, listing.state]
                              .filter(Boolean)
                              .join(", ") || "No location listed"}
                          </p>
                        </div>
                        <button
                          onClick={() => handleClaim(listing.id)}
                          disabled={claiming === listing.id}
                          className="px-4 py-2 bg-navy-800 hover:bg-navy-900 disabled:bg-navy-600/50 text-white text-sm font-semibold rounded-lg transition"
                        >
                          {claiming === listing.id ? "Claiming..." : "Claim"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
          </div>
        </section>
      )}
    </div>
  );
}
