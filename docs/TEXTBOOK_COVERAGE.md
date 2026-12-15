# Textbook coverage — evidence, not catalogue size

Catalogue: **91** records. Inspected source endpoints: **17** (often partial).
**2 exact-edition partial structures (not full TOCs), 8 runnable original lessons (6 for grade 11 and 2 for grade 6), 0 full-year textbook routes, 0 permitted covers.**

Available through the existing School textbook workspace: select Тіл-Байрақ (11, 2020) or Бәйшешек (6, 2018), choose a confirmed heading and start. Program fallback for grade 11 has two populated sections. Lesson work and completion are browser-local; all materials await methodological review. Script practice: 8 typed task kinds, 96 constrained variants. OCR and real AI generation are not connected.

This is an incomplete discovery checkpoint, not completion of the mass-content request. Counts refer to original runnable lessons, not copied textbook text or human-reviewed publications.

## Reproduce and resume

`node scripts/textbook-coverage.mjs` prints the current content summary and refuses to reset populated evidence to the earlier metadata-only baseline.
`python3 scripts/discover-textbooks.py --html FILE --url SOURCE` extracts relevant table rows and original links from legally obtained HTML. `--fetch URL` is optional; `--refresh` bypasses cache. Snapshots, candidate registry and append-only attempt history are in ignored `.cache/textbook-discovery/`. Failed attempts preserve prior candidates. Import does not change admissions, publish TOCs, infer numbered topics, or mark human approval.

The sandbox outbound host restrictions prevent direct publisher downloads with curl/Python. Page-reader previews were inspected, but PDF extraction is limited to 30 pages; end-of-book TOCs have not been obtained. EPUB binary extraction remains outstanding. Do not convert this infrastructure into a coverage claim.

## Legal/date review

Some returned official pages contain dates later than the environment date. Treat future-dated amendments as evidence requiring date/effectivity review, not as currently effective law.
November amendment text is captured as an observation only. Full current-decree reconciliation (including electronic-only entries) remains outstanding. Historical 91-entry admissions have not been silently relabelled as current.

## Source observations

- https://www.gov.kz/org/edu/documents/details/892700?lang=ru — Partial chunks inspected; includes publisher links and 2026 editions. Full import outstanding. Some links mismatch title/publisher; identity verification mandatory.
- https://www.gov.kz/org/edu/documents/details/892700?lang=kk — Grade 3 Arman-PV language row links to Atamura literary-reading books; reject automatic identity match.
- https://www.gov.kz/org/edu/documents/details/353117?lang=ru — Historical electronic-book table, not current admission proof.
- https://www.gov.kz/org/edu/documents/details/734002 — Partial chunks inspected; contains direct Mektep, Atamura and Arman-PV links.
- https://www.gov.kz/org/edu/documents/details/253262?lang=kk — Historical editions; not current admission proof.
- https://old.adilet.zan.kz/rus/docs/G26HP000311 — Returned text replaces Kazakh-medium grade 9 literature row 7 with 7-1: Р. Әлмұхан, Д. Оспан, Г. Бекболатқызы; 2026; Жазушы. Adds electronic Kazakh grade 9 language rows 2-1 (Topiq, Алматыкітап) and 2-2 (Ekitap, Арман-ПВ), literature 4-1 (Ekitap, Арман-ПВ). Paragraph 4 delays paragraphs six and twelve until 2027-01-01. Future-dated document: do not silently apply to active catalogue.
- https://mektep.kz/36a0 — Қазақ тілі мен әдебиеті 11 рус. 2020; EPUB download offered openly; TOC not yet extracted.
- https://www.armanpv.com/_files/ugd/f18fa9_ecfdf098146a4f7bb2ca362b7b2aa3d4.pdf — Title/copyright inspected: Қазақ тілі, ЖМБ; Т.Н. Ермекова, К.Ә. Бертілеуова, Р.Н. Мұнасаева; 2020; 144 pages; ISBN 978-601-318-295-7. TOC beyond available first 30 PDF pages; not confirmed.
- https://www.armanpv.com/_files/ugd/f18fa9_eaa034bdb1c744a4b2e17f332d78246d.pdf — Title/copyright inspected: Қазақ тілі, ҚГБ; Т.Н. Ермекова, Г.М. Найманбаева, Б.М. Найманбаева; 2020; 304 pages; ISBN 978-601-318-287-2. TOC not confirmed; damaged text encoding in preview.
- https://expert.study-inn.kz/uchebniki-kaz — Open index links grades 11,10,9,8,7,6,5,3 and parts. Index contains contradictory grade text for bayterek81; inspect title pages before matching. bayterek91 now observed as actual index link, not independently verified edition.
- https://atamuraweb.kz/books/qazaq_tili_11/ — 15 supplement links observed. Not a confirmed full textbook TOC or exact edition match.
- https://atamuraweb.kz/books/qazaq_tili_10/ — 14 lesson supplement links in 5 sections; not full textbook TOC or confirmed edition match.
- https://atamuraweb.kz/books/qazaq_tili_6/ — 10 sections of supplements; malformed lesson link /%3Ca observed. Not a full TOC.
- https://ekitap.kz/ — Public FAQ requires school/personal paid access and explicitly prohibits textbook downloading/copying. Do not crawl protected content; points to armanpv.com for official downloads.
- https://oqulyqtar.kz/ — Public landing page offers subscriptions and library; no edition-specific TOC obtained.
- https://almatykitap.kz/ — Public publisher site links Topiq; no title-specific TOC obtained.
- https://zhazushy.kz/ — Public publisher history describes Kazakh literature textbooks for grades 6,8,9,10,11; no TOC obtained.

