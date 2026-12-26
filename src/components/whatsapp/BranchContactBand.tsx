import { connection } from "next/server";
import {
  CheckCircle2,
  Clock,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import {
  getBusinessSettings,
  listBranches,
  resolveBranchMapUrl,
} from "@/lib/branches";
import { buildBilingualGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export async function BranchContactBand({ showPolicies = false }: { showPolicies?: boolean }) {
  await connection();
  const [branches, settings] = await Promise.all([
    listBranches(),
    getBusinessSettings(),
  ]);

  const defaultWaMsg = buildBilingualGeneralEnquiryMessage();

  const hasLeadership =
    Boolean(settings.founder_name.trim()) || Boolean(settings.manager_name.trim());

  return (
    <section className="bg-[#FAF7F2] border-t border-[#E4DBCD] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E4DBCD] pb-6">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.26em] text-[#9C7138] font-medium">
              Showrooms &amp; Direct Concierge
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#22160F]">
              Visit Shiv Sagar Furniture or Chat Directly
            </h2>
          </div>

          {hasLeadership && (
            <div className="flex flex-wrap gap-5 text-xs text-[#5A3928]">
              {settings.founder_name.trim() && (
                <span className="inline-flex items-center gap-1.5">
                  <UserCheck className="h-3.5 w-3.5 text-[#A86A28]" />
                  Founder &amp; Online Lead:{" "}
                  <strong className="text-[#2A1A11]">{settings.founder_name}</strong>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 text-[#2F523E] font-medium">
                <ShieldCheck className="h-3.5 w-3.5" />
                15+ Years in Business (Malad West &amp; Kandivali West)
              </span>
            </div>
          )}
        </div>

        {/* Premium Branch Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {branches.map((branch) => {
            const waHref = buildWhatsAppUrl(branch.whatsapp_digits, defaultWaMsg);
            const mapHref = resolveBranchMapUrl(branch);
            const isPrimary = branch.branch_type === "primary";
            const isApproved = branch.verification_status === "approved";
            const isRejected = branch.verification_status === "rejected";
            const hasAddress = Boolean(branch.address.trim()) && !isRejected;

            return (
              <article
                key={branch.slug}
                className="bg-white border border-[#E4DBCD] p-7 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs transition-colors hover:border-[#9C7138]/60"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-[#9C7138] font-semibold">
                      {isPrimary ? "Primary Showroom & Enquiry Desk" : "Secondary Branch & Support"}
                    </span>

                    {isApproved ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#385040]/30 bg-[#385040]/10 px-3 py-1 text-[11px] font-medium text-[#385040]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verified Showroom
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#9C7138]/30 bg-[#F2ECE2] px-3 py-1 text-[11px] font-medium text-[#5A3928]">
                        <Clock className="h-3.5 w-3.5 text-[#9C7138]" />
                        {isRejected ? "Location Update in Progress" : "Verification in Progress"}
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#22160F]">
                    {branch.name}
                  </h3>

                  {/* Address Readability Block */}
                  <div className="bg-[#FAF7F2] border border-[#F2ECE2] p-4 space-y-2">
                    {hasAddress ? (
                      <>
                        <p className="text-sm leading-relaxed text-[#22160F] flex items-start gap-2.5">
                          <MapPin className="h-4 w-4 text-[#9C7138] shrink-0 mt-0.5" />
                          <span>
                            {branch.address}
                            {branch.city ? `, ${branch.city}` : ""}
                          </span>
                        </p>
                        {branch.landmark.trim() && (
                          <p className="text-xs text-[#66564B] pl-6">
                            Landmark: <span className="text-[#4A3D34]">{branch.landmark}</span>
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="text-sm leading-relaxed text-[#5A3928] flex items-start gap-2.5">
                        <MapPin className="h-4 w-4 text-[#9C7138] shrink-0 mt-0.5" />
                        <span>
                          Showroom address is currently undergoing final verification. Please connect with our concierge on phone or WhatsApp for showroom directions and private appointments.
                        </span>
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-1 pl-6 text-xs text-[#66564B]">
                      <span>{branch.business_hours}</span>
                      {branch.manager_name.trim() && (
                        <span>
                          Branch Manager:{" "}
                          <strong className="text-[#22160F]">{branch.manager_name}</strong>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions: Call, WhatsApp, Map Directions */}
                <div className="space-y-3 pt-2 border-t border-[#F2ECE2]">
                  <div className="flex items-center justify-between text-xs text-[#66564B]">
                    <span>{isPrimary ? "Customer Enquiry Line" : "Customer Support Line"}</span>
                    <a
                      href={`tel:+${branch.whatsapp_digits}`}
                      className="font-mono text-sm font-semibold text-[#22160F] hover:text-[#9C7138] inline-flex items-center gap-1.5"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#9C7138]" />
                      {branch.phone}
                    </a>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-5 py-3 text-xs uppercase tracking-[0.16em] font-medium transition ${
                          isPrimary
                            ? "bg-[#385040] text-[#FAF7F2] hover:bg-[#2B3E31]"
                            : "border border-[#385040] bg-white text-[#385040] hover:bg-[#385040] hover:text-[#FAF7F2]"
                        }`}
                      >
                        <WhatsAppIcon className="h-4 w-4" />
                        {isPrimary ? "WhatsApp Enquiry" : "WhatsApp Support"}
                      </a>
                    )}

                    {mapHref && !isRejected && (
                      <a
                        href={mapHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 border border-[#22160F] bg-white px-5 py-3 text-xs uppercase tracking-[0.16em] text-[#22160F] hover:bg-[#22160F] hover:text-[#FAF7F2] transition"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        Get Directions
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Policies Strip (rendered cleanly on /contact) */}
        {showPolicies && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="bg-white border border-[#E4DBCD] p-6 space-y-2">
              <h3 className="text-xs uppercase tracking-[0.18em] text-[#9C7138] font-semibold flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" /> Payment &amp; Advance Policy
              </h3>
              <p className="text-sm text-[#4A3D34] leading-relaxed">{settings.payment_policy}</p>
            </div>
            <div className="bg-white border border-[#E4DBCD] p-6 space-y-2">
              <h3 className="text-xs uppercase tracking-[0.18em] text-[#9C7138] font-semibold flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" /> Craftsmanship &amp; Warranty Policy
              </h3>
              <p className="text-sm text-[#4A3D34] leading-relaxed">{settings.warranty_policy}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
