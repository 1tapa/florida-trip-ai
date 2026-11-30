/* Estado do app (localStorage), migração da versão anterior e utilitários comuns. */
(function () {
  const FT = (window.FT = window.FT || {});
  const KEY = "floridaTripAI_v2";
  const OLD_KEY = "floridaTripAI_v1";
  const OLD_LIST_KEY = "floridaTripAI_checklistItems_v1";
  FT.KEYS = { state: KEY, apiKey: "floridaTripAI_openai_key", weather: "floridaTripAI_wx" };

  /* ---------- armazenamento tolerante a falhas ---------- */
  const mem = {};
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return k in mem ? mem[k] : null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { mem[k] = v; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { delete mem[k]; } }
  };
  FT.ls = ls;

  /* ---------- utilidades ---------- */
  const pad = n => String(n).padStart(2, "0");
  const u = (FT.u = {});
  FT.now = () => new Date();
  u.esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  u.icon = (name, cls) => `<svg class="i${cls ? " " + cls : ""}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
  u.uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  u.money = n => {
    const v = Number(n) || 0;
    return (v < 0 ? "-$" : "$") + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  };
  u.ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  u.today = () => u.ymd(FT.now());
  u.parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  u.addDays = (s, n) => { const d = u.parse(s); d.setDate(d.getDate() + n); return u.ymd(d); };
  u.diffDays = (a, b) => Math.round((u.parse(b) - u.parse(a)) / 864e5);
  u.short = s => s.slice(8, 10) + "/" + s.slice(5, 7);
  u.weekday = s => { const w = new Intl.DateTimeFormat("pt-BR", { weekday: "long" }).format(u.parse(s)); return w.charAt(0).toUpperCase() + w.slice(1); };
  u.weekdayShort = s => new Intl.DateTimeFormat("pt-BR", { weekday: "short" }).format(u.parse(s)).replace(".", "");
  u.dateLong = s => new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long" }).format(u.parse(s));
  u.mapsUrl = q => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
  u.safeUrl = url => (/^https:\/\//i.test(String(url)) ? String(url) : "");
  u.num = v => { const n = Number(String(v).replace(",", ".")); return Number.isFinite(n) ? n : NaN; };
  u.clamp = (s, n) => String(s == null ? "" : s).trim().slice(0, n);
  u.dayDate = n => `2026-12-${pad(n)}`;

  /* ---------- estado ---------- */
  const DEFAULT_CAT_BUDGETS = { "Alimentação": 990, "Roupas": 1000, "Eletrônicos": 2600, "Transporte": 400, "Parques": 700, "Outros": 310 };

  function personWallet(p) {
    const env = {}; FT.ENVELOPES.forEach(e => { env[e.id] = p && p.env && p.env[e.id] != null ? p.env[e.id] : e.plan; });
    return { cash: p && p.cash != null ? p.cash : FT.WALLET_START.cash, wise: p && p.wise != null ? p.wise : FT.WALLET_START.wise, env };
  }
  function defaultWallet() { const w = {}; FT.WALLET_PEOPLE.forEach(p => { w[p.id] = personWallet(p); w[p.id].free = !!p.free; }); return w; }
  const LEGACY_ENV = { "Alimentação": "comida", "Eletrônicos": "celulares", "Transporte": "carro" };
  const money = (v, max) => { const n = Number(v); return Number.isFinite(n) && n >= 0 && n <= max ? n : null; };
  const half = n => Math.round(n * 50) / 100;
  /** Lê a carteira salva. Aceita o formato antigo (uma carteira só para o casal) e divide meio a meio. */
  function readWallet(raw, into) {
    if (!isObj(raw)) return;
    if (money(raw.cash, 1e6) != null || money(raw.wise, 1e6) != null) {
      const c = money(raw.cash, 1e6), w = money(raw.wise, 1e6), env = isObj(raw.env) ? raw.env : {};
      for (const p of FT.WALLET_PEOPLE) {
        const t = into[p.id];
        if (c != null) t.cash = half(c);
        if (w != null) t.wise = half(w);
        for (const e of FT.ENVELOPES) { const n = money(e.id === "compras" ? env[p.id] : env[e.id], 1e6); if (n != null) t.env[e.id] = e.id === "compras" ? n : half(n); }
      }
      return;
    }
    for (const p of FT.WALLET_PEOPLE) readPerson(raw[p.id], into[p.id]);
  }
  function readPerson(src, t) {
    if (!isObj(src) || !t) return;
    const c = money(src.cash, 1e6), w = money(src.wise, 1e6);
    if (c != null) t.cash = c;
    if (w != null) t.wise = w;
    if (typeof src.free === "boolean") t.free = src.free;
    if (isObj(src.env)) for (const e of FT.ENVELOPES) { const n = money(src.env[e.id], 1e6); if (n != null) t.env[e.id] = n; }
  }
  FT.readWalletPerson = readPerson;

  function defaults() {
    return {
      v: 2,
      checks: {},
      custom: [],
      hidden: {},
      expenses: [],
      budget: FT.TRIP.budget,
      catBudgets: Object.assign({}, DEFAULT_CAT_BUDGETS),
      wallet: defaultWallet(),
      shopping: [].concat(FT.COMPRAS_PADRAO.map((name, i) => ({ id: "s" + i, name, who: "leo", done: false })), FT.COMPRAS_PADRAO.map((name, i) => ({ id: "c-s" + i, name, who: "camily", done: false }))),
      reservas: {},
      customs: { a: null, b: null },
      contacts: { name: "", phone: "" },
      days: null,
      plans: null,
      docs: [],
      parking: null,
      rides: {},
      rideDone: {},
      rideOrder: {},
      fx: { spread: 0.2, tax: 6, manual: null },
      undo: null,
      ai: { messages: [], mode: "ask", model: "gpt-4.1-mini" },
      ui: { status: "pend", pri: "all", view: "cat", phase: "", open: null, exp: {} }
    };
  }

  const isObj = v => v && typeof v === "object" && !Array.isArray(v);
  const arr = v => (Array.isArray(v) ? v : []);


  /* Migrações do roteiro salvo no aparelho (a cópia do usuário não acompanha o roteiro-base). Edições do usuário são preservadas. */
  const clone = x => JSON.parse(JSON.stringify(x));
  const BAD = /festa|kennedy|ksc/i;
  function migratePlan(rdays, rplans, flags) {
    const D = FT.DAYS_DEFAULT, P = FT.PLANS_DEFAULT;
    if (!Array.isArray(rdays) || !Array.isArray(rplans) || rdays.length !== rplans.length) return [rdays, rplans];
    rdays = clone(rdays); rplans = clone(rplans);
    if (rdays.length === D.length - 2 && rdays[0] && rdays[0].date === "04") {
      rdays.unshift(clone(D[1])); rplans.unshift(clone(P[1]));
      if (rdays[1] && /^Chegada, iPhone e Miami Beach/.test(rdays[1].title || "")) { rdays[1] = clone(D[2]); rplans[1] = clone(P[2]); }
      flags.add("d3");
    }
    /* Dia 2 (embarque em Curitiba) e horário real do pouso em Miami. */
    if (rdays.length === D.length - 1 && rdays[0] && rdays[0].date === "03") {
      const d3 = rdays[0], p3 = rplans[0];
      if (d3 && typeof d3.desc === "string") d3.desc = d3.desc.replace("Pouso em Miami (horário a confirmar)", "Pouso em Miami às 04h55");
      if (p3 && Array.isArray(p3.schedule)) p3.schedule.forEach(r => {
        if (!Array.isArray(r) || r[0] !== "Horário do voo") return;
        r[0] = "04:55";
        if (typeof r[2] === "string") r[2] = r[2].replace(" Atualize aqui o horário real do pouso.", "").replace(/^Imigração/, "Pouso do AA 964. Imigração");
      });
      rdays.unshift(clone(D[0])); rplans.unshift(clone(P[0]));
      flags.add("d2");
    }
    if (rdays.length !== D.length || flags.has("sem-festa")) return [rdays, rplans];
    rdays.forEach((d, i) => {
      const p = rplans[i];
      if (d.date === "10" && BAD.test(d.title || "")) Object.assign(d, { title: "Outlets e Disney Springs", where: "Orlando → Disney Springs", desc: "Compras nos outlets, passeio no Disney Springs à noite e descanso.", tags: ["Compras", "Passeio"], tip: "No dia seguinte tem mais outlet e as malas: não gaste toda a energia hoje." });
      if (d.date === "08" && /Cabo Canaveral/.test(d.where || "")) d.where = "Orlando → Disney Springs";
      if (!p || !Array.isArray(p.schedule)) return;
      p.schedule = p.schedule.map(r => (Array.isArray(r) ? r.map(x => (typeof x === "string"
        ? x.replace("Confira o ingresso separado da festa e o horário oficial do outlet.", "Confira o horário oficial do outlet.").replace("Voltar com calma e preparar para a festa ou descanso.", "Voltar com calma e descansar.")
        : x)) : r)).filter(r => !(Array.isArray(r) && BAD.test(String(r[1] || "") + " " + String(r[2] || ""))));
      if (Array.isArray(p.alternatives)) p.alternatives = p.alternatives.filter(a => !(Array.isArray(a) && BAD.test(String(a[0] || "") + " " + String(a[1] || ""))));
      if (d.date === "07" && Array.isArray(p.alternatives) && p.schedule.some(r => /fogos/i.test(String(r[1] || ""))) && !p.alternatives.some(a => /Horário dos fogos/.test(String(a[0])))) {
        p.alternatives.push(["Horário dos fogos", "Os fogos do Magic Kingdom são à noite. O plano atual os coloca às 16h40, o que provavelmente está errado: confira no app oficial o horário da data e ajuste o fim do dia."]);
      }
    });
    flags.add("sem-festa");
    return [rdays, rplans];
  }

  /* Aceita qualquer objeto vindo do disco ou de um backup e devolve um estado válido. */
  function normalize(raw) {
    const d = defaults();
    if (!isObj(raw)) return d;
    const s = d;
    if (isObj(raw.checks)) for (const k of Object.keys(raw.checks)) if (raw.checks[k] === true) s.checks[k] = true;
    s.custom = arr(raw.custom).filter(x => isObj(x) && x.id && x.title).slice(0, 300).map(x => ({
      id: String(x.id), cat: FT.CATS.some(c => c.id === x.cat) ? x.cat : "antes", /* áreas antigas caem em "Antes de fechar a mala" */ pri: ["e", "i", "o"].includes(x.pri) ? x.pri : "i", title: u.clamp(x.title, 160),
      detail: u.clamp(x.detail, 800), due: /^\d{4}-\d{2}-\d{2}$/.test(x.due || "") ? x.due : "",
      day: Number.isInteger(x.day) && x.day >= 0 && x.day <= 13 ? x.day : 0, phase: ["pre", "magic", "uni", "trip", "volta"].includes(x.phase) ? x.phase : "", custom: true, ai: !!x.ai
    }));
    s.expenses = arr(raw.expenses).filter(x => isObj(x) && Number.isFinite(Number(x.amount))).slice(0, 1000).map(x => ({
      id: String(x.id || u.uid()), name: u.clamp(x.name, 80) || "Despesa", amount: Number(x.amount),
      category: FT.EXPENSE_CATS.includes(x.category) ? x.category : "Outros", date: /^\d{4}-\d{2}-\d{2}$/.test(x.date || "") ? x.date : "",
      env: x.env === "fora" || FT.ENVELOPES.some(e => e.id === x.env) ? x.env : (x.env === "leo" || x.env === "camily" ? "compras" : (LEGACY_ENV[x.category] || "margem")),
      pay: FT.PAY_METHODS.some(p => p.id === x.pay) ? x.pay : "wise",
      who: FT.WALLET_PEOPLE.some(p => p.id === x.who) ? x.who : (x.env === "camily" ? "camily" : "leo")
    }));
    readWallet(raw.wallet, s.wallet);
    if (Number.isFinite(Number(raw.budget)) && Number(raw.budget) > 0) s.budget = Number(raw.budget);
    if (isObj(raw.catBudgets)) for (const c of FT.EXPENSE_CATS) if (Number.isFinite(Number(raw.catBudgets[c])) && Number(raw.catBudgets[c]) >= 0) s.catBudgets[c] = Number(raw.catBudgets[c]);
    if (Array.isArray(raw.shopping)) {
      const legacy = raw.shopping.some(x => isObj(x) && x.name && !x.who);
      s.shopping = raw.shopping.filter(x => isObj(x) && x.name).slice(0, 200).map(x => ({ id: String(x.id || u.uid()), name: u.clamp(x.name, 80), who: x.who === "camily" ? "camily" : "leo", done: !!x.done }));
      /* Lista antiga (uma só): vira a do Leo e a Camily ganha uma cópia, com ids previsíveis para dois aparelhos não duplicarem. */
      if (legacy) for (const x of s.shopping.slice()) if (x.who === "leo" && !s.shopping.some(y => y.id === "c-" + x.id)) s.shopping.push({ id: "c-" + x.id, name: x.name, who: "camily", done: false });
    }
    if (isObj(raw.reservas)) {
      for (const r of FT.RESERVAS) {
        const v = raw.reservas[r.id];
        if (isObj(v)) s.reservas[r.id] = { status: FT.RESERVA_STATUS.includes(v.status) ? v.status : "Pendente", note: u.clamp(v.note, 300) };
      }
    }
    if (isObj(raw.customs)) {
      for (const k of ["a", "b"]) { const n = Number(raw.customs[k]); s.customs[k] = raw.customs[k] != null && raw.customs[k] !== "" && Number.isFinite(n) && n >= 0 ? n : null; }
    }
    if (isObj(raw.contacts)) s.contacts = { name: u.clamp(raw.contacts.name, 60), phone: u.clamp(raw.contacts.phone, 30) };
    const flags = new Set(arr(raw.mig).map(String));
    let rdays = raw.days, rplans = raw.plans;
    if (Array.isArray(rdays) && Array.isArray(rplans)) [rdays, rplans] = migratePlan(rdays, rplans, flags);
    if (!Array.isArray(rdays) || !Array.isArray(rplans)) { flags.add("d3"); flags.add("d2"); flags.add("sem-festa"); }
    s.mig = [...flags].slice(0, 10);
    if (Array.isArray(rdays) && rdays.length === FT.DAYS_DEFAULT.length) s.days = rdays;
    if (Array.isArray(rplans) && rplans.length === FT.PLANS_DEFAULT.length) s.plans = rplans;
    if (!s.days || !s.plans) { s.days = null; s.plans = null; }
    s.docs = arr(raw.docs).filter(x => isObj(x) && x.id && x.name).slice(0, 80).map(x => ({ id: String(x.id), res: String(x.res || ""), name: u.clamp(x.name, 80), type: String(x.type || "").slice(0, 60), size: Number(x.size) || 0, sync: x.sync !== false }));
    if (isObj(raw.parking) && Number.isFinite(Number(raw.parking.lat)) && Number.isFinite(Number(raw.parking.lon))) s.parking = { lat: Number(raw.parking.lat), lon: Number(raw.parking.lon), t: Number(raw.parking.t) || 0, note: u.clamp(raw.parking.note, 120) };
    if (isObj(raw.rides)) for (const [k, v] of Object.entries(raw.rides)) if (k.length < 40 && ["must", "maybe", "skip"].includes(v)) s.rides[k] = v;
    if (isObj(raw.rideDone)) for (const k of Object.keys(raw.rideDone)) if (k.length < 40 && raw.rideDone[k] === true) s.rideDone[k] = true;
    if (isObj(raw.rideOrder)) for (const [k, v] of Object.entries(raw.rideOrder)) if (k.length < 20 && Array.isArray(v)) s.rideOrder[k] = v.filter(x => typeof x === "string" && x.length < 40).slice(0, 60);
    if (isObj(raw.fx)) {
      const sp = Number(raw.fx.spread), tx = Number(raw.fx.tax), mn = Number(raw.fx.manual);
      if (Number.isFinite(sp) && sp >= 0 && sp <= 10) s.fx.spread = sp;
      if (Number.isFinite(tx) && tx >= 0 && tx <= 50) s.fx.tax = tx;
      s.fx.manual = Number.isFinite(mn) && mn > 0 && mn < 100 ? mn : null;
    }
    s.hidden = {};
    if (isObj(raw.hidden)) for (const k of Object.keys(raw.hidden).slice(0, 400)) if (raw.hidden[k] && k.length < 60) s.hidden[k] = true;
    if (isObj(raw.undo) && Array.isArray(raw.undo.custom)) s.undo = raw.undo;
    if (isObj(raw.ai)) {
      s.ai.mode = raw.ai.mode === "edit" ? "edit" : "ask";
      s.ai.model = u.clamp(raw.ai.model, 60) || s.ai.model;
      s.ai.messages = arr(raw.ai.messages).filter(m => isObj(m) && (m.role === "user" || m.role === "bot") && typeof m.text === "string").slice(-40)
        .map(m => ({ id: String(m.id || u.uid()), role: m.role, text: u.clamp(m.text, 6000), kind: m.kind === "error" ? "error" : "", applied: !!m.applied }));
    }
    if (isObj(raw.ui)) {
      if (["pend", "all", "done"].includes(raw.ui.status)) s.ui.status = raw.ui.status;
      if (["all", "e"].includes(raw.ui.pri)) s.ui.pri = raw.ui.pri;
      if (["cat", "prazo"].includes(raw.ui.view)) s.ui.view = raw.ui.view;
      if (["pre", "magic", "uni", "trip", "volta"].includes(raw.ui.phase)) s.ui.phase = raw.ui.phase;
      if (isObj(raw.ui.open)) s.ui.open = raw.ui.open;
      if (isObj(raw.ui.exp)) s.ui.exp = {};
    }
    return s;
  }

  /* Migra o estado da versão 1 (checks por índice, compras como texto). */
  function migrateV1() {
    let old;
    try { old = JSON.parse(ls.get(OLD_KEY) || "null"); } catch (e) { old = null; }
    if (!isObj(old)) return null;
    const legacy = Object.keys(FT.LEGACY_CHECKS);
    let list = legacy;
    try {
      const saved = JSON.parse(ls.get(OLD_LIST_KEY) || "null");
      if (Array.isArray(saved) && saved.every(x => typeof x === "string")) list = saved;
    } catch (e) { /* mantém a lista padrão */ }
    const oc = isObj(old.checks) ? old.checks : {};
    const raw = { checks: {}, custom: [], expenses: arr(old.expenses), budget: old.budget };
    list.forEach((text, i) => {
      const ids = FT.LEGACY_CHECKS[text];
      if (ids) { if (oc["c" + i]) ids.forEach(id => { raw.checks[id] = true; }); return; }
      const m = /^([^:]{2,20}):\s*(.+)$/.exec(text);
      const cat = (m && FT.LEGACY_PREFIX_CAT[m[1].trim().toUpperCase()]) || "antes";
      const id = "mig-" + i;
      raw.custom.push({ id, cat, pri: "i", title: (m ? m[2] : text), detail: "", due: "", day: 0 });
      if (oc["c" + i]) raw.checks[id] = true;
    });
    if (Array.isArray(old.shopping)) {
      raw.shopping = old.shopping.filter(x => typeof x === "string" && x.trim()).map((name, i) => ({ id: u.uid(), name, done: !!oc["shop" + i] }));
    }
    return normalize(raw);
  }

  function load() {
    const txt = ls.get(KEY);
    if (txt) { try { return normalize(JSON.parse(txt)); } catch (e) { /* cai para a migração */ } }
    return migrateV1() || defaults();
  }

  const store = (FT.store = {
    state: load(),
    save() {
      try { ls.set(KEY, JSON.stringify(store.state)); } catch (e) { /* sem espaço: segue só em memória */ }
      if (FT.sync) FT.sync.changed();
    },
    update(fn) { fn(store.state); store.save(); },
    replace(raw) { store.state = normalize(raw); store.save(); },
    reset() { store.state = defaults(); store.save(); },
    normalize,
    defaults,
    days() { return store.state.days || FT.DAYS_DEFAULT; },
    plans() { return store.state.plans || FT.PLANS_DEFAULT; },
    items() { const h = store.state.hidden || {}; return FT.CHECKLIST.filter(i => !h[i.id]).concat(store.state.custom); },
    hiddenItems() { const h = store.state.hidden || {}; return FT.CHECKLIST.filter(i => h[i.id]); },
    apiKey() { return ls.get(FT.KEYS.apiKey) || ""; }
  });
  store.save();
})();
