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

const TS = { version: "3.3.0" };

/* ============================================================
   零、线性 SVG 图标库 (1.75px 描边，无彩色 Emoji)
============================================================ */
function svgIco(inner, cls){
  return `<svg class="ts-ico${cls ? " " + cls : ""}" viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
}
TS.icons = {
  logo:     svgIco('<rect x="4" y="4" width="6.5" height="6.5" rx="1.8" fill="currentColor" stroke="none"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8" fill="currentColor" fill-opacity="0.55" stroke="none"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8" fill="currentColor" fill-opacity="0.55" stroke="none"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8" fill="currentColor" stroke="none"/>'),
  search:   svgIco('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  sparkles: svgIco('<path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z"/><path d="M19 16l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z"/>'),
  backup:   svgIco('<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 19h14"/>'),
  info:     svgIco('<circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/>'),
  moon:     svgIco('<path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.8 6.8 0 0 0 9.8 9.8z"/>'),
  sun:      svgIco('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  back:     svgIco('<path d="M15 18l-6-6 6-6"/>'),
  close:    svgIco('<path d="M18 6L6 18M6 6l12 12"/>'),
  eye:      svgIco('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>'),
  save:     svgIco('<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>'),
  plug:     svgIco('<path d="M12 22v-5"/><path d="M9 8V2M15 8V2"/><path d="M18 8v5a6 6 0 0 1-12 0V8z"/>'),
  trash:    svgIco('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>'),
  bolt:     svgIco('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', 'sm'),
  copy:     svgIco('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', 'sm'),
  sliders:  svgIco('<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>', 'sm'),
  arrowR:   svgIco('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>', 'sm'),
  braces:   svgIco('<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5a2 2 0 0 1 2-2 2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>'),
  table:    svgIco('<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 10h18M9 10v10"/>'),
  clock:    svgIco('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'),
  link:     svgIco('<path d="M10 13a5 5 0 0 0 7.5.5l2.5-2.5a5 5 0 0 0-7-7L11.5 5.5"/><path d="M14 11a5 5 0 0 0-7.5-.5L4 13a5 5 0 0 0 7 7l1.5-1.5"/>'),
  repeat:   svgIco('<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>'),
  shield:   svgIco('<path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z"/><rect x="9.5" y="10.5" width="5" height="4" rx="1"/><path d="M10.5 10.5V9a1.5 1.5 0 0 1 3 0v1.5"/>', 'lg'),
  prompt:   svgIco('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),
  rag:      svgIco('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'),
  sql:      svgIco('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'),
  roi:      svgIco('<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>'),
  ab:       svgIco('<path d="M3 3v18h18"/><rect x="7" y="11" width="4" height="7" rx="1"/><rect x="14" y="7" width="4" height="11" rx="1"/>'),
  match:    svgIco('<rect x="3" y="4" width="11" height="11" rx="2"/><rect x="10" y="9" width="11" height="11" rx="2"/>'),
  lock:     svgIco('<rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  pen:      svgIco('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
  board:    svgIco('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 15c2-5 8-5 10 0"/>'),
  cloudSun: svgIco('<path d="M12 2v2M4.9 4.9l1.4 1.4M20 12h2M17.7 6.3l1.4-1.4"/><path d="M16 14a4 4 0 0 0-7.5-1.5A3 3 0 1 0 7 18h9a3 3 0 0 0 0-6z"/>'),
  flow:     svgIco('<rect x="3" y="4" width="6" height="6" rx="1.5"/><rect x="15" y="14" width="6" height="6" rx="1.5"/><path d="M9 7h3a2 2 0 0 1 2 2v6a2 2 0 0 0 2 2"/>')
};

/* 全站 14 个工具目录（供 Spotlight ⌘K 全局跳转使用） */
TS.CATALOG = [
  { id:"prompt-studio", name:"Prompt 工坊",      cat:"AI 实战", ico:"prompt", href:"tools/prompt-studio.html", desc:"6 段编排 · 版本对比 · 意图评测", kw:"prompt 提示词 diff badcase 意图 异议 评测" },
  { id:"rag-lab",       name:"RAG 知识库预检",   cat:"AI 实战", ico:"rag",    href:"tools/rag-lab.html",       desc:"切片可视化 · 召回诊断 · 入库导出", kw:"rag 知识库 切片 同义词 召回 幻觉" },
  { id:"sql-builder",   name:"SQL 生成器",       cat:"AI 实战", ico:"sql",    href:"tools/sql-builder.html?tab=ai", desc:"AI 写查 · 名单转 IN · 片段库", kw:"sql ai 名单 in 片段 mysql hive" },
  { id:"outbound-roi",  name:"外呼 ROI & 合规",  cat:"AI 实战", ico:"roi",    href:"tools/outbound-roi.html",  desc:"盈亏测算 · 敏感词红线扫描", kw:"外呼 roi 盈亏 保本 合规 敏感词 话术" },
  { id:"ab-funnel",     name:"A/B 实验 & 漏斗",  cat:"AI 实战", ico:"ab",     href:"tools/ab-funnel.html",     desc:"显著性 P 值 · 流失卡点定位", kw:"ab 实验 p值 显著性 z检验 样本量 漏斗" },
  { id:"table-match",   name:"双表对齐 & 脱敏",  cat:"AI 实战", ico:"match",  href:"tools/table-match.html",   desc:"VLOOKUP 补全 · 差集脱敏", kw:"双表 对齐 vlookup 撞单 差集 脱敏 excel" },
  { id:"vault-memo",    name:"私密加密备忘录",   cat:"效率创作", ico:"lock",  href:"tools/vault-memo.html",    desc:"AES-256 端到端加密 · 密保找回", kw:"备忘录 加密 密码 私密 密保 aes" },
  { id:"text-polish",   name:"去 AI 味改写",     cat:"效率创作", ico:"pen",   href:"tools/text-polish.html",   desc:"清油腻词 · 职场高情商改写", kw:"去ai味 油腻 星号 改写 高情商 话术 boss 简历" },
  { id:"sketch-board",  name:"极简白板草图",     cat:"效率创作", ico:"board", href:"tools/sketch-board.html",  desc:"XMind 脑图 · 智能磁吸流程图 · 多画布", kw:"白板 草图 xmind 脑图 思维导图 流程图 泳道 markdown 画图 模板 png" },
  { id:"json-toolkit",  name:"JSON 工具箱",      cat:"数据工具", ico:"braces", href:"tools/json-toolkit.html", desc:"抠字段 · 格式化 · JSONPath · 去重", kw:"json 抠字段 格式化 jsonpath 去重 统计" },
  { id:"table-workbench",name:"表格工作台",      cat:"数据工具", ico:"table", href:"tools/table-workbench.html", desc:"Excel/CSV 清洗 · 筛选 · 脱敏统计", kw:"表格 excel csv 清洗 筛选 脱敏 去重" },
  { id:"ts",            name:"时间戳转换",       cat:"快捷转换", ico:"clock", href:"tools/ts.html",            desc:"秒/毫秒与北京时间双向互转", kw:"时间戳 ts 秒 毫秒 日期" },
  { id:"url",           name:"URL 编解码",       cat:"快捷转换", ico:"link",  href:"tools/url.html",           desc:"URL 组件与完整链接编解码", kw:"url 编解码 encode decode 链接" },
  { id:"enc",           name:"编码还原",         cat:"快捷转换", ico:"repeat",href:"tools/enc.html",           desc:"Unicode / \\x / HTML 实体还原", kw:"编码 unicode html 乱码 还原" }
];

/* Spotlight ⌘K 全局指令舱 */
TS.openSpotlight = function(){
  const self = this;
  let mask = document.getElementById("tsCmdkMask");
  const isInTools = /[\\/]tools[\\/]/i.test((global.location && (global.location.pathname || global.location.href)) || "");
  const prefix = isInTools ? "../" : "";
  let filtered = self.CATALOG.slice();
  let activeIdx = 0;

  function renderList(){
    const listEl = mask.querySelector(".cmdk-list");
    if(!listEl) return;
    if(!filtered.length){
      listEl.innerHTML = `<div class="cmdk-empty">没有匹配的工具，试试「SQL / RAG / 加密 / 脱敏」</div>`;
      return;
    }
    listEl.innerHTML = filtered.map((item, idx) => `
      <a class="cmdk-item${idx === activeIdx ? " active" : ""}" href="${prefix + item.href}" data-idx="${idx}">
        <span class="cmdk-ico">${self.icons[item.ico] || self.icons.logo}</span>
        <span class="cmdk-meta">
          <div class="cmdk-name">${self.esc(item.name)}</div>
          <div class="cmdk-desc">${self.esc(item.desc)}</div>
        </span>
        <span class="cmdk-cat">${self.esc(item.cat)}</span>
      </a>`).join("");
    const act = listEl.querySelector(".cmdk-item.active");
    if(act && typeof act.scrollIntoView === "function") act.scrollIntoView({ block:"nearest" });
  }

  function applyFilter(q){
    const k = String(q || "").trim().toLowerCase();
    filtered = !k ? self.CATALOG.slice() : self.CATALOG.filter(it =>
      (it.name + " " + it.desc + " " + it.cat + " " + it.kw).toLowerCase().indexOf(k) >= 0
    );
    activeIdx = 0;
    renderList();
  }

  if(!mask){
    mask = document.createElement("div");
    mask.className = "cmdk-mask";
    mask.id = "tsCmdkMask";
    mask.innerHTML = `
      <div class="cmdk-box" role="dialog" aria-modal="true" aria-label="快速切换工具">
        <div class="cmdk-input-row">
          ${self.icons.search}
          <input type="text" class="cmdk-input" id="tsCmdkInput" placeholder="搜索 14 个工具，支持拼音/业务词…" autocomplete="off">
          <button type="button" class="soft mini" data-cmdk="close" style="padding:4px 8px;border-radius:8px" aria-label="关闭">Esc</button>
        </div>
        <div class="cmdk-list"></div>
        <div class="cmdk-foot">
          <span><kbd>↑</kbd> <kbd>↓</kbd> 选择</span>
          <span><kbd>Enter</kbd> 打开</span>
          <span style="margin-left:auto">全站按 <kbd>⌘K</kbd> / <kbd>Ctrl+K</kbd> 唤起</span>
        </div>
      </div>`;
    document.body.appendChild(mask);
    const inp = mask.querySelector("#tsCmdkInput");
    inp.addEventListener("input", () => applyFilter(inp.value));
    inp.addEventListener("keydown", e => {
      if(e.key === "ArrowDown"){
        e.preventDefault();
        if(filtered.length){ activeIdx = (activeIdx + 1) % filtered.length; renderList(); }
      } else if(e.key === "ArrowUp"){
        e.preventDefault();
        if(filtered.length){ activeIdx = (activeIdx - 1 + filtered.length) % filtered.length; renderList(); }
      } else if(e.key === "Enter"){
        e.preventDefault();
        if(filtered[activeIdx]) global.location.href = prefix + filtered[activeIdx].href;
      } else if(e.key === "Escape"){
        e.preventDefault(); mask.classList.remove("on");
      }
    });
    mask.addEventListener("click", e => {
      if(e.target === mask || e.target.closest('[data-cmdk="close"]')) mask.classList.remove("on");
    });
    mask.addEventListener("mousemove", e => {
      const row = e.target.closest(".cmdk-item");
      if(row){
        const i = +row.dataset.idx;
        if(!isNaN(i) && i !== activeIdx){
          activeIdx = i;
          self.qa(".cmdk-item", mask).forEach((el, j) => el.classList.toggle("active", j === activeIdx));
        }
      }
    });
  }
  const inp = mask.querySelector("#tsCmdkInput");
  if(inp) inp.value = "";
  applyFilter("");
  mask.classList.add("on");
  setTimeout(() => { try{ inp && inp.focus(); }catch(_){} }, 20);
};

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
      document.head.insertBefore(s, document.head.firstChild);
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
 * 挂载工具页顶栏（Apple 悬浮磨砂胶囊）
 * TS.mountShell({ title:"SQL 生成器", sub:"…" })
 */
TS.mountShell = function(cfg){
  cfg = cfg || {};
  const host = document.getElementById("appShell");
  if(!host) return;
  const homePath = cfg.home === false ? "" :
    `<a class="home" href="${cfg.home || "../index.html"}" title="返回工作台">${TS.icons.back}<span class="home-txt">工作台</span></a>`;
  const hasKey = TS.llm && typeof TS.llm.hasKey === "function" && TS.llm.hasKey();
  const aiBtn = cfg.ai ? `<button type="button" class="nav-pill-btn icon-only" id="tsLlmBtn" title="全站 AI 模型配置">${TS.icons.sparkles}${hasKey ? '<span class="nav-dot"></span>' : ""}</button>` : "";
  const cmdBtn = `<button type="button" class="nav-pill-btn" id="tsCmdkBtn" title="快速切换工具 (⌘K / Ctrl+K)">${TS.icons.search}<span class="cmdk-txt">切换工具</span></button>`;
  const infoBtn = cfg.scene ? `<button type="button" class="info-dot" id="tsSceneToggle" title="查看适用场景" aria-label="查看适用场景">${TS.icons.info}</button>` : "";
  const scenePop = cfg.scene ? `<div class="scene-pop" id="tsScenePop"><b>适用场景</b><span>${TS.esc(cfg.scene)}</span></div>` : "";
  host.outerHTML =
    `<div class="topbar">
       ${homePath}
       <div class="topbar-info">
         <div class="tt-wrap">
           <div class="tt">${TS.esc(cfg.title || "工具")}</div>
           ${cfg.sub ? `<div class="ts">${TS.esc(cfg.sub)}</div>` : ""}
         </div>
         ${infoBtn}
       </div>
       <div class="sp"></div>
       ${cfg.right || ""}
       ${cmdBtn}
       ${aiBtn}
       <button type="button" class="theme" id="tsThemeBtn" title="切换亮/暗外观" aria-label="切换亮/暗外观">${TS.icons.moon}</button>
     </div>${scenePop}`;
  TS.initTheme();
  const cb = document.getElementById("tsCmdkBtn");
  if(cb) cb.onclick = () => TS.openSpotlight();
  const sb = document.getElementById("tsSceneToggle");
  const sp = document.getElementById("tsScenePop");
  if(sb && sp) sb.onclick = () => sp.classList.toggle("on");
  if(cfg.ai){
    const b = document.getElementById("tsLlmBtn");
    if(b) b.onclick = () => TS.llm.openSettings(cfgSaved => {
      if(b && TS.llm) b.innerHTML = TS.icons.sparkles + (TS.llm.hasKey() ? '<span class="nav-dot"></span>' : "");
      if(typeof cfg.onLlmSaved === "function") cfg.onLlmSaved(cfgSaved);
    });
  }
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
  if(b){
    b.innerHTML = t === "dark" ? TS.icons.sun : TS.icons.moon;
    b.setAttribute("aria-label", t === "dark" ? "切换浅色模式" : "切换深色模式");
  }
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
    "ts_ai_llm_cfg_v1",
    "ts_prompt_versions_v1",
    "ts_prompt_eval_v1",
    "ts_rag_syn_v1",
    "ts_hero_intro_v1",
    "ts_polish_words_v1"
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
    return { app:"ops-toolbox", version:"3.3", exportedAt:new Date().toISOString(), data };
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

/* ============================================================
   十一、全站大模型配置中心（TS.llm）
   ------------------------------------------------------------
   一处配置、全站 AI 工具共用；Key 只存本机 localStorage。
   沿用 v2 的存储键 ts_ai_llm_cfg_v1，老配置无缝兼容。
   prefMode：A = 直连大模型；B = 离线组装 Prompt（不填 Key 也可用）
============================================================ */
TS.llm = {
  KEY: "ts_ai_llm_cfg_v1",
  PROVIDERS: {
    deepseek: { label:"DeepSeek（推荐）",        url:"https://api.deepseek.com/v1/chat/completions", model:"deepseek-chat" },
    doubao:   { label:"豆包 · 火山方舟",          url:"https://ark.cn-beijing.volces.com/api/v3/chat/completions", model:"ep-请填写你的接入点ID" },
    qwen:     { label:"通义千问（百炼）",         url:"https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions", model:"qwen-plus" },
    gemini:   { label:"Gemini（OpenAI 兼容）",    url:"https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", model:"gemini-2.5-flash" },
    custom:   { label:"自定义兼容接口",           url:"", model:"" }
  },
  load: function(){
    const d = this.PROVIDERS.deepseek;
    const def = { provider:"deepseek", baseUrl:d.url, model:d.model, apiKey:"", prefMode:"" };
    try{
      const o = JSON.parse(localStorage.getItem(this.KEY));
      if(o && typeof o === "object"){
        return {
          provider: o.provider || def.provider,
          baseUrl:  o.baseUrl  || def.baseUrl,
          model:    o.model    || def.model,
          apiKey:   o.apiKey   || "",
          prefMode: o.prefMode || ""
        };
      }
    }catch(_){}
    return def;
  },
  save: function(cfg){
    try{ localStorage.setItem(this.KEY, JSON.stringify(cfg || {})); }catch(_){}
  },
  hasKey: function(){ return Boolean(String(this.load().apiKey || "").trim()); },
  /** 页面初始模式：用户手动选过就听用户的；否则有 Key 用 A、无 Key 用 B */
  startMode: function(){
    const c = this.load();
    if(c.prefMode === "A" || c.prefMode === "B") return c.prefMode;
    return this.hasKey() ? "A" : "B";
  },
  setPrefMode: function(m){
    const c = this.load();
    c.prefMode = m === "A" ? "A" : "B";
    this.save(c);
  },
  statusText: function(){
    const c = this.load();
    return this.hasKey() ? `已配 Key · ${c.model || "未填模型"}` : "未配 Key · 可用模式 B";
  },
  /** 统一聊天调用：返回 Promise<string>（OpenAI chat/completions 兼容协议） */
  chat: async function(messages, opts){
    opts = opts || {};
    const cfg = this.load();
    if(!String(cfg.apiKey || "").trim()) throw new Error("尚未配置 API Key");
    if(!cfg.baseUrl || !cfg.model) throw new Error("请补充 API Base URL 和模型名");
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), opts.timeout || 60000) : null;
    try{
      const res = await fetch(cfg.baseUrl, {
        method:"POST",
        headers:{ "Content-Type":"application/json", "Authorization":"Bearer " + cfg.apiKey },
        body: JSON.stringify({
          model: cfg.model,
          temperature: opts.temperature == null ? 0.3 : opts.temperature,
          messages: messages
        }),
        signal: ctrl ? ctrl.signal : undefined
      });
      let data = null;
      try{ data = await res.json(); }catch(_){}
      if(!res.ok){
        const e = (data && data.error && (data.error.message || data.error.code)) || ("HTTP " + res.status);
        throw new Error(e);
      }
      const reply = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if(!reply) throw new Error("接口未返回内容");
      return String(reply);
    }catch(e){
      if(e && e.name === "AbortError") throw new Error("请求超时");
      throw e;
    }finally{
      if(timer) clearTimeout(timer);
    }
  },
  /** 失败提示统一文案 */
  errHint: function(e){
    return `直连失败（${e && e.message ? e.message : e}）。常见原因：Key/额度不足，或该服务商限制浏览器跨域(CORS)。可切到模式 B 复制 Prompt 去网页版继续。`;
  },
  /** 从大模型回复里抠 JSON（容忍 ```json 包裹与前后废话） */
  parseJson: function(reply){
    const t = String(reply == null ? "" : reply).trim();
    const m = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const body = m ? m[1].trim() : t;
    try{ return JSON.parse(body); }catch(_){}
    const s = Math.min(...["[", "{"].map(ch => { const i = body.indexOf(ch); return i < 0 ? Infinity : i; }));
    if(s === Infinity) return null;
    const endCh = body[s] === "[" ? "]" : "}";
    const e = body.lastIndexOf(endCh);
    if(e <= s) return null;
    try{ return JSON.parse(body.slice(s, e + 1)); }catch(_){ return null; }
  },
  /** 弹出全站模型配置弹窗（任何页面均可调用） */
  openSettings: function(onSaved){
    const self = this;
    let mask = document.getElementById("tsLlmModal");
    if(!mask){
      mask = document.createElement("div");
      mask.className = "modal-mask";
      mask.id = "tsLlmModal";
      const opts = Object.keys(self.PROVIDERS).map(k => `<option value="${k}">${TS.esc(self.PROVIDERS[k].label)}</option>`).join("");
      mask.innerHTML = `
      <div class="modal-box" style="max-width:560px">
        <div class="modal-h"><span class="t">${TS.icons.sparkles}全站 AI 模型配置</span><span class="sp"></span>
          <button type="button" class="soft mini icon-only" data-act="close" aria-label="关闭">${TS.icons.close}</button></div>
        <p class="muted" style="margin:0 0 12px;line-height:1.65">一处填写，SQL 生成器 / Prompt 工坊 / 知识库预检等所有 AI 工具共用。
          <b>不填 Key 也能用</b>：各工具会切到模式 B，组装好 Prompt 供你复制到豆包、DeepSeek、Gemini 网页版。Key 只存当前浏览器，不经过任何第三方。</p>
        <div class="llm-grid">
          <div><label class="lbl">服务商预设</label><select data-f="provider" style="width:100%">${opts}</select></div>
          <div><label class="lbl">模型名 / 接入点 ID</label><input type="text" data-f="model" style="width:100%" placeholder="deepseek-chat"></div>
          <div style="grid-column:1/-1"><label class="lbl">API Base URL（OpenAI chat/completions 兼容）</label><input type="text" data-f="baseUrl" style="width:100%"></div>
          <div style="grid-column:1/-1"><label class="lbl">API Key</label>
            <div style="display:flex;gap:6px"><input type="password" data-f="apiKey" style="flex:1" placeholder="sk-...（留空 = 只用模式 B）">
            <button type="button" class="soft mini" data-act="eye" aria-label="显示或隐藏">${TS.icons.eye}</button></div></div>
        </div>
        <div class="row" style="margin-top:14px">
          <button type="button" data-act="save">${TS.icons.save}保存</button>
          <button type="button" class="ghost" data-act="test">${TS.icons.plug}测试连接</button>
          <button type="button" class="soft" data-act="clear">${TS.icons.trash}清空 Key</button>
        </div>
        <div class="msg" data-f="msg"></div>
      </div>`;
      document.body.appendChild(mask);
      const f = n => mask.querySelector(`[data-f="${n}"]`);
      const msg = (t, c) => TS.showMsg(f("msg"), t, c);
      const readForm = () => ({
        provider: f("provider").value,
        baseUrl:  f("baseUrl").value.trim(),
        model:    f("model").value.trim(),
        apiKey:   f("apiKey").value.trim(),
        prefMode: self.load().prefMode
      });
      f("provider").onchange = () => {
        const p = self.PROVIDERS[f("provider").value];
        if(p && p.url){ f("baseUrl").value = p.url; f("model").value = p.model; }
      };
      mask.addEventListener("click", async e => {
        if(e.target === mask){ mask.classList.remove("on"); return; }
        const btn = e.target.closest("[data-act]");
        if(!btn) return;
        const act = btn.dataset.act;
        if(act === "close"){ mask.classList.remove("on"); }
        else if(act === "eye"){ const k = f("apiKey"); k.type = k.type === "password" ? "text" : "password"; }
        else if(act === "save"){
          const c = readForm();
          if(c.apiKey && !c.prefMode) c.prefMode = "A";
          self.save(c);
          msg(c.apiKey ? "已保存，全站 AI 工具可直连（模式 A）。" : "已保存（未填 Key，各工具使用模式 B）。", "ok");
          if(mask._onSaved) try{ mask._onSaved(self.load()); }catch(_){}
        }
        else if(act === "clear"){
          const c = self.load(); c.apiKey = ""; c.prefMode = "B"; self.save(c);
          f("apiKey").value = "";
          msg("已清空本机 Key，各工具切回模式 B。", "ok");
          if(mask._onSaved) try{ mask._onSaved(self.load()); }catch(_){}
        }
        else if(act === "test"){
          const prev = self.load();
          self.save(Object.assign(readForm(), { prefMode: prev.prefMode }));
          msg("正在测试连接…", "warn");
          btn.disabled = true;
          try{
            const r = await self.chat([{ role:"user", content:"只回复两个字：在线" }], { temperature:0, timeout:20000 });
            msg("连接成功，模型回复：" + TS.ellipsis(r.trim(), 40), "ok");
          }catch(err){ msg(self.errHint(err), "err"); }
          finally{ btn.disabled = false; }
        }
      });
      document.addEventListener("keydown", e => { if(e.key === "Escape") mask.classList.remove("on"); });
    }
    const c = self.load();
    const f = n => mask.querySelector(`[data-f="${n}"]`);
    f("provider").value = c.provider; f("baseUrl").value = c.baseUrl;
    f("model").value = c.model; f("apiKey").value = c.apiKey;
    TS.clearMsg(f("msg"));
    mask._onSaved = onSaved || null;
    mask.classList.add("on");
  },
  /**
   * 给工具页挂一个 A/B 模式切换条
   * host：容器元素；onChange(mode)：切换回调
   * 返回 { get(), set(mode), refresh() }
   */
  mountModeBar: function(host, onChange){
    const self = this;
    if(!host) return { get(){ return "B"; }, set(){}, refresh(){} };
    host.innerHTML = `
      <div class="mode-switch">
        <button type="button" class="mode-btn" data-m="A">${TS.icons.bolt}模式 A：直连大模型</button>
        <button type="button" class="mode-btn" data-m="B">${TS.icons.copy}模式 B：离线组装 Prompt</button>
      </div>
      <span class="pill gray" data-f="st"></span>
      <button type="button" class="ghost mini" data-f="cfg">${TS.icons.sliders}模型配置</button>`;
    host.classList.add("llm-bar");
    let mode = self.startMode();
    const api = {
      get(){ return mode; },
      set(m, persist){
        mode = m === "A" ? "A" : "B";
        TS.qa(".mode-btn", host).forEach(b => b.classList.toggle("active", b.dataset.m === mode));
        if(persist) self.setPrefMode(mode);
        if(onChange) onChange(mode);
      },
      refresh(){
        const st = host.querySelector('[data-f="st"]');
        if(st){ st.textContent = self.statusText(); st.className = "pill " + (self.hasKey() ? "ok" : "gray"); }
      }
    };
    host.addEventListener("click", e => {
      const b = e.target.closest(".mode-btn");
      if(b){
        api.set(b.dataset.m, true);
        if(b.dataset.m === "A" && !self.hasKey()){
          TS.toast("模式 A 需要先填 API Key，已为你打开配置", "warn", 2600);
          self.openSettings(() => { api.refresh(); });
        }
        return;
      }
      if(e.target.closest('[data-f="cfg"]')) self.openSettings(() => { api.refresh(); if(self.hasKey() && mode === "B") api.set("A", true); });
    });
    api.refresh();
    api.set(mode, false);
    return api;
  }
};

/** 粗略 Token 估算：中文≈1 字 1 token，英文≈每 4 字符 1 token（仅做量级参考） */
TS.estTokens = function(s){
  s = String(s == null ? "" : s);
  const cjk = (s.match(/[\u3000-\u9fff\uff00-\uffef]/g) || []).length;
  const rest = s.length - cjk;
  return Math.ceil(cjk * 1 + rest / 4);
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
  document.head.insertBefore(s, document.head.firstChild);
};

/* 门户/工具页：进页面先套主题 + 注入布局兜底 + 绑定全站 ⌘K Spotlight */
document.addEventListener("DOMContentLoaded", () => {
  try{ TS.applyTheme(TS.getTheme()); }catch(e){}
  try{ TS.injectLayoutFallback(); }catch(e){}
  try{
    document.addEventListener("keydown", e => {
      if((e.metaKey || e.ctrlKey) && String(e.key || "").toLowerCase() === "k"){
        e.preventDefault();
        TS.openSpotlight();
      }
    });
  }catch(e){}
});

})(window);
