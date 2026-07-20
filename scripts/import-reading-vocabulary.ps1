param(
  [Parameter(Mandatory = $true)][string]$InputDocx,
  [string]$OutputDirectory = "public/content/reading-vocabulary"
)

$ErrorActionPreference = "Stop"
trap {
  Write-Error ("IMPORT_FAILED: {0}`n{1}" -f $_.Exception.Message, $_.ScriptStackTrace)
  break
}
Add-Type -AssemblyName System.IO.Compression.FileSystem

function Normalize-Text([string]$Value) {
  if ([string]::IsNullOrWhiteSpace($Value)) { return "" }
  $text = $Value -replace "[\u00A0\t\r\n]+", " " -replace "\s+", " "
  $text = $text -replace "(?<=\p{IsCJKUnifiedIdeographs})\s+(?=\p{IsCJKUnifiedIdeographs})", ""
  return $text.Trim()
}

function Get-NodeText($Node, $NamespaceManager) {
  $parts = $Node.SelectNodes(".//w:t", $NamespaceManager) | ForEach-Object { $_.InnerText }
  return Normalize-Text ($parts -join "")
}

function Get-ParagraphStyle($Paragraph, $NamespaceManager) {
  $styleNode = $Paragraph.SelectSingleNode("./w:pPr/w:pStyle", $NamespaceManager)
  if (-not $styleNode) { return "" }
  return $styleNode.GetAttribute("val", $NamespaceManager.LookupNamespace("w"))
}

function Get-Language([string]$Text) {
  $cjkCount = ([regex]::Matches($Text, "\p{IsCJKUnifiedIdeographs}")).Count
  if ($cjkCount -ge 1) { return "zh" }
  return "en"
}

function Add-ArticleText($Day, [string]$Text) {
  if ([string]::IsNullOrWhiteSpace($Text)) { return }
  $language = Get-Language $Text
  if ($language -eq "en") {
    # Word sometimes leaves a duplicated English gloss at the start of the
    # translated paragraph (for example "（endangered）。").
    $Text = Normalize-Text ($Text -replace "^[（(][A-Za-z -]+[）)]。?\s*", "")
  }
  if ($language -eq "zh") {
    $target = $Day.ChineseArticle
  } else {
    $target = $Day.EnglishArticle
  }
  if ($Day.LastArticleLanguage -eq $language -and $target.Count -gt 0) {
    $target[$target.Count - 1] = Normalize-Text ($target[$target.Count - 1] + " " + $Text)
  } else {
    $target.Add((Normalize-Text $Text))
  }
  $Day.LastArticleLanguage = $language
}

function Parse-NumberedStream([string]$Stream) {
  $result = [Collections.Generic.List[string]]::new()
  $normalized = Normalize-Text $Stream
  $matches = [regex]::Matches($normalized, "(?s)(?:^|\s)(?<number>\d+)\.\s*(?<entry>.*?)(?=(?:\s+\d+\.\s*)|$)")
  foreach ($match in $matches) {
    $entry = Normalize-Text $match.Groups["entry"].Value
    if ($entry) { $result.Add($entry) }
  }
  return $result
}

function Get-TableVocabulary($Table, $NamespaceManager) {
  $left = [Text.StringBuilder]::new()
  $right = [Text.StringBuilder]::new()
  foreach ($row in $Table.SelectNodes("./w:tr", $NamespaceManager)) {
    $cells = @($row.SelectNodes("./w:tc", $NamespaceManager))
    $cellTexts = @($cells | ForEach-Object { Get-NodeText $_ $NamespaceManager })
    if ($cellTexts.Count -ge 1) { [void]$left.Append(" " + $cellTexts[0]) }
    if ($cellTexts.Count -ge 2) { [void]$left.Append(" " + $cellTexts[1]) }
    if ($cellTexts.Count -ge 3) { [void]$right.Append(" " + $cellTexts[2]) }
    if ($cellTexts.Count -ge 4) { [void]$right.Append(" " + $cellTexts[3]) }
    if ($cellTexts.Count -gt 4) {
      for ($index = 4; $index -lt $cellTexts.Count; $index += 1) {
        [void]$right.Append(" " + $cellTexts[$index])
      }
    }
  }
  $entries = [Collections.Generic.List[string]]::new()
  foreach ($entry in (Parse-NumberedStream $left.ToString())) { $entries.Add($entry) }
  foreach ($entry in (Parse-NumberedStream $right.ToString())) { $entries.Add($entry) }
  return $entries
}

