[CmdletBinding()]
param(
  [string]$InstallerPath = '',
  [string]$Proxy = '',
  [string]$InstallDir = '',
  [string]$Sha256 = '',
  [switch]$NoInstall,
  [switch]$Quiet
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch {}

function Write-Step([string]$Message) {
  if (-not $Quiet) { Write-Host "[War3Tools] $Message" -ForegroundColor Cyan }
}

function Fail([string]$Message) {
  throw "[War3Tools] $Message"
}

$script:ProxyToUse = $Proxy
if (-not $script:ProxyToUse) {
  if ($env:HTTPS_PROXY) { $script:ProxyToUse = $env:HTTPS_PROXY }
  elseif ($env:HTTP_PROXY) { $script:ProxyToUse = $env:HTTP_PROXY }
}

function Invoke-Download([string]$Url, [string]$OutFile, [int]$Retries = 3) {
  for ($i = 1; $i -le $Retries; $i++) {
    try {
      $params = @{
        Uri             = $Url
        OutFile         = $OutFile
        UseBasicParsing = $true
        Headers         = @{ 'User-Agent' = 'War3Tools-Installer' }
      }
      if ($script:ProxyToUse) { $params.Proxy = $script:ProxyToUse }
      Invoke-WebRequest @params
      return
    } catch {
      if ($i -eq $Retries) { throw }
      Start-Sleep -Seconds 2
    }
  }
}

function Main {
  $expectedHash = $Sha256
  $tempDownloaded = $false

  if ($InstallerPath) {
    $file = (Resolve-Path -LiteralPath $InstallerPath).Path
    Write-Step "Using local installer: $file"
  } else {
    Write-Step 'Fetching latest release info from GitHub...'
    $apiUrl = 'https://api.github.com/repos/tianyunjieshuo/war3tools/releases/latest'
    $apiParams = @{
      Uri             = $apiUrl
      UseBasicParsing = $true
      Headers         = @{
        'User-Agent' = 'War3Tools-Installer'
        'Accept'     = 'application/vnd.github+json'
      }
    }
    if ($script:ProxyToUse) { $apiParams.Proxy = $script:ProxyToUse }
    $release = Invoke-RestMethod @apiParams
    if (-not $release -or -not $release.assets) { Fail 'Latest release or assets not found.' }

    $asset = $release.assets | Where-Object { $_.name -match 'Setup.*\.exe$' } | Select-Object -First 1
    if (-not $asset) { $asset = $release.assets | Where-Object { $_.name -match '\.exe$' } | Select-Object -First 1 }
    if (-not $asset) { Fail 'No installer (.exe) found in the latest release assets.' }

    Write-Step "Latest version: $($release.tag_name) -> $($asset.name)"
    $file = Join-Path $env:TEMP ("War3Tools-Setup-" + ($release.tag_name -replace '[^0-9A-Za-z._-]', '_') + ".exe")
    Write-Step 'Downloading installer...'
    Invoke-Download -Url $asset.browser_download_url -OutFile $file
    $tempDownloaded = $true

    if (-not $expectedHash) {
      $sumAsset = $release.assets | Where-Object { $_.name -match '^SHA256.*\.txt$' } | Select-Object -First 1
      if ($sumAsset) {
        try {
          $sumFile = Join-Path $env:TEMP 'War3Tools-SHA256.txt'
          Invoke-Download -Url $sumAsset.browser_download_url -OutFile $sumFile
          $sumText = Get-Content -LiteralPath $sumFile -Raw -Encoding UTF8
          $m = [regex]::Match($sumText, '[A-Fa-f0-9]{64}')
          if ($m.Success) { $expectedHash = $m.Value }
        } catch {
          Write-Step 'Warning: failed to read SHA256 asset; skipping checksum verification.'
        }
      }
    }
  }

  $actualHash = (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash
  if ($expectedHash) {
    Write-Step 'Verifying SHA256...'
    if ($actualHash.ToLowerInvariant() -ne $expectedHash.ToLowerInvariant()) {
      Fail "SHA256 mismatch. Expected: $expectedHash  Actual: $actualHash"
    }
    Write-Step "SHA256 OK: $actualHash"
  } else {
    Write-Step "Warning: no expected SHA256 provided. Downloaded SHA256: $actualHash"
  }

  if ($NoInstall) {
    Write-Step "NoInstall: installer is ready at: $file"
    return
  }

  $argLine = '/S'
  if ($InstallDir) { $argLine = "$argLine /D=$($InstallDir.TrimEnd('\'))" }

  Write-Step 'Installing silently (please confirm the UAC prompt if shown)...'
  $proc = Start-Process -FilePath $file -ArgumentList $argLine -Verb RunAs -PassThru -Wait
  if ($proc.ExitCode -ne 0) { Fail "Installer exited with code $($proc.ExitCode)" }

  Write-Step 'Installation finished.'
  Write-Step '如果首次运行时出现 Windows SmartScreen 提示，请点击「更多信息」，再点击「仍要运行」。'
  $exeName = '魔兽工具箱火速版丨天光云影解说.exe'
  $installedExe = if ($InstallDir) { Join-Path $InstallDir $exeName } else { Join-Path $env:ProgramFiles ("魔兽工具箱火速版丨天光云影解说\" + $exeName) }
  if (Test-Path -LiteralPath $installedExe) {
    Write-Step "Installed: $installedExe"
  } else {
    Write-Step 'Installed. You can launch it from the Start Menu or desktop shortcut.'
  }

  if ($tempDownloaded) {
    Remove-Item -LiteralPath $file -Force -ErrorAction SilentlyContinue
  }
}

try {
  Main
} catch {
  Write-Host $_.Exception.Message -ForegroundColor Red
  throw
}