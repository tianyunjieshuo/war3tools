// ===== 音乐播放器（V6.0.1 新增；V6.0.20 新增音乐目录分类） =====
let musicList = [];      // 当前音乐目录的展示列表：[{ name, path, builtin }]
let musicGroups = [{ id: 1, name: '默认', files: [] }]; // 音乐目录分组（最多 20 组）
let activeMusicGroupId = 1;
let musicBuiltinTrack = null; // 内置经典曲目（每个目录顶部固定显示，不参与分目录）
const MUSIC_MAX_GROUPS = 20;
let musicIndex = -1;
let musicMode = 'order';
let musicVolume = 80;
let musicAudio = null;
let musicAutoPlayed = false;  // 是否已自动播放过（首次点开音乐才自动播放一次）
let musicAutoPlayTimer = null;
let musicHotkeyState = { mod: 1, key: 77 }; // 游戏内暂停/继续音乐，默认 Alt+M

function cleanMusicGroupName(name) {
  return String(name == null ? '' : name).replace(/[\r\n\t]+/g, ' ').trim().slice(0, 24);
}
function sanitizeMusicFiles(files) {
  const out = [];
  const seen = new Set();
  for (const f of Array.isArray(files) ? files : []) {
    if (!f || typeof f.name !== 'string' || typeof f.path !== 'string') continue;
    const p = f.path.trim(), n = f.name.trim();
    if (!p || !n || seen.has(p)) continue;
    seen.add(p);
    out.push({ name: n, path: p });
  }
  return out;
}
function normalizeMusicGroups(groups, activeId, legacyFiles) {
  const list = [];
  const used = new Set();
  for (const g of Array.isArray(groups) ? groups : []) {
    if (list.length >= MUSIC_MAX_GROUPS) break;
    if (!g || typeof g !== 'object') continue;
    let id = Number(g.id);
    if (!Number.isInteger(id) || id < 1 || id > MUSIC_MAX_GROUPS || used.has(id)) {
      id = 1;
      while (id <= MUSIC_MAX_GROUPS && used.has(id)) id++;
    }
    if (id > MUSIC_MAX_GROUPS) break;
    used.add(id);
    list.push({ id, name: cleanMusicGroupName(g.name) || ('目录 ' + id), files: sanitizeMusicFiles(g.files) });
  }
  if (!list.length) list.push({ id: 1, name: '默认', files: sanitizeMusicFiles(legacyFiles) });
  let active = Number(activeId);
  if (!list.some((g) => g.id === active)) active = list[0].id;
  return { groups: list, activeMusicGroupId: active };
}
function getActiveMusicGroup() {
  return musicGroups.find((g) => g.id === activeMusicGroupId) || musicGroups[0] || null;
}