function Parse-VocabularyEntry([string]$Raw, [int]$SourceDay, [int]$Sequence, $ChineseArticle, $EnglishArticle) {
  $normalized = Normalize-Text $Raw
  $match = [regex]::Match($normalized, "^(?<word>.+?)\s*\[(?<phonetic>[^\]]+)\]\s*:\s*(?<definition>.+)$")
  if (-not $match.Success) {
    return [pscustomobject]@{ Failure = $normalized }
  }

  $word = Normalize-Text $match.Groups["word"].Value
  $phonetic = Normalize-Text $match.Groups["phonetic"].Value
  $definition = Normalize-Text $match.Groups["definition"].Value
  $partOfSpeech = ""
  $meaning = $definition
  $posMatch = [regex]::Match($definition, "^(?<pos>[A-Za-z./]+)\s*(?<meaning>.*)$")
  if ($posMatch.Success -and $posMatch.Groups["meaning"].Value -match "\p{IsCJKUnifiedIdeographs}") {
    $partOfSpeech = $posMatch.Groups["pos"].Value.Trim()
    $meaning = Normalize-Text $posMatch.Groups["meaning"].Value
  }

  $englishContext = $null
  $escapedWord = [regex]::Escape($word)
  foreach ($paragraph in $EnglishArticle) {
    if ($paragraph -match "(?i)(?<![A-Za-z])$escapedWord(?![A-Za-z])") {
      $sentences = [regex]::Split($paragraph, "(?<=[.!?])\s+")
      $englishContext = ($sentences | Where-Object { $_ -match "(?i)(?<![A-Za-z])$escapedWord(?![A-Za-z])" } | Select-Object -First 1)
      if (-not $englishContext) { $englishContext = $paragraph }
      break
    }
  }
  if (-not $englishContext -and $word.Length -ge 4) {
    foreach ($paragraph in $EnglishArticle) {
      if ($paragraph -match "(?i)$escapedWord") {
        $sentences = [regex]::Split($paragraph, "(?<=[.!?])\s+")
        $englishContext = ($sentences | Where-Object { $_ -match "(?i)$escapedWord" } | Select-Object -First 1)
        if (-not $englishContext) { $englishContext = $paragraph }
        break
      }
    }
  }

  $chineseContext = $null
  foreach ($paragraph in $ChineseArticle) {
    if ($paragraph -match "(?i)$escapedWord") {
      $chineseContext = $paragraph
      break
    }
  }

  $slug = ($word.ToLowerInvariant() -replace "[^a-z0-9]+", "-").Trim("-")
  if (-not $slug) { $slug = "word-$Sequence" }
  $meanings = @($meaning -split "[；;]" | ForEach-Object { Normalize-Text $_ } | Where-Object { $_ })

  return [ordered]@{
    id = "source-day-{0:d2}-{1:d3}-$slug" -f $SourceDay, $Sequence
    canonicalWord = $word.ToLowerInvariant()
    word = $word
    phonetic = $phonetic
    partOfSpeech = $partOfSpeech
    definition = $definition
    meanings = $meanings
    englishContext = $englishContext
    chineseContext = $chineseContext
  }
}

$temporaryCopy = Join-Path ([IO.Path]::GetTempPath()) "reading-vocabulary-import.docx"
$inputStream = [IO.FileStream]::new($InputDocx, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::ReadWrite -bor [IO.FileShare]::Delete)
try {
  $outputStream = [IO.FileStream]::new($temporaryCopy, [IO.FileMode]::Create, [IO.FileAccess]::Write, [IO.FileShare]::None)
  try { $inputStream.CopyTo($outputStream) } finally { $outputStream.Dispose() }
} finally { $inputStream.Dispose() }

