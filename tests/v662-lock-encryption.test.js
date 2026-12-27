const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const C = () => read('src/csrc/war3ally.c');

test('V6.0.93 side.lock 改为 ChaCha20 密文 + SHA-256 标签', () => {
  const c = C();
  assert.ok(c.includes('#include "w3shield_crypto.h"'), '必须复用工程内的 ChaCha20/SHA-256 实现');
  assert.ok(c.includes('#define LOCK_FILE_LEN 60'), '文件定长 60 字节：nonce12 + 密文32 + 标签16');
  assert.ok(c.includes('#define LOCK_PT_LEN   32'), '明文固定 32 字节');
  assert.ok(c.includes('w3_chacha20_xor(out + 12, LOCK_PT_LEN, key, out, 1)'), '写盘前必须原地加密');
  assert.ok(c.includes('w3_sha256(mac, sizeof(mac), out)'), '标签必须用 SHA-256');
  assert.ok(c.includes('kLockKeyEnc') && c.includes('kLockKeyMask'), '密钥必须用掩码保存，不能以明文常量出现');
  assert.ok(c.includes('lock_key(key)'), '运行时才还原真钥');
  assert.ok(c.includes('lock_wipe('), '用完的密钥/明文必须擦掉');
  assert.ok(c.includes('FILE_ATTRIBUTE_HIDDEN'), '锁定文件应带隐藏属性');
});

test('V6.0.93 side.lock 不再有明文格式，读不对就作废', () => {
  const c = C();
  assert.ok(!c.includes('"%lu %d %lu\\n"'), '旧的明文写盘格式必须删除');
  assert.ok(!c.includes('sscanf(buf, "%lu %d %lu"'), '旧的明文解析必须删除');
  assert.ok(c.includes('if (!lock_open(blob, (size_t)got, &fp, &fs, &fo, &fts))'), '读盘必须先验标签再解密');
  assert.ok(c.includes('if (fp != (uint32_t)pid) return 0;'), '进程号不符仍要作废');
  const start = c.lastIndexOf('static int side_lock_load');
  const loadSeg = c.slice(start, start + 2400);
  assert.ok(loadSeg.includes('lock_wipe(blob'), '读到的密文缓冲用后要擦');
});

test('V6.0.93 组件带 --locktest 自检入口', () => {
  const c = C();
  assert.ok(c.includes('wcsstr(cmd, L"--locktest")'), '缺少自检入口');
  const seg = c.slice(c.indexOf('--locktest'), c.indexOf('--locktest') + 1200);
  assert.ok(seg.includes('lock_seal('), '自检要真的加密一次');
  assert.ok(seg.includes('lock_open('), '自检要真的解回来');
  assert.ok(seg.includes('tamperRejected'), '自检要验证篡改被拒');
  assert.ok(c.includes('agent %ls start'), '起始横幅保留');
  assert.ok(c.includes('#define APP_VER   L"6.0.100"'), '组件版本号跟着升级');
});

test('V6.0.93 版本号与日志', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.100');
  assert.equal(JSON.parse(read('package-lock.json')).version, '6.0.100');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.100');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.100'));
  const cl = read('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.3'));
  assert.ok(!cl.includes('ChaCha20'), '更新日志不应写出加密算法名');
  assert.equal((cl.match(/（当前版本）/g) || []).length, 0, '不再标记当前版本');
  for (const w of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏', '计费', '购买']) {
    assert.ok(!cl.includes(w), 'CHANGELOG 不应包含：' + w);
  }
});

