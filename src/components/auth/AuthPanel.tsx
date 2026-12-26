"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, UserPlus } from "lucide-react";

interface AuthPanelProps {
  nextUrl?: string;
  onSuccess?: () => void;
}

export function AuthPanel({ nextUrl = "/orders", onSuccess }: AuthPanelProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, phone, email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Authentication failed");
        return;
      }

      if (onSuccess) {
        onSuccess();
      } else {
        const target =
          data.user?.role === "owner" || data.user?.role === "manager"
            ? nextUrl
            : nextUrl === "/admin"
              ? "/orders"
              : nextUrl;
        router.push(target);
        router.refresh();
      }
    } catch {
      setErrorMsg("Network error during authentication.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white border border-[#E4DBCD] p-6 sm:p-8 space-y-6">
      <div className="flex gap-2 border-b border-[#E4DBCD] pb-4">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setErrorMsg(null);
          }}
          className={`flex-1 py-2.5 text-xs uppercase tracking-[0.16em] border transition ${
            mode === "login"
              ? "border-[#22160F] bg-[#22160F] text-[#FAF7F2]"
              : "border-[#E4DBCD] bg-[#FAF7F2] text-[#66564B]"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setErrorMsg(null);
          }}
          className={`flex-1 py-2.5 text-xs uppercase tracking-[0.16em] border transition ${
            mode === "register"
              ? "border-[#22160F] bg-[#22160F] text-[#FAF7F2]"
              : "border-[#E4DBCD] bg-[#FAF7F2] text-[#66564B]"
          }`}
        >
          Create Customer Account
        </button>
      </div>

      {errorMsg && (
        <div className="rounded border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "register" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full border border-[#E4DBCD] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm focus:border-[#9C7138] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
                Phone / WhatsApp *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXX XXXXX"
                className="w-full border border-[#E4DBCD] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm focus:border-[#9C7138] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            className="w-full border border-[#E4DBCD] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm focus:border-[#9C7138] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
            Password *
          </label>
          <input
            type="password"
            required
            minLength={4}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full border border-[#E4DBCD] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm focus:border-[#9C7138] focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 bg-[#22160F] text-[#FAF7F2] py-3.5 text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#5A3928] disabled:opacity-60 transition"
        >
          {mode === "login" ? <LockKeyhole className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
          {submitting
            ? "Please wait..."
            : mode === "login"
              ? "Sign In"
              : "Register & Continue"}
        </button>
      </form>
    </div>
  );
}
