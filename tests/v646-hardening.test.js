const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const { canonicalDigest, ENFORCED, verifyStartup } = require('../src/lib/runtime-seal');
const { patchAsarSeal, canonicalRuntimeHash, findSlot, MAGIC, TRAIL } = require('../tools/patch_asar_seal.cjs');

test('V6.0.56 自研壳升级为纯 JS ChaCha20 + HMAC-SHA256 认证 + 模块路径绑定 + 分片密钥 + 运行期清单', () => {
  const harden = read('tools/harden_app.mjs');
  assert.ok(harden.includes('function chachaBlock(key, counter, nonce)'));
  assert.ok(harden.includes("createHmac('sha256'"));
  assert.ok(harden.includes('timingSafeEqual'));
  assert.ok(!harden.includes('createCipheriv'));
  assert.ok(!harden.includes('aes-256-gcm'));
  assert.ok(harden.includes('/*__W3_RUNTIME_HASHES__*/{}'));
  assert.ok(harden.includes('/*__W3_SEAL_ENFORCED__*/false'));
  assert.ok(harden.includes('const __SH=['));
  assert.ok(harden.includes('const __MK=['));
  assert.ok(harden.includes('selfDefending: heavy'));
  assert.ok(harden.includes('for (let s = 0; s < 4; s++)'));
  // 分片必须是 master ^ mask，引导器再用 __SH ^ __MK 还原 master；写成原样拷贝会导致解密全部失败
  assert.ok(harden.includes('shard[i] = master[s * 8 + i] ^ mask[i]'));
});

