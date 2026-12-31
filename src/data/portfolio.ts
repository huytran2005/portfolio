export const SITE_META = {
  title: "Huy Tran — IT Student & Web Developer Intern",
  description:
    "Personal portfolio of Huy Tran (@huytran2005) — IT Student at UTH seeking Web & Fullstack Developer Internship opportunities.",
  brand: "HUYTRAN.DEV",
  handle: "@huytran2005",
  fullName: "Tran Gia Huy",
  siteUrl: "https://huytran2005.github.io/portfolio/",
  email: "huytran20052022@gmail.com",
  location: "Ho Chi Minh City",
  timezoneLabel: "VIETNAM · GMT+7",
  timezoneIana: "Asia/Ho_Chi_Minh",
  githubUrl: "https://github.com/huytran2005",
  linkedinUrl: "https://www.linkedin.com/in/huytran2005/",
  credlyUrl: "https://www.credly.com/users/huy-tr-n-gia.efab7098/badges",
} as const;

export const NAV_ITEMS = [
  { href: "#about", label: "About", index: "00" },
  { href: "#projects", label: "Projects", index: "01" },
  { href: "#stack", label: "Tech Stack", index: "02" },
  { href: "#certificates", label: "Certificates", index: "03" },
  { href: "#leetcode", label: "LeetCode", index: "04" },
] as const;

export const HERO_DATA = {
  eyebrow: "PORTFOLIO / @HUYTRAN2005",
  headingLine1: "About",
  headingLine2: "Huy Tran",
  metaTags: [
    "UTH · IT STUDENT",
    "WEB / FULLSTACK INTERN",
    "HO CHI MINH CITY",
  ],
  introKicker: "00 // OPERATOR PROFILE",
  introHeadlinePrefix: "I'm",
  introHeadlineName: "Tran Gia Huy",
  introHeadlineMiddle: "— IT Student at",
  introHeadlineSchool: "UTH",
  introLeadPrefix: "Currently focusing on learning and building",
  introLeadHighlight: "Frontend & Fullstack",
  introLeadSuffix: "web applications.",
  introSub:
    "I learn best by working on real problems—from gathering requirements and wireframing flows to connecting clean UI with APIs. I'm currently looking for an internship where I can contribute and learn from an experienced engineering team.",
  bannerBadge: "IT STUDENT · UTH",
  bannerStatement:
    "Learning by building real projects, clear user flows, and clean code.",
  bannerFooterLeft: "FOCUS: WEB & FULLSTACK INTERNSHIP",
  bannerFooterRight: "STATUS: OPEN TO INTERNSHIP",
  profileImage: "images/profile.jpg",
  profileAlt: "Tran Gia Huy portrait",
} as const;

export interface MetricItem {
  id: string;
  code: string;
  count: number;
  suffix: string;
  label: string;
  sub: string;
}

export const METRICS: MetricItem[] = [
  {
    id: "years-it",
    code: "STAT_01",
    count: 2,
    suffix: "+",
    label: "Years Studying IT",
    sub: "UTH · Ho Chi Minh City",
  },
  {
    id: "active-proj",
    code: "STAT_02",
    count: 2,
    suffix: "",
    label: "Active Projects",
    sub: "SafeFire GIS (Team Lead) · Finora (Android)",
  },
  {
    id: "ui-screens",
    code: "STAT_03",
    count: 13,
    suffix: "",
    label: "UI Screens Designed",
    sub: "User Flow & Wireframes (S-01..S-13)",
  },
  {
    id: "cloud-badges",
    code: "STAT_04",
    count: 5,
    suffix: "",
    label: "Verified Cloud Badges",
    sub: "Google Cloud · Credly",
  },
];

export type TechIconId =
  | "html5"
  | "css3"
  | "javascript"
  | "typescript"
  | "react"
  | "nextjs"
  | "tailwind"
  | "java"
  | "springboot"
  | "nodejs"
  | "postgis"
  | "flyway"
  | "flutter"
  | "kotlin"
  | "docker"
  | "minio"
  | "git"
  | "figma";

export interface TechStackItem {
  id: TechIconId;
  code: string;
  name: string;
  category: string;
  usageContext: string;
  usedInProjectIds: string[];
}

