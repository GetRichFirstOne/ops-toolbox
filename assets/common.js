/* ============================================================
   工具站 · 公共库  (window.TS)
   ------------------------------------------------------------
   设计原则：
   1) 纯前端、零后端，数据不出浏览器
   2) 大文件一律走 FileReader，绝不塞进 textarea（会撑爆浏览器）
   3) 所有能力做成可复用函数，工具页只写业务逻辑
============================================================ */
(function(global){
"use strict";

const TS = { version: "1.0.0" };

/* ============================================================
   一、DOM 小工具
============================================================ */
TS.$  = (id) => document.getElementById(id);
TS.q  = (sel, root) => (root || document).querySelector(sel);
TS.qa = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));

/** HTML 转义 */
TS.esc = function(s){
  return String(s == null ? "" : s).replace(/[&<>"]/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;"
  }[c]));
};

/** 点路径取值：getByPath(o,"a.b.0.c") */
TS.getByPath = function(obj, path){
  return String(path || "").split(".").reduce(
    (o, k) => (o == null ? undefined : o[k]), obj
  );
};

/** 消息条：showMsg(el,"文本","ok"|"err"|"warn") */
TS.showMsg = function(el, t, cls){
  if(!el) return;
  el.textContent = t;
  el.className = "msg " + (cls || "");
  el.style.display = cls ? "block" : "none";
};

/** 清空消息条 */
TS.clearMsg = function(el){
  if(!el) return;
  el.textContent = ""; el.className = "msg"; el.style.display = "none";
};

/** 时间戳后缀 20260902_143012 */
TS.stamp = function(){
  const d = new Date(), p = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
};

/** 复制到剪贴板（带降级） */
TS.copy = function(txt){
  const s = String(txt == null ? "" : txt);
  if(!s) return Promise.reject(new Error("内容为空"));
  if(navigator.clipboard && window.isSecureContext){
    return navigator.clipboard.writeText(s).catch(() => fallbackCopy(s));
  }
  return fallbackCopy(s);
};
function fallbackCopy(s){
  return new Promise((res, rej) => {
    try{
      const ta = document.createElement("textarea");
      ta.value = s;
      ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      ok ? res() : rej(new Error("复制失败"));
    }catch(e){ rej(e); }
  });
}

