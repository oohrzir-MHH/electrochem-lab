// 分頁 2：電解模擬器（選電極 → 選電解質 → 把粒子放到正確的電極 → 比較每種組合需要的電壓 → 預測產物）
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const f2 = v => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(2);

// 粒子：side K＝可能在陰極得電子、A＝可能在陽極失電子、N＝高中範圍不反應；E＝標準還原電位（V）
const P = {
  "Na⁺": { side: "K", E: -2.71, half: "Na⁺ + e⁻ → Na", prod: "Na" },
  "K⁺": { side: "K", E: -2.93, half: "K⁺ + e⁻ → K", prod: "K" },
  "Mg²⁺": { side: "K", E: -2.37, half: "Mg²⁺ + 2e⁻ → Mg", prod: "Mg" },
  "Al³⁺": { side: "K", E: -1.66, half: "Al³⁺ + 3e⁻ → Al", prod: "Al" },
  "Mn²⁺": { side: "K", E: -1.18, half: "Mn²⁺ + 2e⁻ → Mn", prod: "Mn" },
  "Zn²⁺": { side: "K", E: -0.76, half: "Zn²⁺ + 2e⁻ → Zn", prod: "Zn" },
  "Pb²⁺": { side: "K", E: -0.13, half: "Pb²⁺ + 2e⁻ → Pb", prod: "Pb" },
  "H⁺": { side: "K", E: 0.00, half: "2H⁺ + 2e⁻ → H₂", prod: "H₂" },
  "Cu²⁺": { side: "K", E: 0.34, half: "Cu²⁺ + 2e⁻ → Cu", prod: "Cu" },
  "Ag⁺": { side: "K", E: 0.80, half: "Ag⁺ + e⁻ → Ag", prod: "Ag" },
  "H₂O(K)": { show: "H₂O", side: "K", E: -0.83, half: "2H₂O + 2e⁻ → H₂ + 2OH⁻", prod: "H₂" },
  "H₂O(A)": { show: "H₂O", side: "A", E: 1.23, half: "2H₂O → O₂ + 4H⁺ + 4e⁻", prod: "O₂" },
  "Cl⁻": { side: "A", E: 1.36, half: "2Cl⁻ → Cl₂ + 2e⁻", prod: "Cl₂" },
  "I⁻": { side: "A", E: 0.54, half: "2I⁻ → I₂ + 2e⁻", prod: "I₂" },
  "F⁻": { side: "A", E: 2.87, half: "2F⁻ → F₂ + 2e⁻", prod: "F₂" },
  "OH⁻": { side: "A", E: 0.40, half: "4OH⁻ → O₂ + 2H₂O + 4e⁻", prod: "O₂" },
  "O²⁻": { side: "A", E: null, half: "2O²⁻ → O₂ + 4e⁻", prod: "O₂" },
  "SO₄²⁻": { side: "N", hint: "S 的氧化數已經是 +6（最高），沒有電子可以再失去；也不會得到電子變成金屬。" },
  "NO₃⁻": { side: "N", hint: "N 的氧化數已經是 +5（最高），無法再失去電子；高中範圍不討論它被還原。" },
  "Cu": { side: "A", E: 0.34, half: "Cu → Cu²⁺ + 2e⁻", prod: "Cu 溶解" },
  "Ag": { side: "A", E: 0.80, half: "Ag → Ag⁺ + e⁻", prod: "Ag 溶解" },
  "Zn": { side: "A", E: -0.76, half: "Zn → Zn²⁺ + 2e⁻", prod: "Zn 溶解" },
  "Ni": { side: "A", E: -0.25, half: "Ni → Ni²⁺ + 2e⁻", prod: "Ni 溶解" }
};
const HINT = { K: "這個粒子可以「得到」電子嗎？得到電子要去陰極（接電源負極）。", A: "這個粒子可以「失去」電子嗎？失去電子要去陽極（接電源正極）。" };

