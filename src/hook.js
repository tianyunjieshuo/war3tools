// War3Tools 显蓝 - 进程检测模块（异步版）
// 两级检测，最大化降低 CPU 占用（对标零度助手 0.1% 的思路）：
//   1) tasklist 轻量快速探测（原生命令 ~20ms，不启动 PowerShell）：
//      魔兽没运行时只跑这一层——绝大多数时间用户没开游戏，CPU 几乎为 0。
//   2) 仅当 tasklist 发现 war3 进程时，才启动 PowerShell 拿 PID/Path/标题/线程（用于注入）。
//      且 PowerShell 结果缓存 30 秒：PID 集合不变（游戏持续运行）时直接复用，不再重复启动 powershell。
// 注意：不要改用 wmic——部分环境被安全策略拦截或已被微软移除，会导致检测失败。

const { execFile, execSync } = require('child_process');

const PS_NAMES = ['war3', 'frozen throne', 'warcraft iii', 'warcraftiii', 'war3x'];

// PowerShell 结果缓存
let lastPsResult = null;   // 上次 PowerShell 详细结果
let lastRawPids = '';      // 上次 tasklist 得到的 PID 集合（排序 join）
let lastPsAt = 0;          // 上次 PowerShell 刷新时间
const PS_CACHE_MS = 30000; // PID 不变时复用缓存 30 秒

// 轻量：用 tasklist 拿 war3 进程 PID 集合（排序 join；无进程返回 ''）
function tasklistWar3Pids() {
  return new Promise((resolve) => {
    // 先只查最常见的 War3.exe（/FI 过滤，输出少、快，~100ms）
    execFile(
      'tasklist',
      ['/FI', 'IMAGENAME eq War3.exe', '/FO', 'CSV', '/NH'],
      { windowsHide: true, timeout: 3000 },
      (err, stdout) => {
        const out = String(stdout || '');
        if (!err && out.toLowerCase().includes('"war3.exe"')) {
          const pids = [];
          for (const line of out.split('\n')) {
            const parts = line.replace(/"/g, '').split(',');
            const pid = parseInt(parts[1], 10);
            if (pid > 0) pids.push(pid);
          }
          return resolve(pids.sort((a, b) => a - b).join(','));
        }
        // 兜底：全量查询（其他可能的进程名，罕见场景）
        execFile(
          'tasklist',
          ['/FO', 'CSV', '/NH'],
          { windowsHide: true, timeout: 3000, maxBuffer: 4 * 1024 * 1024 },
          (err2, stdout2) => {
            if (err2) return resolve('');
            const targets = PS_NAMES.map((n) => n + '.exe');
            const pids = [];
            for (const line of String(stdout2 || '').split('\n')) {
              const parts = line.replace(/"/g, '').split(',');
              const name = (parts[0] || '').trim().toLowerCase();
              const pid = parseInt(parts[1], 10);
              if (targets.includes(name) && pid > 0) pids.push(pid);
            }
            resolve(pids.sort((a, b) => a - b).join(','));
          }
        );
      }
    );
  });
}

// PowerShell 取详细信息（仅在有 war3 进程且需要刷新时调用）
function detectWar3Powershell() {
  return new Promise((resolve) => {
    const filter = PS_NAMES.map((n) => `$_.ProcessName -eq '${n}'`).join(' -or ');
    const script = [
      // 强制 UTF-8 输出：Windows PowerShell 管道默认按系统 ANSI（GBK）输出，Node 按 UTF-8 解码，
      // 路径里含中文（如「魔兽争霸3冰封王座(原版)」）会变成乱码，导致后续识别版本/写入/注入全部失效。
      '[Console]::OutputEncoding=[System.Text.Encoding]::UTF8;',
      "$ErrorActionPreference='SilentlyContinue';",
      `@(Get-Process | Where-Object { ${filter} } |`,
      "Select-Object Id,ProcessName,Path,MainWindowTitle,@{N='TC';E={$_.Threads.Count}},@{N='ST';E={$_.StartTime.ToUniversalTime().ToString('o')}}) |",
      'ConvertTo-Json -Compress',
    ].join(' ');
    execFile(
      'powershell',
      ['-NoProfile', '-NonInteractive', '-Command', script],
      { windowsHide: true, timeout: 8000, maxBuffer: 1024 * 1024 },
      (err, stdout) => {
        if (err) return resolve([]);
        try {
          const raw = JSON.parse((stdout || '').trim() || '[]');
          const arr = Array.isArray(raw) ? raw : [raw];
          const out = [];
          for (const p of arr) {
            if (!p || !p.Id) continue;
            const threads = p.TC || 0;
            const pPath = p.Path || '';
            const title = p.MainWindowTitle || '';
            // 过滤僵死/残留进程：无窗口标题 且 线程数<=0 的进程一律视为僵尸，不算"运行中"。
            if (!title && threads <= 0) continue;
            out.push({
              name: (p.ProcessName || 'war3') + '.exe',
              pid: p.Id,
              path: pPath,
              title,
              threads,
              startTime: p.ST || '',
            });
          }
          resolve(out);
        } catch (e) {
          resolve([]);
        }
      }
    );
  });
}

// 对外：两级检测
async function detectWar3Async() {
  const rawPids = await tasklistWar3Pids();
  if (!rawPids) { lastPsResult = null; lastRawPids = ''; return []; }
  const now = Date.now();
  // PID 集合未变且缓存未过期：直接复用，不启动 PowerShell
  if (lastPsResult && lastRawPids === rawPids && now - lastPsAt < PS_CACHE_MS) {
    return lastPsResult;
  }
  const list = await detectWar3Powershell();
  if (list.length > 0) {
    lastPsResult = list;
    lastRawPids = rawPids;
    lastPsAt = now;
  } else {
    // PowerShell 偶发失败：不缓存空结果，下一轮重试
    lastPsResult = null;
    lastRawPids = '';
  }
  return list;
}

// 同步快速检测（tasklist，仅用于极少数 requires 同步的场景）
function detectWar3Quick() {
  try {
    const out = execSync('tasklist /FO CSV /NH', { encoding: 'utf8', windowsHide: true, timeout: 3000 });
    const lines = out.split('\n').map((l) => l.replace(/"/g, ''));
    const targets = PS_NAMES.map((n) => n + '.exe');
    for (const line of lines) {
      const parts = line.split(',');
      const name = (parts[0] || '').trim().toLowerCase();
      const pid = parseInt(parts[1], 10);
      if (targets.includes(name) && pid > 0) return { name, pid, path: '' };
    }
  } catch (e) {}
  return null;
}

module.exports = {
  detectWar3Async,
  detectWar3Quick,
};
