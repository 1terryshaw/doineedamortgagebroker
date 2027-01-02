interface Lead {
  id: string;
  sender_name: string | null;
  sender_email: string | null;
  message: string | null;
  created_at: string;
  [key: string]: unknown;
}

// Render only the server-authorized snapshot. A browser subscription would
// bypass the current subscription check after a downgrade.
export default function OwnerLeads({ leads }: { leads: Lead[] }) {
  if (leads.length === 0) {
    return <p className="text-gray-500 text-sm">No inquiries yet.</p>;
  }

  return (
    <div className="divide-y divide-gray-100 border rounded-lg">
      {leads.map((lead) => (
        <div key={lead.id} className="p-4">
          <div className="flex items-start justify-between gap-3">
            <p className="font-semibold text-[#1B2A4A]">{lead.sender_name}</p>
            <p className="text-xs text-gray-400 shrink-0">
              {new Date(lead.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
          <p className="text-sm text-gray-500">{lead.sender_email}</p>
          {lead.message && (
            <p className="text-sm text-gray-600 mt-1">{lead.message}</p>
          )}
        </div>
      ))}
    </div>
  );
}