// 電解質：先熔融、再水溶液
const EL = [
  { k: "NaCl(l)", t: "熔融 NaCl", m: 1, ions: ["Na⁺", "Cl⁻"] },
  { k: "MgCl2(l)", t: "熔融 MgCl₂", m: 1, ions: ["Mg²⁺", "Cl⁻"] },
  { k: "NaOH(l)", t: "熔融 NaOH", m: 1, ions: ["Na⁺", "OH⁻"] },
  { k: "Al2O3(l)", t: "熔融 Al₂O₃（加冰晶石）", m: 1, ions: ["Al³⁺", "O²⁻"] },
  { k: "NaClc", t: "濃 NaCl", ions: ["Na⁺", "Cl⁻"], ex: { A: "Cl⁻", why: "依標準電位，水（+1.23 V）應比 Cl⁻（+1.36 V）先失去電子；但 O₂ 在電極上產生需要過電壓，濃 Cl⁻ 實際產生 Cl₂。這是實驗結果，鹼氯工業就是靠這一點。" } },
  { k: "NaCld", t: "稀 NaCl", ions: ["Na⁺", "Cl⁻"], note: "越稀，O₂ 的比例越高；但沒有明確的濃度界線，結果也和電極材料有關（見分頁 ③）。" },
  { k: "CuSO4", t: "CuSO₄", ions: ["Cu²⁺", "SO₄²⁻"] },
  { k: "CuCl2", t: "CuCl₂", ions: ["Cu²⁺", "Cl⁻"], ex: { A: "Cl⁻", why: "CuCl₂ 溶液中 Cl⁻ 濃度高，實際產生 Cl₂（理由同濃 NaCl：O₂ 的過電壓）。" } },
  { k: "KI", t: "KI", ions: ["K⁺", "I⁻"] },
  { k: "Na2SO4", t: "Na₂SO₄", ions: ["Na⁺", "SO₄²⁻"] },
  { k: "H2SO4", t: "H₂SO₄", ions: ["H⁺", "SO₄²⁻"], acid: 1 },
  { k: "NaOH", t: "NaOH", ions: ["Na⁺", "OH⁻"], base: 1 },
  { k: "AgNO3", t: "AgNO₃", ions: ["Ag⁺", "NO₃⁻"] },
  { k: "ZnSO4", t: "ZnSO₄", ions: ["Zn²⁺", "SO₄²⁻"], note: "用標準電位比，Zn²⁺（−0.76 V）比水（−0.83 V）容易得電子，所以析出鋅。更精確地說，中性水的實際電位約 −0.41 V；鋅仍會析出，是因為 H₂ 在鋅表面產生需要很大的過電壓。" },
  { k: "MnSO4", t: "MnSO₄", ions: ["Mn²⁺", "SO₄²⁻"], note: "高中答案：水被還原產生 H₂（Mn²⁺ 的 −1.18 V 比水低）。實際：加入硫酸銨等特殊條件時，錳可以從水溶液中電鍍出來（△）。" },
  { k: "PbNO32", t: "Pb(NO₃)₂", ions: ["Pb²⁺", "NO₃⁻"] },
  { k: "NaF", t: "NaF", ions: ["Na⁺", "F⁻"] }
];
const ANODES = [["C", "石墨 C（惰性）"], ["Pt", "鉑 Pt（惰性）"], ["Cu", "銅 Cu"], ["Ag", "銀 Ag"], ["Zn", "鋅 Zn"], ["Ni", "鎳 Ni"]];
const CATHODES = [["C", "石墨 C"], ["Pt", "鉑 Pt"], ["Cu", "銅 Cu"], ["Fe", "鐵 Fe"]];

