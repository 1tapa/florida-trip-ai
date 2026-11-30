/* Carteira da viagem: envelopes do orçamento (viagem x pessoal), lançamento rápido de gastos
 * e saldo de cada forma de pagamento. Tudo em dólar. Sincroniza com o outro aparelho. */
(function () {
  const FT = window.FT, store = FT.store, ex = FT.extra;
  if (!store || !ex) return;
  const { esc, icon } = FT.u;
  const S = () => store.state;
  const ENVS = FT.ENVELOPES, PAYS = FT.PAY_METHODS, GROUPS = FT.ENV_GROUPS;
  const ui = { env: "comida", pay: "wise", filter: "" };

  const usd = n => (n < 0 ? "− " : "") + "US$ " + Math.abs(Number(n) || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const usd0 = n => (n < 0 ? "− " : "") + "US$ " + Math.round(Math.abs(Number(n) || 0)).toLocaleString("pt-BR");
  const num = v => { let t = String(v == null ? "" : v).trim().replace(/[^\d.,-]/g, ""); if (t.includes(",")) t = t.replace(/\./g, "").replace(",", "."); const n = Number(t); return t !== "" && Number.isFinite(n) ? n : NaN; };
  const toast = m => FT.app && FT.app.toast(m);
  const render = () => FT.app && FT.app.render({ keepScroll: true });
  const dm = ymd => (/^\d{4}-\d{2}-\d{2}$/.test(ymd || "") ? ymd.slice(8) + "/" + ymd.slice(5, 7) : "");

  /** Totais usados na tela (e nos testes). */
  function totals(s) {
    const w = s.wallet, spentEnv = {}, spentPay = { dinheiro: 0, wise: 0, cartao: 0 };
    ENVS.forEach(e => { spentEnv[e.id] = 0; });
    let fora = 0;
    for (const x of s.expenses) {
      if (x.env === "fora") fora += x.amount; else spentEnv[x.env] = (spentEnv[x.env] || 0) + x.amount;
      spentPay[x.pay] = (spentPay[x.pay] || 0) + x.amount;
    }
    const plan = ENVS.reduce((n, e) => n + (w.env[e.id] || 0), 0);
    const spent = ENVS.reduce((n, e) => n + spentEnv[e.id], 0);
    return { plan, spent, left: plan - spent, fora, spentEnv, spentPay, cashLeft: w.cash - spentPay.dinheiro, wiseLeft: w.wise - spentPay.wise, funds: w.cash + w.wise };
  }
  FT.wallet = { totals };

  function meter(spent, plan) {
    const pct = plan > 0 ? Math.min(100, Math.round(spent / plan * 100)) : (spent > 0 ? 100 : 0);
    const cls = spent > plan ? " meter__fill--over" : pct >= 80 ? " meter__fill--warn" : "";
    return `<div class="meter" role="img" aria-label="${pct}% usado"><span class="meter__fill${cls}" style="width:${pct}%"></span></div>`;
  }
  function envRow(e, t, w) {
    const plan = w.env[e.id] || 0, sp = t.spentEnv[e.id], left = plan - sp;
    return `<div style="padding:12px 0;border-top:1px solid var(--line,#e3eaeb)">
      <div class="row row--between" style="gap:8px"><strong>${esc(e.name)}</strong><span class="small" style="${left < 0 ? "color:var(--alert);font-weight:600" : ""}">${left < 0 ? "passou " + usd0(-left) : "restam " + usd0(left)}</span></div>
      <div style="margin:8px 0 6px">${meter(sp, plan)}</div>
      <div class="row row--between small muted"><span>Gasto ${usd(sp)}</span><span>de ${usd0(plan)}</span></div></div>`;
  }

  function view() {
    const s = S(), w = s.wallet, t = totals(s);
    const diff = t.funds - t.plan;
    const opt = (list, sel) => list.map(o => `<option value="${esc(o.id)}"${o.id === sel ? " selected" : ""}>${esc(o.name)}</option>`).join("");
    const envOpts = GROUPS.map(g => `<optgroup label="${esc(g.name)}">${opt(ENVS.filter(e => e.group === g.id), ui.env)}</optgroup>`).join("") + `<optgroup label="Fora do orçamento">${opt([{ id: "fora", name: "Fora do orçamento (ferramentas, pedágio, mala)" }], ui.env)}</optgroup>`;
    const groups = GROUPS.map(g => {
      const list = ENVS.filter(e => e.group === g.id), gp = list.reduce((n, e) => n + (w.env[e.id] || 0), 0), gs = list.reduce((n, e) => n + t.spentEnv[e.id], 0);
      return `<section class="section"><div class="section__head"><h2 class="h-section">${esc(g.name)}</h2><span class="small muted">${usd0(gs)} de ${usd0(gp)}</span></div>
        <div class="sheet" style="padding:0 16px">${list.map(e => envRow(e, t, w)).join("")}</div></section>`;
    }).join("");
    const names = Object.assign({ fora: "Fora do orçamento" }, Object.fromEntries(ENVS.map(e => [e.id, e.name]))), payNames = Object.fromEntries(PAYS.map(p => [p.id, p.short]));
    const all = s.expenses.slice().sort((a, b) => (b.date || "").localeCompare(a.date || "") || String(b.id).localeCompare(String(a.id)));
    const shown = ui.filter ? all.filter(x => x.env === ui.filter) : all;
    const rows = shown.slice(0, 80).map(x => `<div class="row row--between" style="padding:10px 0;border-top:1px solid var(--line,#e3eaeb);gap:10px;align-items:flex-start">
        <span class="small"><strong>${esc(x.name)}</strong><br><span class="muted">${esc([dm(x.date), names[x.env] || "", payNames[x.pay] || ""].filter(Boolean).join(" · "))}</span></span>
        <span class="row" style="gap:6px;flex:none"><strong>${usd(x.amount)}</strong><button class="btn btn--quiet btn--sm" type="button" data-act="wal-del" data-id="${esc(x.id)}" aria-label="Apagar ${esc(x.name)}">${icon("trash")}</button></span></div>`).join("");
    return `<header class="page-head"><h1 class="h-page">Carteira</h1><p class="lede">O orçamento da viagem em dólar, separado entre gastos do casal e pessoais. Lance cada gasto e veja quanto ainda resta.</p></header>
      <section class="sheet sheet--pad">
        <div class="row row--between" style="align-items:flex-end;gap:12px"><div><span class="small muted">Resta do orçamento</span><div style="font-size:1.9rem;font-weight:700;line-height:1.1;${t.left < 0 ? "color:var(--alert)" : ""}">${usd(t.left)}</div></div><span class="small muted" style="text-align:right">Gasto ${usd0(t.spent)}<br>de ${usd0(t.plan)}</span></div>
        <div style="margin:12px 0 14px">${meter(t.spent, t.plan)}</div>
        <div class="row row--between small" style="gap:10px;flex-wrap:wrap"><span>${icon("dollar")} Dinheiro: <strong>${usd0(t.cashLeft)}</strong></span><span>${icon("wallet")} Wise: <strong>${usd0(t.wiseLeft)}</strong></span><span class="muted">Cartão brasileiro: ${usd0(t.spentPay.cartao)}</span></div>
      </section>
      <section class="section"><div class="section__head"><h2 class="h-section">Lançar gasto</h2></div>
        <form class="sheet sheet--pad" data-form="wal-add" autocomplete="off">
          <label class="label" for="walAmt" style="margin-top:0">Valor (US$)</label><input class="field" id="walAmt" name="amount" inputmode="decimal" placeholder="0,00" required>
          <label class="label" for="walName">O que foi</label><input class="field" id="walName" name="name" maxlength="80" placeholder="Ex.: almoço no Chick-fil-A">
          <label class="label" for="walEnv">De qual parte do orçamento</label><select class="field" id="walEnv" name="env" data-act="wal-env">${envOpts}</select>
          <label class="label" for="walPay">Pago com</label><select class="field" id="walPay" name="pay" data-act="wal-pay">${opt(PAYS, ui.pay)}</select>
          <div class="btn-row" style="margin-top:14px"><button class="btn btn--primary" type="submit">${icon("plus")} Lançar</button></div>
        </form></section>
      ${groups}
      ${t.fora > 0 ? `<p class="small muted" style="margin-top:12px">Fora do orçamento: ${usd(t.fora)} (não desconta dos envelopes).</p>` : ""}
      <section class="section"><div class="section__head"><h2 class="h-section">Gastos lançados</h2><span class="small muted">${all.length}</span></div>
        <label class="label" for="walFilter" style="margin-top:0">Mostrar</label><select class="field" id="walFilter" data-act="wal-filter"><option value="">Todos</option>${opt(ENVS.concat([{ id: "fora", name: "Fora do orçamento" }]), ui.filter)}</select>
        <div class="sheet" style="padding:0 16px;margin-top:10px">${rows || `<p class="small muted" style="padding:14px 0">Nenhum gasto lançado${ui.filter ? " nesta parte" : ""} ainda.</p>`}</div>
        ${shown.length > 80 ? `<p class="small muted" style="margin-top:8px">Mostrando os 80 mais recentes de ${shown.length}.</p>` : ""}</section>
      <section class="section"><details class="alt"><summary>Ajustar orçamento e saldos${icon("chev-d")}</summary><div style="padding-bottom:14px">
        <p class="small muted">${diff === 0 ? "Os envelopes somam exatamente o dinheiro disponível." : diff > 0 ? `Há ${usd0(diff)} disponíveis sem envelope.` : `Os envelopes passam ${usd0(-diff)} do dinheiro disponível.`}</p>
        <label class="label" for="walCash">Dinheiro em espécie no início (US$)</label><input class="field" id="walCash" data-act="wal-cash" inputmode="decimal" value="${esc(String(w.cash))}">
        <label class="label" for="walWise">Saldo da Wise no início (US$)</label><input class="field" id="walWise" data-act="wal-wise" inputmode="decimal" value="${esc(String(w.wise))}">
        ${ENVS.map(e => `<label class="label" for="walE-${esc(e.id)}">${esc(e.name)} (US$)</label><input class="field" id="walE-${esc(e.id)}" data-act="wal-plan" data-env="${esc(e.id)}" inputmode="decimal" value="${esc(String(w.env[e.id] || 0))}">`).join("")}
      </div></details></section>`;
  }

  /* ---------- ações ---------- */
  const prev = { act: ex.act, change: ex.change, submit: ex.submit };
  ex.act = async function (act, el, ev) {
    if (act === "wal-del") {
      const id = el.dataset.id, x = S().expenses.find(e => e.id === id);
      if (x) { store.update(s => { s.expenses = s.expenses.filter(e => e.id !== id); }); toast("Gasto apagado: " + x.name); render(); }
      return true;
    }
    return prev.act ? prev.act.call(this, act, el, ev) : false;
  };
  ex.change = function (act, el) {
    const v = el.value;
    switch (act) {
      case "wal-env": ui.env = v; if (v === "fora" && ui.pay !== "cartao") { ui.pay = "cartao"; render(); } return true;
      case "wal-pay": ui.pay = v; return true;
      case "wal-filter": ui.filter = v; render(); return true;
      case "wal-cash": case "wal-wise": case "wal-plan": {
        const n = num(v);
        if (!(n >= 0 && n <= 1000000)) { toast("Digite um valor em dólar, de 0 para cima."); render(); return true; }
        store.update(s => { if (act === "wal-cash") s.wallet.cash = n; else if (act === "wal-wise") s.wallet.wise = n; else if (ENVS.some(e => e.id === el.dataset.env)) s.wallet.env[el.dataset.env] = n; });
        render(); return true;
      }
    }
    return prev.change ? prev.change.call(this, act, el) : false;
  };
  ex.submit = async function (name, form) {
    if (name !== "wal-add") return prev.submit ? prev.submit.call(this, name, form) : false;
    const d = new FormData(form), amount = num(d.get("amount"));
    if (!(amount > 0 && amount <= 100000)) { toast("Digite o valor do gasto em dólar."); return true; }
    const env = String(d.get("env") || ""), pay = String(d.get("pay") || "");
    const e = ENVS.find(x => x.id === env);
    const item = { id: FT.u.uid(), name: FT.u.clamp(String(d.get("name") || "").trim(), 80) || (e ? e.name : "Gasto"), amount: Math.round(amount * 100) / 100,
      env: e ? env : "fora", pay: PAYS.some(p => p.id === pay) ? pay : "wise", category: "Outros", date: FT.u.today() };
    store.update(s => { s.expenses.push(item); });
    ui.env = item.env; ui.pay = item.pay;
    const t = totals(S());
    toast(e ? `Lançado. ${e.name}: restam ${usd0((S().wallet.env[e.id] || 0) - t.spentEnv[e.id])}.` : "Lançado fora do orçamento.");
    render(); return true;
  };

  ex.routes.carteira = { title: "Carteira", tab: "mais", fn: view };
  ex.more = [{ id: "carteira", label: "Carteira", icon: "wallet", text: "Orçamento em dólar, gastos do casal e pessoais, e quanto resta" }].concat(ex.more || []);
})();
