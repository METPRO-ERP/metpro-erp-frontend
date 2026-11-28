/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS script, playwright is resolved through NODE_PATH */
// Tap-target audit for the C1a button system. Measures the invisible 44px hit zone.
// Run: BASE=http://localhost:3765 TOKEN=<jwt> QID=<quote uuid> PTOKEN=<public quote token> PROJ=<project id> \
//      NODE_PATH=$(npm root -g) node scripts/ui-audit/tap-audit.cjs [out.json]
// For every visible button / link below 44px high or wide it probes 6px outside the visible edge with
// document.elementFromPoint: the probe must land on the same control (hit zone works) and never on a
// neighbour (overlap). At 360px (touch) every .hit-44 control must pass. At 1280px with a mouse the same
// probes must NOT land on the control (nothing is added on desktop).
const { chromium } = require("playwright");
const fs = require("fs");
const BASE = process.env.BASE || "http://localhost:3765";
const TOKEN = process.env.TOKEN, QID = process.env.QID || "", PT = process.env.PTOKEN || "", PROJ = process.env.PROJ || "1";
if (!TOKEN) { console.error("TOKEN required"); process.exit(2); }
const routes = ["/ajustes","/clients","/compras","/compras/po/new","/compras/rfq/new","/configuracion/encabezado","/configuracion/fiscal",
  "/configuracion/sello","/configuracion/terminos","/contacts/2","/dashboard","/expenses","/invoices/2","/invoices","/login","/products","/proyectos",
  "/proyectos/" + PROJ, PT && "/q/" + PT, QID && "/quotes/" + QID + "/edit", QID && "/quotes/" + QID + "/view", "/quotes/estimate","/quotes/new",
  "/quotes/new/take-off","/quotes","/reports","/template-packs/new","/template-packs","/users/create","/users",
  "/inventario","/inventario/movimientos","/inventario/nuevo", process.env.INV_ITEM && "/inventario/" + process.env.INV_ITEM].filter(Boolean);