export function initElec(root) {
  let st = { an: null, ca: null, el: null, tokens: [], placed: {}, sel: null, miss: 0, combo: null };
  root.innerHTML = `
  <div class="card"><h2>組一個電解槽</h2>
  <div class="fig" id="eFig" style="min-height:260px"><svg id="eSvg" role="img" aria-label="電解槽：電源、陽極、陰極與電解質"></svg></div>
  <h3>1. 先選電極材料</h3>
  <p class="note">陽極接電源正極，陰極接電源負極。</p>
  <p><b>陽極</b></p><div class="chips" id="eAn"></div>
  <p><b>陰極</b></p><div class="chips" id="eCa"></div>
  <h3>2. 再選電解質</h3>
  <p class="note">先試熔融態，再試水溶液。</p>
  <p><b>熔融態</b></p><div class="chips" id="eM"></div>
  <p><b>水溶液</b></p><div class="chips" id="eA"></div>
  </div>
  <div class="card hide" id="eStep3"><h3>3. 誰會來搶電子、誰會來給電子？</h3>
  <p class="note">點一個粒子，再點它該去的地方（電腦可以直接拖拉）。放對了會顯示它的半反應和標準電位。</p>
  <div class="chips" id="eTok"></div>
  <div class="grid" style="margin-top:10px">
   <div class="bin" data-b="K"><b>陰極（接負極）：可能得到電子</b><div class="slot" id="binK"></div></div>
   <div class="bin" data-b="A"><b>陽極（接正極）：可能失去電子</b><div class="slot" id="binA"></div></div>
  </div>
  <div class="bin" data-b="N" style="margin-top:10px"><b>兩邊都很難反應</b><div class="slot" id="binN"></div></div>
  <p id="eMsg" class="note"></p>
  </div>
  <div class="card hide" id="eStep4"><h3>4. 比較每一種組合需要多少電壓</h3>
  <p class="note">需要的電壓 ＝ 陽極粒子的電位 − 陰極粒子的電位。點一個組合，當作你的預測，再按揭曉。</p>
  <div class="scroll"><table id="eCombo"></table></div>
  <div class="row"><button class="btn cu" id="eRev">揭曉</button></div>
  <div id="eRes"></div>
  </div>`;
  const $ = s => root.querySelector(s);
  const chips = (el, arr, cur, pre) => { el.innerHTML = arr.map(([k, t]) => `<button class="chip ${cur === k ? "sel" : ""}" data-k="${pre}${k}">${t}</button>`).join(""); };

  function drawPick() {
    chips($("#eAn"), ANODES, st.an, "an:"); chips($("#eCa"), CATHODES, st.ca, "ca:");
    chips($("#eM"), EL.filter(e => e.m).map(e => [e.k, e.t]), st.el?.k, "el:");
    chips($("#eA"), EL.filter(e => !e.m).map(e => [e.k, e.t]), st.el?.k, "el:");
    const molten = st.el?.m;
    root.querySelectorAll('[data-k^="an:"]').forEach(b => { const k = b.dataset.k.slice(3); b.disabled = molten && !["C", "Pt"].includes(k); });
    drawSvg();
  }
  root.addEventListener("click", e => {
    const b = e.target.closest("[data-k]"); if (!b) return;
    const [g, k] = b.dataset.k.split(":");
    if (g === "an") st.an = k; if (g === "ca") st.ca = k;
    if (g === "el") { st.el = EL.find(x => x.k === k); if (st.el.m && !["C", "Pt", null].includes(st.an)) st.an = "C"; }
    if (st.an && st.ca && st.el) startTokens(); else drawPick();
  });

  function startTokens() {
    const e = st.el, t = [...e.ions];
    if (e.acid || e.base) { /* 酸、鹼的 H⁺、OH⁻ 已在離子中 */ }
    if (!e.m) t.push("H₂O(K)", "H₂O(A)");
    if (!e.m && ["Cu", "Ag", "Zn", "Ni"].includes(st.an)) t.push(st.an);
    st.tokens = t.sort(() => Math.random() - .5); st.placed = {}; st.sel = null; st.miss = 0; st.combo = null;
    $("#eStep3").classList.remove("hide"); $("#eStep4").classList.add("hide"); $("#eRes").innerHTML = "";
    $("#eMsg").textContent = st.an !== "C" && st.an !== "Pt" && !e.m ? `注意：陽極是 ${st.an}，電極本身也可能失去電子。` : (e.m ? "熔融狀態沒有水。" : "水溶液裡別忘了水分子。");
    drawPick(); drawTokens();
  }
  const label = k => (P[k].show || k) + (["Cu", "Ag", "Zn", "Ni"].includes(k) ? "（陽極本身）" : "");
  function drawTokens() {
    $("#eTok").innerHTML = st.tokens.filter(k => !st.placed[k]).map(k => `<button class="chip ${st.sel === k ? "sel" : ""}" draggable="true" data-t="${esc(k)}">${esc(label(k))}</button>`).join("") || `<span class="note">全部放好了。</span>`;
    ["K", "A", "N"].forEach(b => {
      $("#bin" + b).innerHTML = st.tokens.filter(k => st.placed[k] === b).map(k => {
        const p = P[k];
        return `<div class="placed"><b>${esc(label(k))}</b>${p.half ? `<br><span>${esc(p.half)}</span>` : ""}${p.E != null ? `<br><span class="note">標準電位 ${f2(p.E)} V</span>` : p.side !== "N" ? `<br><span class="note">熔融態（不用水溶液電位比較）</span>` : `<br><span class="note">${esc(p.hint)}</span>`}</div>`;
      }).join("");
    });
    if (st.tokens.every(k => st.placed[k])) showCombos();
  }
  function place(k, b) {
    if (!k) return;
    // 兩個 H₂O 看起來一樣：放到哪一邊，就算是那一邊的 H₂O
    if (k.startsWith("H₂O(") && (b === "K" || b === "A")) { const other = "H₂O(" + b + ")"; if (!st.placed[other]) k = other; }
    const p = P[k];
    if (p.side === b) { st.placed[k] = b; st.sel = null; $("#eMsg").textContent = "放對了！"; }
    else { st.miss++; $("#eMsg").textContent = p.side === "N" ? `不對。提示：${HINT[b]}` : `不對。提示：${HINT[b]}`; st.sel = null; }
    drawTokens();
  }
  $("#eTok").addEventListener("click", e => { const t = e.target.closest("[data-t]"); if (!t) return; st.sel = t.dataset.t; drawTokens(); });
  root.querySelectorAll(".bin").forEach(bin => {
    bin.addEventListener("click", () => { if (st.sel) place(st.sel, bin.dataset.b); });
    bin.addEventListener("dragover", e => e.preventDefault());
    bin.addEventListener("drop", e => { e.preventDefault(); place(e.dataTransfer.getData("text/plain"), bin.dataset.b); });
  });
  $("#eTok").addEventListener("dragstart", e => { const t = e.target.closest("[data-t]"); if (t) e.dataTransfer.setData("text/plain", t.dataset.t); });

  function combos() {
    const K = st.tokens.filter(k => P[k].side === "K"), A = st.tokens.filter(k => P[k].side === "A");
    const out = []; K.forEach(k => A.forEach(a => out.push({ k, a, v: (!st.el.m && P[a].E != null && P[k].E != null) ? +(P[a].E - P[k].E).toFixed(2) : null })));
    return out.sort((x, y) => (x.v ?? 0) - (y.v ?? 0));
  }
  function answer() {
    const e = st.el, cs = combos();
    if (e.m) return cs[0];
    let best = cs[0];
    if (e.ex && e.ex.A && !["Cu", "Ag", "Zn", "Ni"].includes(st.an)) best = cs.filter(c => c.a === e.ex.A).sort((x, y) => x.v - y.v)[0];
    return best;
  }
  function showCombos() {
    $("#eStep4").classList.remove("hide");
    const cs = combos();
    $("#eCombo").innerHTML = `<tr><th>陰極得電子</th><th>陽極失電子</th><th>需要的電壓</th></tr>` + cs.map((c, i) => `<tr class="cb ${st.combo === i ? "pick" : ""}" data-i="${i}" style="cursor:pointer"><td>${esc(P[c.k].show || c.k)} → ${esc(P[c.k].prod)}</td><td>${esc(label(c.a))} → ${esc(P[c.a].prod)}</td><td class="n">${c.v == null ? "熔融態，只有這一組" : c.v.toFixed(2) + " V"}</td></tr>`).join("");
    $("#eCombo").onclick = ev => { const r = ev.target.closest("tr[data-i]"); if (!r) return; st.combo = +r.dataset.i; showCombos(); };
  }
  $("#eRev").onclick = () => {
    if (st.combo === null) { $("#eRes").innerHTML = `<p class="note">先點一個組合當作你的預測。</p>`; return; }
    const cs = combos(), best = answer(), pick = cs[st.combo], ok = pick.k === best.k && pick.a === best.a;
    const minV = cs[0];
    const e = st.el;
    let why = e.m ? "熔融狀態沒有水，陽離子得電子、陰離子失電子。" :
      `需要電壓最小的組合最先發生：陰極是 ${P[minV.k].show || minV.k}（電位最高、最容易得電子），陽極是 ${label(minV.a)}（電位最低、最容易失電子）。`;
    if (e.ex && best.a !== minV.a) why += `<br><b>例外：</b>${esc(e.ex.why)}`;
    if (e.note) why += `<br><b>補充：</b>${esc(e.note)}`;
    const near = best.k === "H₂O(K)" ? "陰極附近 OH⁻ 增加，變鹼性。" : "";
    const nearA = best.a === "H₂O(A)" ? "陽極附近 H⁺ 增加，變酸性。" : "";
    $("#eRes").innerHTML = `<div class="fb ${ok ? "ok" : "bad"}"><b>${ok ? "預測正確！" : "實際結果不是這一組。"}</b>
      <p>陰極：${esc(P[best.k].half)}　→ <b>${esc(P[best.k].prod)}</b></p>
      <p>陽極：${esc(P[best.a].half)}　→ <b>${esc(P[best.a].prod)}</b></p>
      <p>${why}</p><p>${near} ${nearA}</p>
      <p class="note">放錯的次數：${st.miss}</p></div>`;
  };

  function drawSvg() {
    const s = $("#eSvg"), W = s.clientWidth || 600, H = s.clientHeight || 260;
    const bx = W * .2, bw = W * .6, by = H * .38, bh = H * .52, xa = bx + bw * .28, xc = bx + bw * .72;
    const ion = st.el ? st.el.t : "選一種電解質";
    s.innerHTML = `<rect x="${W / 2 - 40}" y="10" width="80" height="34" rx="6" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/><text x="${W / 2}" y="32" text-anchor="middle" font-size="14" fill="var(--ink)">直流電源</text>
    <text x="${W / 2 - 52}" y="32" text-anchor="end" font-size="16" font-weight="900" fill="var(--red)">＋</text><text x="${W / 2 + 52}" y="32" font-size="16" font-weight="900" fill="var(--zn)">−</text>
    <path d="M${W / 2 - 40} 27 H ${xa} V ${by + 10}" fill="none" stroke="var(--red)" stroke-width="2.5"/><path d="M${W / 2 + 40} 27 H ${xc} V ${by + 10}" fill="none" stroke="var(--zn)" stroke-width="2.5"/>
    <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="12" fill="none" stroke="var(--mute)" stroke-width="2"/>
    <rect x="${bx + 3}" y="${by + bh * .2}" width="${bw - 6}" height="${bh * .78}" rx="10" fill="${st.el?.m ? "var(--cu)" : "var(--zn)"}" opacity=".18"/>
    <rect x="${xa - 9}" y="${by - 6}" width="18" height="${bh * .8}" fill="${st.an ? "var(--cu)" : "var(--line)"}"/><rect x="${xc - 9}" y="${by - 6}" width="18" height="${bh * .8}" fill="${st.ca ? "var(--zn)" : "var(--line)"}"/>
    <text x="${xa - 16}" y="${by + bh * .5}" text-anchor="end" font-size="13" fill="var(--ink)">陽極 ${st.an || "?"}</text>
    <text x="${xc + 16}" y="${by + bh * .5}" font-size="13" fill="var(--ink)">陰極 ${st.ca || "?"}</text>
    <text x="${W / 2}" y="${by + bh - 12}" text-anchor="middle" font-size="14" fill="var(--ink)">${esc(ion)}</text>`;
  }
  new ResizeObserver(drawSvg).observe($("#eFig"));
  drawPick();
}
