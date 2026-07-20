$pidFile = Join-Path $PSScriptRoot ".ielts-server.pid"
if (Test-Path -LiteralPath $pidFile) {
  $processId = [int](Get-Content -Raw -LiteralPath $pidFile)
  Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
  Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue
}
