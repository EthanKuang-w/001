---
name: ielts-content-import
description: Extract a Cambridge IELTS book (scanned PDF + audio files) into the IELTS Study App's content-source/ staging convention, ready for later database import. Use this whenever the user wants to organize, 整理, import, or 导入 a 剑桥雅思/Cambridge IELTS book (剑4-剑21 or similar), asks to process real exam content ("真题"), mentions a book number like "剑19" alongside PDF/audio files, or wants listening/reading/writing/speaking test content turned into the project's content-source folder structure. Trigger even if the user only gives a book number and a folder path without spelling out every step — this skill already knows the page-mapping, OCR, and verification workflow.
---

# IELTS book content import (PDF + audio → content-source/)

## What this is for

The IELTS Study App project keeps a staging folder, `content-source/`, that holds raw
exam material before it becomes real rows in the database (see that folder's own
`README.md` for the on-disk convention — read it first, since the convention may have
evolved since this skill was written). This skill is the *process* for turning one
Cambridge IELTS book's scanned PDF and audio files into that convention, one Test at a
time. It was built by actually doing this for 剑19 (Cambridge IELTS 19) end to end, so
the steps below are what worked, not a guess.

The core difficulty this skill solves: these PDFs are scanned page images with **no
text layer**, so nothing can be extracted with a simple `pdftotext`. Content has to be
OCR'd, and OCR is only reliable for flowing prose — anything with blanks, columns,
tables, maps, or charts needs a human (you) to look at the actual page image and
transcribe it by hand. The skill below tells you which parts need which treatment, so
you don't burn time OCR'ing things that need eyes, or hand-transcribing things OCR
already gets right.

## Before starting: confirm what you have

You need, for the book being processed:
1. The book PDF (e.g. `剑19（A类）.pdf`), usually alongside a folder of listening audio.
2. Write access to the target project's `content-source/` folder (via the device
   bridge if the project lives on the user's machine, or directly if it's in the
   cloud workspace).

If the audio filenames already encode book/test/part (e.g. `Test1 Part1.mp3`), audio
handling is nearly free (see Step 2). If they don't, flag that to the user before
starting — renaming/matching audio by ear is a different, much slower job.

## Step 1: Map the book's internal page structure

Every Cambridge book opens with a **Contents page** that lists printed page numbers
for "Test 1", "Test 2", ..., "Audioscripts", "Listening and Reading answer keys",
"Sample Writing answers". Render just that page (usually PDF page ~4) and read it —
don't OCR the whole book blind.

The Contents page's own printed page number (visible at the bottom of that page) lets
you compute the **offset between PDF page index and printed page number** — in every
book seen so far, `PDF page = printed page + 1`, but *verify this per book* rather than
assuming it, by checking that the last printed page in Contents (usually
"Acknowledgements") lines up with the PDF's total page count.

Once you have the offset, you know the PDF page range for each Test, and — critically
— the PDF page range for the **Listening and Reading answer keys** section near the
back. That answer-key section is typically 2 pages per Test (one Listening, one
Reading), in Test order — confirm this by rendering a couple of its pages and checking
the header, don't assume.

## Step 2: Move audio first (it's nearly free)

If listening audio is already named by book/test/part (e.g. `Test2 Part3.mp3`), copy
it straight into `content-source/listening/book{N}-test{M}/partX.mp3` — and do this
**on the user's machine directly** if both the source folder and the project folder are
connected via the device bridge (`device_bash` with a `cp` between two `mnt/...`
paths). Routing multi-megabyte audio through the cloud workspace (stage → download →
re-upload) wastes time and bandwidth for zero benefit; a same-device copy is instant.

## Step 3: Render and OCR one Test at a time

Use the bundled `scripts/render_and_ocr.sh <pdf> <first_page> <last_page> <out_dir>`
to render the Test's page range at 300dpi and OCR every page in one pass. Do this per
Test (not the whole book at once) — a ~20-25 page chunk finishes in well under the
tool timeout; the whole book at once tends to time out.

Read the OCR `.txt` output for each page to map out where Listening Parts 1-4, Reading
Passages 1-3 (+ their question blocks), Writing Tasks 1-2, and (if present) a bonus
Speaking section fall — Cambridge books consistently label these with headers like
`PART 2 Questions 11-20`, `READING PASSAGE 2`, `WRITING TASK 1`. This first pass is
just for structure; don't trust the OCR body text yet.

