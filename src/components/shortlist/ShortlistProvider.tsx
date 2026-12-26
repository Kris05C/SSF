"use client";

import React, { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Trash2, Plus, Minus, ArrowRight, CheckCircle2, ClipboardList } from "lucide-react";
import { formatInr } from "@/lib/format";
import { getFinishSwatch } from "@/lib/ui/swatches";
import type { QuoteShortlistItem } from "@/lib/types";

interface ShortlistContextValue {
  items: QuoteShortlistItem[];
  isOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: QuoteShortlistItem) => void;
  removeItem: (productId: number, finish: string) => void;
  updateQty: (productId: number, finish: string, delta: number) => void;
  clearItems: () => void;
  totalCount: number;
  estimatedTotalInr: number;
}

const ShortlistContext = createContext<ShortlistContextValue | null>(null);
const STORAGE_KEY = "ssf_quote_shortlist_v1";
const EMPTY_ITEMS: QuoteShortlistItem[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedParsed: QuoteShortlistItem[] = EMPTY_ITEMS;

function subscribeShortlist(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getShortlistSnapshot(): QuoteShortlistItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedParsed;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_ITEMS;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    cachedParsed = Array.isArray(parsed) ? parsed : EMPTY_ITEMS;
    return cachedParsed;
  } catch {
    return EMPTY_ITEMS;
  }
}

function getServerSnapshot(): QuoteShortlistItem[] {
  return EMPTY_ITEMS;
}

function writeShortlistStorage(nextItems: QuoteShortlistItem[]) {
  try {
    const serialized = JSON.stringify(nextItems);
    cachedRaw = serialized;
    cachedParsed = nextItems;
    window.localStorage.setItem(STORAGE_KEY, serialized);
    listeners.forEach((l) => l());
  } catch {
    // Ignore storage write issues
  }
}

