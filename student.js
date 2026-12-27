import { auth, db, signInAnonymously, onAuthStateChanged, signOut, doc, getDoc, setDoc, collection, query, where, getDocs, serverTimestamp, $, esc, openPortfolio, statusOf, allQuestions } from "./common.js";

let uid = null, me = null, recs = {};
const SKEY = "echem_session";
const load = () => { try { return JSON.parse(localStorage.getItem(SKEY)); } catch { return null; } };
const keep = v => { try { v ? localStorage.setItem(SKEY, JSON.stringify(v)) : localStorage.removeItem(SKEY); } catch { } };

// ---------- 分頁 ----------
const TABS = ["concept", "lab", "electrolysis", "refs", "map", "me"];
function show() {
  if (!me) { TABS.forEach(t => $(t).classList.add("hide")); $("login").classList.remove("hide"); return; }
  $("login").classList.add("hide");
  const h = location.hash.slice(1), t = TABS.includes(h) ? h : "concept";
  TABS.forEach(x => $(x).classList.toggle("hide", x !== t));
  document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + t));
  if (t === "me") drawMe();
  if (t === "map") $("mapBox").innerHTML = CORE.map(recs);
  const f = document.querySelector(`#${t} iframe.lab`); if (f) setTimeout(() => f.scrollIntoView({ behavior: "smooth" }), 50);
}
addEventListener("hashchange", show);

// ---------- 登入 ----------
let room = null, switching = false;
onAuthStateChanged(auth, async u => {
  if (switching) return;
  if (!u) { try { await signInAnonymously(auth); } catch (e) { $("lmsg").textContent = "無法連線，請確認網路後重新整理。"; } return; }
  uid = u.uid;
  const s = load();
  if (s && s.uid === uid) {
    const st = await getDoc(doc(db, "classrooms", s.code, "students", uid)).catch(() => null);
    if (st && st.exists()) { me = s; await enter(); return; }
  }
  show();
});
$("look").onclick = async () => {
  const code = $("code").value.trim().toUpperCase();
  if (code.length !== 6) { $("room").textContent = "教室代碼是 6 個字元。"; return; }
  const r = await getDoc(doc(db, "classrooms", code)).catch(() => null);
  if (!r || !r.exists()) { room = null; $("room").textContent = "找不到這個教室，請確認代碼。"; $("who2").classList.add("hide"); return; }
  room = { code, ...r.data() };
  $("room").innerHTML = `<b>${esc(room.school)}｜${esc(room.year)} 學年度｜${esc(room.className)}</b>　老師：${esc(room.teacherName || "")}`;
  $("who2").classList.remove("hide");
};
$("join").onclick = async () => {
  const seat = $("seat").value.trim(), name = $("name").value.trim();
  if (!room || !seat || !name) { $("lmsg").textContent = "請填座號和真實姓名。"; return; }
  $("join").disabled = true;
  try {
    // 同一台裝置換人或換教室：換一個新的身分，清掉上一位的作答，才不會看到或蓋掉別人的答案
    const now = room.code + "|" + +seat; let last = null; try { last = localStorage.getItem("echem_last"); } catch { }
    const other = last && last !== now;
    if (other) {
      const old = {}; Object.keys(localStorage).filter(k => k.startsWith("echem:") || k === "lab_pred").forEach(k => { old[k] = localStorage.getItem(k); localStorage.removeItem(k); });
      try { localStorage.setItem("echem_seat|" + last, JSON.stringify(old)); } catch { }
      try { Object.entries(JSON.parse(localStorage.getItem("echem_seat|" + now) || "{}")).forEach(([k, v]) => localStorage.setItem(k, v)); localStorage.removeItem("echem_seat|" + now); } catch { }
      if (auth.currentUser) { switching = true; await signOut(auth); uid = (await signInAnonymously(auth)).user.uid; }
    }
    await setDoc(doc(db, "classrooms", room.code, "students", uid), { uid, seat: +seat, name, joinedAt: serverTimestamp() });
    me = { uid, code: room.code, seat: +seat, name, school: room.school, year: room.year, className: room.className };
    keep(me); if (other) { location.reload(); return; } await enter();
  } catch (e) { $("lmsg").textContent = "登入失敗：" + e.message; $("join").disabled = false; }
};
$("out").onclick = () => { keep(null); me = null; location.hash = ""; location.reload(); };

