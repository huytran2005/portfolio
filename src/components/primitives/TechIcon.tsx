"use client";

import type { CSSProperties } from "react";
import {
  siCplusplus,
  siCredly,
  siCss,
  siDart,
  siDocker,
  siFigma,
  siFlutter,
  siFlyway,
  siGit,
  siGithub,
  siGo,
  siGooglecloud,
  siHtml5,
  siJavascript,
  siKotlin,
  siLeetcode,
  siMinio,
  siNextdotjs,
  siNodedotjs,
  siOpenjdk,
  siPhp,
  siPostgresql,
  siPython,
  siReact,
  siRuby,
  siRust,
  siSpringboot,
  siSwift,
  siTailwindcss,
  siTypescript,
  type SimpleIcon,
} from "simple-icons";
import {
  Code2,
  Database,
  FileText,
  Globe,
  LayoutGrid,
  Server,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { useMotionPreference } from "@/hooks/useMotionPreference";

type IconSpec =
  | { kind: "simple"; icon: SimpleIcon; brandColor: string }
  | { kind: "custom"; viewBox: string; path: string; brandColor: string }
  | { kind: "lucide"; Icon: LucideIcon; brandColor: string };

const LINKEDIN_PATH =
  "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z";

const DARK_HEX_OVERRIDE: Record<string, string> = {
  github: "#E2E8F0",
  nextjs: "#F8FAFC",
  java: "#FB923C",
  css: "#A78BFA",
  typescript: "#60A5FA",
  postgresql: "#60A5FA",
  flutter: "#54C5F8",
  dart: "#38BDF8",
  flyway: "#F87171",
  minio: "#FB7185",
  python: "#60A5FA",
  cpp: "#60A5FA",
  rust: "#F8FAFC",
  php: "#A5B4FC",
};

function makeSimple(key: string, icon: SimpleIcon): IconSpec {
  return {
    kind: "simple",
    icon,
    brandColor: DARK_HEX_OVERRIDE[key] ?? `#${icon.hex}`,
  };
}

const ICON_REGISTRY: Record<string, IconSpec> = {
  html5: makeSimple("html5", siHtml5),
  css: makeSimple("css", siCss),
  javascript: makeSimple("javascript", siJavascript),
  typescript: makeSimple("typescript", siTypescript),
  react: makeSimple("react", siReact),
  nextjs: makeSimple("nextjs", siNextdotjs),
  tailwind: makeSimple("tailwind", siTailwindcss),
  java: makeSimple("java", siOpenjdk),
  springboot: makeSimple("springboot", siSpringboot),
  nodejs: makeSimple("nodejs", siNodedotjs),
  postgresql: makeSimple("postgresql", siPostgresql),
  flyway: makeSimple("flyway", siFlyway),
  flutter: makeSimple("flutter", siFlutter),
  dart: makeSimple("dart", siDart),
  docker: makeSimple("docker", siDocker),
  minio: makeSimple("minio", siMinio),
  git: makeSimple("git", siGit),
  github: makeSimple("github", siGithub),
  figma: makeSimple("figma", siFigma),
  python: makeSimple("python", siPython),
  kotlin: makeSimple("kotlin", siKotlin),
  cpp: makeSimple("cpp", siCplusplus),
  go: makeSimple("go", siGo),
  rust: makeSimple("rust", siRust),
  swift: makeSimple("swift", siSwift),
  ruby: makeSimple("ruby", siRuby),
  php: makeSimple("php", siPhp),
  leetcode: makeSimple("leetcode", siLeetcode),
  credly: makeSimple("credly", siCredly),
  googlecloud: makeSimple("googlecloud", siGooglecloud),
  linkedin: {
    kind: "custom",
    viewBox: "0 0 24 24",
    path: LINKEDIN_PATH,
    brandColor: "#60A5FA",
  },
  // Non-brand engineering & domain tags via lucide-react
  postgis: { kind: "lucide", Icon: Globe, brandColor: "#38BDF8" },
  gis: { kind: "lucide", Icon: Globe, brandColor: "#38BDF8" },
  teamlead: { kind: "lucide", Icon: Users, brandColor: "#38BDF8" },
  ba: { kind: "lucide", Icon: FileText, brandColor: "#38BDF8" },
  wireframe: { kind: "lucide", Icon: LayoutGrid, brandColor: "#38BDF8" },
  api: { kind: "lucide", Icon: Server, brandColor: "#38BDF8" },
  database: { kind: "lucide", Icon: Database, brandColor: "#38BDF8" },
  workflow: { kind: "lucide", Icon: Workflow, brandColor: "#38BDF8" },
};

const ALIAS_MAP: Record<string, string> = {
  html: "html5",
  html5: "html5",
  css: "css",
  css3: "css",
  js: "javascript",
  javascript: "javascript",
  ts: "typescript",
  typescript: "typescript",
  react: "react",
  reactjs: "react",
  next: "nextjs",
  nextjs: "nextjs",
  nextdotjs: "nextjs",
  tailwind: "tailwind",
  tailwindcss: "tailwind",
  tw: "tailwind",
  tw4: "tailwind",
  java: "java",
  openjdk: "java",
  spring: "springboot",
  springboot: "springboot",
  node: "nodejs",
  nodejs: "nodejs",
  nodedotjs: "nodejs",
  postgres: "postgresql",
  postgresql: "postgresql",
  postgis: "postgis",
  gis: "gis",
  flyway: "flyway",
  flutter: "flutter",
  flutterdart: "flutter",
  dart: "dart",
  docker: "docker",
  dockercompose: "docker",
  minio: "minio",
  git: "git",
  github: "github",
  figma: "figma",
  python: "python",
  python3: "python",
  kotlin: "kotlin",
  c: "cpp",
  cpp: "cpp",
  "c++": "cpp",
  golang: "go",
  go: "go",
  rust: "rust",
  swift: "swift",
  ruby: "ruby",
  php: "php",
  leetcode: "leetcode",
  credly: "credly",
  googlecloud: "googlecloud",
  gcp: "googlecloud",
  linkedin: "linkedin",
  teamlead: "teamlead",
  teamleader: "teamlead",
  ba: "ba",
  urd: "ba",
  baurd: "ba",
  wireframe: "wireframe",
  wireframes: "wireframe",
  api: "api",
  apis: "api",
  backend: "api",
  database: "database",
  db: "database",
  sql: "database",
  workflow: "workflow",
};

/**
 * Normalizes varied tech labels (versions, whitespace, punctuation) into registry keys.
 */
export function normalizeTechKey(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/\([^)]*\)/g, "") // strip parentheticals like `(Dart)`
    .replace(/\b\d+(\.\d+)*\b/g, "") // strip version tokens like `16`, `4.2.1`
    .replace(/[^a-z0-9+]+/g, "");

  return ALIAS_MAP[cleaned] ?? cleaned;
}

