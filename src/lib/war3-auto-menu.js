// 启动魔兽争霸3后，自动依次按下 局域网(L) 与 创建游戏(C)
// 仅在用户点击工具箱「启动魔兽争霸3」按钮后调用
// V6.0.41：发送快捷键前先把魔兽窗口设为置顶并强制激活，再发送快捷键，提高进入创建游戏界面的成功率
const { execFile } = require('child_process');

const VK_L = 0x4C;
const VK_C = 0x43;

function buildAutoMenuScript(opts) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const waitTimeoutMs = Math.max(1000, Number(o.waitTimeoutMs) || 30000);
  const initialDelayMs = Math.max(500, Number(o.initialDelayMs) || 5500);
  const betweenDelayMs = Math.max(200, Number(o.betweenDelayMs) || 4500);
  return [
    "$ErrorActionPreference='SilentlyContinue'",
    'Add-Type @"',
    'using System;',
    'using System.Runtime.InteropServices;',
    'public class W3AutoMenu {',
    '  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);',
    '  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);',
    '  [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr hWnd);',
    '  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();',
    '  [DllImport("user32.dll")] public static extern IntPtr SetFocus(IntPtr hWnd);',
    '  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);',
    '  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);',
    '  [DllImport("user32.dll")] public static extern bool AttachThreadInput(uint idAttach, uint idAttachTo, bool fAttach);',
    '  [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();',
    '  [DllImport("user32.dll")] public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);',
    '  [DllImport("user32.dll")] public static extern uint MapVirtualKey(uint uCode, uint uMapType);',
    '  public static bool KeepTopmost(IntPtr h) {',
    '    if (h == IntPtr.Zero) return false;',
    '    ShowWindow(h, 9);',
    '    BringWindowToTop(h);',
    '    return SetWindowPos(h, new IntPtr(-1), 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0040);',
    '  }',
    '  public static bool MakeTopmostForeground(IntPtr h) {',
    '    if (h == IntPtr.Zero) return false;',
    '    KeepTopmost(h);',
    '    uint pid;',
    '    IntPtr fg = GetForegroundWindow();',
    '    uint fgTid = GetWindowThreadProcessId(fg, out pid);',
    '    uint tgTid = GetWindowThreadProcessId(h, out pid);',
    '    uint cur = GetCurrentThreadId();',
    '    bool a1 = fgTid != 0 && fgTid != cur && AttachThreadInput(cur, fgTid, true);',
    '    bool a2 = tgTid != 0 && tgTid != cur && AttachThreadInput(cur, tgTid, true);',
    '    SetForegroundWindow(h);',
    '    SetFocus(h);',
    '    if (a2) AttachThreadInput(cur, tgTid, false);',
    '    if (a1) AttachThreadInput(cur, fgTid, false);',
    '    return GetForegroundWindow() == h;',
    '  }',
    '  public static bool IsForeground(IntPtr h) {',
    '    return h != IntPtr.Zero && GetForegroundWindow() == h;',
    '  }',
    '  public static void ClearTopmost(IntPtr h) {',
    '    if (h != IntPtr.Zero) SetWindowPos(h, new IntPtr(-2), 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0004 | 0x0010);',
    '  }',
    '}',
    '"@',
    `$deadline = (Get-Date).AddMilliseconds(${waitTimeoutMs})`,
    '$target = [IntPtr]::Zero',
    '$targetPid = 0',
    'while ((Get-Date) -lt $deadline) {',
    "  $p = Get-Process -Name 'war3','Warcraft III','Frozen Throne' -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1",
    "  if (-not $p) { $p = Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 -and $_.MainWindowTitle -match 'Warcraft|魔兽争霸' } | Select-Object -First 1 }",
    '  if ($p) { $target = $p.MainWindowHandle; $targetPid = $p.Id; break }',
    '  Start-Sleep -Milliseconds 300',
    '}',
    'if ($target -eq [IntPtr]::Zero) { exit 0 }',
    `Start-Sleep -Milliseconds ${initialDelayMs}`,
    'function Send-Key([byte]$vk) {',
    '  $scan = [byte][W3AutoMenu]::MapVirtualKey($vk, 0)',
    '  [W3AutoMenu]::keybd_event($vk, $scan, 0, [UIntPtr]::Zero)',
    '  Start-Sleep -Milliseconds 90',
    '  [W3AutoMenu]::keybd_event($vk, $scan, 2, [UIntPtr]::Zero)',
    '}',
    '$shell = New-Object -ComObject WScript.Shell',
    'function Focus-Target {',
    '  for ($i = 0; $i -lt 5; $i++) {',
    '    if ([W3AutoMenu]::MakeTopmostForeground($target)) { return $true }',
    '    try { if ($targetPid -gt 0) { $shell.AppActivate([int]$targetPid) | Out-Null } } catch {}',
    '    Start-Sleep -Milliseconds 250',
    '  }',
    '  return [W3AutoMenu]::IsForeground($target)',
    '}',
    'Focus-Target | Out-Null',
    'Start-Sleep -Milliseconds 450',
    `Send-Key ${VK_L}`,
    `Start-Sleep -Milliseconds ${betweenDelayMs}`,
    '[W3AutoMenu]::KeepTopmost($target) | Out-Null',
    'Focus-Target | Out-Null',
    'Start-Sleep -Milliseconds 350',
    `Send-Key ${VK_C}`,
    'Start-Sleep -Milliseconds 900',
    '[W3AutoMenu]::ClearTopmost($target)',
    'exit 0',
  ].join('\r\n');
}

function buildEncodedCommand(opts) {
  return Buffer.from(buildAutoMenuScript(opts), 'utf16le').toString('base64');
}

function triggerWar3AutoCreateGame(opts) {
  try {
    const encoded = buildEncodedCommand(opts);
    const child = execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-EncodedCommand', encoded],
      { windowsHide: true, timeout: 36000 }, () => {});
    return { ok: true, pid: child && child.pid ? child.pid : 0 };
  } catch (e) {
    return { ok: false, error: e && e.message ? e.message : String(e) };
  }
}

module.exports = { VK_L, VK_C, buildAutoMenuScript, buildEncodedCommand, triggerWar3AutoCreateGame };