$ErrorActionPreference = "Stop"
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$releaseRoot = Join-Path $projectRoot "release"
$target = Join-Path $releaseRoot "IELTS-Study-App"
$standalone = Join-Path $projectRoot ".next\standalone"
$static = Join-Path $projectRoot ".next\static"
$public = Join-Path $projectRoot "public"
$portableFiles = Join-Path $PSScriptRoot "portable"
$node = "C:\Program Files\nodejs\node.exe"

if (-not (Test-Path -LiteralPath $standalone)) {
  throw "Missing .next\standalone. Run npm run build first."
}
if (-not (Test-Path -LiteralPath $node)) {
  throw "Node.js runtime was not found at $node"
}

$releaseFullPath = [IO.Path]::GetFullPath($releaseRoot)
$targetFullPath = [IO.Path]::GetFullPath($target)
if (-not $targetFullPath.StartsWith($releaseFullPath, [StringComparison]::OrdinalIgnoreCase)) {
  throw "Unsafe release target: $targetFullPath"
}

if (Test-Path -LiteralPath $target) {
  Remove-Item -LiteralPath $target -Recurse -Force
}
New-Item -ItemType Directory -Path $target -Force | Out-Null

Get-ChildItem -LiteralPath $standalone -Force | Copy-Item -Destination $target -Recurse -Force
New-Item -ItemType Directory -Path (Join-Path $target ".next") -Force | Out-Null
Copy-Item -LiteralPath $static -Destination (Join-Path $target ".next\static") -Recurse -Force
Copy-Item -LiteralPath $public -Destination (Join-Path $target "public") -Recurse -Force
Copy-Item -LiteralPath $node -Destination (Join-Path $target "node.exe") -Force
Get-ChildItem -LiteralPath $portableFiles -Force | Copy-Item -Destination $target -Recurse -Force

$size = (Get-ChildItem -LiteralPath $target -Recurse -File | Measure-Object Length -Sum).Sum
Write-Output ("PORTABLE_FOLDER={0}" -f $target)
Write-Output ("SIZE_MB={0:N1}" -f ($size / 1MB))
