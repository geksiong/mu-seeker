/* The shape of all content. A missing field or a misspelt value stops the build. */
import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse } from 'yaml';
import { groups, kinds, lanes, moments, origins } from './lib/vocabulary';

const article = reference('library').optional();
/* Astro does not promise to keep entries in order, so each one is numbered by its place in the file. */
const parser = (text: string) => (parse(text) as Record<string, unknown>[]).map((entry, order) => ({ ...entry, order }));
const data = <T extends z.ZodRawShape>(name: string, shape: T) =>
  defineCollection({ loader: file(`src/data/${name}.yaml`, { parser }), schema: z.object({ id: z.string(), order: z.number(), ...shape }) });

export const collections = {
  library: defineCollection({
    loader: glob({ base: './src/content/library', pattern: '*.md' }),
    schema: z.object({
      title: z.string(),
      summary: z.string(),
      group: z.enum(groups.map(g => g.id)),
      order: z.number(),
      next: z.array(reference('library')),
      read: z.array(z.object({ title: z.string(), note: z.string(), url: z.string().optional() })).min(1)
    })
  }),
  experiments: data('experiments', {
    name: z.string(), time: z.string(), summary: z.string(),
    after: z.object({ text: z.array(z.string()), article: reference('library'), sit: reference('sits'), invite: z.string(), ask: z.string() }).optional()
  }),
  koans: data('koans', { name: z.string(), phrase: z.string(), text: z.string(), ask: z.string(), source: z.string(), context: z.string(), article }),
  sits: data('sits', {
    name: z.string(), native: z.string().optional(), minutes: z.number(), summary: z.string(), about: z.string(),
    seated: z.boolean(), breathe: z.boolean(), koan: z.boolean(), journey: z.boolean().optional(), brief: z.boolean().optional(), lines: z.array(z.string()), article
  }),
  chants: data('chants', {
    name: z.string(), native: z.string(), rounds: z.number(), about: z.string(), article: reference('library'),
    lines: z.array(z.object({ text: z.string(), say: z.string().optional(), meaning: z.string() })).min(1)
  }),
  month: data('month', {
    name: z.string(), why: z.string(), days: z.string(), sits: z.array(z.object({ sit: reference('sits'), minutes: z.number() })).min(1),
    everyday: reference('everyday'), read: reference('library'), stuck: z.string()
  }),
  shelfpath: data('shelfpath', {
    name: z.string(), read: reference('library'), why: z.string(), sit: reference('sits').optional(), experiment: reference('experiments').optional()
  }),
  everyday: data('everyday', { name: z.string(), kind: z.enum(moments.map(m => m.id)), text: z.string(), article: reference('library') }),
  lineage: data('lineage', {
    name: z.string(), when: z.string(), lane: z.enum(lanes.map(l => l.id)), kind: z.enum(kinds.map(k => k.id)),
    from: z.array(reference('lineage')), summary: z.string(), story: z.string(), history: z.string(), article
  }),
  traditions: data('traditions', { name: z.string(), article: reference('library') }),
  questions: data('questions', {
    name: z.string(), ask: z.string(), zen: z.string(),
    answers: z.record(z.string(), z.object({ view: z.string(), meets: z.string(), parts: z.string() }))
  }),
  influences: data('influences', { text: z.string(), answer: z.enum(origins), why: z.string() }),
  verse: data('verse', { line: z.string(), meaning: z.string(), article }),
  teachings: data('teachings', { name: z.string(), plain: z.string(), zen: z.string(), today: z.string(), article }),
  branches: data('branches', { name: z.string(), where: z.string(), what: z.string(), zen: z.string() }),
  parts: data('parts', { name: z.string(), gloss: z.string() }),
  modern: data('modern', { name: z.string(), text: z.string(), try: z.string(), sit: reference('sits') })
};
