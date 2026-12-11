<#
.SYNOPSIS
    Renderiza el video Manim de un algoritmo y lo deja listo para la web (T33; REQ-5.1, 5.5, 5.6).

.DESCRIPTION
    Cadena completa, de la escena al archivo publicado:
      1. Renderiza manim/scenes/<slug>.py a 1280×720 y 30 fps (guía visual §7).
      2. Comprueba que dura entre 30 y 90 s (REQ-5.1).
      3. Mezcla la música CC0 muy baja (unos −24 LUFS), en mono, con fundidos de 1 s (REQ-5.6).
      4. Codifica en H.264 + AAC con «faststart» para que empiece a verse antes de descargarse.
      5. Si pesa más de 4 MB, recodifica con más compresión; si aun así no cabe, falla (REQ-5.5).
      6. Saca la portada .webp de un fotograma (REQ-5.2).
    Deja public/videos/<slug>.mp4 y <slug>.webp e imprime el bloque `video:` para la ficha.

    Con -Quick hace un borrador rápido (480p a 15 fps, sin música ni comprobaciones) que se queda
    en manim/media/ y no toca public/. Guía completa: docs/guia-manim.md

.PARAMETER Slug
    Nombre de la carpeta del algoritmo (src/algorithms/<slug>/) y de la escena (scenes/<slug>.py).

.PARAMETER Scene
    Clase de la escena dentro del archivo. Si se omite, se usa la única que tenga.

.PARAMETER Music
    Pista de manim/musica/ que suena de fondo. Por defecto, calm-track-loop.ogg.

.PARAMETER NoMusic
    Video en silencio, sin pista de audio.

.PARAMETER PosterAt
    Segundo del que se saca la portada. Por defecto 2, cuando ya se lee el título.

.PARAMETER Quick
    Borrador rápido para revisar la animación.

.EXAMPLE
    .\manim\render.ps1 maximo

.EXAMPLE
    .\manim\render.ps1 maximo -Quick
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true, Position = 0)]
    [ValidatePattern('^[a-z0-9]+(-[a-z0-9]+)*$')]
    [string]$Slug,

    [string]$Scene,

    [string]$Music = 'calm-track-loop.ogg',

    [switch]$NoMusic,

    [double]$PosterAt = 2,

    [switch]$Quick
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

# Límites de la spec y de la guía visual.
$MinSeconds = 30           # REQ-5.1
$MaxSeconds = 90           # REQ-5.1
$MaxBytes = 4MB            # REQ-5.5
$TargetLufs = -24          # guía visual §7
$FadeSeconds = 1           # guía visual §7
$CrfSteps = @(28, 31, 34)  # compresión creciente hasta caber en 4 MB
$Invariant = [Globalization.CultureInfo]::InvariantCulture

$ManimDir = $PSScriptRoot
$RepoDir = Split-Path -Parent $ManimDir
$Python = Join-Path $ManimDir '.venv\Scripts\python.exe'
$SceneFile = Join-Path $ManimDir "scenes\$Slug.py"
$MediaDir = Join-Path $ManimDir 'media'
$OutDir = Join-Path $RepoDir 'public\videos'
$OutVideo = Join-Path $OutDir "$Slug.mp4"
$OutPoster = Join-Path $OutDir "$Slug.webp"

function Write-Step([string]$Message) {
    Write-Host "▸ $Message" -ForegroundColor Cyan
}

function Stop-Render([string]$Message) {
    Write-Host "✕ $Message" -ForegroundColor Red
    exit 1
}

function Invoke-Native([string]$Exe, [string[]]$Arguments, [string]$What) {
    & $Exe @Arguments
    if ($LASTEXITCODE -ne 0) { Stop-Render "$What falló (código $LASTEXITCODE)." }
}

function Get-Duration([string]$File) {
    $raw = & ffprobe -v error -show_entries format=duration -of 'default=nw=1:nk=1' $File
    if ($LASTEXITCODE -ne 0) { Stop-Render "ffprobe no pudo leer $File." }
    return [double]::Parse(($raw | Select-Object -First 1), $Invariant)
}

function Format-Number([double]$Value, [string]$Format = '0.###') {
    return $Value.ToString($Format, $Invariant)
}

# --- Comprobaciones previas -------------------------------------------------------------------

if (-not (Test-Path $Python)) {
    Stop-Render 'No existe manim\.venv. Crea el entorno como explica docs/guia-manim.md.'
}
foreach ($tool in 'ffmpeg', 'ffprobe') {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
        Stop-Render "Falta $tool en el PATH (ver docs/guia-manim.md)."
    }
}
if (-not (Test-Path $SceneFile)) { Stop-Render "No existe la escena manim\scenes\$Slug.py." }

$MusicFile = $null
if (-not $NoMusic -and -not $Quick) {
    $MusicFile = Join-Path $ManimDir "musica\$Music"
    if (-not (Test-Path $MusicFile)) { Stop-Render "No existe la pista manim\musica\$Music." }
    if (-not (Select-String -Path (Join-Path $ManimDir 'musica\CREDITOS.md') -SimpleMatch $Music -Quiet)) {
        Stop-Render "La pista $Music no está registrada en manim\musica\CREDITOS.md (REQ-5.6)."
    }
}

# --- 1. Render ---------------------------------------------------------------------------------

$RawName = "$Slug-sin-mezcla"
$renderArgs = @('-m', 'manim', 'render', $SceneFile)
if ($Scene) { $renderArgs += $Scene }
if ($Quick) {
    $renderArgs += @('--resolution', '854,480', '--frame_rate', '15')
} else {
    $renderArgs += @('--resolution', '1280,720', '--frame_rate', '30')
}
$renderArgs += @('--format', 'mp4', '--media_dir', $MediaDir, '--output_file', $RawName, '--progress_bar', 'none', '--verbosity', 'WARNING')

