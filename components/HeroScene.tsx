"use client";
import { useRef, useEffect, Suspense, useState, useMemo } from "react";
import Link from "next/link";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { useLang } from "@/lib/lang-context";
import HeroTitleLockup from "@/components/HeroTitleLockup";

type SoftwareType = "Pr" | "Ai" | "Ps" | "Ae" | "DaVinci" | "Blender";

interface SoftwareConfig {
  tileColor: string;
  tileEmissive: string;
  borderColor: string;
  textColor: string;
}

const SOFTWARE_THEMES: Record<SoftwareType, SoftwareConfig> = {
  Pr: {
    tileColor: "#060948",
    tileEmissive: "#161b78",
    borderColor: "#9999ff",
    textColor: "#9999ff",
  },
  Ai: {
    tileColor: "#3a1200",
    tileEmissive: "#662000",
    borderColor: "#ff9900",
    textColor: "#ffaa00",
  },
  Ps: {
    tileColor: "#001b3a",
    tileEmissive: "#003366",
    borderColor: "#31a8ff",
    textColor: "#31a8ff",
  },
  Ae: {
    tileColor: "#22003d",
    tileEmissive: "#440070",
    borderColor: "#cf96fd",
    textColor: "#cf96fd",
  },
  DaVinci: {
    tileColor: "#091628",
    tileEmissive: "#003366",
    borderColor: "#00ccff",
    textColor: "#00ccff",
  },
  Blender: {
    tileColor: "#281400",
    tileEmissive: "#502800",
    borderColor: "#ea7600",
    textColor: "#ea7600",
  },
};