test('V6.0.56 运行时组件清单校验：开发态放行、规范化哈希忽略 asar 摘要槽', () => {
  assert.equal(ENFORCED, false);
  assert.deepEqual(verifyStartup(''), { ok: true, enforced: false });
  const buf = Buffer.alloc(128);
  MAGIC.copy(buf, 16);
  TRAIL.copy(buf, 80);
  buf.fill(0x11, 32, 64); // 槽内摘要
  const zeroed = Buffer.from(buf);
  zeroed.fill(0, 32, 64);
  const expect = crypto.createHash('sha256').update(zeroed).digest('hex');
  assert.equal(canonicalDigest(buf), expect);

  // 合成带 asar 摘要槽的 PE 模板：回填 asar 摘要前后规范化哈希必须一致
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w3-asar-seal-'));
  try {
    const exeCopy = path.join(tmp, 'tianguangyunying4.exe');
    const fakeAsar = path.join(tmp, 'app.asar');
    fs.writeFileSync(fakeAsar, Buffer.from('fake-asar-payload-2026'));
    const fakeExe = Buffer.alloc(640, 0x33);
    fakeExe[0] = 0x4d; fakeExe[1] = 0x5a;
    MAGIC.copy(fakeExe, 128);
    TRAIL.copy(fakeExe, 128 + 64);
    fs.writeFileSync(exeCopy, fakeExe);
    const before = canonicalRuntimeHash(exeCopy);
    const res = patchAsarSeal(fakeAsar, [exeCopy], { silent: true });
    const after = canonicalRuntimeHash(exeCopy);
    assert.equal(before.toString('hex'), after.toString('hex'));
    const patched = fs.readFileSync(exeCopy);
    const slot = findSlot(patched);
    assert.ok(slot >= 0);
    assert.equal(patched.subarray(slot + 16, slot + 48).toString('hex'), res.digest);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('V6.0.56 原生壳：XOR 字符串、API 钩子检测、全线程硬件断点、注入模块检测与 app.asar 摘要绑定', () => {
  const shield = read('src/csrc/w3shield.c');
  const strHeader = read('src/csrc/w3shield_str.h');
  assert.ok(shield.includes('w3shield_str.h'));
  assert.ok(shield.includes('W3S_DECODE_NTDLL'));
  assert.ok(shield.includes('W3S_DECODE_NTQIP'));
  assert.ok(shield.includes('W3S_DECODE_BADPROC_AT'));
  assert.ok(!shield.includes('"ntdll.dll"'));
  assert.ok(!shield.includes('"NtQueryInformationProcess"'));
  assert.ok(!shield.includes('L"x64dbg.exe"'));
  assert.ok(!strHeader.includes('NtQueryInformationProcess'));
  assert.ok(!strHeader.includes('x64dbg.exe'));
  assert.ok(shield.includes('static int api_hook_probe(void)'));
  assert.ok(shield.includes('static int all_threads_hw_bp_probe(void)'));
  assert.ok(shield.includes('static int process_has_bad_module(DWORD pid)'));
  assert.ok(shield.includes('void Protect_VerifyAppAsar(const unsigned char* slot)'));
  assert.ok(shield.includes('Prot_CheckAppAsar(g_asarSlot)'));
  assert.ok(shield.includes('(cycle & 3u) == 0u && all_threads_hw_bp_probe()'));

  const integr = read('src/csrc/w3shield_integrity.c');
  assert.ok(integr.includes('static uint64_t fnv1a64'));
  assert.ok(integr.includes('14695981039346656037ULL'));
  assert.ok(integr.includes('wantFnv[i] = expected[36 + i]'));
  assert.ok(integr.includes('int Prot_CheckAppAsar(const unsigned char* slot)'));
  assert.ok(integr.includes('w3_sha256_update(&ctx, buf, got)'));
  assert.ok(integr.includes('..\\\\app.asar'));

  const cryptoC = read('src/csrc/w3shield_crypto.c');
  assert.ok(cryptoC.includes('void w3_sha256_init'));
  assert.ok(cryptoC.includes('void w3_sha256_update'));
  assert.ok(cryptoC.includes('void w3_sha256_final'));

  for (const f of ['src/csrc/war3key.c', 'src/csrc/war3timer.c', 'src/csrc/war3ally.c', 'src/csrc/vmguard.c']) {
    const s = read(f);
    assert.ok(s.includes('g_asarSeal[80]'), f + ' 缺少 asar 摘要槽');
    assert.ok(s.includes('Prot_CheckAppAsar') || s.includes('Protect_VerifyAppAsar'), f + ' 未调用 asar 校验');
  }
  assert.ok(read('src/csrc/vmguard.c').includes('SEAL_TAMPER'));
});

test('V6.0.56 构建工具：双摘要回填、asar 摘要回填、主进程整合与组件守护', () => {
  const patcher = read('tools/patch_pe_hash.mjs');
  assert.ok(patcher.includes('0x100000001b3n'));
  assert.ok(patcher.includes('writeBigUInt64LE(fnv, slot + 52)'));
  const afterPack = read('tools/after_pack.cjs');
  assert.ok(afterPack.includes('patchAsarSeal(asarPath, targets)'));
  assert.ok(afterPack.includes('tianguangyunying4.exe'));
  const build = read('tools/build_hardened.ps1');
  assert.ok(build.includes("'w3shield_str.h'"));
  assert.ok(build.includes('vmguard.exe vmguard.c w3shield_integrity.c w3shield_crypto.c'));
  assert.ok(build.includes("'patch_asar_seal.cjs'"));

  const main = read('src/main.js');
  assert.ok(main.includes('runtimeSeal.verifyStartup'));
  assert.ok(main.includes('runtimeSeal.verifyFile'));
  assert.ok(main.includes('function isTamperExitCode(code)'));
  assert.ok(main.includes('function scheduleKeyAgentRestart()'));
  assert.ok(main.includes('function scheduleTimerRestart()'));
  assert.ok(main.includes("out.indexOf('SEAL_TAMPER') >= 0"));
  assert.ok(main.includes('exitMissingCore(sealCheck.file)'));
});

test('V6.0.56 版本号、更新日志与界面徽标统一', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.93');
  assert.equal(JSON.parse(read('package-lock.json')).version, '6.0.93');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.93');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.93'));
  const cl = read('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.93（当前版本）'));
  assert.ok(!cl.includes('V6.0.45（当前版本）'));
  assert.ok(!cl.includes('V6.0.93（当前版本）\n\nV6.0.56'));
  for (const w of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏']) {
    assert.ok(!cl.includes(w), '更新日志不应出现禁用词：' + w);
  }
});

