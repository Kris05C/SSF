"use client";

import React, { useEffect, useRef, useState } from "react";
import { Layers, RotateCw, Sparkles } from "lucide-react";
import { getFinishSwatch } from "@/lib/ui/swatches";

type ModelKind = "joinery" | "dining" | "platform";

const MODELS: Array<{
  id: ModelKind;
  label: string;
  subtitle: string;
  craftNote: string;
  explodeHint: string;
}> = [
  {
    id: "joinery",
    label: "Mortise & Tenon Joint",
    subtitle: "Interlocking solid-timber corner rail without cheap staples",
    craftNote:
      "A precision-cut tenon seats deeply inside a carved mortise pocket and locks with a solid brass peg—resisting twist and racking across years of daily family use.",
    explodeHint:
      "Inspecting separated tenon tongue, mortise pocket, and brass lock pin in 3D space.",
  },
  {
    id: "dining",
    label: "Teak Dining Architecture",
    subtitle: "Full-stave tabletop with tapered legs and under-apron rails",
    craftNote:
      "Recessed apron rails keep knee clearance generous while distributing dining table weight evenly across all four solid teakwood legs.",
    explodeHint:
      "Inspecting detached tabletop slab, under-apron frame, and four corner legs.",
  },
  {
    id: "platform",
    label: "Woven Cane Platform Frame",
    subtitle: "Center-beam supported bed frame with breathable cane headboard",
    craftNote:
      "A continuous center spine supports closely spaced timber slats, preventing sagging and keeping your bedroom cool and rattle-free.",
    explodeHint:
      "Inspecting separated cane headboard, center spine beam, and perimeter rails.",
  },
];

const FINISH_PRESETS = [
  "Natural Satin Oil",
  "Warm Honey Teak",
  "Smoked Walnut",
  "Deep Espresso Stain",
];

function Cuboid3D({
  w,
  h,
  d,
  x = 0,
  y = 0,
  z = 0,
  color,
  shadeColor,
  topColor,
  brassAccent = false,
}: {
  w: number;
  h: number;
  d: number;
  x?: number;
  y?: number;
  z?: number;
  color: string;
  shadeColor: string;
  topColor: string;
  brassAccent?: boolean;
}) {
  const halfW = w / 2;
  const halfH = h / 2;
  const halfD = d / 2;

  const faceStyle: React.CSSProperties = {
    position: "absolute",
    backfaceVisibility: "visible",
    border: brassAccent ? "1px solid rgba(212, 172, 110, 0.55)" : "1px solid rgba(34, 22, 15, 0.22)",
  };

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: 0,
        height: 0,
        transformStyle: "preserve-3d",
        transform: `translate3d(${x}px, ${y}px, ${z}px)`,
        transition: "transform 550ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      {/* Front */}
      <div
        style={{
          ...faceStyle,
          width: w,
          height: h,
          marginLeft: -halfW,
          marginTop: -halfH,
          background: `linear-gradient(160deg, ${color} 0%, ${shadeColor} 100%)`,
          transform: `translateZ(${halfD}px)`,
        }}
      />
      {/* Back */}
      <div
        style={{
          ...faceStyle,
          width: w,
          height: h,
          marginLeft: -halfW,
          marginTop: -halfH,
          background: shadeColor,
          transform: `rotateY(180deg) translateZ(${halfD}px)`,
        }}
      />
      {/* Right */}
      <div
        style={{
          ...faceStyle,
          width: d,
          height: h,
          marginLeft: -halfD,
          marginTop: -halfH,
          background: shadeColor,
          transform: `rotateY(90deg) translateZ(${halfW}px)`,
        }}
      />
      {/* Left */}
      <div
        style={{
          ...faceStyle,
          width: d,
          height: h,
          marginLeft: -halfD,
          marginTop: -halfH,
          background: color,
          transform: `rotateY(-90deg) translateZ(${halfW}px)`,
        }}
      />
      {/* Top */}
      <div
        style={{
          ...faceStyle,
          width: w,
          height: d,
          marginLeft: -halfW,
          marginTop: -halfD,
          background: topColor,
          transform: `rotateX(90deg) translateZ(${halfH}px)`,
        }}
      />
      {/* Bottom */}
      <div
        style={{
          ...faceStyle,
          width: w,
          height: d,
          marginLeft: -halfW,
          marginTop: -halfD,
          background: shadeColor,
          transform: `rotateX(-90deg) translateZ(${halfH}px)`,
        }}
      />
    </div>
  );
}