const probe = (arg) => {
  const mode = arg.mode, scoped = arg.scoped;
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none"; };
  const sel = 'button,[role=button],a[href],[role=tab]';
  let root = document;
  if (scoped) { const all = [...document.querySelectorAll('[role=dialog],.fixed.inset-0')]; root = all[all.length - 1]; if (!root) return null; }
  const els = [...root.querySelectorAll(sel)].filter(vis);
  const seen = new Set(); const res = { checked: 0, pass: 0, noZone: [], miss: [], neighbour: [], desktopLeak: [] };
  const label = (e) => (e.tagName.toLowerCase() + ":" + (e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 22));
  els.forEach((el) => {
    el.scrollIntoView({ block: "center", inline: "center" });
    const r = el.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (el.closest("tbody") && seen.size > 400) return; // very long tables (1,200 local users)
    if (el.disabled || el.getAttribute("aria-disabled") === "true" || el.querySelector(".hit-44")) return; // not clickable / zone lives on the inner button
    const small = r.height < 44 || r.width < 44; if (!small) return;
    const hz = el.classList.contains("hit-44");
    // The zone reaches (44 - size) / 2 beyond the visible edge. Probe 6px out where it reaches further than 7px
    // (sm, 28px: reaches 8), otherwise 1px inside its reach (md, 32px: reaches exactly 6, so the probe is 5px).
    const pts = [];
    const dv = Math.min(6, (44 - r.height) / 2 - 1), dh = Math.min(6, (44 - r.width) / 2 - 1);
    if (r.height < 44) { pts.push([cx, r.top - dv]); pts.push([cx, r.bottom + dv]); }
    if (r.width < 44 && dh >= 1) { pts.push([r.left - dh, cy]); pts.push([r.right + dh, cy]); } // dh < 1: width within 2px of 44, no probe point outside the box
    seen.add(el);
    for (const [x, y] of pts) {
      if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
      const hit = document.elementFromPoint(x, y);
      const same = hit && (hit === el || el.contains(hit));
      if (mode === "touch") {
        if (!hz) { res.noZone.push(label(el) + " " + Math.round(r.width) + "x" + Math.round(r.height)); break; }
        res.checked++;
        if (same) res.pass++;
        else {
          const other = hit && hit.closest(sel);
          (other ? res.neighbour : res.miss).push(label(el) + " -> " + (other ? label(other) : hit ? hit.tagName.toLowerCase() + "." + String(hit.className).slice(0, 40) : "none") + " @" + Math.round(x) + "," + Math.round(y) + " btn=" + Math.round(r.left) + "," + Math.round(r.top) + " " + Math.round(r.width) + "x" + Math.round(r.height));
        }
      } else if (same && hz) res.desktopLeak.push(label(el));
    }
  });
  ["noZone", "miss", "neighbour", "desktopLeak"].forEach((k) => (res[k] = [...new Set(res[k])]));
  return res;
};
(async () => {
  const b = await chromium.launch(); const out = {}; let fail = 0;
  for (const [vn, w, h, touch] of [["360", 360, 780, true], ["1280", 1280, 800, false]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch });
    await ctx.addInitScript((t) => localStorage.setItem("token", t), TOKEN);
    // The app sets html { scroll-behavior: smooth }. scrollIntoView then returns before the scroll ends, and the probe below
    // would read rects mid-animation: controls still below the fold had probe points outside the viewport and were skipped
    // (not counted, not flagged). The audit measures settled positions: smooth scrolling is switched off in the audit only.
    await ctx.addInitScript(() => { const add = () => { const st = document.createElement("style"); st.textContent = "html{scroll-behavior:auto !important}"; (document.head || document.documentElement).appendChild(st); }; if (document.head) add(); else document.addEventListener("DOMContentLoaded", add); });
    const p = await ctx.newPage();
    for (const path of routes) {
      try {
        await p.goto(BASE + path, { waitUntil: "networkidle", timeout: 90000 }); await p.waitForTimeout(500);
        const r = await p.evaluate(probe, { mode: touch ? "touch" : "mouse", scoped: false });
        out[path + "@" + vn] = r;
        if (touch) fail += r.miss.length + r.neighbour.length; else fail += r.desktopLeak.length;
      } catch (e) { out[path + "@" + vn] = { err: e.message.slice(0, 100) }; }
    }
    // View states reached by a click (R2: the "Vencidas" view on the invoices list).
    const states = [
      // Inventario forms: tabs of the movements page (admin sees all four; the audit token is admin).
      ["inventario:entrada", async () => { await p.goto(BASE + "/inventario/movimientos", { waitUntil: "networkidle", timeout: 90000 }); await p.click('button:has-text("Entrada")'); await p.waitForTimeout(500); }],
      ["inventario:ajuste", async () => { await p.goto(BASE + "/inventario/movimientos", { waitUntil: "networkidle", timeout: 90000 }); await p.click('button:has-text("Ajuste")'); await p.waitForTimeout(500); }],
      ["inventario:inicial", async () => { await p.goto(BASE + "/inventario/movimientos", { waitUntil: "networkidle", timeout: 90000 }); await p.click('button:has-text("Carga inicial")'); await p.waitForTimeout(500); }],
      ["invoices:vencidas", async () => { await p.goto(BASE + "/invoices", { waitUntil: "networkidle", timeout: 90000 }); await p.click('button:has-text("Vencidas")'); await p.waitForSelector('[data-testid="ageing-strip"]', { timeout: 30000 }); await p.waitForTimeout(500); }],
    ];
    // Lot picker (I-D5): the seed's lot item GATE-BOB (lot B-GATE-1) on the issue and adjustment forms. The picker is rendered only for a lot item.
    const selectLotItem = async (prefix) => {
      const sel = p.locator(`select[id^="${prefix}-item-"]`).first();
      await sel.selectOption(await sel.locator("option", { hasText: "GATE-BOB" }).getAttribute("value"));
      await p.locator(`select[id^="${prefix}-lot-"]`).first().waitFor({ timeout: 15000 });
      await p.waitForTimeout(300);
    };
    states.push(["inventario:salida-lote", async () => { await p.goto(BASE + "/inventario/movimientos", { waitUntil: "networkidle", timeout: 90000 }); await selectLotItem("is"); }]);
    states.push(["inventario:ajuste-lote", async () => { await p.goto(BASE + "/inventario/movimientos", { waitUntil: "networkidle", timeout: 90000 }); await p.click('button:has-text("Ajuste")'); await selectLotItem("ad"); }]);
    // R3: the Recibo button in the payment history (needs RECEIPT_INVOICE = an invoice id with a receipt-ready payment and RECEIPT_ENABLED on).
    // The payment history renders cards (below md) and a table (md+) at once; wait for the visible Recibo, not the first in the DOM.
    if (process.env.RECEIPT_INVOICE) states.push(["invoice:recibo", async () => { await p.goto(BASE + "/invoices/" + process.env.RECEIPT_INVOICE, { waitUntil: "networkidle", timeout: 90000 }); await p.locator('button:has-text("Recibo")').filter({ visible: true }).first().waitFor({ timeout: 30000 }); await p.waitForTimeout(500); }]);
    // Conduce create form: the per-line "Incluir en esta entrega" checkbox rows (needs CONDUCE_INVOICE = an invoice id with pending lines and CONDUCE_LEDGER_ENABLED on).
    // One line is ticked so both the locked and the enabled quantity inputs are probed.
    if (process.env.CONDUCE_INVOICE) states.push(["invoice:conduce-form", async () => { await p.goto(BASE + "/invoices/" + process.env.CONDUCE_INVOICE, { waitUntil: "networkidle", timeout: 90000 }); await p.getByRole("button", { name: "Nueva entrega" }).click(); await p.getByRole("checkbox").first().check(); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(800); }]);
    for (const [name, open] of states) {
      try {
        await open();
        const r = await p.evaluate(probe, { mode: touch ? "touch" : "mouse", scoped: false });
        out["state " + name + "@" + vn] = r;
        if (touch) fail += r.miss.length + r.neighbour.length; else fail += r.desktopLeak.length;
      } catch (e) { out["state " + name + "@" + vn] = { err: e.message.slice(0, 100) }; fail++; }
    }
    // Lot picker, end to end (360 pass only): options render with available quantities, an over-lot line is refused in the form,
    // and a line completed against the named lot moves that lot's balance by exactly the quantity (read back from the API).
    if (touch) {
      const L = { checks: {} };
      const api = process.env.GATE_API || "http://localhost:" + (process.env.GATE_API_PORT || "8100");
      const lotAvail = async (itemId) => {
        const res = await p.request.get(`${api}/inventory/items/${itemId}`, { headers: { Authorization: `Bearer ${TOKEN}` } });
        const body = await res.json().catch(() => null);
        const d = body && body.data !== undefined ? body.data : body; // the API wraps the payload in { data }
        if (!res.ok() || !d || !Array.isArray(d.lots)) throw new Error(`item detail ${res.status()} for item ${itemId}: ${JSON.stringify(d).slice(0, 120)}`);
        const lot = d.lots.find((l) => l.lot_ref === "B-GATE-1");
        if (!lot) throw new Error("lot B-GATE-1 not in item detail");
        return lot.available_quantity;
      };
      try {
        await p.goto(BASE + "/inventario/movimientos", { waitUntil: "networkidle", timeout: 90000 });
        const isItem = p.locator('select[id^="is-item-"]').first();
        const itemId = await isItem.locator("option", { hasText: "GATE-BOB" }).getAttribute("value");
        await isItem.selectOption(itemId);
        const isLot = p.locator('select[id^="is-lot-"]').first();
        await isLot.waitFor({ timeout: 15000 });
        L.issueLotOptions = await isLot.locator("option").allTextContents();
        L.checks.issueOptionsShowAvailable = L.issueLotOptions.some((t) => /B-GATE-1 · disponible \d+/.test(t));
        await isLot.selectOption(await isLot.locator("option", { hasText: "B-GATE-1" }).getAttribute("value"));
        await p.locator('input[id^="is-qty-"]').first().fill("100000");
        await p.locator("#is-quote").selectOption(await p.locator("#is-quote option").nth(1).getAttribute("value"));
        await p.getByRole("button", { name: "Registrar salida" }).click();
        await p.getByText("Supera la existencia del lote").first().waitFor({ timeout: 10000 });
        L.checks.overLotRefusedInForm = true;
        const before = await lotAvail(itemId);
        await p.locator('input[id^="is-qty-"]').first().fill("10");
        await p.getByRole("button", { name: "Registrar salida" }).click();
        await p.getByText("Salida registrada").first().waitFor({ timeout: 20000 });
        const after = await lotAvail(itemId);
        L.issue = { before, after };
        L.checks.issueMovedNamedLotBy10 = before !== null && after === before - 10;

        await p.locator("button", { hasText: /^Ajuste$/ }).click();
        const adItem = p.locator('select[id^="ad-item-"]').first();
        await adItem.selectOption(itemId);
        const adLot = p.locator('select[id^="ad-lot-"]').first();
        await adLot.waitFor({ timeout: 15000 });
        L.adjustLotOptions = await adLot.locator("option").allTextContents();
        L.checks.adjustOptionsShowAvailable = L.adjustLotOptions.some((t) => /B-GATE-1 · disponible \d+/.test(t));
        await adLot.selectOption(await adLot.locator("option", { hasText: "B-GATE-1" }).getAttribute("value"));
        await p.locator('select[id^="ad-dir-"]').first().selectOption("loss");
        await p.locator('input[id^="ad-qty-"]').first().fill("5");
        await p.locator("#ad-reason").fill("Prueba gate: conteo");
        const b2 = await lotAvail(itemId);
        await p.getByRole("button", { name: "Registrar ajuste" }).click();
        await p.getByText("Ajuste registrado").first().waitFor({ timeout: 20000 });
        const a2 = await lotAvail(itemId);
        L.adjust = { before: b2, after: a2 };
        L.checks.adjustMovedNamedLotBy5 = b2 !== null && a2 === b2 - 5;
      } catch (e) { L.err = e.message.slice(0, 160); }
      L.pass = !L.err && Object.values(L.checks).every(Boolean);
      out["lot-picker"] = L;
      if (!L.pass) fail++;
    }
    // Dialogs: probe only the controls inside the open dialog.
    const go = async (path) => { await p.goto(BASE + path, { waitUntil: "networkidle" }); await p.waitForTimeout(500); };
    const viaMenu = async (label) => {
      const rows = p.locator("tbody tr:visible, ul.md\\:hidden > li:visible"); const n = await rows.count(); // table rows >= md, cards below md
      for (let i = 0; i < n; i++) {
        const m = rows.nth(i).getByRole("button", { name: /más|acciones/i }).first(); if (!(await m.count())) continue;
        try {
          await m.scrollIntoViewIfNeeded({ timeout: 3000 }); await m.click({ force: true, timeout: 3000 }); await p.waitForTimeout(200);
          const it = p.getByText(label, { exact: true }).first();
          if (await it.count() && await it.isVisible()) { await it.click(); return; }
        } catch { /* row without that control: try the next row */ }
        await p.mouse.click(1, 1);
      }
      await p.mouse.click(1, 1); // closes any menu left open by the loop (the menu ignores Escape)
      const d = p.getByRole("button", { name: new RegExp(label, "i") }).filter({ visible: true }).first(); // some actions are direct row buttons
      if (await d.count()) { await d.scrollIntoViewIfNeeded(); await d.click(); }
    };
    const dialogs = [
      ["quotes:convert", async () => { await go("/quotes"); await viaMenu("Convertir"); }],
      ["quotes:phases", async () => { await go("/quotes"); await viaMenu("Facturación por fases"); }],
      ["quotes:pdf-preview", async () => { await go("/quotes"); await viaMenu("Vista previa PDF"); }],
      ["quotes:conduce", async () => { await go("/quotes"); await viaMenu("Generar conduce"); }],
      ["quotes:delete", async () => { await go("/quotes"); await viaMenu("Eliminar"); }],
      ["invoice:payment", async () => { await go("/invoices/2"); await p.getByRole("button", { name: /^Pago$/ }).click(); }],
      ["invoice:send", async () => { await go("/invoices/2"); await p.getByRole("button", { name: /Enviar al Cliente/i }).click(); }],
      ["contacts:new", async () => { await go("/contacts/2"); await p.getByRole("button", { name: /Nuevo|Agregar|Añadir/i }).first().click(); }],
      ["clients:csv", async () => { await go("/clients"); await p.getByRole("button", { name: /CSV|Importar/i }).first().click(); }],
    ];
    for (const [name, open] of dialogs) {
      try {
        await open(); await p.waitForTimeout(600);
        const r = await p.evaluate(probe, { mode: touch ? "touch" : "mouse", scoped: true });
        out["dialog " + name + "@" + vn] = r || { opened: false };
        if (r) { if (touch) fail += r.miss.length + r.neighbour.length; else fail += r.desktopLeak.length; }
      } catch (e) { out["dialog " + name + "@" + vn] = { err: e.message.slice(0, 100) }; }
      await p.keyboard.press("Escape"); await p.waitForTimeout(150);
    }
    await ctx.close();
  }
  const sum = Object.entries(out).filter(([k]) => k.endsWith("@360")).reduce((a, [, v]) => { if (v.err || v.opened === false) return a; a.c += v.checked; a.p += v.pass; a.nz += v.noZone.length; a.m += v.miss.length; a.n += v.neighbour.length; return a; }, { c: 0, p: 0, nz: 0, m: 0, n: 0 });
  const leak = Object.entries(out).filter(([k]) => k.endsWith("@1280")).reduce((a, [, v]) => a + (v.err || v.opened === false ? 0 : v.desktopLeak.length), 0);
  out._summary = { touch360: { probes: sum.c, pass: sum.p, miss: sum.m, neighbour: sum.n, controlsWithoutZone: sum.nz }, desktop1280LeakingZones: leak, failures: fail, dialogsNotOpened: Object.entries(out).filter(([k, v]) => k.startsWith("dialog ") && (v.err || v.opened === false)).map(([k]) => k) };
  fs.writeFileSync(process.argv[2] || "tap-audit.json", JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out._summary));
  await b.close(); process.exit(fail ? 1 : 0);
})();
