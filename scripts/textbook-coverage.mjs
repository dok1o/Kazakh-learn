import { readFile, writeFile } from 'node:fs/promises';
const read = async p => JSON.parse(await readFile(p, 'utf8'));
// Do not reset populated content evidence to the metadata-only baseline.
const existing = await read('data/curriculum/textbook-coverage.json').catch(() => null);
if (existing?.learningSummary) {
  console.log(JSON.stringify(existing.learningSummary, null, 2));
  console.log('Content evidence retained; update reviewed per-book records instead of resetting them.');
  process.exit(0);
}
const books = await read('src/data/education/textbooks.json');
const sources = await read('data/curriculum/discovery-sources.json');
const priority = [11,10,9,8,7,6,5,4,3,2,1];
const records = [...books].sort((a,b) => priority.indexOf(a.grade)-priority.indexOf(b.grade) || a.id.localeCompare(b.id)).map(book => ({
  textbookId: book.id, grade: book.grade, medium: book.medium, track: book.track,
  title: book.title, publisher: book.publisher, year: book.year, parts: book.parts,
  admissionEvidence: book.officialUrl,
  reconciliation: 'full-current-decree-comparison-outstanding',
  verifiedStructures: 0, verifiedTopics: 0, objectiveMappings: 0,
  executableBookLessons: 0, fullYearRoutes: 0, permittedCovers: 0,
  searchHistory: [],
  blocker: 'No exact-edition TOC extracted and checked. Publisher-level research is recorded separately; it is not a per-book search.',
  fallback: book.grade === 11 && book.medium !== 'kk' ? 'explicit-official-program-not-book-toc' : 'request-topic-title-or-private-reviewed-toc',
}));
await writeFile('data/curriculum/textbook-coverage.json', JSON.stringify({schemaVersion:1, records}, null, 2)+'\n');
const escape = s => String(s).replaceAll('|','\\|');
const lines = ['# Textbook coverage — evidence, not catalogue size','',
`Catalogue: **${books.length}** records. Inspected source endpoints: **${sources.sources.length}** (often partial).`,
'**0 verified exact-edition TOCs, 0 executable textbook-specific lessons, 0 full-year textbook routes, 0 covers with confirmed republication permission.**',
'', 'This is an incomplete discovery checkpoint, not completion of the mass-content request. Existing engine and original practice are preserved but not counted as textbook coverage.',
'', '## Reproduce and resume', '',
'`node scripts/textbook-coverage.mjs` regenerates both reports from the catalogue.',
'`python3 scripts/discover-textbooks.py --html FILE --url SOURCE` extracts relevant table rows and original links from legally obtained HTML. `--fetch URL` is optional; `--refresh` bypasses cache. Snapshots, candidate registry and append-only attempt history are in ignored `.cache/textbook-discovery/`. Failed attempts preserve prior candidates. Import does not change admissions, publish TOCs, infer numbered topics, or mark human approval.',
'', 'The sandbox outbound host restrictions prevent direct publisher downloads with curl/Python. Page-reader previews were inspected, but PDF extraction is limited to 30 pages; end-of-book TOCs have not been obtained. EPUB binary extraction remains outstanding. Do not convert this infrastructure into a coverage claim.',
'', '## Legal/date review', '', sources.dateWarning,
'November amendment text is captured as an observation only. Full current-decree reconciliation (including electronic-only entries) remains outstanding. Historical 91-entry admissions have not been silently relabelled as current.',
'', '## Source observations', '', ...sources.sources.map(s=>`- ${s.url} — ${s.observation}`),
'', '## Every catalogue record', '', 'Counts below are exact-edition counts. Empty search history means no individual search is claimed. Priority: 11 → 10 → 7–9 → 5–6 → 1–4.', '',
'| ID | Grade / medium / track | Publisher / year | TOCs / topics / mappings / lessons / year routes / covers | Available fallback |',
'|---|---|---|---|---|',
...records.map(r=>`| ${r.textbookId} | ${r.grade} / ${r.medium} / ${r.track} | ${escape(r.publisher)} / ${r.year} | 0 / 0 / 0 / 0 / 0 / 0 | ${r.fallback} |`),
'', '## Remaining acceptance blockers', '',
'- Obtain and verify exact-edition TOCs across all grades; do not use supplement indexes as complete TOCs.',
'- Confirm source/objective alignment and author original lessons; native-language/methodological review remains required.',
'- Wire actual topic-specific lesson starts, private OCR review and teacher КТЖ/current-topic synchronisation. These are not delivered by this checkpoint.',
'- Never replace an unknown numbered topic with an arbitrary lesson. Keep uploaded documents private.',
'- No real AI run, human approval, push, merge or deployment is claimed.', ''];
await writeFile('docs/TEXTBOOK_COVERAGE.md', lines.join('\n'));
console.log(`${records.length} per-book records; ${sources.sources.length} source observations; 0 verified TOCs`);