## Every catalogue record

Counts below are exact-edition counts. Empty search history means no individual search is claimed. Priority: 11 → 10 → 7–9 → 5–6 → 1–4.

| ID | Grade / medium / track | Publisher / year | TOCs / topics / mappings / lessons / year routes / covers | Available fallback |
|---|---|---|---|---|
| 216-00bbef7e6b08b7b2 | 11 / kk / humanities | Арман-ПВ / 2020 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-0f4ecc1c30f9279f | 11 / kk / humanities | Атамұра / 2020 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-1507ecf226fa5c4b | 11 / kk / humanities | Атамұра / 2020 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-28c5505d867d3060 | 11 / kk / stem | Атамұра / 2020 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-520ef8019a74a0d4 | 11 / kk / stem | Мектеп / 2020 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-68b07a7bd32a31f6 | 11 / kk / both | Арман-ПВ / 2020 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-9378c0c47763de6f | 11 / kk / both | Жазушы / 2020 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-9e3d66c7025abd30 | 11 / kk / stem | Арман-ПВ / 2020 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-c973ca513d497db4 | 11 / kk / stem | Атамұра / 2020 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-df5b28782cb7ca4f | 11 / kk / humanities | Мектеп / 2020 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-f3dce8613fcb0a4b | 11 / kk / both | Мектеп / 2020 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-ru-11-2020-7 | 11 / ru / both | Мектеп / 2020 | 0 / 0 / 0 / 0 / 0 / 0 | explicit-official-program-not-book-toc |
| 216-ru-11-2020-8 | 11 / ru / both | Атамұра / 2020 | 0 / 0 / 0 / 0 / 0 / 0 | explicit-official-program-not-book-toc |
| 216-ru-11-2020-9 | 11 / ru / both | Көкжиек-Горизонт / 2020 | 0 / 6 / 18 / 6 / 0 / 0 | explicit-official-program-not-book-toc |
| 216-2173d4aca182694a | 10 / kk / both | Жазушы / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-3fc36d353d408e54 | 10 / kk / stem | Арман-ПВ / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-527b51b4e31bd880 | 10 / kk / humanities | Мектеп / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-6b80a03080bf6807 | 10 / kk / stem | Атамұра / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-8af4285f335ae86c | 10 / kk / both | Атамұра / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-96c5ffb8a6e422c2 | 10 / kk / both | Мектеп / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-a2614c6b903cb41e | 10 / kk / both | Арман-ПВ / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-b4f09a1560060df1 | 10 / ru / both | Көкжиек-Горизонт / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-cb3b92c95068b284 | 10 / kk / humanities | Арман-ПВ / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-dfdb75e873ad56db | 10 / kk / humanities | Атамұра / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-ru-10-2019-6 | 10 / ru / both | Мектеп / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-131edf92dae8e2bb | 9 / kk / general | Атамұра / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-138aaa2a59b6aaec | 9 / kk / general | Мектеп / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-13aa5fc2c04e9a33 | 9 / kk / general | Атамұра / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-16f7395fbc009434 | 9 / kk / general | Арман-ПВ / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-1dcd3b04eec4110b | 9 / kk / general | Атамұра / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-2627776259e0b29c | 9 / kk / general | Арман-ПВ / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-3738882e35adc052 | 9 / kk / general | Атамұра / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-44404f453deb14e7 | 9 / ru / general | Көкжиек-Горизонт / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-4535626d75686f04 | 9 / kk / general | Алматыкітап баспасы / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-456942fd19dc12ee | 9 / kk / general | Арман-ПВ / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-54898966650891c4 | 9 / kk / general | Жазушы / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-7a0fddf8a637f104 | 9 / kk / general | Мектеп / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-7f0dd7a3ae20ad76 | 9 / kk / general | Мектеп / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-847c3a6877ec9852 | 9 / ru / general | Алматыкітап баспасы / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-8c640b991c6aaa52 | 9 / ru / general | Мектеп / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-ab203a6530172dea | 9 / ru / general | Көкжиек-Горизонт / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-b9c51537be765131 | 9 / ru / general | Мектеп / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-db218d1d94d21503 | 9 / kk / general | Мектеп / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-db978148e4bee186 | 9 / kk / general | Арман-ПВ / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-ddb8497c22cae5de | 9 / ru / general | Атамұра / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-1d9f8f96b0cfcab4 | 8 / kk / general | Атамұра / 2018 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-4857358dacae36e6 | 8 / kk / general | Мектеп / 2018 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-5d859771fa79c6b1 | 8 / ru / general | Көкжиек-Горизонт / 2018 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-6308ddd6e6c93084 | 8 / kk / general | Арман-ПВ / 2018 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-82c24ecd90427f35 | 8 / kk / general | Атамұра / 2018 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-a85ebcfd38ff8229 | 8 / kk / general | Жазушы / 2018 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-b47da20a36a35373 | 8 / kk / general | Арман-ПВ / 2018 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-e9a7820a9e392c75 | 8 / kk / general | Мектеп / 2018 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-ru-8-2018-5 | 8 / ru / general | Мектеп / 2018 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-00caf876af7fa769 | 7 / kk / general | Арман-ПВ / 2024 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-3c3aac0419d16a04 | 7 / kk / general | Атамұра / 2025 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-55dc69f2181a4061 | 7 / kk / general | Мектеп / 2025 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-c210050f99fd057b | 7 / kk / general | Мектеп / 2024 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-d988fb81d53cbd0b | 7 / kk / general | Арман-ПВ / 2025 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-d9a88d48b02cd85d | 7 / kk / general | Атамұра / 2024 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-ru-7-2025-4 | 7 / ru / general | Көкжиек-Горизонт / 2025 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-062c72add315239c | 6 / kk / general | Жазушы / 2018 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-08e6d4ba47102a8f | 6 / kk / general | Арман-ПВ / 2018 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-5b4c537c1d9f8fe5 | 6 / ru / general | Көкжиек-Горизонт / 2018 | 0 / 2 / 0 / 2 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-8497488e3cbfc72e | 6 / kk / general | Арман-ПВ / 2018 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-a274eb2067df5309 | 6 / kk / general | Мектеп / 2018 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-b4b36fad1bf3136d | 6 / kk / general | Атамұра / 2018 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-d8e74613b309262a | 6 / kk / general | Атамұра / 2018 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-e53e582b80f16c29 | 6 / kk / general | Мектеп / 2018 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-ru-6-2018-3 | 6 / ru / general | Мектеп / 2018 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-001353516abd821c | 5 / kk / general | Арман-ПВ / 2017 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-51aee07441e2a1dc | 5 / kk / general | Мектеп / 2017 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-9c7e27ef0359ad3d | 5 / kk / general | Арман-ПВ / 2017 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-b992e9c89936c4a7 | 5 / kk / general | Мектеп / 2017 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-e07ea828247b7591 | 5 / kk / general | Атамұра / 2017 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-eccdbd2e3a5e469d | 5 / kk / general | Атамұра / 2017 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-ru-5-2017-2 | 5 / ru / general | Көкжиек-Горизонт / 2017 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-1823b7f0ee02adcb | 4 / ru / general | Алматыкітап баспасы / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-6936249ff137239e | 4 / kk / general | Атамұра / 2019 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-9ab4808e6cc85d64 | 4 / ru / general | Алматыкітап баспасы / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-a4e79b2cec0cfdca | 4 / kk / general | Атамұра / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-d35e3f8d70f528e1 | 4 / ru / general | Атамұра / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-064c8373da3ad4d1 | 3 / kk / general | Атамұра / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-331e74ed9da3fa38 | 3 / ru / general | Атамұра / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-489ac2c679d75ddd | 3 / kk / general | Арман-ПВ / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-8ce3eba44fd36a95 | 3 / ru / general | Көкжиек-Горизонт / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-a9bf844f9400ee86 | 3 / ru / general | Арман-ПВ / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-f030a66d7ec7d641 | 3 / ru / general | Алматыкітап баспасы / 2026 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-190deeaee7fd95e3 | 2 / kk / general | Атамұра / 2022 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-f6d6ef3f5f857741 | 2 / ru / general | Атамұра / 2022 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |
| 216-ru-1-2021-1 | 1 / ru / general | Алматыкітап баспасы / 2021 | 0 / 0 / 0 / 0 / 0 / 0 | request-topic-title-or-private-reviewed-toc |

## Remaining acceptance blockers

- Obtain and verify exact-edition TOCs across all grades; do not use supplement indexes as complete TOCs.
- Confirm source/objective alignment and author original lessons; native-language/methodological review remains required.
- Topic-specific starts and private manual/TXT TOC review now work; private OCR and cloud teacher КТЖ/current-topic synchronisation remain outstanding.
- Never replace an unknown numbered topic with an arbitrary lesson. Keep uploaded documents private.
- No real AI run, human approval, push, merge or deployment is claimed.
