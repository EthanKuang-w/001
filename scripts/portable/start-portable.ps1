param([switch]$NoBrowser)

$ErrorActionPreference = "Stop"
$appRoot = $PSScriptRoot
$node = Join-Path $appRoot "node.exe"
$server = Join-Path $appRoot "server.js"
$pidFile = Join-Path $appRoot ".ielts-server.pid"

function Test-IeltsApp([int]$Port) {
  try {
    $response = Invoke-WebRequest -UseBasicParsing "http://127.0.0.1:$Port/vocabulary" -TimeoutSec 2
    return $response.StatusCode -eq 200 -and $response.Content -match "IELTS Prep"
  } catch {
    return $false
  }
}

function Test-PortAvailable([int]$Port) {
  $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, $Port)
  try {
    $listener.Start()
    return $true
  } catch {
    return $false
  } finally {
    try { $listener.Stop() } catch {}
  }
}

try {
  $port = 0
  foreach ($candidate in 3000..3010) {
    if (Test-IeltsApp $candidate) {
      $port = $candidate
      break
    }
  }

  if ($port -eq 0) {
    if (-not (Test-Path -LiteralPath $node) -or -not (Test-Path -LiteralPath $server)) {
      throw "The portable application files are incomplete."
    }

    $port = 3000..3010 | Where-Object { Test-PortAvailable $_ } | Select-Object -First 1
    if (-not $port) { throw "Ports 3000-3010 are all in use." }

    $env:PORT = [string]$port
    $env:HOSTNAME = "127.0.0.1"
    $stdout = Join-Path $env:TEMP "ielts-study-app.stdout.log"
    $stderr = Join-Path $env:TEMP "ielts-study-app.stderr.log"
    $process = Start-Process -FilePath $node -ArgumentList @("server.js") -WorkingDirectory $appRoot -RedirectStandardOutput $stdout -RedirectStandardError $stderr -WindowStyle Hidden -PassThru
    [IO.File]::WriteAllText($pidFile, [string]$process.Id)

    $deadline = (Get-Date).AddSeconds(30)
    while ((Get-Date) -lt $deadline -and -not (Test-IeltsApp $port)) {
      Start-Sleep -Milliseconds 500
    }
    if (-not (Test-IeltsApp $port)) { throw "The application did not start. Log: $stderr" }
  }

  if (-not $NoBrowser) {
    Start-Process "http://127.0.0.1:$port/vocabulary"
  }
} catch {
  Add-Type -AssemblyName PresentationFramework
  [void][Windows.MessageBox]::Show($_.Exception.Message, "IELTS Study App", "OK", "Error")
  exit 1
}
