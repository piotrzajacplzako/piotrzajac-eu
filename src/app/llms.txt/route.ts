import {
  PERSONAL,
  SITE_URL,
  SITE_DESCRIPTION,
  ABOUT_BIO,
  CURRENT_ROLES,
  COMPETENCIES,
  JOURNEY,
  STATS,
  CLIENTS,
  VENTURE_FOCUS,
  WORK_PATHS,
} from "@/lib/constants";

// Built once at deploy time from the same data as the homepage.
export const dynamic = "force-static";

function buildLlmsTxt(): string {
  const lines: string[] = [
    `# ${PERSONAL.fullName}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `${PERSONAL.headline} Based in ${PERSONAL.location}.`,
    "",
    "## About",
    "",
    ...ABOUT_BIO.flatMap((p) => [p, ""]),
    "## Key facts",
    "",
    ...STATS.map((s) => `- ${s.value} ${s.label}`),
    `- Built digital health products for: ${CLIENTS.join(", ")}`,
    "",
    "## What I do now",
    "",
    ...CURRENT_ROLES.map(
      (r) =>
        `- **${r.title}**: ${r.description}${r.link ? ` (${r.link.href})` : ""}`,
    ),
    "",
    "## Expertise",
    "",
    ...COMPETENCIES.map((c) => `- **${c.title}**: ${c.description}`),
    "",
    "## Career timeline",
    "",
    ...JOURNEY.map((m) => `- **${m.year} — ${m.title}**: ${m.description}`),
    "",
    "## Venture focus",
    "",
    ...VENTURE_FOCUS.map((f) => `- **${f.title}**: ${f.description}`),
    "",
    "## How to work with me",
    "",
    ...WORK_PATHS.map((w) => `- **${w.title}**: ${w.description}`),
    "",
    "## Links",
    "",
    `- [Website](${SITE_URL}): personal site`,
    `- [LinkedIn](${PERSONAL.linkedin}): professional profile`,
    `- [X (@${PERSONAL.xHandle})](${PERSONAL.x}): short posts`,
    `- [HealthTech Pulse](${PERSONAL.newsletter}): LinkedIn newsletter on building digital health products`,
    `- Email: ${PERSONAL.email}`,
    "",
  ];
  return lines.join("\n");
}

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
