import { Metadata } from "next";
import { SITE_NAME } from "@/lib/constants";
import { selfAlternates } from "@/lib/seo-alternates";
import PricingTable from "@/components/PricingTable";

export const metadata: Metadata = {
  title: "Pricing",
  description: `Choose a plan for your mortgage brokerage on ${SITE_NAME}.`,
  alternates: selfAlternates("/pricing"),
};

export default function PricingPage() {
  return (
    <div className="max-w-[1600px] mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold mb-4">Pricing Plans</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Start free. Claim your listing, then upgrade from your dashboard when you are ready.
        </p>
      </div>
      <PricingTable />
    </div>
  );
}