function fileUrl(p) {
  const s = String(p || '').replace(/\\/g, '/');
  return 'file:///' + s.split('/').map((seg, i) => (i === 0 ? seg : encodeURIComponent(seg))).join('/');
}
function fmtTime(sec) {
  if (!isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}
function loadCurrent() {
  if (musicIndex < 0 || musicIndex >= musicList.length) return;
  const item = musicList[musicIndex];
  musicAudio.src = fileUrl(item.path);
  musicAudio.play().catch(() => {});
  updateNowPlaying();
  renderMusicList();
}
function updateNowPlaying() {
  const el = $('musicNowPlaying');
  if (!el) return;
  if (musicIndex >= 0 && musicIndex < musicList.length) {
    el.textContent = window.__t('music.nowPlaying') + '：' + musicList[musicIndex].name;
  } else {
    el.textContent = '';  // 不显示「暂无音乐」
  }
}
function togglePlay() {
  if (musicList.length === 0) { showToast(window.__t('music.empty')); return; }
  if (musicIndex < 0) { musicIndex = 0; loadCurrent(); return; }
  if (musicAudio.paused) musicAudio.play().catch(() => {}); else musicAudio.pause();
}
// 首次点开音乐标签时，2 秒后自动播放第一首（仅一次，之后点开不再自动播放）
function maybeAutoPlayMusic() {
  if (musicAutoPlayed) return;         // 已自动播放过
  if (musicList.length === 0) return;  // 列表尚未加载或为空
  if (musicIndex >= 0) return;         // 已在播放，不打断
  musicAutoPlayed = true;              // 立即标记，防止重复触发
  api.setMusicAutoPlayed();            // 持久化（跨启动只自动播放一次）
  clearTimeout(musicAutoPlayTimer);
  musicAutoPlayTimer = setTimeout(() => {
    if (musicIndex < 0 && musicList.length > 0) {
      musicIndex = 0;
      loadCurrent();
    }
  }, 2000);
}
function playAt(idx) {
  if (musicList.length === 0) return;
  let next = idx;
  if (musicMode === 'random') {
    next = Math.floor(Math.random() * musicList.length);
    while (next === musicIndex && musicList.length > 1) next = Math.floor(Math.random() * musicList.length);
  } else {
    if (next < 0) next = musicList.length - 1;
    if (next >= musicList.length) next = 0;
  }
  musicIndex = next;
  loadCurrent();
}
function onMusicEnded() {
  if (musicMode === 'loop-one') {
    musicAudio.currentTime = 0;
    musicAudio.play().catch(() => {});
    return;
  }
  playAt(musicIndex + 1);
}
function highlightMusicMode() {
  document.querySelectorAll('.music-mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === musicMode));
}
function renderMusicGroupOptions() {
  const sel = $('musicGroupSelect');
  if (!sel) return;
  sel.innerHTML = '';
  musicGroups.forEach((g) => {
    const opt = document.createElement('option');
    opt.value = String(g.id);
    opt.textContent = g.name + '（' + ((g.files && g.files.length) || 0) + ' 首）';
    sel.appendChild(opt);
  });
  sel.value = String(activeMusicGroupId);
  const del = $('musicGroupDeleteBtn');
  if (del) del.disabled = musicGroups.length <= 1;
}
// 重新构建当前目录的展示列表（内置经典曲目固定在顶部；切目录时若正在播放的歌不在新目录则停止）
function rebuildMusicList(preservePath) {
  const prevPath = preservePath !== undefined
    ? preservePath
    : (musicIndex >= 0 && musicList[musicIndex] ? musicList[musicIndex].path : '');
  const wasPlaying = !!(musicAudio && !musicAudio.paused);
  musicList = [];
  if (musicBuiltinTrack) musicList.push({ name: musicBuiltinTrack.name, path: musicBuiltinTrack.path, builtin: true });
  const g = getActiveMusicGroup();
  (g ? g.files : []).forEach((f) => musicList.push({ name: f.name, path: f.path, builtin: false }));
  const idx = prevPath ? musicList.findIndex((m) => m.path === prevPath) : -1;
  if (idx >= 0) {
    musicIndex = idx;
  } else {
    if (wasPlaying && musicAudio) musicAudio.pause();
    musicIndex = -1;
  }
  renderMusicGroupOptions();
  renderMusicList();
  updateNowPlaying();
}
function renderMusicList() {
  const wrap = $('musicList');
  if (!wrap) return;
  wrap.innerHTML = '';
  if (musicList.length === 0) {
    wrap.innerHTML = '';  // 不显示「暂无音乐」
    return;
  }
  musicList.forEach((m, i) => {
    const row = document.createElement('div');
    row.className = 'music-item' + (i === musicIndex ? ' active' : '');
    row.dataset.index = i;
    row.draggable = !m.builtin;  // 内置经典曲目置顶不可拖，本地音乐可拖拽排序
    const handle = document.createElement('span');
    handle.className = 'music-item-handle';
    handle.textContent = m.builtin ? '' : '⠿';
    const nm = document.createElement('span');
    nm.className = 'music-item-name';
    nm.textContent = m.name;
    if (m.builtin) {
      const tag = document.createElement('span');
      tag.className = 'music-item-tag';
      tag.textContent = ' ★';
      nm.appendChild(tag);
    }
    const play = document.createElement('button');
    play.className = 'btn-mini';
    play.type = 'button';
    play.draggable = false;
    play.textContent = window.__t('music.play');
    play.addEventListener('click', () => { musicIndex = i; loadCurrent(); });
    row.appendChild(handle);
    row.appendChild(nm);
    row.appendChild(play);
    if (!m.builtin) {
      const del = document.createElement('button');
      del.className = 'btn-mini';
      del.type = 'button';
      del.draggable = false;
      del.textContent = window.__t('common.delete');
      del.addEventListener('click', () => {
        musicList.splice(i, 1);
        if (musicIndex === i) { musicAudio.pause(); musicIndex = -1; updateNowPlaying(); }
        else if (musicIndex > i) musicIndex--;
        renderMusicList();
        saveMusicState();
      });
      row.appendChild(del);
    }
    wrap.appendChild(row);
  });
}
function saveMusicState() {
  const g = getActiveMusicGroup();
  if (g) g.files = sanitizeMusicFiles(musicList.filter((m) => !m.builtin).map((m) => ({ name: m.name, path: m.path })));
  const groupsPayload = musicGroups.map((x) => ({
    id: x.id,
    name: x.name,
    files: (x.files || []).map((f) => ({ name: f.name, path: f.path })),
  }));
  api.saveMusicSettings({
    musicMode: musicMode,
    musicVolume: musicVolume,
    musicGroups: groupsPayload,
    activeMusicGroupId: activeMusicGroupId,
    musicFiles: g ? g.files.map((f) => ({ name: f.name, path: f.path })) : [],
  });
}
function togglePlayFromHotkey() {
  if (musicList.length === 0) { showToast(window.__t('music.empty')); return; }
  if (musicIndex < 0) { musicIndex = 0; loadCurrent(); return; }
  if (musicAudio.paused) {
    musicAudio.play().catch(() => {});
    showToast('音乐继续播放');
  } else {
    musicAudio.pause();
    showToast('音乐已暂停');
  }
}

async function initMusicHotkey() {
  try {
    const r = await api.getMusicHotkey();
    if (r && r.ok && r.hotkey) musicHotkeyState = { mod: r.hotkey.mod, key: r.hotkey.key };
  } catch (e) {}
  const btn = $('musicHotkeyBtn');
  const hint = $('musicHotkeyHint');
  const resetBtn = $('musicHotkeyResetBtn');
  const render = () => { if (btn) btn.textContent = hotkeyName(musicHotkeyState.mod, musicHotkeyState.key); };
  render();
  let capturing = false;
  if (btn) btn.addEventListener('click', () => {
    capturing = true;
    btn.textContent = '请按组合键…';
    if (hint) hint.textContent = '按下新的暂停/继续音乐快捷键（默认 Alt+M），Esc 取消';
  });
  document.addEventListener('keydown', async (e) => {
    if (!capturing) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.key === 'Escape') { capturing = false; render(); if (hint) hint.textContent = '已取消'; return; }
    if ([16, 17, 18, 91, 92].indexOf(e.keyCode) >= 0) return;
    const mod = (e.ctrlKey ? 2 : 0) | (e.altKey ? 1 : 0) | (e.shiftKey ? 4 : 0);
    const key = e.keyCode;
    if (mod === 0 && key < 112) {
      if (hint) hint.textContent = '请使用组合键（Ctrl/Alt/Shift+键）或功能键 F1-F12';
      return;
    }
    capturing = false;
    const conflict = describeHotkeyConflict(mod, key, 'music');
    if (conflict) { render(); if (hint) hint.textContent = conflict; return; }
    const prev = { ...musicHotkeyState };
    musicHotkeyState = { mod, key };
    render();
    try {
      const r = await api.setMusicHotkey({ mod, key });
      if (r && r.ok === false) {
        musicHotkeyState = prev; render();
        if (hint) hint.textContent = '⚠ ' + (r.error || '设置失败');
        return;
      }
      if (hint) hint.textContent = '已设置为 ' + hotkeyName(mod, key) + '，游戏内按此键暂停 / 继续音乐';
      showToast('音乐暂停快捷键已设为 ' + hotkeyName(mod, key));
    } catch (err) {
      musicHotkeyState = prev; render();
      if (hint) hint.textContent = '设置失败';
    }
  });
  if (resetBtn) resetBtn.addEventListener('click', async () => {
    capturing = false;
    musicHotkeyState = { mod: 1, key: 77 };
    render();
    try {
      const r = await api.setMusicHotkey({ mod: 1, key: 77 });
      if (r && r.ok === false) { if (hint) hint.textContent = '⚠ ' + (r.error || '恢复失败'); return; }
      if (hint) hint.textContent = '已恢复默认 Alt+M，游戏内按 Alt+M 暂停 / 继续音乐';
      showToast('已恢复默认音乐暂停快捷键 Alt+M');
    } catch (err) { if (hint) hint.textContent = '恢复失败'; }
  });
}

function initMusic() {
  musicAudio = new Audio();
  musicAudio.volume = (musicVolume || 80) / 100;

  api.getAppInfo().then((info) => {
    if (!info) return;
    musicMode = info.musicMode || 'order';
    musicVolume = (info.musicVolume != null) ? info.musicVolume : 80;
    musicAutoPlayed = !!info.musicAutoPlayed;
    musicAudio.volume = musicVolume / 100;
    const vol = $('musicVolume');
    if (vol) vol.value = musicVolume;
    musicBuiltinTrack = info.builtinMusic
      ? { name: window.__t('music.undead'), path: info.builtinMusic }
      : null;
    const mg = normalizeMusicGroups(info.musicGroups, info.activeMusicGroupId, info.musicFiles);
    musicGroups = mg.groups;
    activeMusicGroupId = mg.activeMusicGroupId;
    musicList = [];
    musicIndex = -1;
    rebuildMusicList('');
    highlightMusicMode();
    renderMusicList();
    updateNowPlaying();
    // 若用户已提前切到音乐标签（列表加载慢时），补触发首次自动播放
    const musicPanel = $('tab-music');
    if (musicPanel && musicPanel.classList.contains('active')) maybeAutoPlayMusic();
  });

  // ---- 音乐目录（分类）：新建 / 重命名 / 删除 / 切换（最多 20 组，逻辑同改键游戏目录）----
  const groupSel = $('musicGroupSelect');
  if (groupSel) groupSel.addEventListener('change', () => {
    const id = Number(groupSel.value);
    if (!musicGroups.some((g) => g.id === id)) return;
    const curPath = (musicIndex >= 0 && musicList[musicIndex]) ? musicList[musicIndex].path : '';
    activeMusicGroupId = id;
    rebuildMusicList(curPath);
    saveMusicState();
    const g = getActiveMusicGroup();
    showToast('已切换音乐目录：' + (g ? g.name : id));
  });

  const mgModal = $('musicGroupNameModal');
  const mgInput = $('musicGroupNameInput');
  const mgTitle = $('musicGroupNameModalTitle');
  const mgConfirm = $('musicGroupNameConfirmBtn');
  let mgModalMode = 'new';
  const closeMgModal = () => { if (mgModal) mgModal.style.display = 'none'; };
  const openMgModal = (mode) => {
    if (!mgModal || !mgInput) return;
    mgModalMode = mode;
    const g = getActiveMusicGroup();
    if (mode === 'rename') {
      if (!g) return;
      if (mgTitle) mgTitle.textContent = '重命名音乐目录';
      if (mgConfirm) mgConfirm.textContent = '确定重命名';
      mgInput.value = g.name || '';
    } else {
      if (musicGroups.length >= MUSIC_MAX_GROUPS) { showToast('最多只能新建 20 个音乐目录'); return; }
      if (mgTitle) mgTitle.textContent = '新建音乐目录';
      if (mgConfirm) mgConfirm.textContent = '确定新建';
      mgInput.value = '';
      mgInput.placeholder = '例如：战斗音乐、怀旧经典、直播背景';
    }
    mgModal.style.display = 'flex';
    mgInput.focus();
    mgInput.select();
  };
  const mgAddBtn = $('musicGroupAddBtn');
  if (mgAddBtn) mgAddBtn.addEventListener('click', () => openMgModal('new'));
  const mgRenameBtn = $('musicGroupRenameBtn');
  if (mgRenameBtn) mgRenameBtn.addEventListener('click', () => openMgModal('rename'));
  const mgCancelBtn = $('musicGroupNameCancelBtn');
  if (mgCancelBtn) mgCancelBtn.addEventListener('click', closeMgModal);
  if (mgConfirm) mgConfirm.addEventListener('click', () => {
    if (!mgInput) return;
    const name = cleanMusicGroupName(mgInput.value);
    if (!name) { showToast('音乐目录名不能为空'); return; }
    if (mgModalMode === 'rename') {
      const g = getActiveMusicGroup();
      if (!g) return closeMgModal();
      closeMgModal();
      if (g.name === name) return;
      g.name = name;
      renderMusicGroupOptions();
      saveMusicState();
      showToast('音乐目录已重命名为：' + name);
    } else {
      if (musicGroups.length >= MUSIC_MAX_GROUPS) { closeMgModal(); showToast('最多只能新建 20 个音乐目录'); return; }
      let nextId = 1;
      while (musicGroups.some((g) => g.id === nextId) && nextId <= MUSIC_MAX_GROUPS) nextId++;
      if (nextId > MUSIC_MAX_GROUPS) { closeMgModal(); showToast('最多只能新建 20 个音乐目录'); return; }
      closeMgModal();
      musicGroups.push({ id: nextId, name, files: [] });
      activeMusicGroupId = nextId;
      rebuildMusicList('');
      saveMusicState();
      showToast('已新建音乐目录：' + name);
    }
  });
  if (mgInput) mgInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && mgConfirm) mgConfirm.click();
    if (e.key === 'Escape') closeMgModal();
  });
  const mgDelBtn = $('musicGroupDeleteBtn');
  if (mgDelBtn) mgDelBtn.addEventListener('click', async () => {
    const g = getActiveMusicGroup();
    if (!g) return;
    if (musicGroups.length <= 1) { showToast('至少保留一个音乐目录'); return; }
    try {
      const ok = await api.confirmDialog('确定删除音乐目录「' + g.name + '」吗？\n该目录里的本地音乐列表会一起移除（不会删除电脑上的音乐文件），其它音乐目录不受影响。');
      if (!ok || !ok.ok) return;
    } catch (e) { return; }
    musicGroups = musicGroups.filter((x) => x.id !== g.id);
    if (!musicGroups.some((x) => x.id === activeMusicGroupId)) activeMusicGroupId = musicGroups[0].id;
    rebuildMusicList('');
    saveMusicState();
    showToast('已删除音乐目录：' + g.name);
  });

  const modeGroup = $('musicModeGroup');
  if (modeGroup) modeGroup.querySelectorAll('.music-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      musicMode = btn.dataset.mode;
      highlightMusicMode();
      saveMusicState();
    });
  });

  const loadBtn = $('musicLoadBtn');
  if (loadBtn) loadBtn.addEventListener('click', async () => {
    const r = await api.chooseMusic();
    if (r && r.ok && r.files && r.files.length) {
      let added = 0;
      r.files.forEach((f) => {
        if (!musicList.some((m) => m.path === f.path)) {
          musicList.push({ name: f.name, path: f.path, builtin: false });
          added++;
        }
      });
      if (!added) { showToast('这些音乐已在当前目录中'); return; }
      renderMusicList();
      saveMusicState();
      if (musicIndex < 0) { musicIndex = 0; loadCurrent(); }
      showToast('+' + added + ' 🎵 已加入当前音乐目录');
    }
  });

  const playBtn = $('musicPlayBtn');
  if (playBtn) playBtn.addEventListener('click', togglePlay);
  const prevBtn = $('musicPrevBtn');
  if (prevBtn) prevBtn.addEventListener('click', () => playAt(musicIndex - 1));
  const nextBtn = $('musicNextBtn');
  if (nextBtn) nextBtn.addEventListener('click', () => playAt(musicIndex + 1));

  // 音乐列表拖拽排序（事件委托：本地音乐可拖，内置经典曲目置顶不可拖/不可作为落点）
  let dragIdx = -1;
  const mlist = $('musicList');
  if (mlist) {
    mlist.addEventListener('dragstart', (e) => {
      const item = e.target.closest('.music-item');
      if (!item || item.draggable === false) return;
      dragIdx = parseInt(item.dataset.index, 10);
      item.classList.add('dragging');
      try {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(dragIdx));
      } catch (err) {}
    });
    mlist.addEventListener('dragend', () => {
      dragIdx = -1;
      mlist.querySelectorAll('.music-item').forEach((el) => el.classList.remove('dragging', 'drag-over'));
    });
    mlist.addEventListener('dragover', (e) => {
      const item = e.target.closest('.music-item');
      if (!item || dragIdx < 0 || item.draggable === false) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      mlist.querySelectorAll('.music-item.drag-over').forEach((el) => el.classList.remove('drag-over'));
      item.classList.add('drag-over');
    });
    mlist.addEventListener('drop', (e) => {
      const item = e.target.closest('.music-item');
      if (!item || dragIdx < 0 || item.draggable === false) return;
      e.preventDefault();
      const toIdx = parseInt(item.dataset.index, 10);
      mlist.querySelectorAll('.music-item.drag-over').forEach((el) => el.classList.remove('drag-over'));
      if (dragIdx === toIdx || isNaN(toIdx)) return;
      const moved = musicList.splice(dragIdx, 1)[0];
      musicList.splice(toIdx, 0, moved);
      // 修正当前播放项索引
      if (musicIndex === dragIdx) musicIndex = toIdx;
      else if (dragIdx < musicIndex && toIdx >= musicIndex) musicIndex--;
      else if (dragIdx > musicIndex && toIdx <= musicIndex) musicIndex++;
      renderMusicList();
      saveMusicState();
    });
  }

  const seek = $('musicSeek');
  if (seek) seek.addEventListener('input', () => { if (musicAudio.duration) musicAudio.currentTime = (seek.value / 100) * musicAudio.duration; });

  const vol = $('musicVolume');
  if (vol) vol.addEventListener('input', () => {
    musicVolume = parseInt(vol.value, 10) || 0;
    musicAudio.volume = musicVolume / 100;
    saveMusicState();
  });

  musicAudio.addEventListener('timeupdate', () => {
    if (musicAudio.duration) {
      const seekEl = $('musicSeek');
      const curEl = $('musicCurTime');
      if (seekEl) seekEl.value = (musicAudio.currentTime / musicAudio.duration) * 100;
      if (curEl) curEl.textContent = fmtTime(musicAudio.currentTime);
    }
  });
  musicAudio.addEventListener('loadedmetadata', () => {
    const totalEl = $('musicTotalTime');
    if (totalEl) totalEl.textContent = fmtTime(musicAudio.duration || 0);
  });
  musicAudio.addEventListener('ended', onMusicEnded);
  musicAudio.addEventListener('play', () => { const b = $('musicPlayBtn'); if (b) b.textContent = window.__t('music.pause'); if (api.reportActivity) api.reportActivity('music', true); });
  musicAudio.addEventListener('pause', () => { const b = $('musicPlayBtn'); if (b) b.textContent = window.__t('music.play'); if (api.reportActivity) api.reportActivity('music', false); });
  musicAudio.addEventListener('ended', () => { if (api.reportActivity) api.reportActivity('music', false); });
  musicAudio.addEventListener('error', () => { if (api.reportActivity) api.reportActivity('music', false); });

  // 游戏内热键暂停 / 继续音乐（后台程序写令牌文件 -> 主进程通知）
  if (api.onMusicHotkey) api.onMusicHotkey(() => togglePlayFromHotkey());
  initMusicHotkey();

  // 汽水音乐宣传语：启动 30 秒后自动隐藏，并显示「查看宣传」入口（点击可重新查看）
  const promoEl = $('musicPromo');
  const promoToggle = $('musicPromoToggle');
  setTimeout(() => {
    if (promoEl) promoEl.style.display = 'none';
    if (promoToggle) promoToggle.style.display = 'inline-flex';
  }, 30000);
  if (promoToggle) {
    promoToggle.addEventListener('click', () => {
      if (promoEl) promoEl.style.display = 'block';
      promoToggle.style.display = 'none';
    });
  }
}