function splitCompositeTokens(label: string): string[] {
  const trimmed = label.trim();
  const wholeKey = normalizeTechKey(trimmed);

  // Preserve compound concepts like `BA / URD` or `Tailwind CSS` as one token
  if (wholeKey && ICON_REGISTRY[wholeKey]) {
    return [wholeKey];
  }

  const parts = trimmed
    .split(/\s*(?:&|·|\/|,)\s*/g)
    .map((part) => normalizeTechKey(part))
    .filter(Boolean);

  // Deduplicate while preserving order
  return Array.from(new Set(parts));
}

function SingleGlyph({
  tokenKey,
  size,
  colored,
  hoverBrandColor,
  forceMonochrome,
  allowScale,
  className = "",
}: {
  tokenKey: string;
  size: number;
  colored: boolean;
  hoverBrandColor: boolean;
  forceMonochrome: boolean;
  allowScale: boolean;
  className?: string;
}) {
  const spec = ICON_REGISTRY[tokenKey];
  const brandColor = spec?.brandColor ?? "#38BDF8";

  const style: CSSProperties = {
    ...(hoverBrandColor && !forceMonochrome
      ? ({ "--tech-brand": brandColor } as CSSProperties)
      : {}),
    ...(colored && !forceMonochrome ? { color: brandColor } : {}),
  };

  const glyphClass = `tech-icon-glyph inline-flex shrink-0 items-center justify-center ${
    forceMonochrome
      ? ""
      : colored
        ? ""
        : "text-[#94A3B8]"
  } ${className}`.trim();

  const dataAttrs = {
    "aria-hidden": true as const,
    "data-brand-hover":
      hoverBrandColor && !colored && !forceMonochrome ? "true" : "false",
    "data-scale-hover":
      allowScale && hoverBrandColor && !forceMonochrome ? "true" : "false",
    style,
  };

  if (!spec) {
    return (
      <span className={glyphClass} {...dataAttrs}>
        <Code2 size={size} strokeWidth={1.85} />
      </span>
    );
  }

  if (spec.kind === "lucide") {
    const LucideGlyph = spec.Icon;
    return (
      <span className={glyphClass} {...dataAttrs}>
        <LucideGlyph size={size} strokeWidth={1.9} />
      </span>
    );
  }

  const viewBox = spec.kind === "simple" ? "0 0 24 24" : spec.viewBox;
  const d = spec.kind === "simple" ? spec.icon.path : spec.path;

  return (
    <span className={glyphClass} {...dataAttrs}>
      <svg
        width={size}
        height={size}
        viewBox={viewBox}
        fill="currentColor"
        role="img"
        aria-hidden="true"
      >
        <path d={d} />
      </svg>
    </span>
  );
}