/** 浮动 toast */
let toastEl = null, toastTimer = null;
TS.toast = function(msg, type, ms){
  if(!toastEl){
    toastEl = document.createElement("div");
    toastEl.id = "tsToast";
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg;
  toastEl.className = "on " + (type || "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.className = ""; }, ms || 1900);
};

/* ============================================================
   二、文件读取
============================================================ */

/** 弹出文件选择，回调 File 对象 */
TS.pickFile = function(accept, onFile){
  const inp = document.createElement("input");
  inp.type = "file";
  if(accept) inp.accept = accept;
  inp.onchange = () => {
    const f = inp.files && inp.files[0];
    if(f) onFile(f);
  };
  inp.click();
};

/**
 * 读取文本类文件（.txt/.json/.csv/.log...）
 * 内容直接进回调，不经过 textarea，避免超大文本卡死
 */
TS.pickText = function(onText, onErr, accept){
  TS.pickFile(accept || ".txt,.json,.csv,.log,.ndjson,.jsonl,text/plain,application/json", f => {
    const rd = new FileReader();
    rd.onload  = () => { try{ onText(String(rd.result || ""), f); }catch(e){ onErr && onErr(e); } };
    rd.onerror = () => onErr && onErr(new Error("文件读取失败"));
    rd.readAsText(f, "utf-8");
  });
};

/** 按需加载 SheetJS（优先本地 vendor，已存在则直接用） */
TS.ensureXlsx = function(){
  return new Promise((res, rej) => {
    if(global.XLSX) return res(global.XLSX);
    const loc = (global.location && (global.location.pathname || global.location.href)) || "";
    const inTools = /[\\/]tools[\\/]/i.test(loc);
    const localSrc = inTools ? "../assets/vendor/xlsx.full.min.js" : "assets/vendor/xlsx.full.min.js";
    const CDN = [
      localSrc,
      "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js",
      "https://unpkg.com/xlsx@0.18.5/dist/xlsx.full.min.js",
      "https://cdn.sheetjs.com/xlsx-latest/package/dist/xlsx.full.min.js"
    ];
    let i = 0;
    (function next(){
      if(i >= CDN.length) return rej(new Error("XLSX 组件加载失败（请确认 assets/vendor/xlsx.full.min.js 存在）"));
      const s = document.createElement("script");
      s.src = CDN[i++];
      s.onload  = () => global.XLSX ? res(global.XLSX) : next();
      s.onerror = () => next();
      document.head.appendChild(s);
    })();
  });
};

/**
 * 读表格文件 → 二维数组（首行为表头）
 * 支持 .xlsx/.xls（SheetJS）和 .csv/.txt（自解析，处理引号内逗号/换行）
 */
TS.readTable = function(file, onAoa, onErr){
  const isCsv = /\.(csv|txt|tsv)$/i.test(file.name);
  if(isCsv){
    const rd = new FileReader();
    rd.onload  = () => {
      try{
        const aoa = TS.parseDelim(String(rd.result || ""), /\.tsv$/i.test(file.name) ? "\t" : ",");
        if(!aoa.length) return onErr && onErr(new Error("表格为空"));
        onAoa(aoa);
      }catch(e){ onErr && onErr(e); }
    };
    rd.onerror = () => onErr && onErr(new Error("文件读取失败"));
    rd.readAsText(file, "utf-8");
    return;
  }
  TS.ensureXlsx().then(XLSX => {
    const rd = new FileReader();
    rd.onload = e => {
      try{
        const wb  = XLSX.read(new Uint8Array(e.target.result), { type:"array" });
        const ws  = wb.Sheets[wb.SheetNames[0]];
        const aoa = XLSX.utils.sheet_to_json(ws, { header:1, defval:"" });
        if(!aoa.length) return onErr && onErr(new Error("表格为空"));
        onAoa(aoa);
      }catch(err){ onErr && onErr(err); }
    };
    rd.onerror = () => onErr && onErr(new Error("文件读取失败"));
    rd.readAsArrayBuffer(file);
  }).catch(e => onErr && onErr(e));
};

/** 选择表格文件 → 二维数组 */
TS.pickTable = function(onAoa, onErr){
  TS.pickFile(".xlsx,.xls,.csv,.tsv,.txt", f => TS.readTable(f, onAoa, onErr));
};

/**
 * 解析分隔符文本（CSV/TSV）→ 二维数组
 * 支持引号包裹的逗号、换行、转义双引号
 */
TS.parseDelim = function(txt, delim){
  delim = delim || ",";
  const rows = [];
  let cur = "", row = [], inQ = false;
  for(let i = 0; i < txt.length; i++){
    const c = txt[i];
    if(inQ){
      if(c === '"'){
        if(txt[i+1] === '"'){ cur += '"'; i++; }
        else inQ = false;
      } else cur += c;
    } else {
      if(c === '"') inQ = true;
      else if(c === delim){ row.push(cur); cur = ""; }
      else if(c === "\n" || c === "\r"){
        if(c === "\r" && txt[i+1] === "\n") i++;
        row.push(cur); cur = ""; rows.push(row); row = [];
      }
      else cur += c;
    }
  }
  row.push(cur); rows.push(row);
  // 去尾部空行
  while(rows.length && rows[rows.length-1].length === 1 && rows[rows.length-1][0].trim() === "") rows.pop();
  return rows;
};

/** 二维数组 → 对象数组（首行为表头） */
TS.aoaToObjects = function(aoa){
  if(!aoa || !aoa.length) return [];
  const head = aoa[0].map((h, i) => String(h == null || h === "" ? "列" + (i+1) : h));
  return aoa.slice(1).map(r => {
    const o = {};
    head.forEach((h, i) => { o[h] = r[i] == null ? "" : r[i]; });
    return o;
  });
};

/** 对象数组 → 二维数组 */
TS.objectsToAoa = function(arr, headers){
  if(!arr || !arr.length) return [headers || []];
  const hs = headers || collectKeys(arr);
  return [hs].concat(arr.map(o => hs.map(h => {
    const v = o[h];
    return v == null ? "" : (typeof v === "object" ? JSON.stringify(v) : v);
  })));
};

/** 收集对象数组的全部 key（保持出现顺序） */
function collectKeys(arr){
  const seen = {}, out = [];
  arr.forEach(o => {
    if(o && typeof o === "object") Object.keys(o).forEach(k => {
      if(!seen[k]){ seen[k] = 1; out.push(k); }
    });
  });
  return out;
}
TS.collectKeys = collectKeys;

/* ============================================================
   三、导出
============================================================ */
TS.csvCell = function(v){
  let s = String(v == null ? "" : v);
  if(/[",\n\r]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
  return s;
};

/** 二维数组 → CSV 文本（带 BOM，Excel 打开不乱码） */
TS.toCsv = function(aoa, delim){
  delim = delim || ",";
  return "\uFEFF" + (aoa || []).map(r =>
    (r || []).map(c => {
      const s = String(c == null ? "" : c);
      return /["\n\r]/.test(s) || s.indexOf(delim) >= 0
        ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(delim)
  ).join("\r\n");
};

TS.download = function(blob, name){
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 600);
};

/** 导出 CSV */
TS.exportCsv = function(name, aoa){
  if(!aoa || !aoa.length) { TS.toast("没有可导出的数据", "err"); return; }
  const blob = new Blob([TS.toCsv(aoa)], { type:"text/csv;charset=utf-8" });
  TS.download(blob, (name || "导出") + "_" + TS.stamp() + ".csv");
  TS.toast("CSV 已导出", "ok");
};

/** 导出 XLSX（单表） */
TS.exportXlsx = function(name, aoa, sheetName){
  if(!aoa || !aoa.length) { TS.toast("没有可导出的数据", "err"); return; }
  TS.ensureXlsx().then(XLSX => {
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, String(sheetName || "Sheet1").slice(0, 31));
    XLSX.writeFile(wb, (name || "导出") + "_" + TS.stamp() + ".xlsx");
    TS.toast("xlsx 已导出", "ok");
  }).catch(e => TS.toast(e.message, "err"));
};

/** 导出 XLSX（多表，sheets = [{name, aoa}]） */
TS.exportXlsxSheets = function(name, sheets){
  if(!sheets || !sheets.length){ TS.toast("没有可导出的数据", "err"); return; }
  TS.ensureXlsx().then(XLSX => {
    const wb = XLSX.utils.book_new();
    sheets.forEach((s, i) => {
      const ws = XLSX.utils.aoa_to_sheet(s.aoa || []);
      XLSX.utils.book_append_sheet(wb, ws, String(s.name || ("Sheet" + (i+1))).slice(0, 31));
    });
    XLSX.writeFile(wb, (name || "导出") + "_" + TS.stamp() + ".xlsx");
    TS.toast("xlsx 已导出", "ok");
  }).catch(e => TS.toast(e.message, "err"));
};

/* ============================================================
   四、编码还原
============================================================ */
/**
 * 一段文本里混着的各种转义编码，按顺序尽力还原：
 *   ① HTML 实体 &#x4e01; / &#19969;
 *   ② Unicode 转义 \u4e01（支持 surrogate pair）
 *   ③ 连续 \xNN（>=2 个）当 UTF-8 字节流 → 中文
 *   ④ 孤立 \xNN
 *   ⑤ URL 编码 %XX
 */
TS.decodeAll = function(s){
  if(s == null) return "";
  s = String(s);
  s = s.replace(/&#x([0-9a-fA-F]+);/g, (m, h) => String.fromCharCode(parseInt(h, 16)));
  s = s.replace(/&#(\d+);/g,        (m, h) => String.fromCharCode(parseInt(h, 10)));
  s = s.replace(/\\u([0-9a-fA-F]{4})/g, (m, h) => String.fromCharCode(parseInt(h, 16)));
  s = s.replace(/(?:\\x[0-9a-fA-F]{2}){2,}/g, m => {
    const bytes = m.match(/[0-9a-fA-F]{2}/g).map(x => parseInt(x, 16));
    try{
      const dec = new TextDecoder("utf-8", { fatal:false }).decode(new Uint8Array(bytes));
      return dec.indexOf("\uFFFD") >= 0 ? m : dec;   // 出乱码就回退原样
    }catch(e){ return m; }
  });
  s = s.replace(/\\x([0-9a-fA-F]{2})/g, (m, h) => String.fromCharCode(parseInt(h, 16)));
  if(s.indexOf("%") >= 0){
    try{ s = decodeURIComponent(s); }catch(e){ /* 非法 % 序列：保留原样 */ }
  }
  return s;
};

/* ============================================================
   五、JSON / 数组处理
============================================================ */
TS.KNOWN_HINT = ["mid","userName","class_id","class_name","userid","user_id","openid","tid","id"];

/** 从任意结构里智能定位"那条对象数组" */
TS.findArray = function(root){
  if(Array.isArray(root)) return root;
  if(root && typeof root === "object"){
    const topKeys = ["list","records","items","rows","result","data","dataList","content"];
    for(const k of topKeys){
      const v = root[k];
      if(Array.isArray(v)) return v;
      if(v && typeof v === "object" && !Array.isArray(v)){
        for(const k2 of topKeys){ if(Array.isArray(v[k2])) return v[k2]; }
      }
    }
    let found = null;
    (function walk(o){
      if(found) return;
      if(Array.isArray(o) && o.length &&
         o.every(x => x && typeof x === "object") &&
         o.some(x => TS.KNOWN_HINT.some(h => h in x))){ found = o; return; }
      if(o && typeof o === "object"){
        for(const k in o){ if(found) return; walk(o[k]); }
      }
    })(root);
    return found;
  }
  return null;
};

/** 安全 JSON 解析，失败返回 null */
TS.tryJson = function(txt){
  try{ return JSON.parse(txt); }catch(e){ return null; }
};

/** 单元格值规范化：对象/数组 → JSON 字符串，空 → "(空值)" */
TS.normVal = function(v, emptyLabel){
  if(v == null || v === "") return emptyLabel === undefined ? "(空值)" : emptyLabel;
  if(typeof v === "object") { try{ return JSON.stringify(v); }catch(e){ return String(v); } }
  return String(v);
};

/**
 * 字段统计 / 值分布
 * @returns {total, distinct, rows:[{value,count,pct}]}
 */
TS.valueStats = function(arr, field, topN){
  const map = new Map();
  let total = 0;
  arr.forEach(o => {
    const v = TS.normVal(o && typeof o === "object" ? o[field] : o);
    map.set(v, (map.get(v) || 0) + 1);
    total++;
  });
  let rows = Array.from(map.entries())
    .map(([value, count]) => ({ value, count, pct: total ? count / total * 100 : 0 }))
    .sort((a, b) => b.count - a.count || String(a.value).localeCompare(String(b.value), "zh"));
  const distinct = rows.length;
  if(topN && topN > 0 && rows.length > topN) rows = rows.slice(0, topN);
  return { total, distinct, rows };
};

/** 按多字段去重，返回 {rows, removed} */
TS.dedupBy = function(arr, keys){
  const seen = new Map(), out = [];
  let removed = 0;
  arr.forEach(o => {
    const k = (keys && keys.length ? keys : Object.keys(o || {}))
      .map(f => {
        const v = o ? o[f] : undefined;
        return typeof v === "object" ? JSON.stringify(v) : String(v == null ? "" : v);
      }).join("\u0001");
    if(seen.has(k)){ removed++; return; }
    seen.set(k, 1); out.push(o);
  });
  return { rows: out, removed };
};

/** 分页切片 */
TS.paginate = function(arr, page, size){
  const total = arr.length;
  const pages = Math.max(1, Math.ceil(total / size));
  const p = Math.min(Math.max(1, page), pages);
  return {
    page: p, pages, total, size,
    rows: arr.slice((p - 1) * size, p * size)
  };
};

/* ============================================================
   六、渲染辅助
============================================================ */

/** 二维数组渲染进 <table> 的 thead/tbody */
TS.renderTable = function(theadEl, tbodyEl, aoa, opts){
  opts = opts || {};
  const maxRows = opts.maxRows || 0;
  if(!theadEl || !tbodyEl) return;
  if(!aoa || !aoa.length){
    theadEl.innerHTML = "";
    tbodyEl.innerHTML = '<tr><td class="tbl-empty">暂无数据</td></tr>';
    return;
  }
  const head = aoa[0];
  let body = aoa.slice(1);
  if(maxRows && body.length > maxRows) body = body.slice(0, maxRows);
  theadEl.innerHTML = "<tr>" + head.map((c, i) =>
    `<th>${TS.esc(c === "" || c == null ? "列" + (i + 1) : c)}</th>`).join("") + "</tr>";
  tbodyEl.innerHTML = body.map(r =>
    "<tr>" + head.map((_, i) => `<td>${TS.esc(r[i] == null ? "" : r[i])}</td>`).join("") + "</tr>"
  ).join("");
  if(opts.onStat && opts.statEl) opts.statEl.textContent = `${aoa.length - 1} 行 × ${head.length} 列`;
};

/** 条形图 HTML（值分布里复用） */
TS.barHtml = function(pct, dim){
  const w = Math.max(1, Math.min(100, pct || 0));
  return `<div class="bar"><div class="track"><div class="fill${dim ? " dim" : ""}" style="width:${w.toFixed(1)}%"></div></div></div>`;
};

/* ============================================================
   七、页面骨架（工具页通用顶栏 + Tab）
============================================================ */

/**
 * 挂载工具页顶栏
 * TS.mountShell({ title:"SQL 生成器", sub:"…" })
 */
TS.mountShell = function(cfg){
  cfg = cfg || {};
  const host = document.getElementById("appShell");
  if(!host) return;
  // 返回首页入口（首页 index.html 在上级目录）
  const homePath = cfg.home === false ? "" :
    `<a class="home" href="${cfg.home || "../index.html"}" title="回首页">← 工具站</a>`;
  host.outerHTML =
    `<div class="topbar">
       ${homePath}
       <div>
         <div class="tt">${TS.esc(cfg.title || "工具")}</div>
         <div class="ts">${TS.esc(cfg.sub || "")}</div>
       </div>
       <div class="sp"></div>
       ${cfg.right || ""}
       <button class="theme" id="tsThemeBtn" title="切换亮/暗">🌙</button>
     </div>`;
  TS.initTheme();
};

/** Tab 容器绑定：容器下 .tab[data-tab] ↔ #panel-<tab>
 *  支持同页面多套 tab（如合并页里 #tabs / #sl-tabs / #tb-tabs）：
 *  切换时全局去重，只留被点的那个 active，其余 panel 全关。 */
TS.mountTabs = function(containerId){
  const box = document.getElementById(containerId);
  if(!box) return;
  box.addEventListener("click", e => {
    const tab = e.target.closest(".tab");
    if(!tab) return;
    // 全局去重：所有容器的 tab 里只有被点的那个高亮
    TS.qa(".tab").forEach(t => t.classList.toggle("active", t === tab));
    // 所有 panel 里只有 id === "panel-<data-tab>" 的显示
    const want = "panel-" + tab.dataset.tab;
    TS.qa(".tab-panel").forEach(p => {
      p.classList.toggle("active", p.id === want);
    });
    box.dispatchEvent(new CustomEvent("tabchange", { detail:{ tab: tab.dataset.tab } }));
  });
};

/* ============================================================
   八、主题（亮/暗，localStorage 记忆）
============================================================ */
const THEME_KEY = "ts_theme_v1";

TS.applyTheme = function(t){
  document.documentElement.setAttribute("data-theme", t === "dark" ? "dark" : "light");
  const b = document.getElementById("tsThemeBtn");
  if(b) b.textContent = t === "dark" ? "☀️" : "🌙";
};
TS.getTheme = function(){
  try{
    const s = localStorage.getItem(THEME_KEY);
    if(s) return s;
  }catch(e){}
  return (global.matchMedia && global.matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
};
TS.initTheme = function(){
  TS.applyTheme(TS.getTheme());
  const b = document.getElementById("tsThemeBtn");
  if(b) b.onclick = () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    TS.applyTheme(next);
    try{ localStorage.setItem(THEME_KEY, next); }catch(e){}
  };
};

/* ============================================================
   九、数值格式化
============================================================ */
TS.fmtInt = function(n){
  return String(n == null || isNaN(n) ? "" : n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};
TS.fmtPct = function(p, digits){
  return (p || 0).toFixed(digits === undefined ? 1 : digits) + "%";
};
/** 截断长文本（表格里防止单行爆炸） */
TS.ellipsis = function(s, n){
  s = String(s == null ? "" : s);
  return s.length > n ? s.slice(0, n) + "…" : s;
};

/* ============================================================
   十、跨页数据交接 / 隐私脱敏 / 配置备份
============================================================ */
TS.handoff = {
  TABLE_KEY: "ts_handoff_table_v1",
  NAMES_KEY: "ts_handoff_names_v1",
  sendTable: function(aoa, name){
    if(!aoa || !aoa.length) return { ok:false, error:"没有可交接的表格数据" };
    try{
      const payload = JSON.stringify({ name: name || "跨页数据", aoa, ts: Date.now() });
      if(global.sessionStorage) global.sessionStorage.setItem(this.TABLE_KEY, payload);
      return { ok:true };
    }catch(e){
      return { ok:false, error:"数据过大超出浏览器临时存储上限，建议先导出或过滤后再交接" };
    }
  },
  takeTable: function(){
    try{
      if(!global.sessionStorage) return null;
      const raw = global.sessionStorage.getItem(this.TABLE_KEY);
      if(!raw) return null;
      global.sessionStorage.removeItem(this.TABLE_KEY);
      const obj = JSON.parse(raw);
      return (obj && Array.isArray(obj.aoa) && obj.aoa.length) ? obj : null;
    }catch(e){ return null; }
  },
  sendNames: function(arr){
    const vals = Array.from(new Set((arr || []).map(v => String(v == null ? "" : v).trim()).filter(Boolean)));
    if(!vals.length) return { ok:false, error:"没有可交接的非空值" };
    try{
      localStorage.setItem(this.NAMES_KEY, vals.join("\n"));
      return { ok:true, count: vals.length };
    }catch(e){
      return { ok:false, error:"写入本地存储失败" };
    }
  },
  takeNames: function(){
    try{
      const raw = localStorage.getItem(this.NAMES_KEY);
      if(!raw) return "";
      localStorage.removeItem(this.NAMES_KEY);
      return raw;
    }catch(e){ return ""; }
  }
};

TS.maskValue = function(val, mode){
  if(val == null) return "";
  const s = String(val);
  if(!s.trim()) return s;
  const m = mode || "auto";
  const t = s.trim();

  if(m === "phone" || (m === "auto" && /^1[3-9]\d{9}$/.test(t))){
    if(t.length >= 7) return t.slice(0, 3) + "****" + t.slice(-4);
    return t[0] + "***";
  }
  if(m === "idcard" || (m === "auto" && /^(?:\d{15}|\d{17}[0-9Xx])$/.test(t))){
    if(t.length >= 8) return t.slice(0, 4) + "*".repeat(Math.max(4, t.length - 8)) + t.slice(-4);
    return t.slice(0, 2) + "****";
  }
  if(m === "auto" && /^([^@\s]{1,2})[^@\s]*(@.+\..+)$/.test(t)){
    return t.replace(/^([^@\s]{1,2})[^@\s]*(@.+\..+)$/, "$1***$2");
  }
  if(m === "name" || (m === "auto" && /^[\u4e00-\u9fa5]{2,4}$/.test(t))){
    if(t.length <= 1) return "*";
    if(t.length === 2) return t[0] + "*";
    return t[0] + "*".repeat(t.length - 2) + t[t.length - 1];
  }
  if(m === "auto"){
    if(t.length >= 6) return t.slice(0, 2) + "****" + t.slice(-2);
    if(t.length >= 2) return t[0] + "**";
    return "*";
  }
  return s;
};

TS.configBackup = {
  KEYS: [
    "ts_theme_v1",
    "json_extractor_fields_v2",
    "ts_sql_qcfg_v1",
    "ts_sql_snips_v1",
    "ts_side_reminders_v1",
    "ts_side_weather_v1",
    "ts_outbound_words_v1",
    "ts_ai_llm_cfg_v1"
  ],
  collect: function(includeSecrets){
    const data = {};
    this.KEYS.forEach(k => {
      try{
        const raw = localStorage.getItem(k);
        if(raw == null) return;
        if(!includeSecrets && (k === "ts_ai_llm_cfg_v1" || k === "ts_side_weather_v1")){
          try{
            const o = JSON.parse(raw);
            if(o && typeof o === "object"){
              const copy = Object.assign({}, o);
              if("apiKey" in copy) copy.apiKey = "";
              if("amapKey" in copy) copy.amapKey = "";
              if("key" in copy) copy.key = "";
              data[k] = JSON.stringify(copy);
              return;
            }
          }catch(_){}
        }
        data[k] = raw;
      }catch(_){}
    });
    return { app:"ops-toolbox", version:"2.1", exportedAt:new Date().toISOString(), data };
  },
  exportAll: function(includeSecrets){
    const pack = this.collect(!!includeSecrets);
    const keys = Object.keys(pack.data);
    if(!keys.length){ TS.toast("当前没有可备份的本地配置", "warn"); return pack; }
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type:"application/json;charset=utf-8" });
    TS.download(blob, "工具站配置备份_" + TS.stamp() + ".json");
    TS.toast(`已导出 ${keys.length} 项配置`, "ok");
    return pack;
  },
  importData: function(obj){
    if(!obj || !obj.data || typeof obj.data !== "object") throw new Error("配置备份文件格式不正确");
    const allow = new Set(this.KEYS);
    const restored = [];
    Object.keys(obj.data).forEach(k => {
      if(!allow.has(k)) return;
      let val = obj.data[k];
      if(typeof val !== "string") val = JSON.stringify(val);
      if(k === "ts_ai_llm_cfg_v1"){
        try{
          const incoming = JSON.parse(val);
          const curRaw = localStorage.getItem(k);
          const cur = curRaw ? JSON.parse(curRaw) : null;
          if(incoming && !incoming.apiKey && cur && cur.apiKey){
            incoming.apiKey = cur.apiKey;
            val = JSON.stringify(incoming);
          }
        }catch(_){}
      }
      localStorage.setItem(k, val);
      restored.push(k);
    });
    return { count: restored.length, keys: restored };
  },
  importFile: function(onDone, onErr){
    TS.pickText(txt => {
      try{
        const obj = JSON.parse(txt);
        const res = TS.configBackup.importData(obj);
        if(onDone) onDone(res);
      }catch(e){
        if(onErr) onErr(e);
      }
    }, onErr, ".json,application/json");
  }
};

global.TS = TS;

/* ============================================================
   核心布局兜底 CSS
   ------------------------------------------------------------
   当 theme.css 加载失败（file://、workbuddy 内置预览对
   `../assets/` 路径解析有限制等），私有 style 里没有
   `.tabs / .wrap / .card` 这些基础布局，会全部塌成"裸
   HTML"。这段只写 layout（display / flex / grid / 尺寸），
   不写颜色——颜色继续交给 theme.css，主题色不会被打架。
============================================================ */
TS.injectLayoutFallback = function(){
  if(document.getElementById("ts-layout-fallback")) return;
  const s = document.createElement("style");
  s.id = "ts-layout-fallback";
  s.textContent = [
    /* 顶栏 */
    ".topbar{display:flex;align-items:center;gap:10px;padding:9px 12px;margin-bottom:12px;border-radius:12px;position:sticky;top:0;z-index:20}",
    ".topbar .home{display:inline-flex;align-items:center;gap:5px;font-weight:600;font-size:13px;padding:6px 10px;border-radius:8px;white-space:nowrap}",
    /* 左右分栏 */
    ".wrap{display:flex;gap:12px;align-items:flex-start}",
    ".main{flex:1 1 auto;min-width:0}",
    ".side{width:300px;flex:0 0 300px}",
    ".side-row{display:grid;grid-template-columns:1fr 1fr;gap:8px}",
    ".side-row>.card{margin-bottom:0}",
    "@media (max-width:1000px){.wrap{flex-direction:column}.side{width:100%;flex:1 1 auto}.side-row{grid-template-columns:1fr}.side-row>.card{margin-bottom:12px}}",
    /* 卡片 */
    ".card{border:1px solid;border-radius:12px;padding:12px;margin-bottom:12px}",
    ".card-h{display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap}",
    /* Tab */
    ".tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px;padding:6px;border-radius:12px}",
    ".tab{padding:7px 13px;border-radius:8px;cursor:pointer;user-select:none;font-size:13px}",
    ".tab.active{font-weight:700}",
    ".tab-panel{display:none}",
    ".tab-panel.active{display:block}",
    /* 表单 */
    "textarea,input[type=text],input[type=number],select,button{font-family:inherit;font-size:14px}",
    "button{cursor:pointer;border:none;border-radius:9px;padding:8px 14px}",
    "button:disabled{opacity:.5;cursor:not-allowed}",
    /* 提示条 */
    ".msg{padding:8px 10px;border-radius:8px;margin-top:8px;display:none;font-size:13px}",
    ".msg.err,.msg.ok,.msg.warn{display:block}",
    /* 折叠说明 */
    "details.help{border:1px solid;border-radius:10px;margin-bottom:12px;font-size:13px}",
    /* 表格 */
    "table{width:100%;border-collapse:collapse;margin-top:6px}",
    "th,td{border:1px solid;padding:6px 9px;text-align:left;vertical-align:top}",
    "th{position:sticky;top:0;white-space:nowrap;font-weight:600}",
    /* chip */
    ".chip{display:inline-flex;align-items:center;gap:4px;padding:4px 11px;border-radius:999px;font-size:12px;font-weight:600;cursor:pointer;user-select:none;border:1px solid transparent;margin:3px 4px 3px 0}",
    /* 小屏 */
    "@media (max-width:640px){.wrap{flex-direction:column}}"
  ].join("");
  document.head.appendChild(s);
};

/* 门户/工具页：进页面先套主题 + 注入布局兜底，避免闪白/塌陷 */
document.addEventListener("DOMContentLoaded", () => {
  try{ TS.applyTheme(TS.getTheme()); }catch(e){}
  try{ TS.injectLayoutFallback(); }catch(e){}
});

})(window);