export const TECH_STACK: TechStackItem[] = [
  {
    id: "html5",
    code: "CRATE_01",
    name: "HTML5",
    category: "Layout & Accessibility",
    usageContext: "Semantic markup & G1.8 wireframe export",
    usedInProjectIds: [],
  },
  {
    id: "css3",
    code: "CRATE_02",
    name: "CSS3",
    category: "Responsive & Grid",
    usageContext: "Responsive layouts & styling foundations",
    usedInProjectIds: [],
  },
  {
    id: "javascript",
    code: "CRATE_03",
    name: "JavaScript",
    category: "DOM & Fetch APIs",
    usageContext: "Coursework, labs & interactive UI",
    usedInProjectIds: [],
  },
  {
    id: "typescript",
    code: "CRATE_04",
    name: "TypeScript",
    category: "Typed Frontend",
    usageContext: "Strict types in web/ (Safefire-gis) & portfolio",
    usedInProjectIds: ["project-01"],
  },
  {
    id: "react",
    code: "CRATE_05",
    name: "React 19",
    category: "Component UI",
    usageContext: "React 19.3.1 in Safefire-gis web/ frontend",
    usedInProjectIds: ["project-01"],
  },
  {
    id: "nextjs",
    code: "CRATE_06",
    name: "Next.js 16",
    category: "App Router",
    usageContext: "Next.js 16.5.3 App Router in Safefire-gis web/",
    usedInProjectIds: ["project-01"],
  },
  {
    id: "tailwind",
    code: "CRATE_07",
    name: "Tailwind CSS 4",
    category: "Utility Styling",
    usageContext: "Tailwind CSS 4.3.3 in Safefire-gis web/",
    usedInProjectIds: ["project-01"],
  },
  {
    id: "java",
    code: "CRATE_08",
    name: "Java 17",
    category: "Backend Language",
    usageContext: "Java 17 runtime in Safefire-gis backend/",
    usedInProjectIds: ["project-01"],
  },
  {
    id: "springboot",
    code: "CRATE_09",
    name: "Spring Boot 4.2",
    category: "JPA & Security",
    usageContext: "Spring Boot 4.2.1 + Spring Data JPA & Security",
    usedInProjectIds: ["project-01"],
  },
  {
    id: "nodejs",
    code: "CRATE_10",
    name: "Node.js",
    category: "Basic REST APIs",
    usageContext: "Coursework & self-study REST APIs",
    usedInProjectIds: [],
  },
  {
    id: "postgis",
    code: "CRATE_11",
    name: "PostgreSQL · PostGIS",
    category: "Spatial Database",
    usageContext: "postgis/postgis:16-3.4 (SRID 4326) in Safefire-gis",
    usedInProjectIds: ["project-01"],
  },
  {
    id: "flyway",
    code: "CRATE_12",
    name: "Flyway",
    category: "DB Migrations",
    usageContext: "SQL migrations (V1__init_postgis.sql) in backend/",
    usedInProjectIds: ["project-01"],
  },
  {
    id: "flutter",
    code: "CRATE_13",
    name: "Flutter (Dart)",
    category: "Cross-Platform Mobile",
    usageContext: "safefire_mobile client app in Safefire-gis mobile/",
    usedInProjectIds: ["project-01"],
  },
  {
    id: "docker",
    code: "CRATE_14",
    name: "Docker Compose",
    category: "Container Infra",
    usageContext: "Orchestrates PostGIS & MinIO in docker-compose.yml",
    usedInProjectIds: ["project-01"],
  },
  {
    id: "minio",
    code: "CRATE_15",
    name: "MinIO",
    category: "Object Storage",
    usageContext: "S3-compatible evidence/file storage in Safefire-gis",
    usedInProjectIds: ["project-01"],
  },
  {
    id: "git",
    code: "CRATE_16",
    name: "Git & GitHub",
    category: "Git Flow & CI",
    usageContext: "Git Flow & Conventional Commits in Safefire-gis & Finora",
    usedInProjectIds: ["project-01", "project-02"],
  },
  {
    id: "kotlin",
    code: "CRATE_17",
    name: "Kotlin",
    category: "Android Mobile",
    usageContext: "Kotlin + Jetpack Compose + Material 3 in Finora",
    usedInProjectIds: ["project-02"],
  },
  {
    id: "figma",
    code: "CRATE_18",
    name: "Figma",
    category: "Wireframe & UI",
    usageContext: "User Flow & Low-Fi Wireframe design",
    usedInProjectIds: ["project-01"],
  },
];

export interface CertificateItem {
  id: string;
  issuer: string;
  date: string;
  title: string;
  shortTitle: string;
  description: string;
  verifyUrl: string;
  verifyLabel: string;
  imageUrl?: string;
  imageAlt?: string;
  isSummary?: boolean;
}

