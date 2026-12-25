// 全局界面翻译兜底层：对未标注 data-i18n 的静态/动态中文文案按词条自动翻译
// 支持 zh-CN / zh-TW / en / ru，并通过 MutationObserver 覆盖运行期动态生成的界面
(function () {
  var HAS_ZH = /[\u4e00-\u9fff]/;
  var ATTRS = ['placeholder', 'title', 'aria-label'];
  var mapsCache = {};
  var patterns = [
    { re: /^方案\s*(\d+)\s*·\s*自定义\s*(\d+)$/, en: 'Scheme $1 · Custom $2', ru: 'Схема $1 · Своя $2' },
    { re: /^活跃\s*(\d+)\s*\/\s*(\d+)\s*天\s*·\s*还差\s*(\d+)\s*天$/, en: 'Active $1 / $2 days · $3 days left', ru: 'Активность $1 / $2 дн. · осталось $3 дн.' },
    { re: /^累计活跃\s*(\d+)\s*天\s*·\s*连续\s*(\d+)\s*天$/, en: 'Active $1 days · Streak $2 days', ru: 'Активность $1 дн. · серия $2 дн.' },
    { re: /^累计活跃满\s*(\d+)\s*个月（(\d+)\s*天）$/, en: 'Active for $1 month(s) ($2 days)', ru: 'Активность $1 мес. ($2 дн.)' },
    { re: /^累计活跃满\s*(\d+)\s*年（(\d+)\s*天）$/, en: 'Active for $1 year(s) ($2 days)', ru: 'Активность $1 год(а) ($2 дн.)' },
    { re: /^(\d+)\s*个月\s*·\s*功勋加成\s*\+(\d+)%$/, en: '$1 month · Merit bonus +$2%', ru: '$1 мес. · Бонус заслуг +$2%' },
    { re: /^(\d+)\s*年\s*·\s*功勋加成\s*\+(\d+)%$/, en: '$1 year · Merit bonus +$2%', ru: '$1 год · Бонус заслуг +$2%' },
    { re: /^自动搜索（(\d+)s）$/, en: 'Auto search (${1}s)', ru: 'Автопоиск (${1}с)' },
    { re: /^等级进度\s*(\d+)\s*\/\s*(\d+)\s*功勋（下一等级\s*(.+?)\s*\+(\d+)%）$/, en: 'Level progress $1 / $2 merit (next: $3 +$4%)', ru: 'Прогресс уровня $1 / $2 заслуг (далее: $3 +$4%)' },
    { re: /^最近\s*(\d+)\s*天消耗历史（共\s*(\d+)\s*天有记录\s*·\s*最多保留\s*(\d+)\s*天）$/, en: 'Usage history (last $1 days, $2 recorded, kept up to $3 days)', ru: 'История за $1 дн. (записей: $2 дн., хранение до $3 дн.)' },
    { re: /^最近\s*(\d+)\s*天消耗历史$/, en: 'Usage history (last $1 days)', ru: 'История за $1 дн.' },
    { re: /^累计完成\s*(\d+)\s*个每日挑战$/, en: 'Complete $1 daily challenges in total', ru: 'Выполнено $1 ежедневных испытаний' },
    { re: /^累计\s*(\d+)\s*天完成全部每日挑战$/, en: 'Complete all daily challenges on $1 days', ru: 'Все ежедневные испытания за $1 дн.' },
    { re: /^累计完成\s*(\d+)\s*天全部每日挑战$/, en: 'Complete all daily challenges on $1 day(s)', ru: 'Все ежедневные испытания за $1 дн.' },
    { re: /^累计获得\s*(\d+)\s*功勋值$/, en: 'Earn $1 merit points in total', ru: 'Получено $1 очков заслуг' },
    { re: /^⚠ 冲突：(.+?) 已被「(.+?)」占用，请换一个组合键$/, en: '⚠ Conflict: $1 is already used by "$2". Please choose another key combination.', ru: '⚠ Конфликт: $1 уже используется «$2». Выберите другое сочетание клавиш.' },
    { re: /^快捷键 (.+?) 已被「(.+?)」占用，请换一个$/, en: 'Hotkey $1 is already used by "$2". Please choose another.', ru: 'Клавиша $1 уже используется «$2». Выберите другое сочетание.' }
  ];
  function getLang() { return window.__lang || 'zh-CN'; }
  function buildMaps() {
    var zh = (window.I18N && window.I18N['zh-CN']) || {};
    ['en', 'ru'].forEach(function (lang) {
      var dict = (window.I18N && window.I18N[lang]) || {};
      var exact = {};
      Object.keys(zh).forEach(function (k) {
        var a = zh[k], b = dict[k];
        if (typeof a === 'string' && typeof b === 'string' && a !== b && HAS_ZH.test(a) && a.indexOf('{') < 0) exact[a] = b;
      });
      var sub = [];
      if (window.__I18N_PAIRS) {
        Object.keys(window.__I18N_PAIRS).forEach(function (src) {
          var pair = window.__I18N_PAIRS[src];
          if (pair && pair[lang === 'en' ? 0 : 1]) {
            exact[src] = pair[lang === 'en' ? 0 : 1];
            sub.push([src, pair[lang === 'en' ? 0 : 1]]);
          }
        });
      }
      mapsCache['__exact_' + lang] = exact;
      mapsCache[lang] = sub.sort(function (a, b) { return b[0].length - a[0].length; });
    });
  }
  function translateRaw(text, lang) {
    if (!text || typeof text !== 'string') return text;
    if (lang === 'zh-CN' || !HAS_ZH.test(text)) return text;
    if (lang === 'zh-TW') {
      var cmap = window.__S2T_CHARS || {};
      var outTw = '';
      for (var i = 0; i < text.length; i++) { var ch = text[i]; outTw += cmap[ch] || ch; }
      return outTw;
    }
    if (!mapsCache[lang]) buildMaps();
    var lead = text.match(/^\s*/)[0];
    var tail = text.match(/\s*$/)[0];
    var core = text.slice(lead.length, text.length - tail.length);
    if (!core) return text;
    var out = translateCore(core, lang);
    return lead + out + tail;
  }
  function translateCore(core, lang) {
    var out = core;
    var list = mapsCache[lang] || [];
    var exactMap = mapsCache['__exact_' + lang] || (mapsCache['__exact_' + lang] = list.reduce(function (acc, kv) { acc[kv[0]] = kv[1]; return acc; }, {}));
    if (Object.prototype.hasOwnProperty.call(exactMap, out)) return exactMap[out];
    var matchedPattern = false;
    for (var p = 0; p < patterns.length; p++) {
      var pt = patterns[p];
      if (pt.re.test(out)) {
        var repl = lang === 'en' ? pt.en : pt.ru;
        out = out.replace(pt.re, function () {
          var args = Array.prototype.slice.call(arguments);
          return repl.replace(/\$(\d+)/g, function (m, n) { return args[Number(n)] != null ? args[Number(n)] : m; });
        });
        matchedPattern = true;
        if (!HAS_ZH.test(out)) return out;
      }
    }
    if (matchedPattern || out.length <= 36) {
      for (var k = 0; k < list.length; k++) {
        var src = list[k][0], dst = list[k][1];
        if (src.length === 1) { if (out === src) { out = dst; } continue; }
        if (out.indexOf(src) >= 0) out = out.split(src).join(dst);
      }
    }
    return out;
  }
  var textSources = new WeakMap();
  var textLast = new WeakMap();
  var attrSources = new WeakMap();
  var attrLast = new WeakMap();
  var applying = false;
  var observer = null;
  function translateTextNode(node, lang) {
    if (!node || node.nodeType !== 3) return;
    var cur = node.nodeValue;
    var src = textSources.get(node);
    var last = textLast.get(node);
    if (src != null && last != null && cur === last.val) {
      if (last.lang === lang) return;
    } else if (HAS_ZH.test(cur)) {
      src = cur;
      textSources.set(node, src);
    } else {
      return;
    }
    if (lang === 'zh-CN') {
      if (src !== cur) { applying = true; node.nodeValue = src; applying = false; textLast.set(node, { lang: lang, val: src }); }
      return;
    }
    var tr = translateRaw(src, lang);
    textLast.set(node, { lang: lang, val: tr });
    if (tr !== cur) { applying = true; node.nodeValue = tr; applying = false; }
  }
  function translateAttr(el, attr, lang) {
    var cur = el.getAttribute(attr);
    if (cur == null || cur === '') return;
    var srcMap = attrSources.get(el);
    if (!srcMap) { srcMap = {}; attrSources.set(el, srcMap); }
    var lastMap = attrLast.get(el);
    if (!lastMap) { lastMap = {}; attrLast.set(el, lastMap); }
    var last = lastMap[attr];
    if (srcMap[attr] != null && last != null && cur === last.val) {
      if (last.lang === lang) return;
    } else if (HAS_ZH.test(cur)) {
      srcMap[attr] = cur;
    } else {
      return;
    }
    if (lang === 'zh-CN') {
      if (cur !== srcMap[attr]) { applying = true; el.setAttribute(attr, srcMap[attr]); applying = false; lastMap[attr] = { lang: lang, val: srcMap[attr] }; }
      return;
    }
    var tr = translateRaw(srcMap[attr], lang);
    lastMap[attr] = { lang: lang, val: tr };
    if (tr !== cur) { applying = true; el.setAttribute(attr, tr); applying = false; }
  }
  function skipEl(el) {
    if (!el || !el.tagName) return false;
    var tag = el.tagName.toUpperCase();
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA' || tag === 'CODE' || tag === 'PRE') return true;
    if (el.closest && el.closest('[data-no-i18n]')) return true;
    return false;
  }
  function walkNode(root, lang) {
    if (!root) return;
    if (root.nodeType === 3) {
      if (!skipEl(root.parentElement)) translateTextNode(root, lang);
      return;
    }
    if (root.nodeType === 1) {
      if (skipEl(root)) return;
      ATTRS.forEach(function (a) { if (root.hasAttribute(a)) translateAttr(root, a, lang); });
    }
    var child = root.firstChild;
    while (child) {
      var next = child.nextSibling;
      walkNode(child, lang);
      child = next;
    }
  }
  function refresh(lang) {
    try { walkNode(document.body, lang); } catch (e) {}
  }
  window.__translateAuto = translateRaw;
  window.__refreshAutoI18n = refresh;
  // 包装 __applyI18n：原有 data-i18n 应用后，再做全局兜底翻译
  var origApply = window.__applyI18n;
  window.__applyI18n = function (lang) {
    if (typeof origApply === 'function') origApply(lang);
    refresh(lang || getLang());
  };
  function startObserver() {
    if (observer || !document.body) return;
    observer = new MutationObserver(function (muts) {
      if (applying) return;
      var lang = getLang();
      if (lang === 'zh-CN') return;
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === 'characterData') translateTextNode(m.target, lang);
        else if (m.type === 'attributes') translateAttr(m.target, m.attributeName, lang);
        else if (m.type === 'childList') {
          for (var j = 0; j < m.addedNodes.length; j++) walkNode(m.addedNodes[j], lang);
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startObserver);
  else startObserver();
  document.addEventListener('DOMContentLoaded', function () { if (getLang() !== 'zh-CN') refresh(getLang()); });
})();