## Step 4: Transcribe — know what to trust and what to re-view

OCR is good enough to use as-is for flowing prose (reading passages, writing prompts,
the plain-English parts of question instructions). It is **not** reliable for:
- Notes/forms with fill-in blanks (dot leaders like `....` get mangled, and the line
  order around them frequently scrambles)
- Tables (columns collapse into the wrong order)
- Anything with a map, chart, diagram, or other graphic

For every one of those, open the actual 300dpi page image (the `Read` tool can display
PNGs) and transcribe by hand. It's slower but this is exactly the content where a
wrong OCR guess produces a wrong exam answer, so it's worth the time. A few recurring
OCR failure patterns worth knowing in advance: it sometimes reads "1" as "7" (e.g.
"Test 7" instead of "Test 1", "Passage 7" instead of "Passage 1") in this typeface, and
it drops or duplicates bold paragraph-letter markers (A, B, C...) in multi-paragraph
passages — always double check paragraph-matching questions (Reading passages with
"has N paragraphs, A-N, which paragraph contains...") against the actual page, since
getting a letter wrong there silently breaks that whole question.

For anything inherently graphical — a listening Part 2 map-labelling task, a Writing
Task 1 chart/diagram/map — don't try to describe it in prose. Save the rendered page
(or a tighter crop) as a PNG alongside the text files and reference it by filename in
the questions/prompt text, e.g. `[图片：见同目录 part2-map.png]`. The person who
eventually builds the import script needs the actual image, not a description of it.

## Step 5: Answer keys get the highest scrutiny

Locate the book's answer-key pages for this Test (from Step 1) and **read the actual
page image directly** — do not OCR-and-trust this section. A wrong answer key entry
means students get marked wrong on a question they answered correctly, which is the
single worst failure mode for this whole pipeline. This is cheap insurance: the answer
key pages are dense but short (one page each for Listening/Reading per Test), so
reading them directly costs little time relative to the risk.

## Step 6: Write the output files

Follow whatever convention `content-source/README.md` currently documents (book/test
subfolders per skill). As of when this skill was written that was:

```
content-source/
  listening/book{N}-test{M}/questions.txt, answers.txt, part1-4.mp3 [, extra .png for map/diagram questions]
  reading/book{N}-test{M}/passage.txt, questions.txt, answers.txt
  writing/book{N}-test{M}/prompt.txt [, task1-*.png if Task 1 has a chart/diagram/map]
  speaking/book{N}-test{M}/topics.txt   <- bonus: many books include a full Speaking
                                            test after Writing in each Test section;
                                            this subfolder isn't in the original
                                            README convention but follows the same
                                            book/test pattern and is worth capturing
                                            since the content is right there.
```

Each `.txt` file should be plain, readable text — number every blank inline like
`[7] ______` next to its blank so the question number and the blank line up
unambiguously, keep multiple-choice options and matching-question option banks
written out in full (letter + text), and note "IN EITHER ORDER" groupings in answer
keys exactly as the book states them (e.g. `21&22  B, D  (IN EITHER ORDER)`).

Don't try to force this content to fit the current database schema (`schema.prisma`).
That schema may not yet have fields for multiple-choice options, multi-answer
questions, or prompt images — this staging content's job is to capture the book
faithfully; schema gaps are a separate problem to solve at actual-import time. If you
notice the real content doesn't fit the schema (e.g. no field to store MCQ options),
say so, but don't let it stop you from writing the content-source files.

## Step 7: Deliver and verify

If the project lives on the user's machine via the device bridge: write files with
`SendUserFile` → `device_commit_files` into the right `content-source/...` paths, then
run `device_list_dir` (recursive) on the affected folders to confirm every file landed
with a sane size — a 0-byte or missing file is a silent failure worth catching before
telling the user it's done.

## Doing a whole book

Repeat Steps 3-7 per Test (a book usually has 4 Tests). It's reasonable to do one Test,
show the user the result, and get a go-ahead before burning through the rest — the
first Test surfaces any book-specific quirks (unusual question types, a different
page-offset, missing audio) that are cheaper to fix once than four times.