$zip = [System.IO.Compression.ZipFile]::OpenRead($temporaryCopy)
try {
  $entry = $zip.GetEntry("word/document.xml")
  if (-not $entry) { throw "word/document.xml is missing from the DOCX" }
  $reader = [IO.StreamReader]::new($entry.Open(), [Text.Encoding]::UTF8)
  try { [xml]$documentXml = $reader.ReadToEnd() } finally { $reader.Dispose() }
} finally { $zip.Dispose() }

$namespaceManager = [System.Xml.XmlNamespaceManager]::new($documentXml.NameTable)
$namespaceManager.AddNamespace("w", "http://schemas.openxmlformats.org/wordprocessingml/2006/main")
$body = $documentXml.SelectSingleNode("//w:body", $namespaceManager)

$days = [Collections.Generic.List[object]]::new()
$currentDay = $null

function Finish-Day($Day) {
  if (-not $Day) { return }
  $vocabulary = [Collections.Generic.List[object]]::new()
  $failures = [Collections.Generic.List[string]]::new()
  $expandedRaw = [Collections.Generic.List[string]]::new()
  foreach ($raw in $Day.RawVocabulary) {
    $split = [regex]::Match($raw, "^(?<first>.+?\]\s*:\s*.+?)\s+(?<number>\d+)\.\s*(?<second>.+)$")
    if ($split.Success) {
      $expandedRaw.Add((Normalize-Text $split.Groups["first"].Value))
      $expandedRaw.Add((Normalize-Text $split.Groups["second"].Value))
    } else {
      $expandedRaw.Add($raw)
    }
  }
  $seenEntries = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
  for ($index = 0; $index -lt $expandedRaw.Count; $index += 1) {
    $parsed = Parse-VocabularyEntry $expandedRaw[$index] $Day.OriginalDay ($index + 1) $Day.ChineseArticle $Day.EnglishArticle
    if ($parsed.Failure) {
      $failures.Add($parsed.Failure)
    } else {
      $dedupeKey = ([string]$parsed["canonicalWord"]) + "|" + ([string]$parsed["definition"])
      if ($seenEntries.Add($dedupeKey)) {
        $vocabulary.Add($parsed)
      }
    }
  }
  $Day.Vocabulary = $vocabulary
  $Day.ParseFailures = $failures
  $script:days.Add($Day)
}

foreach ($node in $body.ChildNodes) {
  if ($node.LocalName -eq "p") {
    $text = Get-NodeText $node $namespaceManager
    $style = Get-ParagraphStyle $node $namespaceManager
    if ($style -eq "Heading1" -and $text -match "^Day\s*(?<day>\d+)\s*(?<title>.*)$") {
      Finish-Day $currentDay
      $originalDay = [int]$Matches["day"]
      $fullTitle = Normalize-Text $Matches["title"]
      $category = "综合"
      if ($fullTitle -match "[（(](?<category>.+?)类词汇[）)]") { $category = $Matches["category"] }
      $cleanTitle = Normalize-Text ($fullTitle -replace "[（(].+?类词汇[）)]", "")
      $currentDay = [pscustomobject]@{
        Id = "source-day-{0:d2}" -f $originalDay
        OriginalDay = $originalDay
        Title = $cleanTitle
        Category = $category
        ChineseArticle = [Collections.Generic.List[string]]::new()
        EnglishArticle = [Collections.Generic.List[string]]::new()
        RawVocabulary = [Collections.Generic.List[string]]::new()
        VocabularyStarted = $false
        LastArticleLanguage = ""
        Vocabulary = $null
        ParseFailures = $null
      }
      continue
    }
    if (-not $currentDay -or -not $text) { continue }
    if ($style -eq "Heading2") {
      $currentDay.VocabularyStarted = $true
      continue
    }
    if ($style -eq "ListParagraph") {
      $currentDay.VocabularyStarted = $true
      $currentDay.RawVocabulary.Add($text)
      continue
    }
    if ($currentDay.VocabularyStarted) {
      if ($currentDay.RawVocabulary.Count -gt 0) {
        $lastIndex = $currentDay.RawVocabulary.Count - 1
        $currentDay.RawVocabulary[$lastIndex] = Normalize-Text ($currentDay.RawVocabulary[$lastIndex] + " " + $text)
      }
    } elseif ($style -eq "BodyText" -or -not $style) {
      Add-ArticleText $currentDay $text
    }
  } elseif ($node.LocalName -eq "tbl" -and $currentDay) {
    $currentDay.VocabularyStarted = $true
    foreach ($rawEntry in (Get-TableVocabulary $node $namespaceManager)) {
      $currentDay.RawVocabulary.Add($rawEntry)
    }
  }
}
Finish-Day $currentDay

