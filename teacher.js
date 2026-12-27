import { auth, db, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut, doc, getDoc, setDoc, collection, query, where, onSnapshot, getDocs, serverTimestamp, deleteDoc, $, esc, openPortfolio, statusOf, allQuestions, tabLabel, attText } from "./common.js";

let me = null, rooms = [], cur = null, unsub = [], students = {}, answers = {};

onAuthStateChanged(auth, async u => {
  if (!u || u.isAnonymous) { $("login").classList.remove("hide"); $("app").classList.add("hide"); return; }
  me = u;
  $("who").textContent = `${u.displayName || ""}（${u.email}）`;
  $("login").classList.add("hide"); $("app").classList.remove("hide");
  await setDoc(doc(db, "teachers", u.uid), { name: u.displayName || "", email: u.email, lastLogin: serverTimestamp() }, { merge: true });
  await loadRooms();
});
$("gin").onclick = async () => {
  try { await signInWithPopup(auth, new GoogleAuthProvider()); }
  catch (e) { $("lmsg").textContent = "登入失敗：" + e.message; }
};
$("out").onclick = () => signOut(auth).then(() => location.reload());

async function loadRooms() {
  const s = await getDocs(query(collection(db, "classrooms"), where("ownerUid", "==", me.uid)));
  rooms = []; s.forEach(d => rooms.push({ code: d.id, ...d.data() }));
  rooms.sort((a, b) => String(b.year).localeCompare(String(a.year)) || String(a.className).localeCompare(String(b.className)));
  $("rooms").innerHTML = rooms.length ? rooms.map(r => `<button class="chip ${cur && cur.code === r.code ? "ref" : ""}" data-c="${r.code}">${esc(r.className)}<small>${esc(r.year)}｜${r.code}</small></button>`).join("") : `<p class="note">還沒有教室，先在右邊建立一間。</p>`;
}
$("rooms").onclick = e => { const b = e.target.closest(".chip"); if (b) open(rooms.find(r => r.code === b.dataset.c)); };

const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const gen = () => Array.from(crypto.getRandomValues(new Uint32Array(6)), n => ALPHA[n % ALPHA.length]).join("");
$("mk").onclick = async () => {
  const school = $("school").value.trim(), year = $("year").value.trim(), className = $("cls").value.trim();
  if (!school || !year || !className) { $("mkmsg").textContent = "三格都要填。"; return; }
  for (let t = 0; t < 5; t++) {
    const code = gen();
    const ex = await getDoc(doc(db, "classrooms", code));
    if (ex.exists()) continue;
    await setDoc(doc(db, "classrooms", code), { ownerUid: me.uid, teacherName: me.displayName || "", school, year, className, createdAt: serverTimestamp() });
    $("mkmsg").textContent = `已建立：${className}，代碼 ${code}`;
    await loadRooms(); open(rooms.find(r => r.code === code)); return;
  }
  $("mkmsg").textContent = "產生代碼失敗，請再按一次。";
};

function open(r) {
  if (!r) return;
  unsub.forEach(f => f()); unsub = []; students = {}; answers = {}; cur = r;
  loadRooms();
  $("board").classList.remove("hide");
  $("rTitle").textContent = `${r.school}｜${r.year} 學年度｜${r.className}`;
  $("rCode").textContent = r.code;
  unsub.push(onSnapshot(collection(db, "classrooms", r.code, "students"), s => { s.forEach(d => students[d.id] = d.data()); draw(); }));
  unsub.push(onSnapshot(collection(db, "classrooms", r.code, "answers"), s => { s.docChanges().forEach(c => { if (c.type === "removed") delete answers[c.doc.id]; else answers[c.doc.id] = c.doc.data(); }); draw(); }));
}

