// 显蓝冲突检测：包装 managuard.exe（原生轮询进程，CPU 占用极低）
// 默认 detect 模式只检测并上报（由界面弹窗提醒用户）；开启「显蓝冲突检测」后传 kill 模式才会自动关闭旧版显蓝助手。
// 输出协议：
//   READY <guardPid>
//   DETECT <which> <pid>      which: 1=加加改键显蓝, 2=零度助手显蓝
//   KILL <which> <pid>
//   LEGACY <war3Pid> <module>
'use strict';

const { spawn } = require('child_process');

const LEGACY_PROC_NAMES = {
  1: '加加改键显蓝',
  2: '零度助手显蓝',
};

function parseGuardLine(line) {
  const s = String(line || '').trim();
  if (!s) return null;
  const parts = s.split(/\s+/);
  if (parts[0] === 'READY') return { type: 'ready', pid: parseInt(parts[1], 10) || 0 };
  if (parts[0] === 'DETECT' || parts[0] === 'KILL') {
    const which = parseInt(parts[1], 10) || 0;
    return {
      type: parts[0].toLowerCase(),
      which,
      name: LEGACY_PROC_NAMES[which] || '旧版显蓝',
      pid: parseInt(parts[2], 10) || 0,
    };
  }
  if (parts[0] === 'LEGACY') {
    return { type: 'legacy', pid: parseInt(parts[1], 10) || 0, module: parts[2] || '' };
  }
  return null;
}

function createManaGuard(exePath, opts) {
  opts = opts || {};
  const parentPid = opts.parentPid || process.pid;
  const killMode = opts.killMode === true;
  const onEvent = typeof opts.onEvent === 'function' ? opts.onEvent : () => {};
  const onError = typeof opts.onError === 'function' ? opts.onError : () => {};
  let child = null;

  function start() {
    if (child && child.exitCode === null && !child.killed) return true;
    try {
      const args = [String(parentPid)];
      if (killMode) args.push('kill');
      child = spawn(exePath, args, {
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
        detached: false,
      });
      let buf = '';
      const handleChunk = (chunk) => {
        buf += chunk.toString('utf8');
        let idx;
        while ((idx = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, idx);
          buf = buf.slice(idx + 1);
          const ev = parseGuardLine(line);
          if (ev) onEvent(ev);
        }
      };
      child.stdout.on('data', handleChunk);
      child.stderr.on('data', (d) => onError(String(d || '').trim()));
      child.on('error', (e) => onError(e.message || String(e)));
      child.on('exit', () => { child = null; });
      return true;
    } catch (e) {
      onError(e.message || String(e));
      child = null;
      return false;
    }
  }

  function stop() {
    const c = child;
    child = null;
    if (!c) return;
    try { c.kill(); } catch (e) {}
  }

  function isRunning() {
    return !!(child && child.exitCode === null && !child.killed);
  }

  return { start, stop, isRunning };
}

module.exports = { createManaGuard, parseGuardLine, LEGACY_PROC_NAMES };