if ($days.Count -ne 60) { throw "Expected 60 source days, found $($days.Count)" }

$allFailures = @($days | ForEach-Object { $_.ParseFailures | ForEach-Object { "Day $($_.OriginalDay): $_" } })
if ($allFailures.Count -gt 0) {
  Write-Error ("Could not parse {0} vocabulary entries:`n{1}" -f $allFailures.Count, ($allFailures -join "`n"))
}

$studyDays = [Collections.Generic.List[object]]::new()
$indexDays = [Collections.Generic.List[object]]::new()
for ($studyIndex = 0; $studyIndex -lt 20; $studyIndex += 1) {
  $sourceDays = @($days | Select-Object -Skip ($studyIndex * 3) -First 3 | ForEach-Object {
    [ordered]@{
      id = $_.Id
      originalDay = $_.OriginalDay
      title = $_.Title
      category = $_.Category
      chineseArticle = @($_.ChineseArticle)
      englishArticle = @($_.EnglishArticle)
      vocabulary = @($_.Vocabulary)
    }
  })
  $studyDay = $studyIndex + 1
  $vocabularyCount = ($sourceDays | ForEach-Object { $_.vocabulary.Count } | Measure-Object -Sum).Sum
  $studyDays.Add([ordered]@{ schemaVersion = 1; studyDay = $studyDay; sourceDays = $sourceDays })
  $indexDays.Add([ordered]@{
    studyDay = $studyDay
    sourceDayStart = $sourceDays[0].originalDay
    sourceDayEnd = $sourceDays[2].originalDay
    titles = @($sourceDays | ForEach-Object { $_.title })
    categories = @($sourceDays | ForEach-Object { $_.category } | Select-Object -Unique)
    vocabularyCount = $vocabularyCount
  })
}

$allVocabulary = [Collections.Generic.List[object]]::new()
$uniqueWordSet = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
foreach ($studyDay in $studyDays) {
  foreach ($sourceDay in $studyDay.sourceDays) {
    foreach ($entry in $sourceDay.vocabulary) {
      $allVocabulary.Add($entry)
      [void]$uniqueWordSet.Add([string]$entry["canonicalWord"])
    }
  }
}
$indexDocument = [ordered]@{
  schemaVersion = 1
  title = "20天雅思阅读词汇辨认"
  studyDayCount = 20
  sourceDayCount = 60
  vocabularyOccurrenceCount = $allVocabulary.Count
  uniqueWordCount = $uniqueWordSet.Count
  studyDays = @($indexDays)
}

[IO.Directory]::CreateDirectory((Join-Path (Get-Location) $OutputDirectory)) | Out-Null
$utf8NoBom = [Text.UTF8Encoding]::new($false)
[IO.File]::WriteAllText((Join-Path $OutputDirectory "index.json"), ($indexDocument | ConvertTo-Json -Depth 100), $utf8NoBom)
foreach ($studyDay in $studyDays) {
  $fileName = "study-day-{0:d2}.json" -f $studyDay.studyDay
  [IO.File]::WriteAllText((Join-Path $OutputDirectory $fileName), ($studyDay | ConvertTo-Json -Depth 100), $utf8NoBom)
}

Write-Output "SOURCE_DAYS=$($days.Count)"
Write-Output "STUDY_DAYS=$($studyDays.Count)"
Write-Output "VOCABULARY_OCCURRENCES=$($allVocabulary.Count)"
Write-Output "UNIQUE_WORDS=$($uniqueWordSet.Count)"
Write-Output "OUTPUT=$OutputDirectory"
