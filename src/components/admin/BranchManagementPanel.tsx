"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  History,
  MapPin,
  Save,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import type {
  AuditLogRecord,
  BranchRecord,
  BranchVerificationStatus,
  BusinessSettingsRecord,
} from "@/lib/types";

interface BranchManagementPanelProps {
  initialBranches: BranchRecord[];
  initialSettings: BusinessSettingsRecord;
  initialAuditLogs: AuditLogRecord[];
}

function getBadgeClass(status: BranchVerificationStatus): string {
  if (status === "approved") return "border-[#385040]/40 bg-[#385040]/10 text-[#385040]";
  if (status === "rejected") return "border-red-300 bg-red-50 text-red-800";
  return "border-amber-300 bg-amber-50 text-amber-900";
}

function BranchEditorCard({
  branch,
  onBranchUpdated,
}: {
  branch: BranchRecord;
  onBranchUpdated: (b: BranchRecord, logs: AuditLogRecord[]) => void;
}) {
  const [name, setName] = useState(branch.name);
  const [address, setAddress] = useState(branch.address);
  const [city, setCity] = useState(branch.city);
  const [landmark, setLandmark] = useState(branch.landmark);
  const [phone, setPhone] = useState(branch.phone);
  const [whatsappDigits, setWhatsappDigits] = useState(branch.whatsapp_digits);
  const [businessHours, setBusinessHours] = useState(branch.business_hours);
  const [mapUrl, setMapUrl] = useState(branch.map_url);
  const [latitude, setLatitude] = useState(branch.latitude);
  const [longitude, setLongitude] = useState(branch.longitude);
  const [managerName, setManagerName] = useState(branch.manager_name);
  const [managerPhone, setManagerPhone] = useState(branch.manager_phone);
  const [verifyNotes, setVerifyNotes] = useState(branch.verification_notes);

  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setErr(null);

    try {
      const res = await fetch(`/api/admin/branches/${branch.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          address,
          city,
          landmark,
          phone,
          whatsappDigits,
          businessHours,
          mapUrl,
          latitude,
          longitude,
          managerName,
          managerPhone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Failed to save branch details.");
        return;
      }
      onBranchUpdated(data.branch, data.auditLogs);
      setMsg("Branch details saved and recorded in audit log.");
    } catch {
      setErr("Network error while saving branch details.");
    } finally {
      setSaving(false);
    }
  }

  async function handleVerification(decision: BranchVerificationStatus) {
    setVerifying(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch(`/api/admin/branches/${branch.slug}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, notes: verifyNotes }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Verification update failed.");
        return;
      }
      onBranchUpdated(data.branch, data.auditLogs);
      setMsg(`Branch verification status set to ${decision.toUpperCase()}.`);
    } catch {
      setErr("Network error during verification update.");
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="bg-white border border-[#E4DBCD] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F2ECE2] pb-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.18em] text-[#9C7138] font-semibold">
            {branch.branch_type === "primary" ? "Primary Branch" : "Secondary Branch"} ({branch.slug})
          </span>
          <h3 className="font-serif text-2xl font-semibold text-[#22160F]">{branch.name}</h3>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 border text-xs uppercase tracking-[0.14em] font-medium ${getBadgeClass(branch.verification_status)}`}
        >
          {branch.verification_status === "approved" && <CheckCircle2 className="h-3.5 w-3.5" />}
          {branch.verification_status === "pending" && <Clock className="h-3.5 w-3.5" />}
          {branch.verification_status === "rejected" && <XCircle className="h-3.5 w-3.5" />}
          Status: {branch.verification_status}
        </span>
      </div>

      {err && (
        <div className="rounded border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
          {err}
        </div>
      )}
      {msg && (
        <div className="rounded border border-[#385040]/40 bg-[#385040]/10 px-3.5 py-2.5 text-xs text-[#385040]">
          {msg}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#66564B] mb-1">
              Branch Name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-[#E4DBCD] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#66564B] mb-1">
              Business Hours *
            </label>
            <input
              required
              value={businessHours}
              onChange={(e) => setBusinessHours(e.target.value)}
              className="w-full border border-[#E4DBCD] px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#66564B] mb-1">
              Street Address
            </label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter verified street address"
              className="w-full border border-[#E4DBCD] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#66564B] mb-1">
              City
            </label>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City & State"
              className="w-full border border-[#E4DBCD] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#66564B] mb-1">
              Landmark
            </label>
            <input
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="Nearby landmark for customer navigation"
              className="w-full border border-[#E4DBCD] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#66564B] mb-1">
              Phone Number *
            </label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full border border-[#E4DBCD] px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#66564B] mb-1">
              WhatsApp Digits (91XXXXXXXXXX) *
            </label>
            <input
              required
              value={whatsappDigits}
              onChange={(e) => setWhatsappDigits(e.target.value)}
              className="w-full border border-[#E4DBCD] px-3 py-2 text-sm font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#66564B] mb-1">
              Google Maps Link (https://...)
            </label>
            <div className="flex gap-2">
              <input
                value={mapUrl}
                onChange={(e) => setMapUrl(e.target.value)}
                placeholder="https://maps.google.com/?q=..."
                className="flex-1 border border-[#E4DBCD] px-3 py-2 text-sm"
              />
              {mapUrl && (
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 border border-[#E4DBCD] px-3 py-2 text-xs text-[#5A3928] hover:border-[#9C7138]"
                >
                  Test <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#66564B] mb-1">
              Latitude
            </label>
            <input
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="e.g. 19.0760"
              className="w-full border border-[#E4DBCD] px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#66564B] mb-1">
              Longitude
            </label>
            <input
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="e.g. 72.8777"
              className="w-full border border-[#E4DBCD] px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#66564B] mb-1">
              Branch Manager Name
            </label>
            <input
              value={managerName}
              onChange={(e) => setManagerName(e.target.value)}
              placeholder="Assigned branch manager"
              className="w-full border border-[#E4DBCD] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#66564B] mb-1">
              Branch Manager Phone
            </label>
            <input
              value={managerPhone}
              onChange={(e) => setManagerPhone(e.target.value)}
              className="w-full border border-[#E4DBCD] px-3 py-2 text-sm font-mono"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#22160F] text-[#FAF7F2] px-5 py-2.5 text-xs uppercase tracking-[0.16em] hover:bg-[#5A3928] disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? "Saving..." : "Save Branch Details"}
        </button>
      </form>

      {/* Owner Verification Approval Controls */}
      <div className="border-t border-[#E4DBCD] pt-4 space-y-3 bg-[#FAF7F2] p-4">
        <p className="text-xs uppercase tracking-[0.16em] font-semibold text-[#5A3928] flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-[#9C7138]" /> Owner Verification Decision
        </p>
        <input
          value={verifyNotes}
          onChange={(e) => setVerifyNotes(e.target.value)}
          placeholder="Verification remarks (optional)..."
          className="w-full border border-[#E4DBCD] bg-white px-3 py-2 text-xs"
        />
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={verifying}
            onClick={() => handleVerification("approved")}
            className="inline-flex items-center gap-1.5 bg-[#385040] text-white px-4 py-2 text-[11px] uppercase tracking-[0.14em] hover:bg-[#2B3E31] disabled:opacity-60"
          >
            <CheckCircle2 className="h-3.5 w-3.5" /> Approve Verification
          </button>
          <button
            type="button"
            disabled={verifying}
            onClick={() => handleVerification("rejected")}
            className="inline-flex items-center gap-1.5 border border-red-300 bg-red-50 text-red-800 px-4 py-2 text-[11px] uppercase tracking-[0.14em] hover:bg-red-100 disabled:opacity-60"
          >
            <XCircle className="h-3.5 w-3.5" /> Reject
          </button>
          <button
            type="button"
            disabled={verifying}
            onClick={() => handleVerification("pending")}
            className="inline-flex items-center gap-1.5 border border-[#E4DBCD] bg-white text-[#66564B] px-4 py-2 text-[11px] uppercase tracking-[0.14em] hover:border-[#9C7138] disabled:opacity-60"
          >
            <Clock className="h-3.5 w-3.5" /> Mark Pending
          </button>
        </div>
      </div>
    </div>
  );
}

export function BranchManagementPanel({
  initialBranches,
  initialSettings,
  initialAuditLogs,
}: BranchManagementPanelProps) {
  const [branches, setBranches] = useState<BranchRecord[]>(initialBranches);
  const [settings, setSettings] = useState<BusinessSettingsRecord>(initialSettings);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>(initialAuditLogs);

  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);
  const [settingsErr, setSettingsErr] = useState<string | null>(null);

  function handleBranchUpdated(updated: BranchRecord, logs: AuditLogRecord[]) {
    setBranches((prev) => prev.map((b) => (b.slug === updated.slug ? updated : b)));
    setAuditLogs(logs);
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMsg(null);
    setSettingsErr(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) {
        setSettingsErr(data.error || "Unable to update policies");
        return;
      }
      setSettings(data.settings);
      setAuditLogs(data.auditLogs);
      setSettingsMsg("Leadership & policy settings saved cleanly.");
    } catch {
      setSettingsErr("Network error while updating settings.");
    } finally {
      setSavingSettings(false);
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex items-start gap-3 rounded border border-[#385040]/40 bg-[#385040]/10 p-4 text-xs text-[#22160F]">
        <ShieldCheck className="h-4 w-4 text-[#385040] shrink-0 mt-0.5" />
        <div>
          <strong>Owner-Only Governance:</strong> Branch edits, verification approvals/rejections, leadership contacts, and payment/warranty policies are restricted strictly to the <strong>Owner</strong> role and logged immutably below.
        </div>
      </div>

      {/* Branches Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {branches.map((branch) => (
          <BranchEditorCard
            key={branch.slug}
            branch={branch}
            onBranchUpdated={handleBranchUpdated}
          />
        ))}
      </div>

      {/* Leadership & Policies */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-white border border-[#E4DBCD] p-6 space-y-5"
      >
        <h3 className="font-serif text-2xl font-semibold text-[#22160F]">
          Leadership, Tax &amp; Commercial Policies
        </h3>

        {settingsErr && (
          <div className="rounded border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
            {settingsErr}
          </div>
        )}
        {settingsMsg && (
          <div className="rounded border border-[#385040]/40 bg-[#385040]/10 px-3.5 py-2.5 text-xs text-[#385040]">
            {settingsMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#66564B] mb-1">
              Founder Name
            </label>
            <input
              value={settings.founder_name}
              onChange={(e) => setSettings({ ...settings, founder_name: e.target.value })}
              className="w-full border border-[#E4DBCD] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#66564B] mb-1">
              General Manager Name
            </label>
            <input
              value={settings.manager_name}
              onChange={(e) => setSettings({ ...settings, manager_name: e.target.value })}
              className="w-full border border-[#E4DBCD] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#66564B] mb-1">
              GSTIN
            </label>
            <input
              value={settings.gstin}
              onChange={(e) => setSettings({ ...settings, gstin: e.target.value })}
              className="w-full border border-[#E4DBCD] px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#66564B] mb-1">
              Support Email
            </label>
            <input
              type="email"
              value={settings.support_email}
              onChange={(e) => setSettings({ ...settings, support_email: e.target.value })}
              className="w-full border border-[#E4DBCD] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#66564B] mb-1">
              Payment &amp; COD Policy
            </label>
            <textarea
              rows={3}
              value={settings.payment_policy}
              onChange={(e) => setSettings({ ...settings, payment_policy: e.target.value })}
              className="w-full border border-[#E4DBCD] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#66564B] mb-1">
              Structural Warranty Policy
            </label>
            <textarea
              rows={3}
              value={settings.warranty_policy}
              onChange={(e) => setSettings({ ...settings, warranty_policy: e.target.value })}
              className="w-full border border-[#E4DBCD] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingSettings}
          className="inline-flex items-center gap-2 bg-[#9C7138] text-white px-6 py-2.5 text-xs uppercase tracking-[0.16em] hover:bg-[#B28345] disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" />
          {savingSettings ? "Saving Policies..." : "Save Policies & Leadership"}
        </button>
      </form>

      {/* Audit Log */}
      <div className="bg-white border border-[#E4DBCD] p-6 space-y-4">
        <h3 className="font-serif text-2xl font-semibold text-[#22160F] flex items-center gap-2">
          <History className="h-5 w-5 text-[#9C7138]" /> Verification &amp; Policy Audit Log
        </h3>
        {auditLogs.length === 0 ? (
          <p className="text-xs text-[#66564B]">No verification or policy changes logged yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F2ECE2] text-[#5A3928] uppercase tracking-[0.12em]">
                <tr>
                  <th className="px-3 py-2.5">Timestamp</th>
                  <th className="px-3 py-2.5">Actor</th>
                  <th className="px-3 py-2.5">Action</th>
                  <th className="px-3 py-2.5">Target</th>
                  <th className="px-3 py-2.5">Summary / Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECE2]">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-3 py-2.5 font-mono text-[#66564B] whitespace-nowrap">
                      {log.created_at}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-[#22160F]">
                      {log.actor_name} ({log.actor_role})
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[#9C7138]">{log.action}</td>
                    <td className="px-3 py-2.5">
                      {log.entity_type}:{log.entity_id}
                    </td>
                    <td className="px-3 py-2.5 text-[#4A3D34]">
                      {log.reason || `${log.previous_value ?? ""} → ${log.new_value ?? ""}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
