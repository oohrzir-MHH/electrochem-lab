import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, collection, query, where, onSnapshot, getDocs, serverTimestamp, deleteDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";
import { QUESTIONS } from "./questions.js";
import "./core.js";

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export { signInAnonymously, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut, doc, getDoc, setDoc, collection, query, where, onSnapshot, getDocs, serverTimestamp, deleteDoc, QUESTIONS };

export const $ = id => document.getElementById(id);
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// 依「題號＋座號」固定洗牌，同一位學生每次看到的順序一樣
export function order(q, seed) {
  let h = 0; for (const ch of q.id + seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const idx = q.opts.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1);[idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx;
}

// 作答狀態：rec = {attempts:[{c,ok}], done, result:'first'|'second'|'revealed'}
export function statusOf(rec) {
  if (!rec || !rec.attempts?.length) return "none";
  if (rec.result === "later") return rec.attempts[rec.attempts.length - 1].ok === false ? "revealed" : "second"; // 預測題、表格題沒有一次答對
  if (rec.result) return rec.result;
  return "trying";
}

// 一道題的作答卡。save(q, rec) 會把結果送到 Firestore
export function renderQuestion(el, q, rec, seed, save) {
  rec = rec || { attempts: [], done: false };
  const ord = order(q, seed);
  const wrong = rec.attempts.filter(a => !a.ok).length;
  let fb = "";
  if (rec.result === "first" || rec.result === "second") fb = `<div class="fb ok"><b>${rec.result === "first" ? "答對了！一次就想通。" : "答對了！提示之後你自己推出來了。"}</b><p>${esc(q.exp)}</p></div>`;
  else if (rec.result === "revealed") fb = `<div class="fb bad"><b>正確答案是「${esc(q.opts[q.a])}」</b><p>${esc(q.exp)}</p></div>`;
  else if (wrong === 1) fb = `<div class="fb hint"><b>還差一點。提示：</b><p>${esc(q.hint)}</p></div>`;
  const tried = new Set(rec.attempts.map(a => a.c));
  el.innerHTML = `<p class="stem">${esc(q.stem)}</p>
  <div class="opts">${ord.map(i => `<label class="opt ${rec.done && i === q.a ? "right" : ""} ${tried.has(i) && i !== q.a ? "tried" : ""}"><input type="radio" name="o_${q.id}" value="${i}" ${rec.done || (tried.has(i) && i !== q.a) ? "disabled" : ""}><span>${esc(q.opts[i])}</span></label>`).join("")}</div>
  ${rec.done ? "" : `<button class="btn cu" data-send>送出答案</button>`}
  ${fb}
  ${q.adv && rec.done ? `<details class="adv"><summary>進階說明</summary><p>${esc(q.adv)}</p></details>` : ""}`;
  const btn = el.querySelector("[data-send]");
  if (btn) btn.onclick = async () => {
    const pick = el.querySelector(`input[name="o_${q.id}"]:checked`);
    if (!pick) { btn.textContent = "請先選一個答案"; return; }
    const c = +pick.value, ok = c === q.a;
    const next = { attempts: [...rec.attempts, { c, ok, at: Date.now() }], done: false };
    if (ok) { next.done = true; next.result = wrong === 0 ? "first" : "second"; }
    else if (wrong + 1 >= 2) { next.done = true; next.result = "revealed"; }
    btn.disabled = true; btn.textContent = "送出中…";
    try { await save(q, next); } catch (e) { btn.disabled = false; btn.textContent = "送出失敗，請再按一次"; console.error(e); return; }
    renderQuestion(el, q, next, seed, save);
  };
}

// 題目清單：三個實驗室的題目都存在作答紀錄裡（依分頁、出現順序排列）
export const TAB_NAME = ["名詞實驗室", "相對電位實驗室", "電解實驗室"];
export const NL_ST = ["電位能與電位", "零點與電位差", "搬電荷做功", "正負極 vs 陰陽極", "電表與電動勢"];
export const tabLabel = q => TAB_NAME[q.tab] + "・" + (q.stt || (q.tab === 0 ? NL_ST[q.st] || "" : ""));
export function allQuestions(...recSets) {
  const m = {};
  recSets.forEach(rs => Object.values(rs || {}).forEach(r => { if (r && r.stem && !m[r.qid]) m[r.qid] = { id: r.qid, tab: r.tab, st: r.st, stt: r.stt || "", ord: r.ord, stem: r.stem, kind: r.kind || "choice", opts: r.opts || null, a: r.a, exp: r.exp || "" }; }));
  return Object.values(m).sort((x, y) => x.tab - y.tab || x.ord - y.ord);
}
// 一次作答的文字：選擇題顯示選項，填空、表格、文字題顯示學生填的內容
export const attText = (q, a) => (a.c != null && q.opts ? q.opts[a.c] : (a.v || []).join("／")) || "";
export function openPortfolio(info, recs, list) {
  const lab = { first: "第 1 次答對", second: "看提示後答對", revealed: "公布答案", trying: "作答中", none: "未作答" };
  const rows = list.filter(q => !CORE.isCore(q.id)).map((q, n) => {
    const r = recs[q.id]; const s = statusOf(r);
    const tries = (r?.attempts || []).map((a, k) => `第 ${k + 1} 次：${esc(attText(q, a))}　${q.kind === "text" ? "" : a.ok ? "✓" : "✗"}`).join("<br>");
    return `<section><h3>${n + 1}. ${esc(q.stem)}</h3><p class="m">${esc(tabLabel(q))}｜結果：<b>${q.kind === "text" ? (r ? "已送出" : "未作答") : lab[s]}</b></p>
    <p>${tries || "（未作答）"}</p>${r?.done && q.opts ? `<p><b>正確答案：</b>${esc(q.opts[q.a])}</p>` : ""}${r?.done && q.exp ? `<p><b>詳解：</b>${esc(q.exp)}</p>` : ""}</section>`;
  }).join("");
  const w = window.open("", "_blank");
  if (!w) { alert("瀏覽器擋住了新視窗，請允許彈出視窗後再按一次。"); return; }
  w.document.write(`<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>學習歷程_${esc(info.className)}_${esc(info.seat)}_${esc(info.name)}</title>
  <style>body{font:15px/1.6 "Noto Sans TC",system-ui,sans-serif;max-width:800px;margin:24px auto;padding:0 16px;color:#191c1f}h1{font-size:22px}h3{font-size:16px;margin:16px 0 4px}.m{color:#5b6168;margin:0}section{border-bottom:1px solid #ddd;padding-bottom:8px;break-inside:avoid}button{font-size:16px;padding:8px 16px}@media print{button{display:none}}</style></head><body>
  <button onclick="print()">下載 PDF（列印 → 另存為 PDF）</button>
  <h1>電化學學習歷程</h1><p>${esc(info.school)}｜${esc(info.year)} 學年度｜${esc(info.className)}｜座號 ${esc(info.seat)}｜${esc(info.name)}</p><p class="m">匯出時間：${new Date().toLocaleString("zh-TW")}</p><h2>我的思考地圖</h2>${CORE.map(recs, true)}<h2 style="break-before:page">逐題作答紀錄</h2>${rows}</body></html>`);
  w.document.close();
}