// 同一座號若換裝置登入，合併成同一列，取較新的作答
function bySeat() {
  const map = {};
  Object.entries(students).forEach(([uid, s]) => { const k = s.seat; (map[k] ||= { seat: s.seat, name: s.name, uids: [], recs: {} }).uids.push(uid); map[k].name = s.name; });
  Object.values(answers).forEach(a => {
    const k = a.seat; const row = (map[k] ||= { seat: a.seat, name: a.name, uids: [], recs: {} });
    const old = row.recs[a.qid];
    const n = x => x.attempts?.length || 0, when = x => x.updatedAt?.toMillis?.() ?? Infinity;
    // 選擇題取作答較完整的那筆；文字題取最新的那筆
    if (!old || (a.kind === "text" && when(a) !== when(old) ? when(a) > when(old) : n(a) > n(old))) row.recs[a.qid] = a;
  });
  return Object.values(map).sort((a, b) => a.seat - b.seat);
}

function draw() {
  const rows = bySeat();
  const QL = allQuestions(...rows.map(r => r.recs));
  $("rSum").textContent = `已登入 ${rows.length} 人`;
  // 核心提問：先想／現在 並列。重畫時保留老師已經點開的題目
  const opened = new Set([...$("coreLive").querySelectorAll("details[open]")].map(d => d.dataset.n));
  $("coreLive").innerHTML = CORE.N.map(d => {
    const val = (r, k) => d[k] ? (CORE.last(r.recs[CORE.qid(d, k)]) || []).join("\n") : "";
    const old = (r, k) => { const a = d[k] && r.recs[CORE.qid(d, k)]?.attempts; return a?.length > 1 ? `<p class="note" style="margin:4px 0 0">改過 ${a.length - 1} 次。第一版：${esc(a[0].v.join("／"))}</p>` : ""; };
    const L = rows.map(r => ({ r, a: val(r, "pre"), b: val(r, "post") })).filter(x => x.a || x.b);
    return `<details class="adv" data-n="${d.n}" ${opened.has(String(d.n)) ? "open" : ""}><summary>${d.n}　${esc(d.q)}</summary>${L.length ? `<div class="scroll"><table><tr><th>座號</th><th>先想</th><th>現在</th></tr>${L.map(x => `<tr><td>${esc(x.r.seat)} ${esc(x.r.name)}</td><td style="white-space:pre-wrap">${esc(x.a)}${old(x.r, "pre")}</td><td style="white-space:pre-wrap">${esc(x.b)}${old(x.r, "post")}</td></tr>`).join("")}</table></div>` : `<p class="note">還沒有人送出。</p>`}<p class="note"><b>重點結論：</b>${d.c}</p></details>`;
  }).join("");
  // 每題統計
  $("stats").innerHTML = QL.map((q, n) => {
    if (CORE.isCore(q.id)) return "";
    const rs = rows.map(r => r.recs[q.id]).filter(Boolean);
    const c = { first: 0, second: 0, revealed: 0, trying: 0 };
    const wrongPick = (q.opts || []).map(() => 0), wrongText = {};
    rs.forEach(r => { c[statusOf(r)]++; (r.attempts || []).forEach(a => { if (a.ok) return; if (a.c != null && q.opts) wrongPick[a.c]++; else { const t = attText(q, a); if (t) wrongText[t] = (wrongText[t] || 0) + 1; } }); });
    const tot = rows.length || 1, pct = k => (100 * c[k] / tot);
    const wrongs = wrongPick.map((v, i) => [v, i]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]);
    return `<div class="q"><p class="note" style="margin:0">${esc(tabLabel(q))}</p><p class="stem">${n + 1}. ${esc(q.stem)}</p>
      <div class="bar" role="img" aria-label="第 1 次答對 ${c.first} 人，提示後答對 ${c.second} 人，公布答案 ${c.revealed} 人"><i style="width:${pct("first")}%;background:var(--ok)"></i><i style="width:${pct("second")}%;background:var(--cu)"></i><i style="width:${pct("revealed")}%;background:var(--zn)"></i><i style="width:${pct("trying")}%;background:var(--mute)"></i></div>
      <p class="note">第 1 次答對 ${c.first}｜提示後答對 ${c.second}｜公布答案 ${c.revealed}｜作答中 ${c.trying}｜未作答 ${rows.length - rs.length}（共 ${rows.length} 人）</p>
      ${wrongs.length ? `<p class="note">常見錯誤選項：${wrongs.map(([v, i]) => `「${esc(q.opts[i])}」${v} 次`).join("、")}</p>` : ""}
      ${Object.keys(wrongText).length ? `<p class="note">學生寫錯的內容：${Object.entries(wrongText).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t, v]) => `「${esc(t)}」${v} 次`).join("、")}</p>` : ""}
      ${q.kind === "text" ? `<details><summary>看全班寫的內容</summary><ul>${rs.map(r => `<li>${esc(r.seat + " 號 " + r.name)}：${esc(attText(q, (r.attempts || []).slice(-1)[0] || {}))}</li>`).join("")}</ul></details>` : ""}</div>`;
  }).join("");
  // 學生 × 題目
  const mark = r => { const s = statusOf(r); return { first: ["1", "var(--okS)"], second: ["2", "var(--cuS)"], revealed: ["✕", "var(--znS)"], trying: ["…", ""], none: ["", ""] }[s]; };
  $("grid").innerHTML = `<tr><th>座號</th><th>姓名</th>${QL.map((q, n) => `<th title="${esc(q.stem)}">${n + 1}</th>`).join("")}</tr>` +
    rows.map((r, i) => `<tr><td class="n">${r.seat}</td><td><a href="#" data-i="${i}">${esc(r.name)}</a></td>${QL.map(q => { const [t, bg] = q.kind === "text" && r.recs[q.id] ? ["✎", ""] : mark(r.recs[q.id]); return `<td style="text-align:center;background:${bg}">${t}</td>`; }).join("")}</tr>`).join("");
  $("grid").onclick = e => { const a = e.target.closest("a[data-i]"); if (!a) return; e.preventDefault(); const r = rows[+a.dataset.i]; openPortfolio({ school: cur.school, year: cur.year, className: cur.className, seat: r.seat, name: r.name }, r.recs, QL); };
}

