/**
 * Homepage copy and data. Source: docs/NEXORA-SPEC.md §2 and the design
 * references (Main.dc.html for desktop/tablet, Mobile.dc.html for phones).
 * Where the mobile artboard uses shorter copy it is kept in `short`.
 */

export const site = {
  name: "NEXORA",
  email: "hello@nexora.studio",
  // Placeholder destinations until real profiles exist.
  social: [
    { label: "Instagram", href: "#" },
    { label: "LinkedIn", href: "#" },
    { label: "Behance", href: "#" },
    { label: "Dribbble", href: "#" },
  ],
} as const;

export const mailto = `mailto:${site.email}`;

export const navLinks = [
  { label: "Work", href: "#work" },
  { label: "Services", href: "#services" },
  { label: "Approach", href: "#approach" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
] as const;

export const heroLines = [
  "We create digital",
  "experiences that",
  "move businesses",
  "forward.",
] as const;

export type ProjectKind = "orbit" | "lumen" | "atlas" | "mono" | "field";

export type Project = {
  kind: ProjectKind;
  num: string;
  name: string;
  /** Row tag. Every item is labelled "Concept project" (spec §2). */
  tag: string;
  line: string;
  capability: string;
  /** Short capability line used on the Orbit feature tile. */
  featureMeta?: string;
  /** Visual identity (spec §2 table). */
  identity: { palette: { name: string; hex: string }[]; motif: string };
};

export const projects: Project[] = [
  {
    kind: "orbit",
    num: "01",
    name: "Orbit",
    tag: "Concept project · Mobile banking",
    line: "Money that explains itself.",
    capability: "Shows: product design, mobile app, data storytelling",
    featureMeta: "Orbit · Concept project · Product design and mobile app",
    identity: { palette: [{ name: "Navy", hex: "#0B1026" }, { name: "Mint", hex: "#7FE3C4" }], motif: "Orbit rings" },
  },
  {
    kind: "lumen",
    num: "02",
    name: "Lumen Health",
    tag: "Concept project · Patient platform",
    line: "Booking care in three taps, not thirty.",
    capability: "Shows: UX research, service design, accessibility",
    identity: { palette: [{ name: "Cream", hex: "#FBF4EC" }, { name: "Coral", hex: "#FF8A6B" }], motif: "Editorial serif" },
  },
  {
    kind: "atlas",
    num: "03",
    name: "Atlas Freight",
    tag: "Concept project · Logistics dashboard",
    line: "Every shipment, live, on one screen.",
    capability: "Shows: data platforms, web development, real-time UI",
    identity: { palette: [{ name: "Charcoal", hex: "#111418" }, { name: "Amber", hex: "#F5B83D" }], motif: "Data grid" },
  },
  {
    kind: "mono",
    num: "04",
    name: "Mono Audio",
    tag: "Concept project · 3D product launch",
    line: "A headphone you can turn in your hand.",
    capability: "Shows: 3D, WebGL, motion and launch campaigns",
    identity: { palette: [{ name: "Black", hex: "#050505" }, { name: "Chrome", hex: "#CFCFCF" }, { name: "White", hex: "#FFFFFF" }], motif: "MONO/01" },
  },
  {
    kind: "field",
    num: "05",
    name: "Field Notes",
    tag: "Concept project · Editorial platform",
    line: "Long reads your audience can question.",
    capability: "Shows: AI search and assistants, editorial design",
    identity: { palette: [{ name: "Ivory", hex: "#EEE8DC" }, { name: "Ink", hex: "#1C1A17" }, { name: "Forest", hex: "#2F5D50" }], motif: "Editorial serif" },
  },
];

export type ServiceKind = "web" | "ux" | "motion" | "ai";

export const services: { kind: ServiceKind; num: string; title: string; text: string }[] = [
  {
    kind: "web",
    num: "01",
    title: "Web development",
    text: "Modern digital experiences. Marketing sites, web apps and headless commerce, built fast and built to last.",
  },
  {
    kind: "ux",
    num: "02",
    title: "UI/UX design",
    text: "Research, product strategy, interface systems and prototypes people can test in week one.",
  },
  {
    kind: "motion",
    num: "03",
    title: "3D & motion",
    text: "Real-time WebGL, product visualisation and motion systems that stay light on the page.",
  },
  {
    kind: "ai",
    num: "04",
    title: "AI solutions",
    text: "Assistants, search and workflow automation designed around the people who use them.",
  },
];

export type StepState = "done" | "current" | "upcoming";

export const steps: { num: string; title: string; text: string; short: string; state: StepState }[] = [
  {
    num: "01",
    title: "Discovery",
    text: "Workshops, audits and user interviews to find what actually needs solving.",
    short: "Workshops, audits and interviews to find what needs solving.",
    state: "done",
  },
  {
    num: "02",
    title: "Strategy",
    text: "A product roadmap, success metrics and a scope you can take to the board.",
    short: "A roadmap, success metrics and a scope you can sign off.",
    state: "done",
  },
  {
    num: "03",
    title: "Creation",
    text: "Design and engineering in weekly cycles, with a working build you can click every Friday.",
    short: "Weekly cycles, with a working build to click every Friday.",
    state: "current",
  },
  {
    num: "04",
    title: "Launch",
    text: "Release, measurement and a support plan, so the work keeps improving after go-live.",
    short: "Release, measurement and a plan for what comes next.",
    state: "upcoming",
  },
];

export const principles = [
  {
    title: "Make it clear",
    text: "If people can't understand it in five seconds, it isn't finished.",
    short: "Understood in five seconds, or not finished.",
  },
  {
    title: "Make it move",
    text: "Motion and 3D are used where they explain something, never as decoration.",
    short: "Motion where it explains, never as decoration.",
  },
  {
    title: "Make it last",
    text: "Design systems and clean code your own team can carry on with.",
    short: "Systems and code your team can carry on with.",
  },
] as const;