export interface TechIconProps {
  name: string;
  size?: number;
  colored?: boolean;
  hoverBrandColor?: boolean;
  forceMonochrome?: boolean;
  maxIcons?: number;
  className?: string;
}

/**
 * Renders a crisp monochrome-first SVG icon (or compact pair for composite tags
 * such as `Git & GitHub` or `PostgreSQL · PostGIS`) with Nocturnal hover accents.
 */
export function TechIcon({
  name,
  size = 15,
  colored = false,
  hoverBrandColor = true,
  forceMonochrome = false,
  maxIcons = 2,
  className = "",
}: TechIconProps) {
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();
  const allowScale = fxEnabled && !prefersReducedMotion;

  const tokens = splitCompositeTokens(name).slice(0, maxIcons);
  if (tokens.length === 0) {
    return (
      <SingleGlyph
        tokenKey=""
        size={size}
        colored={colored}
        hoverBrandColor={hoverBrandColor}
        forceMonochrome={forceMonochrome}
        allowScale={allowScale}
        className={className}
      />
    );
  }

  if (tokens.length === 1) {
    return (
      <SingleGlyph
        tokenKey={tokens[0]}
        size={size}
        colored={colored}
        hoverBrandColor={hoverBrandColor}
        forceMonochrome={forceMonochrome}
        allowScale={allowScale}
        className={className}
      />
    );
  }

  const pairSize = Math.max(12, size - 1);

  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center gap-1"
    >
      {tokens.map((token) => (
        <SingleGlyph
          key={token}
          tokenKey={token}
          size={pairSize}
          colored={colored}
          hoverBrandColor={hoverBrandColor}
          forceMonochrome={forceMonochrome}
          allowScale={allowScale}
          className={className}
        />
      ))}
    </span>
  );
}

export function TechIconPair({
  names,
  size = 14,
  colored = false,
  hoverBrandColor = true,
  forceMonochrome = false,
  className = "",
}: {
  names: [string, string];
  size?: number;
  colored?: boolean;
  hoverBrandColor?: boolean;
  forceMonochrome?: boolean;
  className?: string;
}) {
  return (
    <TechIcon
      name={`${names[0]} · ${names[1]}`}
      size={size + 1}
      colored={colored}
      hoverBrandColor={hoverBrandColor}
      forceMonochrome={forceMonochrome}
      maxIcons={2}
      className={className}
    />
  );
}