$("csv").onclick = () => {
  const rows = bySeat();
  const QL = allQuestions(...rows.map(r => r.recs));
  const lab = { first: "第1次答對", second: "提示後答對", revealed: "公布答案", trying: "作答中", none: "" };
  const head = ["學校", "學年度", "班級", "座號", "姓名", ...QL.flatMap((q, n) => [`第${n + 1}題結果`, `第${n + 1}題作答紀錄`])];
  const lines = rows.map(r => [cur.school, cur.year, cur.className, r.seat, r.name, ...QL.flatMap(q => { const a = r.recs[q.id]; return [lab[statusOf(a)], (a?.attempts || []).map(x => attText(q, x) + (q.kind === "text" ? "" : x.ok ? "(✓)" : "(✗)")).join(" → ")]; })]);
  const csv = "﻿" + [head, ...lines].map(l => l.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `電化學作答_${cur.year}_${cur.className}.csv`; a.click();
};

// 刪除教室：要輸入代碼確認；先刪作答與名單，再刪教室
$("del").onclick = async () => {
  if (!cur) return;
  const c = prompt(`確定刪除「${cur.className}」？教室裡的學生名單與所有作答都會一起刪除，無法復原。\n請輸入教室代碼 ${cur.code} 確認：`);
  if (c === null) return;
  if (c.trim().toUpperCase() !== cur.code) { alert("代碼不符，沒有刪除。"); return; }
  const code = cur.code;
  try {
    unsub.forEach(f => f()); unsub = [];
    for (const sub of ["answers", "students"]) {
      const s = await getDocs(collection(db, "classrooms", code, sub));
      await Promise.all(s.docs.map(d => deleteDoc(d.ref)));
    }
    await deleteDoc(doc(db, "classrooms", code));
    cur = null; $("board").classList.add("hide"); $("mkmsg").textContent = `已刪除教室 ${code}。`;
    await loadRooms();
  } catch (e) { alert("刪除失敗：" + e.message); }
};