export function ShortlistProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    subscribeShortlist,
    getShortlistSnapshot,
    getServerSnapshot,
  );
  const [isOpen, setIsOpen] = useState(false);

  // Quick quote submission state inside drawer
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refCode, setRefCode] = useState<string | null>(null);

  const addItem = (incoming: QuoteShortlistItem) => {
    setRefCode(null);
    const current = getShortlistSnapshot();
    const idx = current.findIndex(
      (i) => i.productId === incoming.productId && i.finish === incoming.finish,
    );
    if (idx >= 0) {
      const copy = [...current];
      copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + incoming.quantity };
      writeShortlistStorage(copy);
    } else {
      writeShortlistStorage([...current, incoming]);
    }
    setIsOpen(true);
  };

  const removeItem = (productId: number, finish: string) => {
    const next = getShortlistSnapshot().filter(
      (i) => !(i.productId === productId && i.finish === finish),
    );
    writeShortlistStorage(next);
  };

  const updateQty = (productId: number, finish: string, delta: number) => {
    const next = getShortlistSnapshot()
      .map((i) =>
        i.productId === productId && i.finish === finish
          ? { ...i, quantity: Math.max(0, i.quantity + delta) }
          : i,
      )
      .filter((i) => i.quantity > 0);
    writeShortlistStorage(next);
  };

  const clearItems = () => writeShortlistStorage([]);

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const estimatedTotalInr = items.reduce((sum, i) => sum + i.priceInr * i.quantity, 0);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  async function handleSubmitQuote(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    setErrorMsg(null);

    const summaryLines = items
      .map(
        (item) =>
          `• ${item.name} (${item.sku}) — Finish: ${item.finish} × ${item.quantity} (${formatInr(item.priceInr * item.quantity)})`,
      )
      .join("\n");

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryType: "quote",
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
          city,
          productId: items.length === 1 ? items[0].productId : null,
          productName:
            items.length === 1
              ? items[0].name
              : `Shortlist (${items.length} pieces, Est. ${formatInr(estimatedTotalInr)})`,
          preferredTimber: items[0]?.timber ?? null,
          preferredFinish: items[0]?.finish ?? null,
          quantity: totalCount,
          message: `Shortlisted Pieces:\n${summaryLines}\n\nClient Notes:\n${notes || "Requesting formal quotation, delivery timeline & finish samples."}`,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to submit quote request");
        return;
      }

      setRefCode(data.referenceCode);
      clearItems();
      setName("");
      setPhone("");
      setEmail("");
      setCity("");
      setNotes("");
    } catch {
      setErrorMsg("Network error while submitting quote request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ShortlistContext.Provider
      value={{
        items,
        isOpen,
        openDrawer: () => setIsOpen(true),
        closeDrawer: () => setIsOpen(false),
        addItem,
        removeItem,
        updateQty,
        clearItems,
        totalCount,
        estimatedTotalInr,
      }}
    >
      {children}

      {/* Slide-Over Quote Shortlist Drawer */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#22160F]/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Quote Shortlist Drawer"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsOpen(false);
          }}
        >
          <div className="ssf-drawer-enter relative flex h-[100dvh] w-full max-w-md flex-col bg-[#FAF7F2] shadow-2xl border-l border-[#E4DBCD] pb-[env(safe-area-inset-bottom)]">
            <div className="flex items-center justify-between border-b border-[#E4DBCD] px-6 py-5 bg-[#F2ECE2]">
              <div className="flex items-center gap-2.5">
                <ClipboardList className="h-5 w-5 text-[#9C7138]" />
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#22160F]">
                    Quote Shortlist
                  </h2>
                  <p className="text-xs text-[#66564B]">
                    {totalCount} {totalCount === 1 ? "piece" : "pieces"} selected for formal estimate
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-full p-2 text-[#66564B] hover:bg-[#E4DBCD]/60 hover:text-[#22160F] transition"
                aria-label="Close Quote Shortlist"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {refCode ? (
                <div className="rounded-lg border border-[#385040]/30 bg-[#385040]/10 p-5 text-[#22160F] space-y-3">
                  <div className="flex items-center gap-2 text-[#385040] font-semibold">
                    <CheckCircle2 className="h-5 w-5" />
                    <span>Quotation Request Logged</span>
                  </div>
                  <p className="text-sm text-[#4A3D34]">
                    Reference Code:{" "}
                    <span className="font-mono font-semibold text-[#22160F]">{refCode}</span>
                  </p>
                  <p className="text-xs leading-relaxed text-[#66564B]">
                    Our master joinery desk has recorded your shortlist and will share timber finish swatches, GST invoice breakdown, and delivery schedule.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setRefCode(null);
                      setIsOpen(false);
                    }}
                    className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#9C7138] hover:underline"
                  >
                    Continue Browsing
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="py-12 text-center space-y-4">
                  <p className="font-serif text-2xl text-[#22160F]">Your shortlist is empty</p>
                  <p className="text-sm text-[#66564B] max-w-xs mx-auto">
                    Add pieces from our solid-wood collections to receive a formal quotation with finish options and delivery timelines.
                  </p>
                  <Link
                    href="/collections"
                    onClick={() => setIsOpen(false)}
                    className="inline-flex items-center gap-2 bg-[#22160F] text-[#FAF7F2] px-5 py-2.5 text-xs uppercase tracking-[0.18em] hover:bg-[#5A3928] transition"
                  >
                    Browse Collections <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : (
                <>
                  <ul className="divide-y divide-[#E4DBCD]">
                    {items.map((item) => (
                      <li key={`${item.productId}-${item.finish}`} className="py-4 flex gap-3.5">
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          width={80}
                          height={80}
                          className="h-20 w-20 rounded object-cover border border-[#E4DBCD] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/products/${item.slug}`}
                              onClick={() => setIsOpen(false)}
                              className="font-serif text-base font-semibold text-[#22160F] hover:text-[#9C7138] line-clamp-1"
                            >
                              {item.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeItem(item.productId, item.finish)}
                              className="text-[#66564B] hover:text-red-700 p-1"
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="text-xs text-[#66564B] mt-0.5 flex items-center gap-1.5">
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: getFinishSwatch(item.finish).hex }}
                              aria-hidden="true"
                            />
                            <span>{item.finish}</span>
                          </p>
                          <div className="mt-2.5 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#E4DBCD] bg-white rounded">
                              <button
                                type="button"
                                onClick={() => updateQty(item.productId, item.finish, -1)}
                                className="px-2 py-1 text-[#66564B] hover:text-[#22160F]"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="px-2.5 text-xs font-mono">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateQty(item.productId, item.finish, 1)}
                                className="px-2 py-1 text-[#66564B] hover:text-[#22160F]"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="text-sm font-medium text-[#22160F]">
                              {formatInr(item.priceInr * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="border-t border-[#E4DBCD] pt-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase tracking-[0.14em] text-[#66564B]">
                        Indicative Estimate
                      </span>
                      <span className="font-serif text-xl font-semibold text-[#22160F]">
                        {formatInr(estimatedTotalInr)}
                      </span>
                    </div>
                    <Link
                      href="/checkout"
                      onClick={() => setIsOpen(false)}
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#9C7138] text-[#FAF7F2] py-3 text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#B28345] transition"
                    >
                      Proceed to Checkout (UPI / Card / 20% COD)
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>

                  <form onSubmit={handleSubmitQuote} className="space-y-3 pt-2 border-t border-[#E4DBCD]">
                    <p className="text-xs uppercase tracking-[0.16em] font-semibold text-[#5A3928]">
                      Request Formal Quotation
                    </p>
                    {errorMsg && (
                      <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded">
                        {errorMsg}
                      </p>
                    )}
                    <input
                      type="text"
                      required
                      placeholder="Full Name *"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded border border-[#E4DBCD] bg-white px-3 py-2 text-sm focus:border-[#9C7138] focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="tel"
                        required
                        placeholder="Phone / WhatsApp *"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded border border-[#E4DBCD] bg-white px-3 py-2 text-sm focus:border-[#9C7138] focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        placeholder="City *"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full rounded border border-[#E4DBCD] bg-white px-3 py-2 text-sm focus:border-[#9C7138] focus:outline-none"
                      />
                    </div>
                    <input
                      type="email"
                      required
                      placeholder="Email Address *"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded border border-[#E4DBCD] bg-white px-3 py-2 text-sm focus:border-[#9C7138] focus:outline-none"
                    />
                    <textarea
                      rows={2}
                      placeholder="Custom dimension notes or preferred delivery timeline..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded border border-[#E4DBCD] bg-white px-3 py-2 text-sm focus:border-[#9C7138] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-[#22160F] text-[#FAF7F2] py-3 text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#5A3928] disabled:opacity-60 transition"
                    >
                      {submitting ? "Submitting Request..." : "Submit Quote Request"}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </ShortlistContext.Provider>
  );
}

export function useShortlist() {
  const ctx = useContext(ShortlistContext);
  if (!ctx) {
    throw new Error("useShortlist must be used within ShortlistProvider");
  }
  return ctx;
}
