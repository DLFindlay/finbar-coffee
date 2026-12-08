/**
 * Public changelog: reader-facing entries loaded from data/changelog.json, validated and sorted
 * newest-first. Add new entries to the JSON file, not here.
 */
import { z } from 'zod';
import { BUILD_DATE } from './pages';

const EntrySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'),
  tag: z.enum(['launch', 'tool', 'guide', 'data', 'fix']),
  summary: z.string().min(1),
});

const FileSchema = z.object({
  entries: z.array(EntrySchema),
});

export type ChangelogEntry = z.infer<typeof EntrySchema>;

// import.meta.glob returns {} when the file does not exist, so a missing dataset degrades to an
// empty list with a loud build warning, while a present-but-invalid dataset fails the build.
const files = import.meta.glob<{ default: unknown }>('/data/changelog.json', { eager: true });
const raw = files['/data/changelog.json']?.default;

function load(): ChangelogEntry[] {
  if (raw === undefined) {
    console.warn('\n[finbar] data/changelog.json not found — the changelog page will render empty.\n');
    return [];
  }
  const parsed = FileSchema.safeParse(raw);
  if (!parsed.success) {
    const lines = parsed.error.issues.map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`);
    throw new Error(`[finbar] data/changelog.json failed validation:\n${lines.join('\n')}`);
  }
  return [...parsed.data.entries].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/**
 * Entries dated on or before the build date, newest first. An entry for a staged page is dated on that
 * page's `live` date (src/lib/pages.ts), so it appears in the same rebuild as the page and never
 * announces something readers can't find yet.
 */
export const CHANGELOG: ChangelogEntry[] = load().filter((e) => e.date <= BUILD_DATE);

const TAG_LABEL: Record<ChangelogEntry['tag'], string> = {
  launch: 'Launch',
  tool: 'New tool',
  guide: 'New guide',
  data: 'Data update',
  fix: 'Fix',
};

export function tagLabel(tag: ChangelogEntry['tag']): string {
  return TAG_LABEL[tag];
}
