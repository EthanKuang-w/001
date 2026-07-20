# content-source/

Raw material used during content preparation — Word/PDF documents with
original questions, answer keys, listening audio, and related assets.
This folder is NOT read by the running app at runtime; it's just the
staging area and paper trail for content ingestion. Runtime-ready content
must be generated into `public/content/...` or `public/audio/...` by a
dedicated import script.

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

An import step reads the matching source folder, converts the material into
the app's runtime JSON/assets, and places playable audio under `public/audio/`.
The source files remain here only for verification and future re-imports.
