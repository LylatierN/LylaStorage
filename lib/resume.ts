import fs from "fs";
import path from "path";
import matter from "gray-matter";

// Server-only: reads resumeData/ from disk.

export interface ResumeMeta {
  lastUpdate: string;
  name: string;
  subtitle: string;
  contact: { location: string; phone: string; email: string };
  skills: { label: string; value: string }[];
  languages: { name: string; level: string }[];
}

/** Frontmatter of a resumeData/<folder>/*.md file, plus its bullet list. */
export interface ResumeEntry {
  title: string;
  subtitle?: string;
  label?: string;
  link?: string;
  linkLabel?: string;
  degree?: string;
  detail?: string;
  period?: string;
  bullets: string[];
}

const dataDir = path.join(process.cwd(), "resumeData");

export function readMeta(): ResumeMeta {
  return JSON.parse(fs.readFileSync(path.join(dataDir, "meta.json"), "utf-8"));
}

/** Entries are ordered by filename, hence the 01-, 02- prefixes. */
export function readEntries(folder: "experience" | "projects" | "education"): ResumeEntry[] {
  const dir = path.join(dataDir, folder);
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(dir, file), "utf-8"));
      const bullets = content
        .split("\n")
        .map((l) => l.replace(/^-\s*/, "").trim())
        .filter(Boolean);
      return { ...data, bullets } as ResumeEntry;
    });
}
