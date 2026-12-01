# =====================================================================
#  Servidor local da apresentação CBU 2026
#  Abre a apresentação por http://localhost para permitir INSTALAR
#  como aplicativo e BAIXAR TUDO para uso sem internet.
#  Não instala nada no computador. Para encerrar, feche esta janela.
# =====================================================================
$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $PSScriptRoot

# porta fixa 8765 (se estiver ocupada, tenta as seguintes)
$listener = $null; $porta = 0
foreach ($p in 8765..8775) {
  try {
    $l = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $p)
    $l.Start(); $listener = $l; $porta = $p; break
  } catch { }
}
if (-not $listener) { Write-Host 'Nao foi possivel abrir uma porta local (8765-8775).'; Read-Host 'Enter para sair'; exit 1 }

$endereco = "http://localhost:$porta/index.html"
Write-Host ''
Write-Host '  APRESENTACAO CBU 2026 - servidor local' -ForegroundColor Yellow
Write-Host "  Endereco: $endereco"
Write-Host ''
Write-Host '  1. Na tela de preparacao, clique em "Baixar tudo para uso offline".'
Write-Host '  2. Depois clique em "Instalar como aplicativo".'
Write-Host '  3. Pronto: o aplicativo passa a abrir mesmo sem internet e sem esta janela.'
Write-Host ''
Write-Host '  Use Chrome ou Edge (o Firefox nao instala aplicativos). Se abrir em outro navegador,'
Write-Host "  copie o endereco acima para o Chrome ou o Edge."
Write-Host '  Deixe esta janela aberta ate terminar o download. Para encerrar, feche-a.' -ForegroundColor DarkGray
Start-Process $endereco

$tipos = @{
  '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'; '.webmanifest' = 'application/manifest+json'; '.txt' = 'text/plain; charset=utf-8'
  '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.jpeg' = 'image/jpeg'; '.webp' = 'image/webp'; '.svg' = 'image/svg+xml'
  '.mp4' = 'video/mp4'; '.webm' = 'video/webm'; '.woff2' = 'font/woff2'
}
$md5 = [System.Security.Cryptography.MD5]::Create()
function Hex([string]$s) { ($md5.ComputeHash([Text.Encoding]::UTF8.GetBytes($s)) | ForEach-Object { $_.ToString('x2') }) -join '' }

