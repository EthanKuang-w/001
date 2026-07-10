#!/usr/bin/env bash
# Render a PDF page range to 300dpi PNGs and OCR each page with tesseract.
#
# Usage: render_and_ocr.sh <pdf_path> <first_page> <last_page> <out_dir>
#
# Produces:
#   <out_dir>/img/p-NNN.png   -- 300dpi page image (good enough to Read as a fallback
#                                 when OCR garbles a page, e.g. blank-filled forms,
#                                 tables, maps, multi-column layouts)
#   <out_dir>/ocr/p-NNN.txt   -- tesseract text for that page
#
# Why 300dpi: lower DPI (150) is fine for skimming/finding section headers, but
# 300dpi OCRs noticeably more accurately for body text and is still small/fast
# enough to render a ~20-page test section in well under a minute.
#
# Why --psm 4: these books are single-column-per-block but have lots of short
# lines (form fields, numbered questions, answer choices) -- psm 4 ("assume a
# single column of text of variable sizes") handles that layout better than
# the default psm 3 in testing.

set -euo pipefail

PDF="$1"
FIRST="$2"
LAST="$3"
OUT="$4"

mkdir -p "$OUT/img" "$OUT/ocr"

pdftoppm -png -r 300 -f "$FIRST" -l "$LAST" "$PDF" "$OUT/img/p"

for f in "$OUT"/img/*.png; do
  base=$(basename "$f" .png)
  [ -f "$OUT/ocr/$base.txt" ] && continue
  tesseract "$f" "$OUT/ocr/$base" --psm 4 2>/dev/null
done

echo "Rendered and OCR'd pages $FIRST-$LAST from $PDF into $OUT/{img,ocr}/"
