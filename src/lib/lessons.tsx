import fs from "node:fs/promises";
import path from "node:path";
import { compileMDX } from "next-mdx-remote/rsc";
import NextLink from "next/link";
import type { ComponentProps } from "react";

export type LessonMeta = {
  slug: string;
  title: string;
  description: string;
  order: number;
  minutes: number;
};

const CONTENT_DIR = path.join(process.cwd(), "content");

function parseFrontmatter(source: string): { data: Record<string, string>; body: string } {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: source };
  const data: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const m = line.match(/^(\w+):\s*(.*)$/);
    if (!m) continue;
    data[m[1]] = m[2].trim().replace(/^["'](.*)["']$/, "$1");
  }
  return { data, body: source.slice(match[0].length) };
}

function toMeta(slug: string, data: Record<string, string>): LessonMeta {
  return {
    slug,
    title: data.title ?? slug,
    description: data.description ?? "",
    order: Number(data.order ?? 0),
    minutes: Number(data.minutes ?? 5),
  };
}

export async function getLessonSlugs(locale: string): Promise<string[]> {
  const dir = path.join(CONTENT_DIR, locale);
  const files = await fs.readdir(dir);
  return files.filter((f) => f.endsWith(".mdx")).map((f) => f.replace(/\.mdx$/, "")).sort();
}

export async function getLessons(locale: string): Promise<LessonMeta[]> {
  const slugs = await getLessonSlugs(locale);
  const lessons = await Promise.all(
    slugs.map(async (slug) => {
      const raw = await fs.readFile(path.join(CONTENT_DIR, locale, `${slug}.mdx`), "utf8");
      return toMeta(slug, parseFrontmatter(raw).data);
    }),
  );
  return lessons.sort((a, b) => a.order - b.order);
}

function MdxLink({ href = "", children, ...rest }: ComponentProps<"a">) {
  if (href.startsWith("/")) {
    return (
      <NextLink href={href} {...rest}>
        {children}
      </NextLink>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  );
}

export async function getLesson(locale: string, slug: string) {
  const file = path.join(CONTENT_DIR, locale, `${slug}.mdx`);
  let raw: string;
  try {
    raw = await fs.readFile(file, "utf8");
  } catch {
    return null;
  }
  const { data, body } = parseFrontmatter(raw);
  const { content } = await compileMDX({
    source: body,
    components: { a: MdxLink },
  });
  return { meta: toMeta(slug, data), content };
}