# lista atual dos arquivos (gerada na hora: arquivos novos na pasta midia entram automaticamente)
function ListaJson {
  $fora = @('arquivos.json', 'sw.js', 'LEIA-ME.txt', 'ABRIR COMO APLICATIVO.bat')
  $itens = @()
  Get-ChildItem -LiteralPath $raiz -Recurse -File | ForEach-Object {
    $rel = $_.FullName.Substring($raiz.Length + 1).Replace('\', '/')
    if (($fora -notcontains $rel) -and (-not $rel.StartsWith('servidor/')) -and ($_.Extension -ne '.txt')) {
      $h = (Hex ("{0}|{1}" -f $_.Length, $_.LastWriteTimeUtc.Ticks)).Substring(0, 12)
      $itens += [pscustomobject]@{ url = $rel; tam = $_.Length; h = $h }
    }
  }
  $itens = @($itens | Sort-Object @{ Expression = { $_.url.StartsWith('midia/') } }, url)
  $versao = (Hex (($itens | ForEach-Object { $_.h }) -join '')).Substring(0, 10)
  $numero = ''; $data = ''
  $vj = Join-Path $raiz 'js\versao.js'
  if (Test-Path -LiteralPath $vj) {
    $t = [IO.File]::ReadAllText($vj)
    if ($t -match "numero:\s*'([^']+)'") { $numero = $matches[1] }
    if ($t -match "data:\s*'([^']+)'") { $data = $matches[1] }
  }
  $obj = [pscustomobject]@{ versao = $versao; numero = $numero; data = $data; arquivos = $itens }
  return (ConvertTo-Json $obj -Depth 4 -Compress)
}

function Cabecalho($ns, [string]$status, [string]$tipo, [int64]$tam, [string]$extra) {
  $h = "HTTP/1.1 $status`r`nContent-Type: $tipo`r`nContent-Length: $tam`r`nAccept-Ranges: bytes`r`nCache-Control: no-cache`r`n$extra" + "Connection: close`r`n`r`n"
  $b = [Text.Encoding]::ASCII.GetBytes($h); $ns.Write($b, 0, $b.Length)
}

while ($true) {
  $cli = $listener.AcceptTcpClient()
  try {
    $cli.SendTimeout = 20000; $cli.ReceiveTimeout = 3000
    $ns = $cli.GetStream()
    # conexões "de reserva" do navegador que não pedem nada: fecha logo para não travar as outras
    $espera = 0
    while (-not $ns.DataAvailable -and $espera -lt 400) { Start-Sleep -Milliseconds 10; $espera += 10 }
    if (-not $ns.DataAvailable) { continue }
    $sr = New-Object System.IO.StreamReader($ns, [Text.Encoding]::ASCII, $false, 8192, $true)
    $linha = $sr.ReadLine()
    if (-not $linha) { continue }
    $partes = $linha.Split(' ')
    $metodo = $partes[0]; $caminho = $partes[1]
    $range = $null
    while ($true) { $hl = $sr.ReadLine(); if ([string]::IsNullOrEmpty($hl)) { break }; if ($hl -match '^Range:\s*(.+)$') { $range = $matches[1].Trim() } }

    $caminho = ($caminho -split '[?#]')[0]
    $caminho = [Uri]::UnescapeDataString($caminho)
    if ($caminho -eq '/' -or $caminho -eq '') { $caminho = '/index.html' }

    if ($caminho -eq '/arquivos.json') {
      $corpo = [Text.Encoding]::UTF8.GetBytes((ListaJson))
      Cabecalho $ns '200 OK' 'application/json; charset=utf-8' $corpo.Length ''
      if ($metodo -ne 'HEAD') { $ns.Write($corpo, 0, $corpo.Length) }
      continue
    }

    $arq = [IO.Path]::GetFullPath((Join-Path $raiz ($caminho.TrimStart('/').Replace('/', '\'))))
    if (-not $arq.StartsWith($raiz, [StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $arq -PathType Leaf)) {
      $corpo = [Text.Encoding]::UTF8.GetBytes('nao encontrado')
      Cabecalho $ns '404 Not Found' 'text/plain; charset=utf-8' $corpo.Length ''
      if ($metodo -ne 'HEAD') { $ns.Write($corpo, 0, $corpo.Length) }
      continue
    }

    $ext = [IO.Path]::GetExtension($arq).ToLower()
    $tipo = $tipos[$ext]; if (-not $tipo) { $tipo = 'application/octet-stream' }
    $tot = (Get-Item -LiteralPath $arq).Length
    $ini = [int64]0; $fim = [int64]($tot - 1); $status = '200 OK'; $extra = ''
    if ($range -and $range -match 'bytes=(\d*)-(\d*)') {
      if ($matches[1] -ne '') {
        $ini = [int64]$matches[1]
        if ($matches[2] -ne '') { $fim = [int64]$matches[2] } else { $fim = [int64][Math]::Min([int64]($tot - 1), [int64]($ini + 4MB - 1)) }
      } elseif ($matches[2] -ne '') { $ini = [int64][Math]::Max([int64]0, [int64]($tot - [int64]$matches[2])) }
      $fim = [int64][Math]::Min([int64]$fim, [int64]($tot - 1))
      $status = '206 Partial Content'; $extra = "Content-Range: bytes $ini-$fim/$tot`r`n"
    }
    $len = [int64]($fim - $ini + 1)
    Cabecalho $ns $status $tipo $len $extra
    if ($metodo -ne 'HEAD' -and $len -gt 0) {
      $fs = [IO.File]::Open($arq, 'Open', 'Read', 'ReadWrite')
      try {
        [void]$fs.Seek($ini, 'Begin')
        $buf = New-Object byte[] 65536; $falta = $len
        while ($falta -gt 0) {
          $n = $fs.Read($buf, 0, [int][Math]::Min([int64]$buf.Length, [int64]$falta))
          if ($n -le 0) { break }
          $ns.Write($buf, 0, $n); $falta -= $n
        }
      } finally { $fs.Close() }
    }
  } catch {
    # conexão interrompida pelo navegador (normal em vídeos): ignora
  } finally {
    try { $cli.Close() } catch { }
  }
}