export function WoodCraft3DShowcase() {
  const [activeModel, setActiveModel] = useState<ModelKind>("joinery");
  const [activeFinish, setActiveFinish] = useState("Natural Satin Oil");
  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [rot, setRot] = useState({ x: -20, y: 34 });

  const draggingRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  useEffect(() => {
    if (!autoRotate) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(40, now - last);
      last = now;
      if (!draggingRef.current.active) {
        setRot((prev) => ({ ...prev, y: prev.y + dt * 0.018 }));
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [autoRotate]);

  const sw = getFinishSwatch(activeFinish);
  const woodMain = sw.hex;
  const woodShade = sw.grainHex;
  const woodTop = `color-mix(in srgb, ${sw.hex} 82%, #FAF7F2 18%)`;
  const caneColor = "#C9A875";
  const caneShade = "#9F7E4C";
  const spread = exploded ? 36 : 0;

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    draggingRef.current = { active: true, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.x;
    const dy = e.clientY - draggingRef.current.y;
    draggingRef.current.x = e.clientX;
    draggingRef.current.y = e.clientY;
    setRot((prev) => ({
      x: Math.max(-55, Math.min(15, prev.x - dy * 0.45)),
      y: prev.y + dx * 0.55,
    }));
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    draggingRef.current.active = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  const currentMeta = MODELS.find((m) => m.id === activeModel)!;

  return (
    <div className="bg-[#24160E] text-[#FBF8F3] border border-[#472F20] overflow-hidden shadow-md">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Interactive 3D Viewport */}
        <div className="lg:col-span-7 relative min-h-[360px] sm:min-h-[430px] flex flex-col justify-between bg-[radial-gradient(circle_at_50%_42%,#442A1B_0%,#1C1009_78%)] p-5 select-none">
          <div className="flex flex-wrap items-center justify-between gap-2 z-10">
            <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[#E0B167] font-semibold">
              <Sparkles className="h-3.5 w-3.5" /> Interactive 3D Craft Inspector
            </span>
            <span className="text-[11px] text-[#E8DDD0]/85 bg-[#2A1A11]/80 border border-[#472F20] px-2.5 py-0.5 rounded-full">
              Drag 360° • Touch &amp; Mouse Ready
            </span>
          </div>

          {/* 3D Stage */}
          <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            role="img"
            aria-label={`Interactive 3D view of ${currentMeta.label}`}
            style={{
              perspective: "1100px",
              touchAction: "none",
            }}
            className="relative flex-1 flex items-center justify-center cursor-grab active:cursor-grabbing my-2 overflow-hidden"
          >
            <div
              className="scale-[0.82] sm:scale-100 transition-transform"
              style={{
                width: 0,
                height: 0,
                transformStyle: "preserve-3d",
                transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
              }}
            >
              {activeModel === "joinery" && (
                <>
                  {/* Vertical Leg Post with Mortise Pocket */}
                  <Cuboid3D
                    w={48}
                    h={150}
                    d={48}
                    x={-52 - spread * 0.4}
                    y={0}
                    z={0}
                    color={woodMain}
                    shadeColor={woodShade}
                    topColor={woodTop}
                  />
                  {/* Mortise Dark Pocket Marker */}
                  <Cuboid3D
                    w={8}
                    h={42}
                    d={22}
                    x={-26 - spread * 0.4}
                    y={-28}
                    z={0}
                    color="#1B100A"
                    shadeColor="#140B06"
                    topColor="#2B1C13"
                  />
                  {/* Horizontal Apron Rail + Protruding Tenon */}
                  <Cuboid3D
                    w={115}
                    h={46}
                    d={36}
                    x={34 + spread * 0.7}
                    y={-28}
                    z={0}
                    color={woodMain}
                    shadeColor={woodShade}
                    topColor={woodTop}
                  />
                  <Cuboid3D
                    w={34}
                    h={34}
                    d={18}
                    x={-36 + spread * 0.7}
                    y={-28}
                    z={0}
                    color={woodTop}
                    shadeColor={woodShade}
                    topColor={woodTop}
                    brassAccent
                  />
                  {/* Brass Lock Pegs */}
                  <Cuboid3D
                    w={10}
                    h={10}
                    d={54}
                    x={-52}
                    y={-36 - spread * 0.5}
                    z={0}
                    color="#D4AC6E"
                    shadeColor="#9C7138"
                    topColor="#E7C992"
                    brassAccent
                  />
                </>
              )}

              {activeModel === "dining" && (
                <>
                  {/* Solid Teak Tabletop */}
                  <Cuboid3D
                    w={210}
                    h={16}
                    d={110}
                    x={0}
                    y={-42 - spread * 0.7}
                    z={0}
                    color={woodMain}
                    shadeColor={woodShade}
                    topColor={woodTop}
                  />
                  {/* Recessed Apron Frame */}
                  <Cuboid3D
                    w={176}
                    h={18}
                    d={84}
                    x={0}
                    y={-24}
                    z={0}
                    color={woodShade}
                    shadeColor={woodShade}
                    topColor={woodMain}
                  />
                  {/* 4 Tapered Legs */}
                  <Cuboid3D w={16} h={84} d={16} x={-82 - spread * 0.25} y={18} z={38 + spread * 0.2} color={woodMain} shadeColor={woodShade} topColor={woodTop} />
                  <Cuboid3D w={16} h={84} d={16} x={82 + spread * 0.25} y={18} z={38 + spread * 0.2} color={woodMain} shadeColor={woodShade} topColor={woodTop} />
                  <Cuboid3D w={16} h={84} d={16} x={-82 - spread * 0.25} y={18} z={-38 - spread * 0.2} color={woodMain} shadeColor={woodShade} topColor={woodTop} />
                  <Cuboid3D w={16} h={84} d={16} x={82 + spread * 0.25} y={18} z={-38 - spread * 0.2} color={woodMain} shadeColor={woodShade} topColor={woodTop} />
                </>
              )}

              {activeModel === "platform" && (
                <>
                  {/* Solid Timber Headboard */}
                  <Cuboid3D
                    w={176}
                    h={96}
                    d={14}
                    x={0}
                    y={-32 - spread * 0.3}
                    z={-74 - spread * 0.4}
                    color={woodMain}
                    shadeColor={woodShade}
                    topColor={woodTop}
                  />
                  {/* Woven Cane Headboard Inset */}
                  <Cuboid3D
                    w={150}
                    h={64}
                    d={6}
                    x={0}
                    y={-36 - spread * 0.3}
                    z={-64 - spread * 0.2}
                    color={caneColor}
                    shadeColor={caneShade}
                    topColor={caneColor}
                  />
                  {/* Platform Perimeter Rails */}
                  <Cuboid3D
                    w={176}
                    h={22}
                    d={156}
                    x={0}
                    y={18}
                    z={0}
                    color={woodMain}
                    shadeColor={woodShade}
                    topColor={woodTop}
                  />
                  {/* Center Spine & Slats */}
                  <Cuboid3D
                    w={18}
                    h={14}
                    d={146}
                    x={0}
                    y={12 - spread * 0.5}
                    z={0}
                    color="#D4AC6E"
                    shadeColor="#9C7138"
                    topColor="#E7C992"
                    brassAccent
                  />
                  {/* 4 Bed Legs */}
                  <Cuboid3D w={18} h={34} d={18} x={-76} y={44} z={66} color={woodShade} shadeColor={woodShade} topColor={woodMain} />
                  <Cuboid3D w={18} h={34} d={18} x={76} y={44} z={66} color={woodShade} shadeColor={woodShade} topColor={woodMain} />
                  <Cuboid3D w={18} h={34} d={18} x={-76} y={44} z={-66} color={woodShade} shadeColor={woodShade} topColor={woodMain} />
                  <Cuboid3D w={18} h={34} d={18} x={76} y={44} z={-66} color={woodShade} shadeColor={woodShade} topColor={woodMain} />
                </>
              )}
            </div>
          </div>

          {/* 3D Viewport Controls */}
          <div className="space-y-2.5 z-10 pt-3 border-t border-[#472F20]/80">
            <p className="text-[11px] text-[#E0B167]/95 min-h-[16px]">
              {exploded
                ? currentMeta.explodeHint
                : "Click 'Explode Joinery' to see how individual solid-wood pieces fit together."}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setExploded((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] border transition ${
                    exploded
                      ? "border-[#E0B167] bg-[#A86A28] text-white font-medium"
                      : "border-[#613A23] bg-[#2D1C12] text-[#FBF8F3] hover:border-[#E0B167]"
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  {exploded ? "Assemble Joinery" : "Explode Joinery"}
                </button>
                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] border border-[#613A23] bg-[#2D1C12] text-[#E8DDD0] hover:border-[#E0B167] transition"
                >
                  <RotateCw className="h-3.5 w-3.5 text-[#E0B167]" />
                  {autoRotate ? "Pause Rotation" : "Resume Rotation"}
                </button>
              </div>
              <button
                type="button"
                onClick={() => setRot({ x: -20, y: 34 })}
                className="text-[11px] text-[#E0B167] hover:underline"
              >
                Reset Angle
              </button>
            </div>
          </div>
        </div>

        {/* Model & Finish Switcher */}
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6 bg-[#2A1A11]">
          <div className="space-y-4">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#E0B167] font-semibold">
              Select 3D Structural Study
            </p>
            <div className="space-y-2.5">
              {MODELS.map((m) => {
                const active = activeModel === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveModel(m.id)}
                    className={`w-full text-left p-3.5 border transition ${
                      active
                        ? "border-[#E0B167] bg-[#3A2418]"
                        : "border-[#472F20] bg-[#22140C] hover:border-[#7B5237]"
                    }`}
                  >
                    <p className="font-serif text-lg font-medium text-[#FBF8F3]">{m.label}</p>
                    <p className="text-xs text-[#E8DDD0]/85 mt-0.5">{m.subtitle}</p>
                  </button>
                );
              })}
            </div>

            <div
              key={currentMeta.id}
              className="ssf-fade-up bg-[#1C1009] border border-[#472F20] p-4 text-xs leading-relaxed text-[#E8DDD0]"
            >
              {currentMeta.craftNote}
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-[#3E2A1E]">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#D4AC6E]">
              Preview Wood Tone: <span className="text-white">{activeFinish}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {FINISH_PRESETS.map((finish) => {
                const fsw = getFinishSwatch(finish);
                const active = activeFinish === finish;
                return (
                  <button
                    key={finish}
                    type="button"
                    onClick={() => setActiveFinish(finish)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 text-[11px] border transition ${
                      active
                        ? "border-[#D4AC6E] bg-[#311F15] text-white"
                        : "border-[#3E2A1E] bg-[#1E130D] text-[#D9CFC2]"
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-white/30"
                      style={{
                        background: `linear-gradient(135deg, ${fsw.hex} 0%, ${fsw.grainHex} 100%)`,
                      }}
                    />
                    <span>{finish}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
