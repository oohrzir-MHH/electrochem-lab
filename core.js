// 核心提問與思考地圖：三個實驗室、學生頁、教師頁、PDF 共用
// key 固定後不要改，改了會對不到舊的作答紀錄
(() => {
const VID = { cell: "https://www.youtube.com/watch?v=bOugnbVBcVw", ag: "https://www.youtube.com/watch?v=x1kVKnIp248", li: "https://sciencedemonstrations.fas.harvard.edu/presentations/reactions-li-na-and-k-water", liPlay: "https://player.vimeo.com/video/877700996", rsc: "https://edu.rsc.org/feature/exploding-some-myths/2000082.article" };
const TAB = { name: "名詞", lab: "相對電位", elec: "電解" }, NO = "①②③④⑤⑥⑦";
const N = [
 { n: 1, t: "開場問題", q: "Ag⁺ 比 Cu²⁺ 會搶電子。「差多少」要怎麼說才清楚？",
  pre: { page: "name", st: 0, f: ["你現在會怎麼說「差多少」？"], vid: "cell", lead: "先看鋅銅電池的影片，留意電表上的數字和單位 V。看不懂沒關係，先寫下你的想法。" },
  post: { page: "lab", st: 4, f: ["現在請回答：Ag⁺ 比 Cu²⁺ 會搶電子，差多少？數字從哪裡來？"], need: "本站小結", todo: "答完上面的題目，並送出你想問的問題。", go: "#saveAsk" },
  c: "Ag⁺ 和 Cu²⁺ 的標準還原電位差 0.46 V：每 1 C 的電荷，能量差 0.46 J。",
  x: "0.80 − 0.34 ＝ 0.46 V。你在第 ② 站量到的 Cu–Ag 電池，也是 0.46 V。", nx: "電表上的「V」到底是什麼？" },
 { n: 2, t: "V 是什麼", q: "通過的電荷變成 2 倍，能量變幾倍？V 變幾倍？為什麼用 V 說「差多少」，不用 J？",
  pre: { page: "name", st: 2, f: ["通過的電荷變成 2 倍，你猜能量和 V 各變幾倍？"] },
  post: { page: "name", st: 2, f: ["用你的數據說明：為什麼用 V 說「差多少」，不用 J？"], need: "電位差（電壓）", todo: "先答上面的複習題；再搬電荷至少 3 次，直線和繞遠路都要走過；最後回答數據表下面的題目。", go: "#go3" },
  c: "V 是每 1 C 電荷的能量（1 V ＝ 1 J/C）。電荷變 2 倍，能量也變 2 倍，V 不變，所以用 V 比較才公平。",
  x: "＋1 C 做功 12 J，＋2 C 做功 24 J；除以電荷以後，都是 12 J/C，也就是 12 V。", nx: "電位的數字很負，反應就會很劇烈嗎？" },
 { n: 3, t: "電位和快慢", q: "只看電位表，能不能知道哪一種金屬遇到水最劇烈？", step: 1,
  pre: { page: "lab", st: 0, f: ["只看電位表（Li −3.04 V、K −2.93 V、Na −2.71 V），你猜哪一種遇到水最劇烈？哪一種最平靜？為什麼？"] },
  post: { page: "lab", st: 0, f: ["影片中，哪一種最平靜？有沒有起火？", "和你的預測一樣嗎？電位表沒有告訴我們什麼？"] },
  c: "電位表比的是能量，不是快慢。電位最負的，反應不一定最劇烈。",
  x: `Li 的電位最負，卻沒有起火；Na、K 都會起火。<b>為什麼 Li 比較平靜？</b>第一，Li 的熔點約 181 °C，比水的沸點高，反應時不會熔化；Na、K 容易熔成小球，新的表面一直露出來。第二，產生的氫氧化鋰（LiOH）比較難溶於水，會擋住反應。這些都和「快慢」有關，電位表上看不出來。（參考：<a href="${VID.rsc}" target="_blank" rel="noopener">英國皇家化學會的說明</a>）`, nx: "電位表上的 0 V 是誰決定的？換掉它，強弱會不會改變？" },
 { n: 4, t: "換零點", q: "改用 Zn 當零點，Cu²⁺ 會從 ＋0.34 V 變成 ＋1.10 V。有人說：「Cu²⁺ 變得更會搶電子了。」他說得對嗎？",
  pre: { page: "lab", st: 3, f: ["你覺得他說得對嗎？為什麼？"] },
  post: { page: "lab", st: 3, f: ["你會怎麼反駁或支持他？用總表裡的數字當證據。"], need: "本站小結", todo: "把三張表合併，選一種金屬當共用零點，再答完上面的題目。", go: "#mg,#mt" },
  c: "零點是人選的。換了零點，每個數字都會變，但兩個數字的差不變，誰比較會搶電子也不變。",
  x: "用標準氫電極當零點：Zn −0.76、Cu ＋0.34、Ag ＋0.80。改用 Zn 當零點，每個數字都加 0.76：Zn 0、Cu ＋1.10、Ag ＋1.56。Cu 和 Zn 還是差 1.10 V，Ag 和 Cu 還是差 0.46 V。", nx: "有了這張共用的表，可以預測什麼？" },
 { n: 5, t: "預測反應", q: "把 Cu 片分別放進 Ag⁺ 溶液、Zn²⁺ 溶液，會不會反應？",
  pre: { page: "lab", st: 4, f: ["Cu 片放進 Ag⁺ 溶液：會不會反應？算式和理由", "Cu 片放進 Zn²⁺ 溶液：會不會反應？算式和理由"], lead: "用電位表上的數字判斷：Zn²⁺ −0.76 V、Cu²⁺ ＋0.34 V、Ag⁺ ＋0.80 V。" },
  post: { page: "lab", st: 4, f: ["和之前做過的 Zn、Cu、Ag 實驗比一比。用電位怎麼判斷「會不會自己反應」？"], need: "本站小結", todo: "答完上面的題目，並送出你想問的問題。", go: "#saveAsk", vid: "ag", lead: "忘記實驗結果了嗎？可以看 Cu 和 Ag⁺ 反應的影片。" },
  c: "得到電子那一方的電位 − 失去電子那一方的電位：大於 0，反應會自己發生；小於 0，不會自己發生。（標準狀態）",
  x: "Cu 片放進 Ag⁺：0.80 − 0.34 ＝ ＋0.46 V，會反應。Cu 片放進 Zn²⁺：−0.76 − 0.34 ＝ −1.10 V，不會反應。", nx: "不會自己發生的反應，能不能逼它發生？" },
 { n: 6, t: "倒著走", q: "想讓鋅銅電池倒著走，把它接上 1.00 V、1.10 V、1.50 V 的電源（＋ 接 Cu、− 接 Zn），各會怎樣？",
  pre: { page: "elec", st: 0, f: ["接 1.00 V、1.10 V、1.50 V，你猜各會怎樣？"], lead: "鋅銅電池自己放電時，是 1.10 V。" },
  post: { page: "elec", st: 0, f: ["現在你會怎麼判斷這三種電壓？用「每 1 C 的能量」說明。", "倒著走以後，為什麼還是沒有人把鋅銅電池當充電電池？"], need: "本站小結", todo: "一題一題往下做，把放電、充電對照表和 109 學測那一題也做完。", go: "#mtB,#cmpGo,#mqGo", lead: "第二格的線索在名詞實驗室第 ④ 站最後的補充。" },
  c: "外加電壓大於電池電壓，反應才會倒著走。能不能反覆充電，還要看兩極能不能回到原狀。",
  x: "1.00 V 比 1.10 V 小，電池照樣放電；1.10 V 剛好抵消，幾乎沒有電流；1.50 V 才能讓反應倒著走（這裡用標準狀態估算）。鋅銅電池難以反覆充電：Cu²⁺ 會跑到鋅那一側，水也會搶電子產生 H₂，鋅析出時還會長成鬚狀。", nx: "溶液裡有很多種粒子時，誰會先反應？" },
 { n: 7, t: "設計電鍍", q: "想在鐵湯匙上鍍一層銅，陽極、溶液要選什麼？湯匙接電源的哪一端？",
  pre: { page: "elec", st: 2, f: ["陽極、溶液、湯匙接哪一端？寫下你的設計。"] },
  post: { page: "elec", st: 2, f: ["修正你的設計，並用電位說明：陽極、陰極各是誰先反應？"], need: "本站小結", todo: "按「通電」，自己組電鍍槽並驗證預測，再答完下面的題目。", go: "#go3,#an3", lead: "裝置圖畫在學習單背面。" },
  c: "要被鍍的東西接 − 端，當陰極；鍍上去的金屬當陽極，邊溶解邊補充。陰極由電位最高的先得到電子，陽極由電位最低的先失去電子。",
  x: "陽極用銅棒，溶液用 CuSO₄，鐵湯匙接 − 端。陽極：Cu（0.34 V）比 H₂O（1.23 V）低，Cu 先失去電子。陰極：Cu²⁺（0.34 V）比 H₂O（−0.83 V）高，Cu²⁺ 先得到電子。鐵也會自己換出鬆散的銅，工廠會改用別的溶液；這裡先看原理。", nx: "電位表的預測，一定準嗎？" },
 { n: 8, t: "回到核心問題", q: "強弱能不能變成一個數字？這個數字不能告訴我們什麼？",
  post: { page: "elec", st: 5, f: ["主張：強弱能不能變成一個數字？", "證據：寫一個你在實驗室得到的數字", "推理：這個證據為什麼支持你的主張？", "限制：它不能告訴我們什麼？用 Li 或食鹽水當例子"], need: "本站小結", todo: "答完上面的題目、按「通電」，再把規則整理表填對。", go: "#go6s,#rgo" },
  c: "強弱可以變成數字：標準還原電位。它能算電壓、預測反應會不會自己發生，但不能告訴我們快慢。",
  x: "食鹽水的陽極，照電位表應該產生 O₂，實際上大多是 Cl₂，因為產生 O₂ 比較慢。Li 的電位最負，遇到水卻最平靜。兩件事說的是同一個限制。", nx: "" }
];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const qid = (d, k) => `${d[k].page}_core${d.n}${k === "pre" ? "a" : "b"}`;
const where = p => `${TAB[p.page]} ${NO[p.st]}`;
const isCore = id => /^(name|lab|elec)_core\d+[ab]$/.test(id);
let cur = null; // 目前這一站的操作紀錄
const DEMO = /[?&]demo=1/.test(location.search);
const lkey = (d, k) => "echem:core:" + d.n + k;
const mem = {};
// 每次送出或修改都留一版，畫面用最新一版。舊格式是單一版的字串陣列
const vers = (d, k) => { if (mem[d.n + k]) return mem[d.n + k]; if (DEMO) return []; try { const v = JSON.parse(localStorage.getItem(lkey(d, k)) || "null"); return !Array.isArray(v) || !v.length ? [] : Array.isArray(v[0]) ? v : [v]; } catch (e) { return []; } };
const load = (d, k) => { const h = vers(d, k); return h[h.length - 1] || null; };
function keep(d, k, v) {
 const h = [...vers(d, k), v]; mem[d.n + k] = h; if (!DEMO) try { localStorage.setItem(lkey(d, k), JSON.stringify(h)); } catch (e) { }
 try { if (window.parent !== window) window.parent.postMessage(msg(d, k, h), "*"); } catch (e) { }
}
// 學生頁重新載入時，把本機有、資料庫沒有的核心答案補送一次
const missing = recs => N.flatMap(d => ["pre", "post"].filter(k => d[k]).map(k => [d, k, vers(d, k)]).filter(([, k, h]) => h.length > (recs[qid(d, k)]?.attempts?.length || 0)).map(x => msg(...x)));
function msg(d, k, h) { const p = d[k];
 return { type: "echem-record", page: p.page, qid: `core${d.n}${k === "pre" ? "a" : "b"}`, st: p.st, stt: `${NO[p.st]} 核心提問 ${d.n}`, ord: p.st * 100 + (k === "pre" ? 0 : 99), stem: `核心提問 ${d.n}（${k === "pre" ? "先想" : "現在的想法"}）：${p.f.join("／")}`, kind: "text", attempts: h.map(v => ({ v, ok: true })), result: "first" };
}
const CSS = `.core{border:2px solid var(--cu);border-radius:14px;padding:14px;margin:14px 0;background:var(--cuS)}.core h2{margin:0 0 6px}.core .tagc{display:inline-block;background:var(--cu);color:#fff;border-radius:999px;padding:2px 12px;font-size:14px;font-weight:700;margin-bottom:6px}.core textarea{width:100%;font:16px "Noto Sans TC",sans-serif;border-radius:10px;border:1.5px solid var(--line);padding:8px;background:var(--card);color:var(--ink)}.core label{display:block;font-weight:700;margin:10px 0 4px}.core .mine{background:var(--card);border-radius:10px;padding:8px 12px;margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere}.core .key{background:var(--okS);border-left:5px solid var(--ok);border-radius:10px;padding:10px 12px;margin-top:10px}.core .key b{display:block}.core .msg{color:var(--mute);font-size:14px;margin:6px 0 0}.core iframe{width:100%;aspect-ratio:16/9;border:0;border-radius:10px;margin-top:8px}.corewait .sum{display:none}.core .alt{background:transparent;color:var(--ink);border:1.5px solid var(--ink)}.corewaiting{border-style:dashed;background:transparent}.flash{outline:4px solid var(--cu);outline-offset:4px;border-radius:10px}.btn:disabled{opacity:.4;cursor:default}@media(max-width:820px){.stick.tall{position:static;max-height:none;overflow:visible}.stick.tall .fig{min-height:280px!important}}`;
function css() { if (document.getElementById("coreCss")) return; const s = document.createElement("style"); s.id = "coreCss"; s.textContent = CSS; document.head.appendChild(s); }
const mine = (d, k, h) => { const v = load(d, k); return v ? `<p class="msg">${h}</p>${v.map(x => `<div class="mine">${esc(x)}</div>`).join("")}` : ""; };
const keyBox = d => `<div class="key"><b>重點結論</b>${d.c}<p class="msg">已經放進「思考地圖」。請抄到學習單正面的第 ${d.n} 條。</p></div><p style="margin:10px 0 0"><b>說明：</b>${d.x}</p>${d.nx && d.n > 1 ? `<p style="margin:8px 0 0"><b>接著想：</b>${d.nx}</p>` : ""}`;
// 影片：點了才載入，旁邊留外部連結（學校網路擋住時用）
const FILM = { cell: ["https://www.youtube-nocookie.com/embed/bOugnbVBcVw?playsinline=1&rel=0", "鋅銅電池的示範影片", VID.cell, "到 YouTube 看"], ag: ["https://www.youtube-nocookie.com/embed/x1kVKnIp248?playsinline=1&rel=0", "Cu 和 Ag⁺ 反應的影片", VID.ag, "到 YouTube 看"], li: [VID.liPlay, "Li、Na、K 遇到水的示範影片", VID.li, "到哈佛大學的網頁看"] };
const film = k => `<div class="film" style="margin-top:8px"><button type="button" class="btn" data-play="${k}">▶ 在這裡看影片</button> <a href="${FILM[k][2]}" target="_blank" rel="noopener" style="display:inline-block;padding:10px 4px">播不出來？${FILM[k][3]}</a><div data-f></div></div>`;
document.addEventListener("click", e => { const b = e.target.closest?.(".film [data-play]"); if (!b) return; const f = b.parentElement.querySelector("[data-f]"), on = f.firstChild, [src, t] = FILM[b.dataset.play];
 f.innerHTML = on ? "" : `<iframe src="${src}" title="${t}" referrerpolicy="strict-origin-when-cross-origin" allow="fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>`; b.textContent = on ? "▶ 在這裡看影片" : "✕ 收起影片"; });
function form(el, d, k, done, ready) {
 css(); const p = d[k], v0 = load(d, k), pre = k === "pre"; let obs = null;
 const head = `<span class="tagc">核心提問 ${d.n}・${pre ? "先想" : "現在的想法"}</span><h2>${d.q}</h2>`;
 // 還沒做完這一站：先說明還要做什麼，不顯示填不了的格子
 const wait = () => { el.className = "core corewaiting"; el.innerHTML = `<span class="tagc">核心提問 ${d.n}・現在的想法</span><p style="margin:6px 0"><b>做完這一站，這裡就會出現最後一題。</b><br>還要做：${p.todo}</p><button class="btn alt" data-jump>帶我去還沒做的地方</button>`; el.querySelector("[data-jump]").onclick = () => jump(p.go); };
 const show = v => { el.className = "core"; el.innerHTML = head + (pre ? "" : mine(d, "pre", "你一開始寫的：")) + `<p class="msg">${pre ? "已送出：" : "你現在寫的："}</p>${v.map(x => `<div class="mine">${esc(x)}</div>`).join("")}<button class="btn alt" data-edit style="margin-top:4px">修改</button>${p.vid ? film(p.vid) : ""}${pre ? "" : keyBox(d)}`; el.querySelector("[data-edit]").onclick = () => edit(v); };
 const edit = old => { el.className = "core"; const dr = old ? null : draft(d, k);
  el.innerHTML = head + (pre ? "" : mine(d, "pre", "你一開始寫的：")) + `${p.lead ? `<p style="margin:6px 0">${p.lead}</p>` : ""}${p.vid ? film(p.vid) : ""}${p.f.map((t, i) => `<label>${t}<textarea rows="${p.f.length > 2 ? 2 : 3}" data-c="${i}" maxlength="600">${old ? esc(old[i]) : esc(dr?.[i] || "")}</textarea></label>`).join("")}<p class="msg" data-e role="alert" style="color:var(--pos,#c0262d);font-weight:700"></p><div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-go2>${old ? "儲存修改" : pre ? (d.step ? "送出預測，看影片" : "送出想法，開始這一站") : "送出，看重點結論"}</button>${old ? `<button class="btn alt" data-no>取消</button>` : ""}</div><p class="msg" data-m>${old ? "儲存後，老師會看到新的版本，第一版也會留著。" : pre ? "這是你的預測，不評分，送出後還可以修改。" : "先寫自己的話，再看重點結論。送出後還可以修改。"}</p>`;
  if (!old) el.oninput = () => draft(d, k, [...el.querySelectorAll("textarea")].map(x => x.value)); else el.oninput = null;
  if (old) el.querySelector("[data-no]").onclick = () => show(old);
  el.querySelector("[data-go2]").onclick = () => { const v = [...el.querySelectorAll("textarea")].map(x => x.value.trim());
   if (v.some(x => x.length < 2)) { el.querySelector("[data-e]").textContent = "每一格都要寫一點想法，至少 2 個字。"; return; }
   if (!old || JSON.stringify(old) !== JSON.stringify(v)) keep(d, k, v); if (!old) draft(d, k, null); el.oninput = null; show(v); if (!old && done) done(true); }; };
 if (v0) { show(v0); done && done(false); return; }
 if (!ready || ready()) return edit();
 wait(); obs = new MutationObserver(() => { if (ready()) { obs.disconnect(); edit(); } }); obs.observe(ready.el, { childList: true, subtree: true });
}
// 捲到還沒答完的題目，沒有的話就捲到還要操作的按鈕
function jump(sel) {
 const vis = x => x.offsetParent !== null, q = [...document.querySelectorAll("#main .q")].find(x => vis(x) && !x.querySelector(".opt.yes") && x.querySelector(".opt:not([disabled]),[data-send]:not([disabled])"));
 const t = q || [...document.querySelectorAll(sel)].filter(x => vis(x) && !x.disabled && x.offsetHeight > 0).pop(); if (!t) return;
 // 上方有固定的圖時，讓題目停在圖的下面
 const cover = innerWidth > 820 ? 0 : Math.max(0, ...[...document.querySelectorAll(".figbox,.stick:not(.tall)")].filter(x => vis(x) && !x.contains(t) && getComputedStyle(x).position === "sticky" && x.parentElement.contains(t)).map(x => x.offsetHeight));
 t.style.scrollMarginTop = cover + 12 + "px"; t.scrollIntoView({ behavior: "smooth", block: "start" }); t.classList.add("flash"); setTimeout(() => t.classList.remove("flash"), 2500);
}
// 手機上固定在上方的卡片如果裝不下，就不固定，免得按鈕被藏在卡片裡面
const fit = () => document.querySelectorAll(".stick").forEach(x => { if (innerWidth > 820) { x.classList.remove("tall"); return; } if (x.offsetParent && !x.classList.contains("tall") && x.scrollHeight > x.clientHeight + 4) x.classList.add("tall"); });
if (document.getElementById("main")) { css(); let t = 0; const go = () => { if (!t) t = setTimeout(() => { t = 0; fit(); }, 150); }; new MutationObserver(go).observe(document.getElementById("main"), { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] }); addEventListener("resize", go); }
// 記住這一站的操作（點選、選單、勾選），重新整理後照順序重做一次，不用從頭來
// 選擇題、填空題、文字題各自有存檔，不記在這裡
function redo(body, key) {
 if (DEMO) return; let log = [], busy = true; try { log = JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { }
 const css1 = v => String(v).replace(/["\\]/g, "\\$&"), own = x => { if (/^(BUTTON|INPUT|SELECT)$/.test(x.tagName) || x.classList.contains("drop")) return true; return [...x.attributes].some(a => a.name.startsWith("data-")); };
 const addr = t => { let x = t; while (x && x !== body && !own(x)) x = x.parentElement; if (!x || x === body || x.closest(".q,.core") || /^(TEXTAREA)$/.test(x.tagName)) return null;
  let sel = x.id ? "#" + x.id : x.tagName.toLowerCase() + [...x.attributes].filter(a => a.name.startsWith("data-") || (a.name === "value" && x.tagName === "INPUT")).map(a => `[${a.name}="${css1(a.value)}"]`).join("");
  if (!x.id) { const p = x.parentElement.closest("[id]"); if (p && body.contains(p)) sel = "#" + p.id + " " + sel; }
  return [sel, [...body.querySelectorAll(sel)].indexOf(x)]; };
 const put = e => { log.push(e); if (log.length > 3000) log.shift(); cur = { log, key }; try { localStorage.setItem(key, JSON.stringify(log)); } catch (x) { } };
 log.forEach(([sel, i, v]) => { try { const x = body.querySelectorAll(sel)[i]; if (!x || x.disabled) return; if (v != null) { x.value = v; x.dispatchEvent(new Event("input", { bubbles: true })); x.dispatchEvent(new Event("change", { bubbles: true })); } else x.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })); } catch (e) { console.error(e); } }); busy = false;
 body.addEventListener("click", e => { if (busy || e.target.closest("select")) return; if (e.target.closest("label") && !e.target.closest("input")) return; const a = addr(e.target); if (a) put(a); }, true);
 body.addEventListener("change", e => { const t = e.target; if (busy || t.type === "checkbox" || t.type === "radio" || t.tagName === "TEXTAREA") return; const a = addr(t); if (a) put([...a, t.value]); }, true);
 body.addEventListener("drop", e => { const d = e.dataTransfer?.getData("text/plain"), z = addr(e.target); if (d && z) { put([`[data-dev="${css1(d)}"]`, 0]); put(z); } }, true);
}
// 剛才的 n 次點選沒有生效（例如還沒輪到這一步），不要記
const forget = n => { if (!cur) return; cur.log.splice(-n); try { localStorage.setItem(cur.key, JSON.stringify(cur.log)); } catch (e) { } };
// 還沒送出的草稿，重新整理後帶回來
const dkey = (d, k) => "echem:draft:" + d.n + k;
const draft = (d, k, v) => { if (DEMO) return null; try { if (v === undefined) return JSON.parse(localStorage.getItem(dkey(d, k)) || "null"); v ? localStorage.setItem(dkey(d, k), JSON.stringify(v)) : localStorage.removeItem(dkey(d, k)); } catch (e) { } return null; };
// 每一站：先送出「先想」，才出現原本的內容；最下面是「現在的想法」
function mount(host, page, st, render) {
 const pres = N.filter(d => !d.step && d.pre && d.pre.page === page && d.pre.st === st), posts = N.filter(d => !d.step && d.post && d.post.page === page && d.post.st === st);
 const top = document.createElement("div"), body = document.createElement("div"), end = document.createElement("div"); host.append(top, body, end);
 let left = pres.length; let open = posts.length; const go = () => { css(); if (open) body.classList.add("corewait"); render(body); redo(body, `echem:log:${page}:${st}`); posts.forEach(d => { const e = document.createElement("div"); end.appendChild(e); const ready = () => !d.post.need || body.textContent.includes(d.post.need); ready.el = body; form(e, d, "post", () => { if (--open === 0) body.classList.remove("corewait"); }, ready); }); };
 if (!left) return go();
 pres.forEach(d => { const e = document.createElement("div"); top.appendChild(e); form(e, d, "pre", () => { if (--left === 0) go(); }); });
}
// 第 3 題：預測 → 影片 → 解釋，放在題目流程中間
const step3 = () => ({ html: `<div data-c3></div><div data-c3v></div>`, wait: 1, after: (el, nx) => { const d = N[2], v = el.querySelector("[data-c3v]");
 form(el.querySelector("[data-c3]"), d, "pre", () => {
  css(); v.className = "core"; v.innerHTML = `<span class="tagc">觀察</span><h2>看影片：Li、Na、K 遇到水</h2><p style="margin:6px 0">依序看三種金屬，留意有沒有起火。這是危險實驗，只看影片，不要自己做。</p>${film("li")}${load(d, "post") ? "" : `<div style="margin-top:10px"><button class="btn" data-seen>看完了，繼續</button></div>`}`;
  const s = v.querySelector("[data-seen]"); let seen = false; try { seen = !DEMO && localStorage.getItem("echem:seen3") === "1"; } catch (e) { }
  if (!s) nx(); else if (seen) { s.remove(); nx(); } else s.onclick = () => { try { if (!DEMO) localStorage.setItem("echem:seen3", "1"); } catch (e) { } s.remove(); nx(); }; }); } });
const step3b = () => ({ html: `<div data-c3b></div>`, wait: 1, after: (el, nx) => form(el.querySelector("[data-c3b]"), N[2], "post", () => nx()) });
// 思考地圖：學生頁、教師頁、PDF 共用
const MAPCSS = `.tm{max-width:760px;margin:0 auto}.tm .nd{border:2px solid #b45a2a;border-radius:16px;padding:12px 16px;break-inside:avoid}.tm .nd h3{margin:0 0 6px;font-size:17px}.tm .nd.off{border:2px dashed #9aa3ab;opacity:.7}.tm .ln{display:grid;grid-template-columns:6.5em 1fr;gap:4px 10px;margin:6px 0}.tm .ln>b{font-size:14px}.tm .ln>div{white-space:pre-wrap;overflow-wrap:anywhere}.tm .ky{background:#e6f3ea;color:#17301f;border-radius:10px;padding:8px 12px;margin-top:8px}.tm .ar{text-align:center;padding:4px 0 6px;font-weight:700;break-inside:avoid;break-after:avoid}.tm .ar i{display:block;width:3px;height:16px;background:#b45a2a;margin:0 auto}.tm .ar u{display:block;width:0;height:0;margin:2px auto 0;border:7px solid transparent;border-top-color:#b45a2a;border-bottom:0;text-decoration:none}`;
const has = (n, k) => vers(N[n - 1], k).length > 0;
const last = r => { const a = r?.attempts; return a?.length ? a[a.length - 1].v : null; };
function map(recs, all) {
 const val = (d, k) => d[k] ? last(recs[qid(d, k)]) : null;
 const st = N.map(d => ({ d, a: val(d, "pre"), b: val(d, "post") }));
 return `<style>${MAPCSS}</style><div class="tm">` + st.map(({ d, a, b }, i) => {
  const on = all || a || b, line = (h, v) => `<div class="ln"><b>${h}</b><div>${v ? v.map(esc).join("\n") : "（還沒寫）"}</div></div>`;
  const nd = on ? `<div class="nd"><h3>${d.n}　${d.q}</h3>${d.pre ? line("一開始", a) : ""}${line("現在", b)}${b ? `<div class="ky"><b>重點結論　</b>${d.c}</div>` : `<p style="margin:6px 0 0;font-size:14px">${d.n === 1 && a ? "先留著這個問題，到「相對電位 ⑤」再回答。" : `到「${where(d.post)}」寫下現在的想法，重點結論就會出現。`}</p>`}</div>`
   : `<div class="nd off"><h3>${d.n}　還沒打開</h3><p style="margin:0;font-size:14px">做到「${where(d.pre || d.post)}」就會打開。</p></div>`;
  const nxt = i < N.length - 1 ? `<div class="ar">${on && (b || d.n === 1) ? d.nx : ""}<i></i><u></u></div>` : ""; return nd + nxt; }).join("") + `</div>`;
}
globalThis.CORE = { N, qid, isCore, mount, step3, step3b, missing, last, has, forget, map, where, esc };
})();
