# content-source/

Raw material you hand me before it becomes real rows in the database —
Word/PDF docs with original questions + answer keys, listening audio, etc.
This folder is NOT read by the running app at runtime; it's just the
staging area / paper trail for content ingestion. Once a set is imported,
the actual data lives in Postgres (via prisma/seed.ts or a dedicated
import script), and the runtime-servable audio copy lives under
`public/audio/...` instead (see below).

## Convention

One subfolder per Cambridge book+test, per skill:

```
content-source/
  listening/
    book{N}-test{M}/
      questions.docx (or .pdf)   原题
      answers.docx (or .pdf)     答案（如果跟原题是同一份文档也没关系）
      audio.mp3                  原始音频（导入时会复制一份到 public/audio/listening/）
  reading/
    book{N}-test{M}/
      passage.docx (or .pdf)     阅读文章正文
      questions.docx (or .pdf)   题目
      answers.docx (or .pdf)     答案
  writing/
    book{N}-test{M}/
      prompt.docx (or .pdf)      Task 1 / Task 2 题目
```

`{N}` = book number (e.g. 18), `{M}` = test number within that book (e.g. 2).
Any file format is fine (Word, PDF, or even a plain .txt) — just drop
whatever you have into the matching subfolder and tell me it's there.

## What happens after you drop files in here

I read whatever's in the matching subfolder, map it onto the existing
Prisma tables (`Test` / `ListeningQuestion` / `ReadingPassage` /
`ReadingQuestion` / `WritingPrompt`), and for listening also copy the mp3
into `public/audio/listening/book{N}-test{M}.mp3` so the Next.js app can
actually serve and play it (`Test.audioUrl` gets set to that path). None of
this requires you to do anything beyond dropping files in the right folder
and telling me the book/test number.