/* ─── Dynamic High-Definition Texture Generator ─────────────── */
function createSoftwareLogoTexture(type: SoftwareType, config: SoftwareConfig): THREE.CanvasTexture | null {
  if (typeof window === "undefined") return null;

  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, 384, 384);
  ctx.scale(0.75, 0.75);

  const radius = 76;
  ctx.beginPath();
  ctx.roundRect(42, 42, 428, 428, radius);
  ctx.lineWidth = 34;
  ctx.strokeStyle = config.borderColor;
  ctx.shadowColor = config.borderColor;
  ctx.shadowBlur = 25;
  ctx.stroke();

  ctx.shadowBlur = 10;

  if (type === "Pr" || type === "Ai" || type === "Ps" || type === "Ae") {
    ctx.font = "900 240px 'Space Grotesk', -apple-system, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = config.borderColor;
    ctx.shadowBlur = 15;
    ctx.fillText(type, 256, 256);
  } else if (type === "DaVinci") {
    ctx.save();
    ctx.translate(256, 260);

    const daVinciColors = [
      { start: "#FF3B30", end: "#FF9500" },
      { start: "#34C759", end: "#00C7BE" },
      { start: "#007AFF", end: "#5856D6" },
    ];

    const angles = [-Math.PI / 2, (1 * Math.PI) / 6, (5 * Math.PI) / 6];

    angles.forEach((angle, idx) => {
      ctx.save();
      ctx.rotate(angle);

      const grad = ctx.createLinearGradient(0, -115, 0, -15);
      grad.addColorStop(0, daVinciColors[idx].start);
      grad.addColorStop(1, daVinciColors[idx].end);

      ctx.beginPath();
      ctx.moveTo(0, -115);
      ctx.bezierCurveTo(55, -115, 65, -35, 0, -15);
      ctx.bezierCurveTo(-65, -35, -55, -115, 0, -115);
      ctx.closePath();

      ctx.fillStyle = grad;
      ctx.shadowColor = daVinciColors[idx].start;
      ctx.shadowBlur = 18;
      ctx.fill();

      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(4, 8, 24, 0.7)";
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#000000";
    ctx.fill();

    ctx.restore();
  } else if (type === "Blender") {
    const cx = 256;
    const cy = 280;

    ctx.save();

    ctx.fillStyle = "#EA7600";
    ctx.shadowColor = "#EA7600";
    ctx.shadowBlur = 18;

    ctx.beginPath();
    ctx.arc(cx, cy, 75, 0, Math.PI * 2);
    ctx.fill();

    const armAngles = [-Math.PI * 0.75, -Math.PI * 0.5, -Math.PI * 0.25];
    const armLength = 125;
    const armRadius = 20;

    armAngles.forEach((angle) => {
      const tipX = cx + Math.cos(angle) * armLength;
      const tipY = cy + Math.sin(angle) * armLength;

      const perpX = Math.cos(angle + Math.PI / 2) * armRadius;
      const perpY = Math.sin(angle + Math.PI / 2) * armRadius;

      ctx.beginPath();
      ctx.moveTo(cx + perpX, cy + perpY);
      ctx.lineTo(tipX + perpX, tipY + perpY);
      ctx.arc(tipX, tipY, armRadius, angle + Math.PI / 2, angle - Math.PI / 2, false);
      ctx.lineTo(cx - perpX, cy - perpY);
      ctx.closePath();
      ctx.fill();
    });

    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(cx, cy, 48, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, 32, 0, Math.PI * 2);
    ctx.fillStyle = "#225B99";
    ctx.fill();

    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/* ─── Shared Software Tile Geometry Config ─────────────────── */
const TILE_SHAPE = (() => {
  const shape = new THREE.Shape();
  const width = 1.65;
  const height = 1.65;
  const radius = 0.38;

  shape.moveTo(-width / 2 + radius, -height / 2);
  shape.lineTo(width / 2 - radius, -height / 2);
  shape.quadraticCurveTo(width / 2, -height / 2, width / 2, -height / 2 + radius);
  shape.lineTo(width / 2, height / 2 - radius);
  shape.quadraticCurveTo(width / 2, height / 2, width / 2 - radius, height / 2);
  shape.lineTo(-width / 2 + radius, height / 2);
  shape.quadraticCurveTo(-width / 2, height / 2, -width / 2, height / 2 - radius);
  shape.lineTo(-width / 2, -height / 2 + radius);
  shape.quadraticCurveTo(-width / 2, -height / 2, -width / 2 + radius, -height / 2);
  return shape;
})();

const EXTRUDE_TILE_CONFIG = {
  depth: 0.22,
  bevelEnabled: true,
  bevelThickness: 0.04,
  bevelSize: 0.035,
  bevelSegments: 3,
  curveSegments: 8,
};

/* ─── 3D Software Tool Cube Component ───────────────────────── */
interface SoftwareCubeProps {
  type: SoftwareType;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  floatSpeed?: number;
  floatRotation?: number;
  floatIntensity?: number;
  disableReflection?: boolean;
}

function SoftwareCube3D({
  type,
  position,
  rotation = [0, 0, 0],
  scale = 1,
  floatSpeed = 2,
  floatRotation = 0.3,
  floatIntensity = 0.3,
  disableReflection = false,
}: SoftwareCubeProps) {
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const theme = SOFTWARE_THEMES[type];
  const logoTexture = useMemo(() => createSoftwareLogoTexture(type, theme), [type, theme]);

  useEffect(() => {
    return () => {
      logoTexture?.dispose();
    };
  }, [logoTexture]);

  useFrame((state) => {
    if (!meshRef.current) return;

    const targetX = position[0] + state.pointer.x * 0.45;
    const targetY = position[1] + state.pointer.y * 0.35;

    meshRef.current.position.x += (targetX - meshRef.current.position.x) * 0.05;
    meshRef.current.position.y += (targetY - meshRef.current.position.y) * 0.05;

    const targetScale = hovered ? scale * 1.18 : scale;
    const nextScale = THREE.MathUtils.lerp(meshRef.current.scale.x, targetScale, 0.1);
    meshRef.current.scale.setScalar(nextScale);
  });

  return (
    <Float
      speed={floatSpeed}
      rotationIntensity={floatRotation}
      floatIntensity={floatIntensity}
    >
      <group
        ref={meshRef}
        position={position}
        rotation={rotation}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <mesh>
          <extrudeGeometry args={[TILE_SHAPE, EXTRUDE_TILE_CONFIG]} />
          {disableReflection ? (
            <meshStandardMaterial
              color={theme.tileColor}
              metalness={0.15}
              roughness={0.55}
              emissive={theme.tileEmissive}
              emissiveIntensity={hovered ? 0.45 : 0.18}
            />
          ) : (
            <meshPhysicalMaterial
              color={theme.tileColor}
              metalness={0.7}
              roughness={0.08}
              clearcoat={1.0}
              clearcoatRoughness={0.04}
              reflectivity={1.0}
              emissive={theme.tileEmissive}
              emissiveIntensity={hovered ? 0.45 : 0.18}
            />
          )}
        </mesh>

        {logoTexture && (
          <mesh position={[0, 0, 0.262]}>
            <planeGeometry args={[1.58, 1.58]} />
            <meshBasicMaterial map={logoTexture} transparent />
          </mesh>
        )}

        <mesh position={[0, 0, -0.05]}>
          <torusGeometry args={[1.05, 0.018, 8, 40]} />
          <meshBasicMaterial color={theme.borderColor} transparent opacity={hovered ? 0.65 : 0.22} />
        </mesh>
      </group>
    </Float>
  );
}

/* ─── Particle Atmosphere ───────────────────────────────────── */
function createParticleBuffers(count: number): [Float32Array, Float32Array] {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  // Deterministic PRNG keeps render pure for React Compiler
  let seed = 0x9e3779b9;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const theta = nextRand() * Math.PI * 2;
    const phi = Math.acos(2 * nextRand() - 1);
    const r = 3 + nextRand() * 7.5;
    pos[i3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    pos[i3 + 2] = r * Math.cos(phi) - 1.5;

    const rnd = nextRand();
    if (rnd < 0.6) {
      col[i3] = 0.88; col[i3 + 1] = 0.22; col[i3 + 2] = 0.16;
    } else if (rnd < 0.85) {
      col[i3] = 1.0; col[i3 + 1] = 0.45; col[i3 + 2] = 0.35;
    } else {
      col[i3] = 1.0; col[i3 + 1] = 0.9; col[i3 + 2] = 0.9;
    }
  }
  return [pos, col];
}

function ParticleAtmosphere({ count = 900 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);

  const [positions, colors] = useMemo(() => createParticleBuffers(count), [count]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.y = t * 0.03;
    ref.current.rotation.x = Math.sin(t * 0.02) * 0.04;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        vertexColors
        transparent
        opacity={0.6}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

/* ─── Responsive 3D Scene Controller ────────────────────────── */
function ResponsiveScene() {
  const { size } = useThree();
  const isMobile = size.width < 768;

  return (
    <>
      <SoftwareCube3D
        type="Pr"
        position={[isMobile ? -1.22 : -4.4, isMobile ? 1.25 : 2.1, 0.4]}
        rotation={[0.15, 0.25, -0.1]}
        scale={isMobile ? 0.35 : 0.75}
        floatSpeed={1.8}
        floatIntensity={isMobile ? 0.12 : 0.25}
        disableReflection={isMobile}
      />
      <SoftwareCube3D
        type="Ai"
        position={[isMobile ? -1.02 : -3.7, isMobile ? 0.15 : 0.1, 1.0]}
        rotation={[-0.1, 0.3, 0.15]}
        scale={isMobile ? 0.33 : 0.72}
        floatSpeed={1.5}
        floatIntensity={isMobile ? 0.10 : 0.22}
        disableReflection={isMobile}
      />
      <SoftwareCube3D
        type="DaVinci"
        position={[isMobile ? -1.25 : -4.5, isMobile ? -0.85 : -1.9, 0.2]}
        rotation={[0.2, 0.15, -0.05]}
        scale={isMobile ? 0.32 : 0.70}
        floatSpeed={2.0}
        floatIntensity={isMobile ? 0.12 : 0.25}
        disableReflection={isMobile}
      />

      <SoftwareCube3D
        type="Ps"
        position={[isMobile ? 1.22 : 4.4, isMobile ? 1.15 : 2.0, 0.6]}
        rotation={[-0.15, -0.25, 0.1]}
        scale={isMobile ? 0.35 : 0.75}
        floatSpeed={1.7}
        floatIntensity={isMobile ? 0.12 : 0.25}
        disableReflection={isMobile}
      />
      <SoftwareCube3D
        type="Ae"
        position={[isMobile ? 1.02 : 3.7, isMobile ? 0.05 : 0.0, 0.8]}
        rotation={[0.1, -0.2, -0.12]}
        scale={isMobile ? 0.33 : 0.72}
        floatSpeed={1.9}
        floatIntensity={isMobile ? 0.10 : 0.22}
        disableReflection={isMobile}
      />
      <SoftwareCube3D
        type="Blender"
        position={[isMobile ? 1.25 : 4.5, isMobile ? -0.95 : -2.0, 0.4]}
        rotation={[-0.2, -0.1, 0.08]}
        scale={isMobile ? 0.32 : 0.70}
        floatSpeed={1.6}
        floatIntensity={isMobile ? 0.12 : 0.25}
        disableReflection={isMobile}
      />
    </>
  );
}

interface HeroSceneProps {
  onReady?: () => void;
}

/* ─── Hero Section Component ────────────────────────────────── */
export default function HeroScene({ onReady }: HeroSceneProps = {}) {
  const { t, locale } = useLang();
  const sectionRef = useRef<HTMLElement>(null);
  const [isInView, setIsInView] = useState(true);
  const [isMobileView] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative w-full overflow-hidden flex flex-col justify-between h-[100dvh] md:h-[100svh]"
      style={{ background: "#040101" }}
    >
      {/* ── Ambient Crimson Rim Spotlight ── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          zIndex: 0,
          background:
            "radial-gradient(circle at 50% 55%, rgba(226, 56, 41, 0.28) 0%, rgba(117, 18, 16, 0.14) 38%, rgba(4, 1, 1, 0) 70%)",
        }}
      />

      {/* ── 3D Canvas Background & Floating Software Badges ── */}
      <div className="absolute inset-0" style={{ zIndex: 1 }}>
        <Canvas
          frameloop={isInView ? "always" : "never"}
          onCreated={() => {
            if (onReady) {
              requestAnimationFrame(() => onReady());
            }
          }}
          camera={{ position: [0, 0, 7.5], fov: 50 }}
          dpr={[1, 1.25]}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.6,
          }}
        >
          <fog attach="fog" args={["#080101", 8.5, 16]} />
          <ambientLight intensity={0.7} color="#ffc0c0" />
          <directionalLight position={[4, 8, 6]} intensity={3.5} color="#ffffff" />
          <directionalLight position={[-4, 3, -2]} intensity={1.8} color="#ff8877" />
          <pointLight position={[-4, 2, 3]} intensity={5.0} color="#E23829" distance={18} />
          <pointLight position={[4, -2, 3]} intensity={4.0} color="#FF5A4D" distance={16} />
          <pointLight position={[0, 4, 2]} intensity={3.0} color="#ffffff" distance={14} />

          <Suspense fallback={null}>
            <ParticleAtmosphere count={isMobileView ? 400 : 900} />
            <ResponsiveScene />
            <Environment resolution={64} frames={1}>
              <Lightformer intensity={2.5} color="#ffffff" position={[0, 5, 5]} scale={[10, 4, 1]} />
              <Lightformer intensity={1.8} color="#ff5a4d" position={[-6, 2, 3]} scale={[6, 6, 1]} />
              <Lightformer intensity={1.5} color="#ffffff" position={[6, -2, 4]} scale={[6, 6, 1]} />
            </Environment>
          </Suspense>
        </Canvas>
      </div>

      {/* ── Background Layer 1: Backdrop Text "EL MAANAOUI" & "TAHA" ── */}
      <div className="absolute inset-0 z-[2] flex flex-col items-center justify-start pt-20 sm:pt-20 md:pt-16 pointer-events-none overflow-hidden select-none">
        <div className="relative w-full text-center flex flex-col items-center justify-center">
          <HeroTitleLockup variant="hero" />
        </div>
      </div>

      {/* ── Center Layer 2: 3D Hero Person Cutout ── */}
      <div className="absolute inset-0 z-[3] flex items-end justify-center pointer-events-none overflow-hidden">
        <div className="relative w-full max-w-4xl h-[60vh] sm:h-[86vh] md:h-[95vh] flex items-end justify-center">
          <picture className="h-full w-auto max-w-full flex items-end justify-center">
            <source media="(min-width: 768px)" srcSet="/taha-hero.webp" />
            <img
              src="/taha-hero-mobile.webp"
              alt="Taha ELmaanaoui - Video Editor & 3D Artist"
              fetchPriority="high"
              decoding="async"
              className="h-full w-auto max-w-full object-contain object-bottom scale-100 md:scale-110"
              style={{
                maxHeight: "95vh",
                maskImage: "linear-gradient(to top, black 88%, transparent 100%)",
                WebkitMaskImage: "linear-gradient(to top, black 88%, transparent 100%)",
              }}
            />
          </picture>
        </div>
      </div>

      {/* ── Bottom Gradient Scrim for Legible Above-the-Fold HUD ── */}
      <div
        className="absolute bottom-0 left-0 right-0 pointer-events-none"
        style={{
          height: "28vh",
          zIndex: 10,
          background:
            "linear-gradient(to top, #000000 0%, rgba(0, 0, 0, 0.72) 45%, transparent 100%)",
        }}
      />

      {/* ── Bottom-Left Role Badge & Primary CTA Cluster (Desktop) ── */}
      <div className="hidden md:flex flex-col items-start gap-3 absolute bottom-8 left-10 z-30 pointer-events-auto">
        <div
          className="glass-pill inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full"
          style={{
            fontFamily: "var(--font-space-mono), monospace",
            fontSize: "0.62rem",
            letterSpacing: "0.24em",
            color: "rgba(255, 255, 255, 0.88)",
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ background: "#FF5A4D", boxShadow: "0 0 8px #FF5A4D" }}
          />
          {locale === "fr" ? "MONTEUR VIDÉO & ARTISTE 3D" : "VIDEO EDITOR & 3D ARTIST"} · {t.hero.founded}
        </div>
        <div className="flex items-center gap-3">
          <Link href="/start-a-project" data-cursor className="btn-primary-glow">
            {t.contact.cta} <span>→</span>
          </Link>
          <button
            data-cursor
            onClick={() => document.getElementById("work")?.scrollIntoView({ behavior: "smooth" })}
            className="pill-btn glass-pill text-white/90 hover:text-white"
            style={{ padding: "0.85rem 1.5rem", cursor: "none" }}
          >
            {t.nav.work}
          </button>
        </div>
      </div>

      {/* ── Mobile CTA Cluster (Cleanly anchored above Scroll) ── */}
      <div className="flex md:hidden items-center justify-center gap-2.5 absolute bottom-[4.4rem] inset-x-4 z-30 pointer-events-auto">
        <Link
          href="/start-a-project"
          className="btn-primary-glow"
          style={{ padding: "0.72rem 1.35rem", fontSize: "0.65rem" }}
        >
          {t.contact.cta} <span>→</span>
        </Link>
        <button
          onClick={() => document.getElementById("work")?.scrollIntoView({ behavior: "smooth" })}
          className="pill-btn glass-pill text-white/90 hover:text-white"
          style={{ padding: "0.72rem 1.2rem", fontSize: "0.65rem" }}
        >
          {t.nav.work}
        </button>
      </div>

      {/* ── Scroll Down Animated Indicator ── */}
      <div className="absolute bottom-5 inset-x-0 flex justify-center z-30 md:inset-x-auto md:bottom-8 md:right-10 md:left-auto md:justify-end pointer-events-auto">
        <div
          className="glass-pill flex items-center gap-3 cursor-pointer text-white/85 hover:text-white transition-colors px-4 py-2 rounded-full"
          data-cursor
          onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}
        >
          <span className="text-[0.68rem] md:text-[0.62rem] font-mono tracking-[0.28em] font-bold md:font-normal">
            {locale === "fr" ? "DÉFILER" : "SCROLL"}
          </span>
          <span className="scroll-indicator text-base md:text-sm text-[#FF5A4D]">↓</span>
        </div>
      </div>
    </section>
  );
}