Write-Step "Renderizando scenes\$Slug.py$(if ($Quick) { ' (borrador rápido)' })…"
$started = Get-Date
Push-Location $ManimDir   # para que la escena encuentre estilo.py
try {
    $env:PYTHONIOENCODING = 'utf-8'
    Invoke-Native $Python $renderArgs 'El render de Manim'
} finally {
    Pop-Location
}

$RawVideo = Get-ChildItem -Path (Join-Path $MediaDir 'videos') -Recurse -Filter "$RawName.mp4" |
    Where-Object { $_.LastWriteTime -ge $started.AddSeconds(-2) } |
    Sort-Object LastWriteTime -Descending | Select-Object -First 1
if (-not $RawVideo) { Stop-Render 'Manim terminó pero no encuentro el video renderizado.' }
$Seconds = Get-Duration $RawVideo.FullName

if ($Quick) {
    Write-Host "✓ Borrador: $($RawVideo.FullName) ($(Format-Number $Seconds '0.0') s)" -ForegroundColor Green
    exit 0
}

# --- 2. Duración -------------------------------------------------------------------------------

Write-Step "Duración: $(Format-Number $Seconds '0.0') s"
if ($Seconds -lt $MinSeconds -or $Seconds -gt $MaxSeconds) {
    Stop-Render "El video dura $(Format-Number $Seconds '0.0') s; debe durar entre $MinSeconds y $MaxSeconds s (REQ-5.1)."
}

# --- 3 a 5. Mezcla y codificación --------------------------------------------------------------

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$tmpVideo = Join-Path $MediaDir "$Slug-final.mp4"
$d = Format-Number $Seconds
$fadeOutStart = Format-Number ($Seconds - $FadeSeconds)

foreach ($crf in $CrfSteps) {
    $ffArgs = @('-y', '-v', 'error', '-i', $RawVideo.FullName)
    if ($MusicFile) {
        # La pista se repite si es más corta que el video, se normaliza a −24 LUFS y se funde.
        $audio = "[1:a]atrim=0:$d,asetpts=PTS-STARTPTS," +
            "loudnorm=I=$($TargetLufs):TP=-2:LRA=7,aresample=44100," +
            "afade=t=in:st=0:d=$FadeSeconds,afade=t=out:st=$($fadeOutStart):d=$FadeSeconds," +
            'aformat=channel_layouts=mono[a]'
        $ffArgs += @('-stream_loop', '-1', '-i', $MusicFile, '-filter_complex', $audio,
            '-map', '0:v', '-map', '[a]', '-c:a', 'aac', '-b:a', '64k', '-ac', '1')
    } else {
        $ffArgs += @('-an')
    }
    $ffArgs += @('-c:v', 'libx264', '-preset', 'slow', '-crf', "$crf", '-pix_fmt', 'yuv420p',
        '-profile:v', 'high', '-tune', 'animation', '-movflags', '+faststart', '-t', $d, $tmpVideo)

    Write-Step "Codificando H.264 (CRF $crf)$(if ($MusicFile) { " con música ($Music)" })…"
    Invoke-Native 'ffmpeg' $ffArgs 'La codificación con ffmpeg'

    $size = (Get-Item $tmpVideo).Length
    Write-Step "Tamaño: $(Format-Number ($size / 1MB) '0.00') MB"
    if ($size -le $MaxBytes) { break }
}
if ($size -gt $MaxBytes) {
    Stop-Render "El video pesa $(Format-Number ($size / 1MB) '0.00') MB incluso con CRF $($CrfSteps[-1]); el máximo es 4 MB (REQ-5.5). Acorta la escena o simplifica el fondo."
}
Move-Item -Force $tmpVideo $OutVideo

if ($MusicFile) {
    # Volumen real de la mezcla, medido con el filtro EBU R128. ffmpeg lo escribe en stderr, y en
    # PowerShell 5.1 redirigir stderr con 'Stop' activo lo convertiría en un error fatal.
    $ErrorActionPreference = 'Continue'
    $measure = & ffmpeg -hide_banner -nostats -i $OutVideo -map 0:a -af ebur128 -f null - 2>&1 |
        ForEach-Object { "$_" } | Select-String -Pattern '^\s+I:\s+(-?[\d.]+) LUFS' | Select-Object -Last 1
    $ErrorActionPreference = 'Stop'
    if ($measure) { Write-Step "Volumen de la música: $($measure.Matches[0].Groups[1].Value) LUFS (objetivo $TargetLufs)" }
}

# --- 6. Portada --------------------------------------------------------------------------------

$at = Format-Number ([Math]::Min($PosterAt, $Seconds - 0.1))
Write-Step "Portada: fotograma del segundo $at…"
Invoke-Native 'ffmpeg' @('-y', '-v', 'error', '-ss', $at, '-i', $OutVideo, '-frames:v', '1',
    '-c:v', 'libwebp', '-quality', '82', $OutPoster) 'La portada'

# --- Resumen -----------------------------------------------------------------------------------

$rounded = [int][Math]::Round($Seconds)
Write-Host ''
Write-Host "✓ public/videos/$Slug.mp4  $(Format-Number ((Get-Item $OutVideo).Length / 1MB) '0.00') MB" -ForegroundColor Green
Write-Host "✓ public/videos/$Slug.webp $(Format-Number ((Get-Item $OutPoster).Length / 1KB) '0') KB" -ForegroundColor Green
Write-Host ''
Write-Host 'Pon esto en la ficha (frontmatter) del index.mdx:'
Write-Host "video:`n  src: $Slug.mp4`n  poster: $Slug.webp`n  seconds: $rounded"