async function enter() {
  $("who").textContent = `${me.school}｜${me.className}｜${me.seat} 號 ${me.name}`;
  $("nav").classList.remove("hide");
  try { localStorage.setItem("echem_last", me.code + "|" + me.seat); } catch { }
  const snap = await getDocs(query(collection(db, "classrooms", me.code, "answers"), where("studentUid", "==", uid)));
  recs = {}; const inDb = {}; try { recs = JSON.parse(localStorage.getItem("echem:recs") || "{}"); } catch { }
  snap.forEach(d => { const v = d.data(), o = recs[v.qid]; inDb[v.qid] = Math.max(inDb[v.qid] || 0, v.attempts?.length || 0); if (!o || (v.attempts?.length || 0) > (o.attempts?.length || 0)) recs[v.qid] = v; });
  CORE.missing(recs).forEach(record);
  Object.entries(recs).forEach(([q, r]) => { if ((r.attempts?.length || 0) > (inDb[q] || 0)) { // 本機有、雲端沒有（存檔失敗或換過座號）就補送
      r = { ...r, studentUid: uid, updatedAt: serverTimestamp() }; recs[q] = r; save(q, r); } });
  show();
}

// ---------- 三個實驗室（iframe）的作答紀錄 ----------
const PAGE_TAB = { name: 0, lab: 1, elec: 2 };
const frameOf = src => [...document.querySelectorAll("iframe.lab")].find(f => f.contentWindow === src);
const plain = h => String(h || "").replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<li[^>]*>/g, "• ").replace(/<\/li>/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
addEventListener("message", async e => {
  const d = e.data || {}, f = frameOf(e.source);
  if (d.type === "echem-height") return; // 實驗室用固定高度、內部捲動，示意圖才能固定在畫面上方
  if (d.type === "echem-top") { if (f) f.scrollIntoView({ behavior: "smooth" }); return; }
  if (d.type === "echem-record" && me) record(d);
});
function record(d) {
  const tab = PAGE_TAB[d.page] ?? 0, qid = (d.page || "name") + "_" + d.qid;
  const old = recs[qid], text = d.kind === "text"; let att = d.attempts || [];
  if (old && old.done && !text) return; // 選擇題、填空題保留第一次的結果
  if (old && text) { // 文字題可以修改：每一版都留著，最新的放最後
    const a = old.attempts || [], same = JSON.stringify(a[a.length - 1]?.v) === JSON.stringify(att[att.length - 1]?.v);
    if (same && att.length <= a.length) return;
    if (att.length <= a.length) att = [...a, att[att.length - 1]];
  }
  const data = { studentUid: uid, seat: me.seat, name: me.name, qid, tab, st: d.st ?? 0, stt: d.stt || "", ord: d.ord ?? 0, stem: String(d.stem || "").replace(/\{\d\}/g, "＿＿"), kind: d.kind || (d.opts ? "choice" : "fill"), opts: d.opts || null, a: d.a ?? null, exp: plain(d.x), attempts: att, done: !!d.result, result: d.result || null, updatedAt: serverTimestamp() };
  recs[qid] = data; try { localStorage.setItem("echem:recs", JSON.stringify(recs)); } catch { }
  if (location.hash === "#map") $("mapBox").innerHTML = CORE.map(recs);
  save(qid, data);
}
// 存檔失敗就留著，每 10 秒或網路恢復時再送一次
const unsent = new Map();
async function save(qid, data) {
  unsent.set(qid, data); const late = setTimeout(notice, 4000);
  try { await setDoc(doc(db, "classrooms", me.code, "answers", uid + "_" + qid), data); if (unsent.get(qid) === data) unsent.delete(qid); }
  catch (err) {
    console.error(err);
    // 如果資料庫規則不准改舊紀錄，就另存成新的一筆，讀取時會用版本最多的那筆
    const alt = data.kind === "text" && data.attempts.length > 1 && err?.code === "permission-denied";
    const ok = alt && await setDoc(doc(db, "classrooms", me.code, "answers", uid + "_" + qid + "_r" + data.attempts.length), data).then(() => true, () => false);
    if (ok) { if (unsent.get(qid) === data) unsent.delete(qid); } 
  }
  clearTimeout(late); notice();
}
function notice() { $("unsent").classList.toggle("hide", !unsent.size); }
const resend = () => { if (me) unsent.forEach((data, qid) => save(qid, data)); };
setInterval(resend, 10000); addEventListener("online", resend);

// ---------- 學習歷程 ----------
function drawMe() {
  const c = { first: 0, second: 0, revealed: 0, none: 0, trying: 0 };
  const L = allQuestions(recs).filter(q => q.kind !== "text");
  L.forEach(q => c[statusOf(recs[q.id])]++);
  $("mySum").innerHTML = `<p>已作答 ${L.length} 題（只計已出現的題目，不含不評分的想法與提問）：第 1 次答對 <b>${c.first}</b>、看提示後答對 <b>${c.second}</b>、公布答案 <b>${c.revealed}</b>、未完成 <b>${c.none + c.trying}</b>。</p>`;
}
$("dl").onclick = () => openPortfolio(me, recs, allQuestions(recs));