export const CERTIFICATES: CertificateItem[] = [
  {
    id: "gcp-foundations",
    issuer: "GOOGLE CLOUD · FOUNDATIONAL",
    date: "16/09/2026",
    title: "Google Cloud Computing Foundations Certificate",
    shortTitle: "Google Cloud Computing Foundations Certificate",
    description:
      "Foundational overview of Google Cloud infrastructure, core cloud engineering concepts, and cloud-native application development.",
    verifyUrl:
      "https://www.credly.com/badges/3e3114f7-9db9-403d-8ee6-54a6a21f928f/public_url",
    verifyLabel: "Verify on Credly ↗",
    imageUrl:
      "https://images.credly.com/images/4dda8ae4-99ee-476c-bca3-6f0adbab42fe/image.png",
    imageAlt: "Google Cloud Computing Foundations Certificate badge",
  },
  {
    id: "gcp-network",
    issuer: "GOOGLE CLOUD · INTERMEDIATE",
    date: "16/09/2026",
    title: "Build a Secure Google Cloud Network Skill Badge",
    shortTitle: "Build a Secure Google Cloud Network Skill Badge",
    description:
      "Hands-on practice building, scaling, and securing application networks on Google Cloud.",
    verifyUrl:
      "https://www.credly.com/badges/aff0357d-6727-4a7a-8a4f-dfb12e2bdea1/public_url",
    verifyLabel: "Verify on Credly ↗",
    imageUrl:
      "https://images.credly.com/images/e1131ae3-4a52-4af1-9801-b7853767cf79/image.png",
    imageAlt: "Build a Secure Google Cloud Network Skill Badge",
  },
  {
    id: "gcp-app-dev",
    issuer: "GOOGLE CLOUD · FOUNDATIONAL",
    date: "16/09/2026",
    title: "Set Up an App Dev Environment on Google Cloud",
    shortTitle: "Set Up an App Dev Environment on Google Cloud",
    description:
      "Configured cloud application environments and storage infrastructure using Cloud Storage, IAM, Cloud Functions, and Pub/Sub.",
    verifyUrl:
      "https://www.credly.com/badges/f219d3bc-ac5a-424d-a8af-a4f7f6c1bfa0/public_url",
    verifyLabel: "Verify on Credly ↗",
    imageUrl:
      "https://images.credly.com/images/42326d44-14ff-4eda-b9c5-7d8f12919253/image.png",
    imageAlt: "Set Up an App Dev Environment on Google Cloud Skill Badge",
  },
  {
    id: "gcp-ml-data",
    issuer: "GOOGLE CLOUD · FOUNDATIONAL",
    date: "15/09/2026",
    title: "Prepare Data for ML APIs on Google Cloud",
    shortTitle: "Prepare Data for ML APIs on Google Cloud",
    description:
      "Cleaned data with Dataprep, ran Dataflow and Dataproc (Apache Spark) pipelines, and called Cloud Natural Language, Speech-to-Text, and Video Intelligence APIs.",
    verifyUrl:
      "https://www.credly.com/badges/55b82306-95a1-479e-8c33-bdbabda64f31/public_url",
    verifyLabel: "Verify on Credly ↗",
    imageUrl:
      "https://images.credly.com/images/68756311-9319-4eeb-a2b7-76defc8dd8a2/image.png",
    imageAlt: "Prepare Data for ML APIs on Google Cloud Skill Badge",
  },
  {
    id: "gcp-load-balance",
    issuer: "GOOGLE CLOUD · FOUNDATIONAL",
    date: "13/09/2026",
    title: "Implement Load Balancing on Compute Engine",
    shortTitle: "Implement Load Balancing on Compute Engine",
    description:
      "Practiced gcloud CLI & Cloud Shell, Compute Engine VMs, containerized workloads on GKE, and Network / HTTP Load Balancers.",
    verifyUrl:
      "https://www.credly.com/badges/a26ab6b4-64d0-4db7-948c-b0902f2fbcef/public_url",
    verifyLabel: "Verify on Credly ↗",
    imageUrl:
      "https://images.credly.com/images/eea11cba-2a98-4bbe-bad2-447878dd34a2/image.png",
    imageAlt: "Implement Load Balancing on Compute Engine Skill Badge",
  },
  {
    id: "credly-summary",
    issuer: "CREDLY · VERIFIED",
    date: "05 BADGES",
    title: "Public Credly Profile",
    shortTitle: "Public Credly Profile",
    description:
      "View all 5 verified Google Cloud certificates and skill badges directly on my public Credly profile.",
    verifyUrl: SITE_META.credlyUrl,
    verifyLabel: "Open Credly Profile ↗",
    isSummary: true,
  },
];

export const FOOTER_FOCUS = [
  "Web UI (HTML, CSS, React)",
  "Basic Backend & APIs",
  "System Analysis & Wireframe",
  "Git & Team Collaboration",
] as const;

export const FOOTER_BIO =
  "Tran Gia Huy (@huytran2005) — IT Student at UTH aiming for a Frontend / Fullstack Web Internship. Focused on structured problem-solving, clean interfaces, and continuous learning.";
