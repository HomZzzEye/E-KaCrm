import { createClient } from '@supabase/supabase-js';

const SB_URL = 'https://nhqojbtqhxazzmhcrzyl.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ocW9qYnRxaHhhenptaGNyenlsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NzIwMTQsImV4cCI6MjExMTQ0ODAxNH0.b-04_IxVZ9UNGQz6CJG3gyvmYWaNYxh_qlos3hYNDl8';
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });

/* ---------- constants ---------- */
const STAGES = ['لسه ما اتكلمناش', 'ما وصلناش لصاحب القرار', 'اتكلمنا', 'مهتم', 'وافق على التجربة', 'مضى', 'اتسجل في البوت', 'مؤجل', 'رفض'];
const MARKS = ['○', '', '', '', '', '', '✓', '⏸', '✕'];
const TERMINAL = ['اتسجل في البوت', 'رفض'];
const HOT = ['مهتم', 'وافق على التجربة'];
const OUTCOMES = ['ما ردش', 'مشغول', 'رقم مقفول', 'رقم غلط', 'كلمني بعد شوية', 'كلمت الموظف', 'كلمت صاحب القرار', 'اتكلمنا', 'اتأجل الميعاد', 'مهتم', 'وافق على التجربة', 'مؤجل', 'رفض'];
const TYPES = ['مطعم', 'صيدلية', 'سوبرماركت', 'فاكهة', 'جزارة', 'حلويات', 'كافيه', 'تاني'];
const REASONS = ['عندنا طيارين', 'التوصيل غالي', 'طلباتنا قليلة', 'مش فاضي دلوقتي', 'جرب حد قبل كده', 'صاحب القرار مش موافق', 'ما قالش السبب', 'تاني'];
const ROLES = ['صاحب القرار', 'مسؤول الأوردرات', 'موظف'];
const MGRS = ['خدته', 'وعد يبعته', 'رفض'];
const UNK = 'لسه معرفتش';
const REACHED = ['كلمت الموظف', 'كلمت صاحب القرار', 'اتكلمنا', 'مهتم', 'وافق على التجربة', 'مؤجل', 'رفض'];
const WAITNUM = 'مستني رقم المسؤول';
const MGRNEED = 'دوّر على رقم المسؤول';
const QUAL = [
  ['orders_per_day', 'طلبات التوصيل في اليوم (رقم)', 'num'],
  ['current_delivery', 'بيوصل إزاي دلوقتي', ['يومية', 'طيارين بتوعهم', 'تطبيقات بس', 'مفيش توصيل', 'تاني']],
  ['couriers_count', 'عنده كام طيار', 'num'],
  ['courier_daily_pay', 'بيدفع للطيار كام في اليوم (جنيه)', 'num'],
  ['top_areas', 'أكتر مناطق بيوصلها', 'area'],
  ['farthest_area', 'أبعد منطقة بيوصلها', 'area'],
  ['fee_near', 'الزبون بيدفع كام في القريب (جنيه)', 'num'],
  ['fee_far', 'الزبون بيدفع كام في البعيد (جنيه)', 'num'],
  ['peak_time', 'وقت الزحمة', ['الغدا', 'العشا', 'طول اليوم', 'بالليل متأخر', 'مش عارف']],
  ['who_pays_delivery', 'مين بيدفع التوصيل', ['الزبون', 'المحل', 'بالنص']],
];
const WA_TEMPLATES = [
  ['بعد مكالمة مردش عليها', 'السلام عليكم يا {contact}، أنا {me} من أوام. حاولت أكلمك بخصوص توصيل طلبات {shop}. إمتى وقت مناسب أكلمك؟'],
  ['تعريف بعد الزيارة', 'السلام عليكم يا {contact}، أنا {me} من أوام. عدّيت على {shop} النهارده بخصوص توصيل الطلبات. ينفع أكلمك دقيقتين؟'],
  ['بعد ما اهتم', 'تمام يا {contact}، زي ما اتفقنا هبعتلك تفاصيل أوام لـ{shop}. لو عندك أي سؤال أنا موجود.'],
  ['تأكيد زيارة', 'تمام يا {contact}، أنا جاي {shop} في الميعاد اللي اتفقنا عليه. لو حاجة اتغيرت كلمني.'],
];

/* ---------- state ---------- */
const S = {
  session: null, profile: null, profiles: [], shops: [], contacts: [], rounds: [], malls: [],
  acts: {}, outbox: [], tab: 'today', view: null, filters: { q: '', stage: '', mall: '', due: false, mine: false },
};
const $ = (sel, root = document) => root.querySelector(sel);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }));
const ls = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};

/* ---------- phone helpers ---------- */
const toDigits = (v) => String(v || '').replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\D/g, '').slice(0, 5);
const knownAreas = () => [...new Set(S.shops.flatMap((x) => [x.farthest_area, ...String(x.top_areas || '').split(/[،,]/)]).map((v) => (v || '').trim()).filter(Boolean))];
const qualInput = (k, opts, val) => opts === 'area' ? `<input class="in" list="areas-${k}" data-qt="${k}" value="${esc(val ?? '')}"><datalist id="areas-${k}">${knownAreas().map((a) => `<option value="${esc(a)}"></option>`).join('')}</datalist>` : opts === 'num' ? `<input class="in num" inputmode="numeric" data-qn="${k}" value="${esc(val ?? '')}">` : `<div class="chips">${opts.map((o) => `<button class="chip ${val === o ? 'on' : ''}" data-q="${k}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
function normPhone(raw) {
  let d = String(raw || '').replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/\D/g, '');
  if (d.startsWith('0020')) d = d.slice(4); else if (d.startsWith('20') && d.length === 12) d = d.slice(2);
  if (d.length === 10 && d.startsWith('1')) d = '0' + d;
  return d;
}
const validMobile = (n) => /^01[0125]\d{8}$/.test(n);
const fmtPhone = (n) => (n && n.length === 11 ? `${n.slice(0, 3)} ${n.slice(3, 7)} ${n.slice(7)}` : n || '');
const waNumber = (n) => (n.startsWith('0') ? '20' + n.slice(1) : n);
const phoneHtml = (n) => `<bdi class="num" dir="ltr">${esc(fmtPhone(n))}</bdi>`;

/* ---------- time helpers ---------- */
const DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
const startOfDay = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const endOfDay = (d = new Date()) => { const x = new Date(d); x.setHours(23, 59, 59, 999); return x; };
const at = (daysAhead, h, m = 0) => { const x = new Date(); x.setDate(x.getDate() + daysAhead); x.setHours(h, m, 0, 0); return x; };
function fmtFull(iso) { if (!iso) return ''; const d = new Date(iso); return `${DAYS[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} · ${hm(d)}`; }
function hm(d) { let h = d.getHours(); const m = d.getMinutes(); const ap = h < 12 ? 'ص' : 'م'; h = h % 12 || 12; return `${h}${m ? ':' + String(m).padStart(2, '0') : ''}${ap}`; }
function fmtWhen(iso) {
  if (!iso) return '';
  const d = new Date(iso); const diff = Math.round((startOfDay(d) - startOfDay()) / 864e5);
  const day = diff === 0 ? 'النهارده' : diff === 1 ? 'بكرة' : diff === -1 ? 'امبارح' : `${DAYS[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`;
  return `${day} ${hm(d)}`;
}
const daysSince = (iso) => (iso ? Math.floor((Date.now() - new Date(iso)) / 864e5) : 999);
function tonight() { const n = new Date(); const t = at(0, 20, 30); if (n < t) return t; const one = new Date(n.getTime() + 3600e3); return one.getHours() >= 23 || one.getHours() < 8 ? at(1, 20, 30) : one; }
const toLocalInput = (d) => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 16); };

/* ---------- derived ---------- */
const me = () => S.session?.user?.id;
const isOwner = () => S.profile?.role === 'owner';
const activeRound = () => S.rounds.find((r) => r.status === 'active') || null;
const stageIdx = (s) => Math.max(0, STAGES.indexOf(s));
const pill = (s) => `<span class="pill st${stageIdx(s)}">${MARKS[stageIdx(s)] ? `${MARKS[stageIdx(s)]} ` : ''}${esc(s)}</span>`;
const contactsOf = (id) => S.contacts.filter((c) => c.shop_id === id).sort((a, b) => (b.is_primary - a.is_primary));
const primaryContact = (id) => contactsOf(id)[0] || null;
const profileName = (id) => S.profiles.find((p) => p.id === id)?.full_name || '';
const myShop = (s) => isOwner() || !s.assigned_to || s.assigned_to === me();

function dueInfo(s) {
  if (TERMINAL.includes(s.stage)) return { cls: '', text: s.stage === 'رفض' ? 'مقفول' : 'اتسجل في البوت', rank: 9 };
  if (!s.next_step_at) return { cls: 'none', text: 'مفيش خطوة جاية', rank: 0 };
  const t = new Date(s.next_step_at);
  if (t < startOfDay()) return { cls: 'late', text: `متأخر ${Math.max(1, Math.round((startOfDay() - startOfDay(t)) / 864e5))} يوم`, rank: 0 };
  if (HOT.includes(s.stage) && daysSince(s.last_activity_at || s.created_at) >= 3) return { cls: 'cool', text: `بيبرد — مفيش تواصل من ${daysSince(s.last_activity_at || s.created_at)} أيام`, rank: 1 };
  if (t <= endOfDay()) return { cls: 'today', text: s.stage === 'لسه ما اتكلمناش' ? 'لسه ما اتكلمناش' : `النهارده ${hm(t)}`, rank: 2 };
  return { cls: 'future', text: fmtWhen(s.next_step_at), rank: 5 };
}
const NEEDNUM = 'دوّر على رقم تاني';
const CALLBACK = 'كلمه كمان شوية';
const hasPhone = (s) => contactsOf(s.id).some((c) => c.phone_normalized);
const needNum = (s) => !['مضى', 'اتسجل في البوت', 'رفض'].includes(s.stage) && (!hasPhone(s) || s.next_step === NEEDNUM || s.next_step === MGRNEED);
const hasMgr = (s) => contactsOf(s.id).some((c) => c.kind === 'manager' && c.phone_normalized);
function gateInit(s) { const c = primaryContact(s.id); return { cname: (c && c.name) || '', crole: c && c.name && ROLES.includes(c.role) ? c.role : '', mgr: '', mphone: '' }; }
const gateSnap = (R) => ({ cname: R.cname, crole: R.crole, mgr: R.mgr, mphone: R.mphone });
function mgrNeeded(s, R) { return REACHED.includes(R.outcome) && (R.outcome === 'كلمت الموظف' || R.crole === 'موظف') && !hasMgr(s); }
function gaps(s, R) {
  try {
    const g = [];
    if (!REACHED.includes(R.outcome)) return g;
    if (R.crole !== UNK) { if (!(R.cname || '').trim()) g.push('اسم اللي كلمته'); if (!R.crole) g.push('دوره'); }
    if (mgrNeeded(s, R)) { if (!R.mgr) g.push('رقم المسؤول'); else if (R.mgr === 'خدته' && normPhone(R.mphone).length < 8) g.push('كتابة رقم المسؤول'); }
    if ('reason' in R && ['مؤجل', 'رفض'].includes(R.outcome) && !R.reason) g.push('السبب');
    return g;
  } catch (e) { return []; }
}
function applyGate(p, s, R) {
  if (!REACHED.includes(R.outcome)) return;
  const c = primaryContact(s.id); const name = (R.cname || '').trim(); const real = R.crole && R.crole !== UNK;
  if (name) { p.contact_name = name; if (real) p.contact_role = R.crole; if (c) p.contact_id = c.id; }
  if (!name || !real) p.name_unknown = true;
  if (mgrNeeded(s, R)) {
    let m = R.mgr || UNK; const mp = normPhone(R.mphone); if (m === 'خدته' && mp.length < 8) m = UNK;
    p.mgr_status = m;
    if (!['مؤجل', 'رفض'].includes(R.outcome)) { p.next_step = m === 'وعد يبعته' ? WAITNUM : m === 'خدته' ? 'كلم المسؤول' : MGRNEED; p.next_step_at = R.when || at(1, 20, 30).toISOString(); }
    if (m === 'خدته') { const mc = { id: uuid(), shop_id: s.id, name: null, role: 'مسؤول الأوردرات', kind: 'manager', phone_raw: (R.mphone || '').trim(), phone_normalized: mp, is_primary: false }; S.contacts.push(mc); queueOp({ kind: 'contact', contact: mc }); }
  }
}
function whoHtml(s, R, pfx) {
  return `<div class="card who"><div class="muted small">كلمت مين؟ <span class="req">إجباري لما حد يرد</span></div><input class="in" id="${pfx}-cname" value="${esc(R.cname)}" placeholder="الاسم" autocomplete="off"><div class="chips">${[...ROLES, UNK].map((r) => `<button class="chip ${R.crole === r ? 'on' : ''}" data-g="${pfx}:r:${esc(r)}">${esc(r)}</button>`).join('')}</div></div>`;
}
function mgrHtml(s, R, pfx) {
  if (!mgrNeeded(s, R)) return '';
  return `<div class="card who"><div class="muted small">رقم المسؤول؟ <span class="req">إجباري</span></div><div class="chips">${[...MGRS, UNK].map((m) => `<button class="chip ${R.mgr === m ? 'on' : ''}" data-g="${pfx}:m:${esc(m)}">${esc(m)}</button>`).join('')}</div>${R.mgr === 'خدته' ? `<input class="in num" id="${pfx}-mphone" dir="ltr" inputmode="tel" value="${esc(R.mphone)}" placeholder="رقم المسؤول">` : ''}</div>`;
}
function contactsHtml(s) {
  const cs = contactsOf(s.id); if (!cs.length) return '<div class="warn-box">مفيش رقم للمحل ده</div>';
  return cs.map((c) => `<div class="card"><div class="muted small">${c.kind === 'manager' ? 'رقم المسؤول' : 'رقم المحل'}${c.name ? ' · ' + esc(c.name) : ''}${ROLES.includes(c.role) ? ' · ' + esc(c.role) : ''}</div><div class="phone-big">${phoneHtml(c.phone_normalized)}</div></div>`).join('');
}
function gapLine(s) {
  const b = []; const c = primaryContact(s.id);
  if (s.mgr_phone_status === 'رفض' || s.mgr_phone_status === UNK) b.push('رقم المسؤول ناقص');
  if (!c || !c.name || !ROLES.includes(c.role)) b.push('الاسم والدور ناقصين');
  if ((s.unknown_count || 0) >= 2) b.push('ناقص من مرتين');
  return b.join(' · ') || 'ناقص بيانات';
}
const touchedToday = (s) => !!s.last_activity_at && new Date(s.last_activity_at) >= startOfDay();
const pendingToday = (s) => !!s.next_step_at && !!s.last_activity_at && new Date(s.next_step_at) > new Date(s.last_activity_at) && new Date(s.next_step_at) <= endOfDay();
const doneToday = (s) => touchedToday(s) && !pendingToday(s);
const skipIds = () => { const k = ls.get('eka_skip', null); return k && k.day === new Date().toDateString() ? k.ids : []; };
function tabLists() {
  const all = S.shops.filter((s) => myShop(s));
  const mine = all.filter((s) => !TERMINAL.includes(s.stage));
  const skip = new Set(skipIds());
  const byDue = (a, b) => dueInfo(a).rank - dueInfo(b).rank || new Date(a.next_step_at || 0) - new Date(b.next_step_at || 0);
  const need = mine.filter(needNum);
  const rest = mine.filter((s) => !needNum(s));
  const done = rest.filter(doneToday).sort((a, b) => new Date(b.last_activity_at) - new Date(a.last_activity_at));
  const todo = rest.filter((s) => !doneToday(s) && dueInfo(s).rank <= 2).sort(byDue);
  const next = todo.filter((s) => !skip.has(s.id));
  const skipped = todo.filter((s) => skip.has(s.id));
  const follow = rest.filter((s) => s.next_step_at && new Date(s.next_step_at) > endOfDay()).sort((a, b) => new Date(a.next_step_at) - new Date(b.next_step_at));
  const called = all.filter(touchedToday).length;
  const total = called + todo.filter((s) => !touchedToday(s)).length;
  const allSorted = [...mine].sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  const gapsL = mine.filter((s) => s.info_missing && !needNum(s)).sort((a, b) => (b.unknown_count || 0) - (a.unknown_count || 0) || a.name.localeCompare(b.name, 'ar'));
  return { next, done, skipped, follow, need, gaps: gapsL, all: allSorted, called, total };
}
const queueShops = () => tabLists().next;
function finalWhen(s, when, outcome) {
  if (outcome === 'كلمني بعد شوية') return when || new Date(Date.now() + 5 * 60e3).toISOString();
  if (when) return when;
  const cur = s.next_step_at ? new Date(s.next_step_at) : null;
  return !cur || cur <= endOfDay() ? at(1, 20, 30).toISOString() : undefined;
}

/* ---------- cache + outbox ---------- */
function saveCache() { ls.set('eka_cache', { shops: S.shops, contacts: S.contacts, rounds: S.rounds, malls: S.malls, profiles: S.profiles, profile: S.profile }); ls.set('eka_outbox', S.outbox); }
function loadCache() { const c = ls.get('eka_cache', null); if (c) Object.assign(S, c); S.outbox = ls.get('eka_outbox', []); }
const isNetErr = (e) => !navigator.onLine || /fetch|network|Failed|timeout/i.test(String(e?.message || e));
let flushing = false;
async function flush() {
  if (flushing || !S.outbox.length || !navigator.onLine) { renderSync(); return; }
  flushing = true;
  try {
    while (S.outbox.length) {
      const op = S.outbox[0];
      const { error } = await runOp(op);
      if (error && isNetErr(error)) break;
      S.outbox.shift();
      if (error && error.code !== '23505') toast('ما اتحفظش: ' + friendlyErr(error));
      ls.set('eka_outbox', S.outbox);
    }
  } catch (e) { /* stay queued */ }
  flushing = false; renderSync();
}
async function runOp(op) {
  try {
    if (op.kind === 'log') { const r = await sb.rpc('log_result', { p: op.p }); return r; }
    if (op.kind === 'shop') {
      const r = await sb.from('shops').insert(op.shop);
      if (r.error && r.error.code !== '23505') return r;
      for (const ct of [op.contact, ...(op.contacts || [])].filter(Boolean)) { const c = await sb.from('contacts').insert(ct); if (c.error && c.error.code !== '23505') return c; }
      return { error: null };
    }
    if (op.kind === 'update') return await sb.from('shops').update(op.patch).eq('id', op.id);
    if (op.kind === 'cupdate') return await sb.from('contacts').update(op.patch).eq('id', op.id);
    if (op.kind === 'contact') return await sb.from('contacts').insert(op.contact);
    return { error: null };
  } catch (e) { return { error: e }; }
}
function friendlyErr(e) {
  const m = String(e?.message || e);
  if (m.includes('active_needs_next_step')) return 'لازم خطوة جاية وميعاد';
  if (m.includes('signed_needs_launch_date')) return 'لازم تاريخ التشغيل عند «مضى»';
  if (m.includes('rejected_needs_reason')) return 'لازم سبب الرفض';
  if (m.includes('row-level security')) return 'مش مسموحلك تعدّل المحل ده';
  return m.slice(0, 120);
}
function queueOp(op) { S.outbox.push(op); saveCache(); flush(); }

/* ---------- local apply (optimistic) ---------- */
function applyLog(p) {
  const s = S.shops.find((x) => x.id === p.shop_id); if (!s) return;
  const after = p.stage_after || s.stage;
  (S.acts[s.id] ||= []).unshift({ id: p.client_uuid, channel: p.channel, outcome: p.outcome, stage_before: s.stage, stage_after: after, next_step_set: p.next_step, next_step_at_set: p.next_step_at, note_text: p.note, contact_name: p.contact_name, contact_role: p.contact_role, user_id: me(), happened_at: p.happened_at, pending: true });
  s.stage = after;
  if (TERMINAL.includes(after)) { s.next_step = null; s.next_step_at = null; } else { if (p.next_step) s.next_step = p.next_step; if (p.next_step_at) s.next_step_at = p.next_step_at; }
  if (p.reason) s.loss_or_defer_reason = p.reason;
  if (p.launch_date) s.agreed_launch_date = p.launch_date;
  s.no_answer_streak = p.outcome === 'ما ردش' ? (s.no_answer_streak || 0) + 1 : (!p.outcome || ['مشغول', 'رقم غلط', 'رقم مقفول', 'كلمني بعد شوية'].includes(p.outcome)) ? s.no_answer_streak : 0;
  if (!s.assigned_to) s.assigned_to = me();
  QUAL.forEach(([k]) => { if (p[k]) s[k] = p[k]; });
  if (p.channel !== 'note') s.last_activity_at = p.happened_at;
  if (p.mgr_status) s.mgr_phone_status = p.mgr_status;
  s.unknown_count = p.name_unknown ? (s.unknown_count || 0) + 1 : p.contact_name ? 0 : (s.unknown_count || 0);
  if (p.name_unknown || ['رفض', UNK].includes(p.mgr_status)) s.info_missing = true; else if (p.contact_name || ['خدته', 'وعد يبعته'].includes(p.mgr_status)) s.info_missing = false;
  if (p.contact_id && p.contact_name) { const c = S.contacts.find((x) => x.id === p.contact_id); if (c && (!c.name || c.role === 'تاني')) { c.name = p.contact_name; if (p.contact_role) c.role = p.contact_role; } }
}

/* ---------- data load ---------- */
async function loadAll() {
  const [pr, ps, ml, rd, sh, ct] = await Promise.all([
    sb.from('profiles').select('*').eq('id', me()).maybeSingle(),
    sb.from('profiles').select('id,full_name,role,approved,active,email,created_at'),
    sb.from('malls').select('*').order('sort_order'),
    sb.from('rounds').select('*').order('start_date', { ascending: false }),
    sb.from('shops').select('*').order('next_step_at', { ascending: true, nullsFirst: true }).limit(3000),
    sb.from('contacts').select('*').limit(6000),
  ]);
  if (pr.error && isNetErr(pr.error)) throw pr.error;
  S.profile = pr.data || S.profile;
  if (!ps.error) S.profiles = ps.data;
  if (!ml.error) S.malls = ml.data;
  if (!rd.error) S.rounds = rd.data;
  if (!sh.error) {
    // keep optimistic state for shops with queued ops
    const pendingIds = new Set(S.outbox.map((o) => o.p?.shop_id || o.shop?.id || o.id));
    const local = new Map(S.shops.filter((s) => pendingIds.has(s.id)).map((s) => [s.id, s]));
    S.shops = sh.data.map((s) => local.get(s.id) || s);
    local.forEach((s, id) => { if (!S.shops.find((x) => x.id === id)) S.shops.push(s); });
  }
  if (!ct.error) {
    const localC = S.contacts.filter((c) => S.outbox.some((o) => o.contact?.id === c.id || o.contacts?.some((x) => x.id === c.id)));
    S.contacts = ct.data.concat(localC.filter((c) => !ct.data.find((x) => x.id === c.id)));
  }
  saveCache();
}
async function loadActs(shopId) {
  const { data, error } = await sb.from('activities').select('*').eq('shop_id', shopId).order('happened_at', { ascending: false }).limit(100);
  if (!error) { const pend = (S.acts[shopId] || []).filter((a) => a.pending && !data.find((d) => d.client_uuid === a.id)); S.acts[shopId] = pend.concat(data); }
}

/* ---------- ui primitives ---------- */
let toastTimer;
function toast(msg, action) {
  const old = $('.toast'); if (old) old.remove();
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `<span>${esc(msg)}</span>`;
  if (action) { const b = document.createElement('button'); b.textContent = action.label; b.onclick = () => { action.fn(); t.remove(); }; t.appendChild(b); }
  document.body.appendChild(t); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), action ? 6000 : 3000);
}
const layers = [];
function openLayer(html, cls = 'sheet') {
  const wrap = document.createElement('div');
  if (cls === 'sheet') { wrap.className = 'scrim'; wrap.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="handle"></div>${html}</div>`; wrap.addEventListener('click', (e) => { if (e.target === wrap) closeLayer(); }); }
  else { wrap.className = 'screen'; wrap.innerHTML = `<div class="inner">${html}</div>`; }
  $('#layer').appendChild(wrap); layers.push(wrap); history.pushState({ layer: layers.length }, '');
  return wrap;
}
let ignorePop = 0;
function closeLayer(fromPop) { const l = layers.pop(); if (l) l.remove(); if (!fromPop && l) { ignorePop++; history.back(); } }
window.addEventListener('popstate', () => { if (ignorePop) { ignorePop--; return; } if (layers.length) closeLayer(true); else if (S.view) { S.view = null; render(); } });
function setTheme(t) { document.documentElement.dataset.theme = t; ls.set('eka_theme_v', t); try { localStorage.setItem('eka_theme', t); } catch (e) {} $('meta[name=theme-color]').content = t === 'light' ? '#FAF8F4' : '#0F1213'; render(); }
const themeBtn = () => { const dark = document.documentElement.dataset.theme !== 'light'; return `<button class="icon-btn" data-act="theme" aria-label="${dark ? 'الوضع النهاري' : 'الوضع الليلي'}" title="${dark ? 'نهاري' : 'ليلي'}">${dark ? ICON.sun : ICON.moon}</button>`; };
function renderSync() {
  const d = $('#syncdot'); if (!d) return;
  d.className = 'dot' + (!navigator.onLine ? ' off' : S.outbox.length ? ' pending' : '');
  d.title = !navigator.onLine ? 'مفيش نت' : S.outbox.length ? `${S.outbox.length} مستني يتبعت` : 'متزامن';
  $('#banner').innerHTML = !navigator.onLine ? '<div class="banner">مفيش نت — كل حاجة بتتحفظ عندك وهتتبعت لوحدها أول ما النت يرجع</div>' : S.outbox.length ? `<div class="banner">${S.outbox.length} تسجيل مستني يتبعت…</div>` : '';
}

const ICON = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  admin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l8 3v6c0 5-3.5 7.8-8 9-4.5-1.2-8-4-8-9V6z"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>',
  sun: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg>',
  phone: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
};

/* ---------- install ---------- */
let installEvt = null;
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const installBtn = () => (installed() ? '' : '<button class="btn primary block" data-act="install">ثبّت التطبيق على الموبايل</button>');
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });
window.addEventListener('appinstalled', () => { installEvt = null; toast('اتثبّت ✓ هتلاقيه مع تطبيقات الموبايل'); });
async function installApp() {
  if (installEvt) { const ev = installEvt; installEvt = null; ev.prompt(); return; }
  const w = openLayer(`<h2>تثبيت التطبيق</h2>
    <p>لو متثبت قبل كده هتلاقيه في تطبيقات الموبايل باسم E-KaCrm.</p>
    <p><b>من كروم:</b> افتح القايمة (التلات نقط)، ودوّر على سطر فيه «تثبيت» أو «اختصار» أو «الشاشة الرئيسية».</p>
    <p><b>لو مش لاقيه:</b> انسخ اللينك وافتحه في متصفح سامسونج، ومن قايمته اختار «إضافة الصفحة إلى» ثم «الشاشة الرئيسية».</p>
    <p><b>آيفون:</b> من سفاري دوس مشاركة، ثم «إضافة إلى الشاشة الرئيسية».</p>
    <button class="btn block" data-copy>انسخ اللينك</button>`);
  w.querySelector('[data-copy]').onclick = async () => { const url = location.origin + location.pathname; try { await navigator.clipboard.writeText(url); toast('اتنسخ ✓'); } catch (e) { toast(url); } };
}

/* ---------- top bar & nav ---------- */
function topBar(title, back) {
  return `<header class="top">${back ? `<button class="icon-btn" data-act="back" aria-label="رجوع">${ICON.back}</button>` : ''}<h1>${title}</h1><span id="syncdot" class="dot"></span>${themeBtn()}</header>`;
}
function renderNav() {
  const tabs = [['today', 'النهارده', ICON.home], ['list', 'المحلات', ICON.list], ['malls', 'الخريطة', ICON.map], ['more', 'المزيد', ICON.more]];
  if (isOwner()) tabs.splice(3, 0, ['admin', 'الأدمن', ICON.admin]);
  const nav = $('#nav'); nav.classList.remove('hidden');
  nav.innerHTML = tabs.map(([k, l, i]) => `<button class="${S.tab === k && !S.view ? 'on' : ''}" data-tab="${k}">${i}<span>${l}</span></button>`).join('');
}

/* ---------- screens ---------- */
function shopCard(s, opts = {}) {
  const d = dueInfo(s); const c = primaryContact(s.id);
  return `<div class="card shop-card" data-shop="${esc(s.id)}">
    <div class="row between"><span class="name">${esc(s.name)}</span>${pill(s.stage)}</div>
    <div class="muted small">${esc(s.mall)} · ${esc(s.shop_type)}${c ? ' · ' + phoneHtml(c.phone_normalized) : ''}</div>
    ${TERMINAL.includes(s.stage) ? '' : `<div class="next-line ${d.cls === 'late' ? 'late' : d.cls === 'none' ? 'none' : ''}">${esc(s.next_step || 'مفيش خطوة جاية')} — ${esc(d.text)}</div>`}
    ${opts.visit ? `<button class="btn" data-visit="${esc(s.id)}">سجّل زيارة</button>` : ''}
  </div>`;
}
function ring(done, target) {
  const p = Math.min(1, target ? done / target : 0); const r = 26; const c = 2 * Math.PI * r;
  return `<svg class="ring" viewBox="0 0 64 64" aria-label="مضى ${done} من ${target}"><circle cx="32" cy="32" r="${r}" fill="none" stroke="var(--surface2)" stroke-width="7"/><circle cx="32" cy="32" r="${r}" fill="none" stroke="var(--accent)" stroke-width="7" stroke-dasharray="${c * p} ${c}" transform="rotate(-90 32 32)" stroke-linecap="round"/><text x="32" y="37" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">${done}</text></svg>`;
}
const SUBS = [['next', 'هكلمهم'], ['done', 'كلمتهم'], ['skipped', 'اتخطّيت'], ['follow', 'فولو أب'], ['need', 'محتاج رقم'], ['gaps', 'ناقص بيانات'], ['all', 'الكل']];
function rowShop(s, sub) {
  const c = primaryContact(s.id); const d = dueInfo(s);
  let line;
  if (sub === 'done') line = `اتكلمنا ${hm(new Date(s.last_activity_at))} — ${s.next_step ? esc(s.next_step) + ' · ' + esc(fmtWhen(s.next_step_at)) : ''}`;
  else if (sub === 'need') line = s.next_step === MGRNEED ? 'محتاج رقم المسؤول' : c ? 'محتاج رقم تاني' : 'مفيش رقم — شغل ميداني';
  else if (sub === 'gaps') line = gapLine(s);
  else if (s.next_step === CALLBACK) line = `طلب تكلمه تاني — ${esc(fmtWhen(s.next_step_at))}`;
  else line = `${esc(s.next_step || 'مفيش خطوة جاية')} — ${esc(d.text)}`;
  return `<div class="card shop-card" data-open="${esc(s.id)}">
    <div class="row between"><span class="name">${esc(s.name)}</span>${pill(s.stage)}</div>
    <div class="muted small">${esc(s.mall)} · ${esc(s.shop_type)}${c ? ' · ' + phoneHtml(c.phone_normalized) : ''}</div>
    <div class="next-line ${d.cls === 'late' && sub === 'next' ? 'late' : ''}">${line}</div>
  </div>`;
}
function viewToday() {
  const r = activeRound();
  const inRound = r ? S.shops.filter((s) => s.round_id === r.id) : S.shops;
  const signed = inRound.filter((s) => ['مضى', 'اتسجل في البوت'].includes(s.stage)).length;
  const L = tabLists();
  const sub = SUBS.some(([k]) => k === S.sub) ? S.sub : 'next';
  const list = L[sub];
  const daysLeft = r ? Math.max(0, Math.ceil((endOfDay(new Date(r.end_date)) - new Date()) / 864e5)) : null;
  const canStart = (sub === 'next' || sub === 'skipped') && list.length;
  return `${topBar('<img class="logo" src="logo.png" alt="E-KaCrm">')}<main class="page">
    ${installBtn()}
    <div class="card row">${ring(signed, r?.min_target || 10)}<div class="grow"><h2>${r ? esc(r.name) : 'مفيش جولة شغالة'}</h2>
      <div class="muted small">${r ? `مضى <b class="num">${signed}</b> من <b class="num">${r.min_target}</b> · الهدف <span class="num">${r.stretch_target}</span> · فاضل <span class="num">${daysLeft}</span> يوم` : isOwner() ? 'اعمل جولة من «المزيد»' : 'صاحب الشغل لسه ما فتحش جولة'}</div>
      <div style="margin-top:6px">كلمت <b class="num big">${L.called}</b> من <b class="num">${L.total}</b> النهارده</div></div></div>
    <div class="tabs-scroll">${SUBS.map(([k, l]) => `<button class="chip ${sub === k ? 'on' : ''}" data-sub="${k}">${l} <bdi class="num">${L[k].length}</bdi></button>`).join('')}</div>
    ${canStart ? `<button class="btn primary block" data-act="queue">ابدأ من أول واحد</button>` : ''}
    ${list.length ? `<div class="list2">${list.map((s) => rowShop(s, sub)).join('')}</div>` : `<div class="empty">${sub === 'next' ? 'مفيش حد مستني دلوقتي 👏' : 'مفيش هنا حاجة'}<div class="row"><button class="btn" data-act="add">ضيف محل</button></div></div>`}
  </main>`;
}
function viewList() {
  const f = S.filters; const qn = normPhone(f.q);
  let list = S.shops.filter((s) => {
    if (f.q) { const c = contactsOf(s.id); const hit = s.name.includes(f.q) || (qn.length >= 4 && c.some((x) => x.phone_normalized.includes(qn))); if (!hit) return false; }
    if (f.stage && s.stage !== f.stage) return false;
    if (f.mall && s.mall !== f.mall) return false;
    if (f.due && dueInfo(s).rank > 2) return false;
    if (f.mine && s.assigned_to !== me()) return false;
    return true;
  }).sort((a, b) => dueInfo(a).rank - dueInfo(b).rank || new Date(a.next_step_at || 8.64e15) - new Date(b.next_step_at || 8.64e15));
  return `${topBar('المحلات')}<main class="page">
    <input class="in" id="q" type="search" placeholder="دوّر باسم المحل أو الرقم" value="${esc(f.q)}" autocomplete="off">
    <div class="chips">
      <select class="in chip" id="fstage" style="width:auto"><option value="">كل المراحل</option>${STAGES.map((s) => `<option ${f.stage === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>
      <select class="in chip" id="fmall" style="width:auto"><option value="">كل المولات</option>${S.malls.map((m) => `<option ${f.mall === m.name ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select>
      <button class="chip ${f.due ? 'on' : ''}" data-filter="due">مستحق النهاردة</button>
      <button class="chip ${f.mine ? 'on' : ''}" data-filter="mine">بتاعي</button>
    </div>
    <div class="muted small"><span class="num">${list.length}</span> محل</div>
    ${list.length ? list.map((s) => shopCard(s)).join('') : `<div class="empty">${S.shops.length ? 'مفيش نتايج — امسح الفلاتر' : 'لسه مفيش محلات. ضيف أول محل.'}</div>`}
  </main><button class="fab" data-act="add" aria-label="ضيف محل">+</button>`;
}
function viewMalls() {
  const groups = S.malls.map((m) => [m.name, S.shops.filter((s) => s.mall === m.name && !TERMINAL.includes(s.stage))]).filter(([, l]) => l.length);
  return `${topBar('الخريطة — حسب المول')}<main class="page">
    <div class="muted small">قايمة الزيارات مجمّعة بالمول. الخريطة الحقيقية جاية في النسخة التانية.</div>
    ${groups.length ? groups.map(([name, l]) => `<details class="card" open><summary><b>${esc(name)}</b>&nbsp;<span class="muted num">(${l.length})</span></summary><div class="page" style="padding:8px 0 0">${l.map((s) => shopCard(s, { visit: true })).join('')}<button class="btn" data-addmall="${esc(name)}">+ محل جديد في ${esc(name)}</button></div></details>`).join('') : '<div class="empty">مفيش محلات مفتوحة لسه</div>'}
  </main><button class="fab" data-act="add" aria-label="ضيف محل">+</button>`;
}
function viewMore() {
  const pending = S.profiles.filter((p) => !p.approved);
  const r = activeRound();
  return `${topBar('المزيد')}<main class="page">
    <div class="card"><h2>${esc(S.profile?.full_name || '')}</h2><div class="muted small">${isOwner() ? 'أدمن' : 'سيلز'} · ${esc(S.session?.user?.email || '')}</div></div>
    <div class="card"><h2>الشكل</h2><div class="chips"><button class="chip ${document.documentElement.dataset.theme !== 'light' ? 'on' : ''}" data-theme-set="dark">ليلي</button><button class="chip ${document.documentElement.dataset.theme === 'light' ? 'on' : ''}" data-theme-set="light">نهاري</button></div></div>
    ${installBtn()}
    <button class="btn block" data-act="refresh">حدّث البيانات</button>
    <button class="btn ghost block" data-act="logout">خروج</button>
  </main>`;
}
const openCount = (pid) => S.shops.filter((s) => s.assigned_to === pid && !TERMINAL.includes(s.stage)).length;
function viewAdmin() {
  const pending = S.profiles.filter((p) => !p.approved);
  const reps = S.profiles.filter((p) => p.approved && p.role !== 'owner');
  const on = reps.filter((p) => p.active !== false); const off = reps.filter((p) => p.active === false);
  const r = activeRound();
  return `${topBar('الأدمن')}<main class="page">
    <div class="card"><h2>طلبات دخول جديدة</h2>${pending.length ? pending.map((p) => `<div class="row between" style="padding:6px 0"><div><b>${esc(p.full_name || 'بدون اسم')}</b><div class="muted small">${esc(p.email || '')}</div></div><button class="btn" data-approve="${esc(p.id)}">فعّله</button></div>`).join('') : '<div class="muted">مفيش طلبات</div>'}</div>
    <div class="card"><h2>السيلز</h2>${on.length ? on.map((p) => `<div class="row between" style="padding:6px 0"><div><b>${esc(p.full_name || p.email)}</b><div class="muted small"><span class="num">${openCount(p.id)}</span> محل</div></div><button class="btn" data-stoprep="${esc(p.id)}">إيقاف</button></div>`).join('') : '<div class="muted">مفيش سيلز شغال</div>'}${off.map((p) => `<div class="row between" style="padding:6px 0"><div><span class="muted">${esc(p.full_name || p.email)}</span><div class="muted small">موقوف</div></div><button class="btn ghost" data-approve="${esc(p.id)}">رجّعه</button></div>`).join('')}<div class="muted small" style="margin-top:6px">سيلز جديد؟ ابعتله الرابط يعمل حساب، وبعدين فعّله من هنا.</div></div>
    <div class="card"><h2>الجولة</h2>${r ? `<div>${esc(r.name)}</div><div class="muted small num">${esc(r.start_date)} → ${esc(r.end_date)}</div><div class="row" style="margin-top:8px"><button class="btn" data-act="archive-round">اقفل الجولة دي</button></div>` : '<div class="muted">مفيش جولة شغالة</div>'}<div class="row" style="margin-top:8px"><button class="btn primary block" data-act="new-round">جولة جديدة</button></div></div>
    <div class="card muted small">عشان تمسح محل: افتح المحل وانزل لآخر الصفحة.</div>
  </main>`;
}
function confirmStopRep(pid) {
  const p = S.profiles.find((x) => x.id === pid); if (!p) return;
  const el = openLayer(`<h3>إيقاف ${esc(p.full_name || p.email)}</h3><div>مش هيقدر يستخدم التطبيق، ومحلاته (<span class="num">${openCount(pid)}</span>) هترجع من غير سيلز. سجل مكالماته بيفضل، وتقدر ترجّعه في أي وقت.</div><div class="pinned"><button class="btn primary block" id="stop-ok">أوقفه</button><button class="btn ghost block" id="x-no">إلغاء</button></div>`);
  $('#x-no', el).onclick = () => closeLayer();
  $('#stop-ok', el).onclick = async () => {
    const { error } = await sb.rpc('set_rep_active', { target: pid, turn_on: false });
    if (error) { toast(friendlyErr(error)); return; }
    await loadAll(); closeLayer(); toast('اتوقف ✓'); render();
  };
}
function confirmDeleteShop(id) {
  const s = S.shops.find((x) => x.id === id); if (!s) return;
  const el = openLayer(`<h3>مسح ${esc(s.name)}</h3><div class="warn-box">هيتمسح المحل وأرقامه وكل سجله نهائي، ومفيش رجوع.</div><label class="f">اكتب اسم المحل للتأكيد<input class="in" id="del-name" autocomplete="off" placeholder="${esc(s.name)}"></label><div class="pinned"><button class="btn block" id="del-ok" style="color:var(--danger)">امسح نهائي</button><button class="btn ghost block" id="x-no">إلغاء</button></div>`);
  $('#x-no', el).onclick = () => closeLayer();
  $('#del-ok', el).onclick = async () => {
    if ($('#del-name', el).value.trim() !== s.name.trim()) { toast('الاسم مش مطابق'); return; }
    if (S.outbox.length) { toast('استنى لما التسجيلات المستنية تتبعت'); flush(); return; }
    const { error } = await sb.rpc('delete_shop', { target: id });
    if (error) { toast(friendlyErr(error)); return; }
    S.shops = S.shops.filter((x) => x.id !== id); S.contacts = S.contacts.filter((c) => c.shop_id !== id); delete S.acts[id]; saveCache();
    closeLayer(); toast('اتمسح ✓'); setTimeout(() => history.back(), 80);
  };
}
function viewShop(id) {
  const s = S.shops.find((x) => x.id === id); if (!s) return `${topBar('المحل', true)}<main class="page"><div class="empty">المحل ده مش موجود</div></main>`;
  const d = dueInfo(s); const cs = contactsOf(id); const c = cs[0]; const acts = S.acts[id] || [];
  const gq = encodeURIComponent(`${s.name} ${s.mall} حدائق أكتوبر`);
  const gUrl = s.google_maps_url || `https://www.google.com/maps/search/?api=1&query=${gq}`;
  const canEdit = myShop(s);
  const entry = (a) => `<div class="cm"><div class="cm-h"><b>${esc(chanLabel(a.channel))}${a.outcome ? ' — ' + esc(a.outcome) : ''}${a.stage_after && a.stage_after !== a.stage_before ? ` <span class="muted small">← ${esc(a.stage_after)}</span>` : ''}</b><span class="muted small">${esc(fmtFull(a.happened_at))}</span></div>${a.note_text ? `<div class="cm-t">${esc(a.note_text)}</div>` : ''}<div class="muted small">${esc(profileName(a.user_id))}${a.next_step_set ? ` · الجاية: ${esc(a.next_step_set)} ${esc(fmtWhen(a.next_step_at_set))}` : ''}${a.pending ? ' · مستني يتبعت' : ''}</div></div>`;
  return `${topBar(esc(s.name), true)}<main class="page">
    <div class="card hero">
      <div class="row between">${pill(s.stage)}<span class="muted small">${s.assigned_to ? 'مع: ' + esc(profileName(s.assigned_to)) : 'من غير سيلز'}</span></div>
      <div class="muted" style="margin-top:6px">${esc(s.mall)} · ${esc(s.shop_type)}</div>
      ${c ? `<div class="muted small" style="margin-top:10px">${esc(c.name || 'الرقم')}${c.name ? ' · ' + esc(c.role) : ''}</div><div class="phone-big">${phoneHtml(c.phone_normalized)}</div>` : '<div class="warn-box" style="margin-top:10px">مفيش رقم لسه</div>'}
      ${!isOwner() && canEdit ? `<button class="btn primary block" style="margin-top:10px" data-visit="${esc(id)}">سجّل زيارة</button>` : ''}
      <div class="grid2" style="margin-top:10px">${c ? `<a class="btn primary" href="tel:${esc(c.phone_normalized)}" data-call="${esc(id)}">${ICON.phone} اتصل</a><button class="btn wa" data-wa="${esc(id)}">واتساب</button>` : `<button class="btn primary" data-addcontact="${esc(id)}">ضيف رقم</button><span></span>`}</div>
    </div>
    ${s.info_missing ? `<div class="warn-box small">ناقص بيانات: ${esc(gapLine(s))}</div>` : ''}
    ${TERMINAL.includes(s.stage) ? (s.stage === 'رفض' ? `<div class="card muted">السبب: ${esc(s.loss_or_defer_reason || '')}</div>` : '') : `<div class="card next-line ${d.cls === 'late' ? 'late' : ''}"><div class="muted small">الخطوة الجاية</div><b>${esc(s.next_step || '—')}</b> — ${esc(fmtWhen(s.next_step_at))}</div>`}
    ${s.agreed_launch_date ? `<div class="muted small">تاريخ التشغيل: <span class="num">${esc(s.agreed_launch_date)}</span></div>` : ''}
    ${canEdit ? `<button class="btn primary block" data-comment="${esc(id)}">اكتب كومنت</button><div class="grid2"><button class="btn" data-result="${esc(id)}">سجّل نتيجة</button><button class="btn" data-stage="${esc(id)}">غيّر المرحلة</button></div>` : ''}
    <div class="card"><h2>الكومنتات والسجل</h2>${acts.length || s.legacy_notes ? `${acts.map(entry).join('')}${s.legacy_notes ? `<div class="cm"><div class="cm-h"><b>من نوشن (قبل التطبيق)</b></div><div class="cm-t">${esc(s.legacy_notes)}</div></div>` : ''}` : '<div class="muted">لسه مفيش كومنتات.</div>'}</div>
    ${isOwner() ? `<label class="f">السيلز<select class="in" data-assign="${esc(id)}"><option value="">من غير سيلز</option>${S.profiles.filter((p) => p.approved && p.active !== false).map((p) => `<option value="${esc(p.id)}" ${s.assigned_to === p.id ? 'selected' : ''}>${esc(p.full_name || p.email)}</option>`).join('')}</select></label>` : ''}
    <div class="card"><h2>الأرقام</h2>${cs.map((x) => `<div class="row between" style="padding:4px 0"><span>${esc(x.name || 'بدون اسم')} <span class="muted small">(${x.kind === 'manager' ? 'رقم المسؤول' : 'رقم المحل'}${ROLES.includes(x.role) ? ' · ' + esc(x.role) : ''})</span>${canEdit ? ` <button class="btn ghost small" data-editc="${esc(x.id)}">عدّل</button>` : ''}</span><a href="tel:${esc(x.phone_normalized)}" data-call="${esc(id)}">${phoneHtml(x.phone_normalized)}</a></div>`).join('') || '<div class="muted">مفيش أرقام</div>'}${canEdit ? `<button class="btn" style="margin-top:8px" data-addcontact="${esc(id)}">+ رقم تاني</button>` : ''}</div>
    <div class="card"><h2>البيانات</h2>${QUAL.map(([k, l]) => `<div class="row between" style="padding:4px 0"><span class="muted small">${esc(l)}</span><span>${esc(s[k] ?? 'لسه')}</span></div>`).join('')}${canEdit ? `<button class="btn" style="margin-top:8px" data-qual="${esc(id)}">عدّل البيانات</button>` : ''}</div>
    <div class="card"><h2>جوجل</h2><div>${esc(s.google_note || 'لسه محدش كتب ملاحظة')}</div>${s.google_checked_at ? `<div class="muted small">اتشاف يوم <span class="num">${esc(s.google_checked_at)}</span></div>` : ''}<div class="row" style="margin-top:8px"><a class="btn" href="${esc(gUrl)}" target="_blank" rel="noopener">افتح في جوجل</a>${canEdit ? `<button class="btn" data-gnote="${esc(id)}">اكتب ملاحظة</button>` : ''}</div></div>
    ${isOwner() ? `<button class="btn ghost block" data-delshop="${esc(id)}" style="color:var(--danger)">مسح المحل نهائي</button>` : ''}
  </main>`;
}
const chanLabel = (c) => ({ call: 'مكالمة', whatsapp: 'واتساب', visit: 'زيارة', note: 'ملاحظة', stage_change: 'تغيير مرحلة', assignment: 'تحويل', import: 'استيراد' }[c] || c);

/* ---------- add shop ---------- */
function viewAdd(prefMall) {
  const mall = prefMall || ls.get('eka_last_mall', '') || '';
  return `${topBar('ضيف محل', true)}<main class="page">
    <label class="f">اسم المحل<input class="in" id="a-name" autocomplete="off" required></label>
    <label class="f">رقم المحل (العام)<input class="in num" id="a-phone" dir="ltr" inputmode="tel" autocomplete="off" placeholder="010 1234 5678"></label>
    <label class="f">رقم المسؤول (لو عندك)<input class="in num" id="a-mphone" dir="ltr" inputmode="tel" autocomplete="off"></label>
    <div id="a-dup"></div>
    <div class="f"><span class="muted small">المول</span><div class="chips" id="a-mall">${S.malls.filter((m) => m.active).map((m) => `<button class="chip ${mall === m.name ? 'on' : ''}" data-v="${esc(m.name)}">${esc(m.name)}</button>`).join('')}</div></div>
    <details><summary>المزيد</summary><div class="page" style="padding:8px 0">
      <div class="f"><span class="muted small">النوع</span><div class="chips" id="a-type">${TYPES.map((t, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>
      <label class="f">اسم صاحب الرقم<input class="in" id="a-cname" autocomplete="off"></label>
      <div class="f"><span class="muted small">دوره</span><div class="chips" id="a-role"><button class="chip on" data-v="مسؤول الأوردرات">مسؤول الأوردرات</button><button class="chip" data-v="صاحب القرار">صاحب القرار</button><button class="chip" data-v="موظف">موظف</button><button class="chip" data-v="تاني">تاني</button></div></div>
      <label class="f">رابط جوجل ماب<input class="in" id="a-gurl" dir="ltr" autocomplete="off"></label>
      <label class="f">ملاحظة جوجل بكلامك<input class="in" id="a-gnote" autocomplete="off" placeholder="مثال: تقييم كويس، فيه شكوى من تأخير التوصيل"></label>
    </div></details>
    <div class="err" id="a-err"></div>
    <div class="grid2"><button class="btn" data-act="save-add">حفظ</button><button class="btn primary" data-act="save-add-call">حفظ واتصل دلوقتي</button></div>
  </main>`;
}
function pickChip(container, el) { container.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c === el)); }
const chipVal = (sel) => $(`${sel} .chip.on`)?.dataset.v || '';
function dupCheck() {
  const box = $('#a-dup'); if (!box) return;
  const ns = [normPhone($('#a-phone')?.value), normPhone($('#a-mphone')?.value)].filter((x) => x.length >= 10);
  const name = ($('#a-name')?.value || '').trim();
  let hit = ns.length ? S.contacts.find((c) => ns.includes(c.phone_normalized)) : null;
  let shop = hit ? S.shops.find((s) => s.id === hit.shop_id) : null;
  if (!shop && name.length >= 3) shop = S.shops.find((s) => s.name === name || s.name.includes(name) || name.includes(s.name));
  box.innerHTML = shop ? `<div class="warn-box row between"><span>${hit ? 'الرقم ده موجود' : 'ممكن يكون هو ده؟ فيه محل شبهه'}: <b>${esc(shop.name)}</b> — ${esc(shop.stage)}${hit ? '' : ` (${esc(shop.mall)})`}</span><button class="btn" data-shop="${esc(shop.id)}">افتحه</button></div>${hit ? '<div class="muted small">لو ده فرع تاني بنفس الرقم، كمّل عادي.</div>' : ''}` : '';
}
function saveAdd(andCall) {
  const name = $('#a-name').value.trim(); const raw = $('#a-phone').value.trim(); const n = normPhone(raw); const mall = chipVal('#a-mall');
  const mraw = ($('#a-mphone')?.value || '').trim(); const mn = normPhone(mraw);
  const err = $('#a-err');
  if (!name) return (err.textContent = 'اكتب اسم المحل');
  if ((raw && n.length < 8) || (mraw && mn.length < 8)) return (err.textContent = 'راجع الرقم، شكله ناقص');
  if (!mall) return (err.textContent = 'اختار المول');
  if (andCall && !n && !mn) return (err.textContent = 'مفيش رقم تتصل بيه');
  ls.set('eka_last_mall', mall);
  const r = activeRound(); const id = uuid(); const t = tonight();
  const gnote = $('#a-gnote')?.value.trim();
  const shop = { id, name, mall, shop_type: chipVal('#a-type') || 'مطعم', round_id: r?.id || null, assigned_to: isOwner() ? null : me(), stage: 'لسه ما اتكلمناش',
    next_step: (n || mn) ? 'أول مكالمة' : NEEDNUM, next_step_at: t.toISOString(), google_maps_url: $('#a-gurl')?.value.trim() || null, google_note: gnote || null,
    google_checked_at: gnote ? new Date().toISOString().slice(0, 10) : null, created_by: me() };
  if (isOwner()) shop.assigned_to = me();
  const cname = $('#a-cname')?.value.trim() || null; const crole = chipVal('#a-role') || 'مسؤول الأوردرات';
  const cts = [];
  if (n) cts.push({ id: uuid(), shop_id: id, name: cname, role: crole, kind: 'shop', phone_raw: raw, phone_normalized: n, is_primary: true });
  if (mn) cts.push({ id: uuid(), shop_id: id, name: n ? null : cname, role: 'مسؤول الأوردرات', kind: 'manager', phone_raw: mraw, phone_normalized: mn, is_primary: !n });
  S.shops.push({ ...shop, created_at: new Date().toISOString(), last_activity_at: null, no_answer_streak: 0, info_missing: false, unknown_count: 0 });
  cts.forEach((c) => S.contacts.push(c));
  queueOp({ kind: 'shop', shop, contacts: cts });
  toast(!cts.length ? 'اتحفظ من غير رقم — هيظهر في «محتاج رقم»' : validMobile(n || mn) ? 'اتحفظ ✓' : 'اتحفظ ✓ — راجع الرقم، شكله مش موبايل');
  if (andCall) { location.href = `tel:${n || mn}`; markCall(id, 'call'); }
  S.view = 'shop:' + id; render();
}

/* ---------- call flow ---------- */
function markCall(shopId, channel) { ls.set('eka_pending', { shopId, channel, t: Date.now() }); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkPending(); });
function checkPending() {
  const p = ls.get('eka_pending', null); if (!p) return;
  const age = Date.now() - p.t;
  if (age < 2500) return;
  ls.del('eka_pending');
  if (age > 3 * 3600e3) return;
  if (Q && $('.screen') && Q.ids[Q.idx] === p.shopId) { if (QR && QR.shopId === p.shopId) QR.called = true; setTimeout(() => $('#qr-note')?.focus(), 200); return; }
  if (!$('.sheet')) openResult(p.shopId, p.channel);
}

let Q = null; // { ids, idx }
let QR = null; // inline call state for the shop on screen
function qrFor(s) { if (!QR || QR.shopId !== s.id) QR = { shopId: s.id, note: '', outcome: '', when: null, pick: false, called: false, ...gateInit(s) }; return QR; }
function openCall(ids, id) { Q = { ids, idx: Math.max(0, ids.indexOf(id)), day: new Date().toDateString() }; QR = null; renderQueue(true); }
function startQueue() { const L = tabLists(); const sub = S.sub === 'skipped' ? 'skipped' : 'next'; const ids = L[sub].map((s) => s.id); if (!ids.length) return toast('مفيش حد في القايمة دي'); openCall(ids, ids[0]); }
function skipCurrent() { if (!Q) return; const id = Q.ids[Q.idx]; if (id) { const ids = skipIds(); if (!ids.includes(id)) ids.push(id); ls.set('eka_skip', { day: new Date().toDateString(), ids }); toast('اتنقل لـ «اتخطّيت»'); } nextInQueue(); }
function nextInQueue() { if (!Q) return; Q.idx++; QR = null; renderQueue(); }
const FOLLOWS = () => [['بكرة 8:30م', at(1, 20, 30)], ['بعد 3 أيام', at(3, 20, 30)], ['الأسبوع الجاي', at(7, 20, 30)]];
function renderQueue(open) {
  if (!Q) return;
  while (Q.idx < Q.ids.length && !S.shops.find((s) => s.id === Q.ids[Q.idx])) Q.idx++;
  const total = Q.ids.length; const s = S.shops.find((x) => x.id === Q.ids[Q.idx]);
  const L = tabLists();
  let html;
  if (!s) {
    html = `<div class="row between"><b>خلصت القايمة 👏</b><button class="icon-btn" data-act="close-queue" aria-label="قفل">✕</button></div><div class="empty"><h2><span class="num">${total}</span> محل عدّوا</h2><div>كلمت <span class="num">${L.called}</span> النهارده · اتخطّيت <span class="num">${L.skipped.length}</span></div><button class="btn primary" data-act="close-queue">رجوع</button></div>`;
  } else {
    const R = qrFor(s);
    const d = dueInfo(s); const c = primaryContact(s.id); const last = (S.acts[s.id] || [])[0]; const lastNote = (S.acts[s.id] || []).find((a) => a.note_text);
    const cbMode = R.outcome === 'كلمني بعد شوية';
    const fw = finalWhen(s, R.when, R.outcome);
    const gp = gaps(s, R);
    const canSave = !!(R.note.trim() || R.outcome || R.when) && !['رفض', 'مؤجل'].includes(R.outcome) && !gp.length;
    html = `<div class="row between"><span><bdi class="num">${Q.idx + 1}</bdi> من <bdi class="num">${total}</bdi> <span class="muted small">· كلمت <bdi class="num">${L.called}</bdi> النهارده</span></span><button class="icon-btn" data-act="close-queue" aria-label="قفل">✕</button></div>
      <div class="progress"><i style="width:${(Q.idx / Math.max(1, total)) * 100}%"></i></div>
      <div class="qgrid">
      <div class="qcol">
        <div class="row between">${pill(s.stage)}<span class="tag ${d.cls}">${esc(d.text)}</span></div>
        <h1 class="q-name">${esc(s.name)}</h1>
        <div class="muted">${esc(s.mall)} · ${esc(s.shop_type)}</div>
        ${s.next_step ? `<div class="small">المطلوب: <b>${esc(s.next_step)}</b></div>` : ''}
        ${last ? `<div class="muted small">آخر مرة: ${esc(last.outcome || chanLabel(last.channel))} — ${esc(fmtWhen(last.happened_at))}</div>` : s.no_answer_streak ? `<div class="muted small">ما ردش <span class="num">${s.no_answer_streak}</span> مرات</div>` : ''}
        ${s.google_note ? `<div class="warn-box small">جوجل: ${esc(s.google_note)}</div>` : ''}
        ${(s.unknown_count || 0) >= 2 ? '<div class="warn-box small">الليد ده ناقص من مرتين — حاول تعرف الاسم النهارده</div>' : ''}${whoHtml(s, R, 'qr')}${contactsHtml(s)}
        ${!isOwner() ? `<button class="btn primary block" data-visit="${esc(s.id)}">سجّل زيارة</button>` : ''}
        <div class="q-actions">
          ${c ? `<a class="btn primary" href="tel:${esc(c.phone_normalized)}" data-call="${esc(s.id)}">${ICON.phone} اتصل</a><button class="btn wa" data-wa="${esc(s.id)}">واتساب</button>` : `<button class="btn primary" data-addcontact="${esc(s.id)}">ضيف رقم</button><span></span>`}
        </div>
        ${lastNote ? `<div class="card"><div class="muted small">آخر كومنت · ${esc(fmtFull(lastNote.happened_at))}</div><div class="clamp" style="white-space:pre-wrap">${esc(lastNote.note_text)}</div></div>` : (s.legacy_notes ? `<div class="card"><div class="muted small">من نوشن</div><div class="small clamp" style="white-space:pre-wrap">${esc(s.legacy_notes.slice(0, 220))}${s.legacy_notes.length > 220 ? '…' : ''}</div></div>` : '')}
        ${(S.acts[s.id] || []).length > 1 || s.legacy_notes ? `<button class="btn ghost" data-shop="${esc(s.id)}">كل الكومنتات والتفاصيل</button>` : ''}
      </div>
      <div class="qcol">
        <textarea class="in note-in qr-note" id="qr-note" rows="5" placeholder="اكتب اللي بيحصل وانت بتكلمه…">${esc(R.note)}</textarea>
        <div class="muted small">حصل إيه (لو عايز، مش لازم)</div>
        <div class="chips">${OUTCOMES.map((o) => `<button class="chip ${R.outcome === o ? 'on' : ''}" data-qo="${esc(o)}">${esc(o)}</button>`).join('')}</div>
        ${mgrHtml(s, R, 'qr')}
        <div class="muted small">فولو أب (إنت اللي بتحدده)</div>
        <div class="chips">${cbMode ? [5, 10, 20].map((m) => `<button class="chip" data-qm="${m}">بعد ${m} دقيقة</button>`).join('') : ''}${FOLLOWS().map(([l, dt]) => `<button class="chip ${R.when && Math.abs(new Date(R.when) - dt) < 60e3 ? 'on' : ''}" data-qw="${dt.toISOString()}">${l}</button>`).join('')}<button class="chip ${R.pick ? 'on' : ''}" data-qw="pick">اختار يوم وساعة</button></div>
        ${R.pick ? `<input class="in num" type="datetime-local" id="qr-when" value="${R.when ? toLocalInput(R.when) : ''}">` : ''}
        <div class="small ${R.when ? '' : 'muted'}">${R.when ? 'الفولو أب: <b>' + esc(fmtWhen(R.when)) + '</b>' : fw ? 'من غير ميعاد: بيرجع ' + esc(fmtWhen(fw)) : 'ميعاده زي ما هو: ' + esc(fmtWhen(s.next_step_at))}</div>
        <div class="err small" id="qr-gap">${gp.length ? 'ناقص: ' + esc(gp.join('، ')) : ''}</div>
        <div class="qbar"><button class="btn primary" data-act="qr-save" ${canSave ? '' : 'disabled'}>سجّل والتالي</button><button class="btn" data-act="q-skip">بعدين</button></div>
        <button class="btn ghost" data-act="qr-force" ${gp.length ? '' : 'hidden'}>سجّل ناقص وكمّل</button>
        <button class="btn ghost" data-act="qr-more">تغيير المرحلة / رفض / مؤجل…</button>
      </div></div>`;
    if (!S.acts[s.id] && navigator.onLine) loadActs(s.id).then(() => { if (Q && Q.ids[Q.idx] === s.id && $('.screen') && !$('#qr-note')?.value) renderQueue(); });
  }
  const scr = $('.screen');
  if (scr && !open) scr.querySelector('.inner').innerHTML = html; else openLayer(html, 'screen');
}
function refreshQr() {
  if (!Q || !QR) return; const s = S.shops.find((x) => x.id === Q.ids[Q.idx]); if (!s) return;
  const gp = gaps(s, QR);
  const b = $('[data-act="qr-save"]'); if (b) b.disabled = !(QR.note.trim() || QR.outcome || QR.when) || ['رفض', 'مؤجل'].includes(QR.outcome) || gp.length > 0;
  const h = $('#qr-gap'); if (h) h.textContent = gp.length ? 'ناقص: ' + gp.join('، ') : '';
  const f = $('[data-act="qr-force"]'); if (f) f.hidden = !gp.length;
}
function saveInline(force, stay) {
  if (!Q) return; const s = S.shops.find((x) => x.id === Q.ids[Q.idx]); const R = s && QR && QR.shopId === s.id ? QR : null; if (!R) return;
  if (force && ['رفض', 'مؤجل'].includes(R.outcome)) R.outcome = '';
  if (!(R.note.trim() || R.outcome || R.when)) return;
  const gp = gaps(s, R);
  if (gp.length && !force) { toast('كمّل: ' + gp.join('، ')); return; }
  const sg = R.outcome ? suggestion(s, R.outcome) : null;
  const isCall = !!(R.outcome || R.called);
  const p = { client_uuid: uuid(), shop_id: s.id, channel: isCall ? 'call' : 'note', outcome: R.outcome || null, stage_after: sg ? sg.stage : undefined,
    next_step: sg ? sg.step : undefined, next_step_at: isCall ? finalWhen(s, R.when, R.outcome) : (R.when || undefined),
    note: R.note.trim() || null, offline: !navigator.onLine, happened_at: new Date().toISOString() };
  applyGate(p, s, R);
  applyLog(p); queueOp({ kind: 'log', p });
  toast(gp.length ? 'اتسجل ناقص — هيظهر في «ناقص بيانات»' : 'اتسجل ✓', null);
  if (!stay) nextInQueue();
}

/* ---------- result sheet ---------- */
function suggestion(s, outcome) {
  const r = suggestion0(s, outcome);
  return { ...r, when: outcome === 'كلمني بعد شوية' ? r.when : null };
}
function suggestion0(s, outcome) {
  const cur = s.stage; const ci = stageIdx(cur);
  const up = (st) => (cur === 'مؤجل' || STAGES.indexOf(st) > ci ? st : cur);
  const tmr = at(1, 20, 30); const visit = at(1, 13, 0);
  switch (outcome) {
    case 'ما ردش': return (s.no_answer_streak || 0) >= 2 ? { stage: cur, step: 'ابعت واتساب أو زيارة', when: at(1, 13, 0), hint: 'ما ردش 3 مرات — غيّر الطريقة أو أجّله' } : { stage: cur, step: 'رن تاني', when: tmr };
    case 'مشغول': return { stage: cur, step: 'رن تاني', when: tonight() };
    case 'رقم غلط': return { stage: cur, step: NEEDNUM, when: null };
    case 'رقم مقفول': return { stage: cur, step: NEEDNUM, when: null };
    case 'كلمني بعد شوية': return { stage: cur, step: CALLBACK, when: new Date(Date.now() + 5 * 60e3) };
    case 'كلمت الموظف': return { stage: up('ما وصلناش لصاحب القرار'), step: 'كلم صاحب القرار', when: tmr };
    case 'كلمت صاحب القرار': return { stage: up('اتكلمنا'), step: 'رن تاني', when: at(2, 20, 30), qual: true };
    case 'اتكلمنا': return { stage: cur, step: s.next_step || 'رن تاني', when: s.next_step_at ? new Date(s.next_step_at) : tmr };
    case 'اتأجل الميعاد': return { stage: cur, step: s.next_step || 'رن تاني', when: tmr, hint: 'الميعاد اتأجل: اختار الميعاد الجديد تحت' };
    case 'مهتم': return { stage: up('مهتم'), step: 'ابعت التفاصيل واتساب وحدد زيارة عقد', when: at(2, 20, 30), qual: true };
    case 'وافق على التجربة': return { stage: 'وافق على التجربة', step: 'زيارة عقد', when: visit, needDate: true };
    case 'مؤجل': return { stage: 'مؤجل', step: 'نرجعله', when: at(14, 20, 30), needDate: true, reason: true };
    case 'رفض': return { stage: 'رفض', step: '', when: null, reason: true };
    default: return { stage: cur, step: s.next_step || 'رن تاني', when: tmr };
  }
}
function openResult(shopId, channel = 'call', presetOutcome, presetNote, presetGate) {
  const s = S.shops.find((x) => x.id === shopId); if (!s) return;
  const R = { shopId, channel, outcome: presetOutcome || '', stage: s.stage, step: s.next_step || '', when: null, reason: '', launch: '', qual: {}, note: presetNote || '', ...gateInit(s), ...(presetGate || {}) };
  if (presetOutcome) { const sg0 = suggestion(s, presetOutcome); R.stage = sg0.stage; R.step = sg0.step || R.step; if (sg0.when) R.when = sg0.when.toISOString(); }
  const el = openLayer('<div id="rs"></div>');
  const calcOk = () => {
    const hasNote = (R.note || '').trim().length > 0;
    const needLaunch = R.stage === 'مضى';
    if (!R.outcome && !hasNote) return false;
    if (gaps(s, R).length) return false;
    if (TERMINAL.includes(R.stage)) return R.stage !== 'رفض' || !!R.reason;
    return !!(R.step && (!needLaunch || R.launch));
  };
  const draw = () => {
    const sg = R.outcome ? suggestion(s, R.outcome) : null;
    const missing = QUAL.filter(([k]) => s[k] == null || s[k] === '');
    const gp = gaps(s, R);
    const needLaunch = R.stage === 'مضى';
    const title = channel === 'note' ? 'اكتب كومنت' : channel === 'visit' ? 'الزيارة كانت إزاي؟' : channel === 'whatsapp' ? 'بعت واتساب — حصل إيه؟' : 'حصل إيه؟';
    $('#rs', el).innerHTML = `
      <h3>${title} <span class="muted small">${esc(s.name)}</span></h3>
      <label class="f"><span class="muted small">الكومنت — اكتب اللي حصل بكلامك</span><textarea class="in note-in" id="rs-note" rows="4" placeholder="مثلًا: كنا متفقين على مقابلة النهارده، كلمته قال خليها بكرة…">${esc(R.note)}</textarea></label>
      <div class="muted small" style="margin-top:6px">النتيجة (لو عايز، مش لازم)</div>
      <div class="grid2">${OUTCOMES.map((o) => `<button class="chip ${R.outcome === o ? 'on' : ''}" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>
      ${sg && sg.hint ? `<div class="warn-box small">${esc(sg.hint)}</div>` : ''}
      ${REACHED.includes(R.outcome) ? whoHtml(s, R, 'gs') + mgrHtml(s, R, 'gs') : ''}
      <div class="row between"><span class="muted small">المرحلة</span><span>${pill(R.stage)} <button class="btn ghost small" data-act="rs-stage">غيّر</button></span></div>
      ${needLaunch ? `<label class="f">تاريخ التشغيل المتفق عليه<input class="in num" type="date" id="rs-launch" value="${esc(R.launch)}"></label>` : ''}
      ${R.stage === 'رفض' || (sg && sg.reason) ? `<div class="f"><span class="muted small">السبب</span><div class="chips">${REASONS.map((r) => `<button class="chip ${R.reason === r ? 'on' : ''}" data-r="${esc(r)}">${esc(r)}</button>`).join('')}</div></div>` : ''}
      ${TERMINAL.includes(R.stage) ? '' : `
      <div class="card"><div class="muted small">الخطوة الجاية والميعاد (سيبها زي ما هي لو مفيش تغيير)</div><input class="in" id="rs-step" value="${esc(R.step)}" style="margin:6px 0">
        <div class="chips">${[['بعد 5 دقايق', new Date(Date.now() + 5 * 60e3)], ['الليلة', tonight()], ['بكرة', at(1, 20, 30)], ['بعد 3 أيام', at(3, 20, 30)], ['الأسبوع الجاي', at(7, 20, 30)]].map(([l, d]) => `<button class="chip ${R.when && Math.abs(new Date(R.when) - d) < 60e3 ? 'on' : ''}" data-when="${d.toISOString()}">${l}</button>`).join('')}</div>
        <input class="in num" type="datetime-local" id="rs-when" value="${R.when ? toLocalInput(R.when) : ''}" style="margin-top:8px">
        <div class="small" style="margin-top:4px">${R.when ? '<b>' + esc(fmtWhen(R.when)) + '</b>' : '<span class="muted">' + (finalWhen(s, null, R.outcome) ? 'من غير ميعاد: بيرجع ' + esc(fmtWhen(finalWhen(s, null, R.outcome))) : 'ميعاده زي ما هو: ' + esc(fmtWhen(s.next_step_at))) + '</span>'}</div></div>`}
      ${missing.length ? `<details ${sg && sg.qual ? 'open' : ''}><summary>تفاصيل ناقصة (<span class="num">${missing.length}</span>)</summary>
        ${missing.slice(0, sg && sg.qual ? 2 : 6).map(([k, l, opts]) => `<div class="f" style="margin-bottom:10px"><span class="muted small">${esc(l)}</span>${qualInput(k, opts, R.qual[k])}</div>`).join('')}
      </details>` : ''}
      <div class="pinned"><div class="err small" id="rs-gap">${gp.length ? 'ناقص: ' + esc(gp.join('، ')) : ''}</div><button class="btn primary block" data-act="rs-save" ${calcOk() ? '' : 'disabled'}>${Q && Q.ids[Q.idx] === shopId ? 'حفظ والتالي' : 'حفظ'}</button><button class="btn ghost block" data-act="rs-force" ${gp.length ? '' : 'hidden'}>سجّل ناقص</button></div>`;
  };
  el.addEventListener('input', (e) => { const { qn, qt } = e.target.dataset; if (qn) R.qual[qn] = toDigits(e.target.value); if (qt) R.qual[qt] = e.target.value.trim(); });
  el.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.o && R.outcome === t.dataset.o) { R.outcome = ''; R.stage = s.stage; R.step = s.next_step || ''; R.when = null; R.reason = ''; draw(); }
    else if (t.dataset.o) { R.outcome = t.dataset.o; const sg = suggestion(s, R.outcome); R.stage = sg.stage; R.step = sg.step; R.when = sg.when ? sg.when.toISOString() : null; if (!sg.reason) R.reason = ''; draw(); }
    else if (t.dataset.when) { R.when = t.dataset.when; draw(); }
    else if (t.dataset.r) { R.reason = t.dataset.r; draw(); }
    else if (t.dataset.q) { R.qual[t.dataset.q] = R.qual[t.dataset.q] === t.dataset.v ? '' : t.dataset.v; draw(); }
    else if (t.dataset.act === 'rs-stage') { pickStage(s, R.stage, (st) => { R.stage = st; if (st === 'رفض') { R.step = ''; R.when = null; } else { R.step ||= 'رن تاني'; } draw(); }); }
    else if (t.dataset.g && t.dataset.g.startsWith('gs:')) { const [, k, ...rest] = t.dataset.g.split(':'); const v = rest.join(':'); if (k === 'r') { R.crole = R.crole === v ? '' : v; if (R.crole === UNK) R.cname = ''; } else if (k === 'm') { R.mgr = R.mgr === v ? '' : v; } draw(); }
    else if (t.dataset.act === 'rs-force') { if (['مؤجل', 'رفض'].includes(R.outcome) && !R.reason) R.reason = 'ما قالش السبب'; saveResult(s, R, true); }
    else if (t.dataset.act === 'rs-save') { saveResult(s, R); }
  });
  el.addEventListener('input', (e) => {
    if (e.target.id === 'rs-step') { R.step = e.target.value; const b = $('[data-act="rs-save"]', el); if (b) b.disabled = !calcOk(); }
    if (e.target.id === 'rs-note') { R.note = e.target.value; const b = $('[data-act="rs-save"]', el); if (b) b.disabled = !calcOk(); }
    if (e.target.id === 'rs-launch') { R.launch = e.target.value; draw(); }
    if (e.target.id === 'gs-cname' || e.target.id === 'gs-mphone') { if (e.target.id === 'gs-cname') R.cname = e.target.value; else R.mphone = e.target.value; const b = $('[data-act="rs-save"]', el); if (b) b.disabled = !calcOk(); const gq = gaps(s, R); const h = $('#rs-gap', el); if (h) h.textContent = gq.length ? 'ناقص: ' + gq.join('، ') : ''; const f = $('[data-act="rs-force"]', el); if (f) f.hidden = !gq.length; }
    if (e.target.id === 'rs-when' && e.target.value) { R.when = new Date(e.target.value).toISOString(); }
  });
  el.addEventListener('change', (e) => { if (e.target.id === 'rs-when' || e.target.id === 'rs-step') draw(); });
  draw();
}
function pickStage(s, current, cb) {
  const el = openLayer(`<h3>المرحلة</h3><div class="page" style="padding:0">${STAGES.map((st) => `<button class="btn block" style="justify-content:flex-start" data-st="${esc(st)}">${pill(st)}${st === current ? ' <span class="muted small">(الحالية)</span>' : ''}</button>`).join('')}</div><div class="pinned"><button class="btn block" data-act="x">إلغاء</button></div>`);
  el.addEventListener('click', (e) => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.st) { closeLayer(); cb(t.dataset.st); } else if (t.dataset.act === 'x') closeLayer(); });
}
function saveResult(s, R, force) {
  if (!force && gaps(s, R).length) { toast('كمّل: ' + gaps(s, R).join('، ')); return; }
  const noteOnly = R.channel === 'note' && !R.outcome; const term = TERMINAL.includes(R.stage);
  const p = { client_uuid: uuid(), shop_id: s.id, channel: R.channel, outcome: R.outcome || null, stage_after: R.stage,
    next_step: term ? null : (noteOnly ? undefined : R.step), next_step_at: term ? null : (noteOnly ? (R.when || undefined) : finalWhen(s, R.when, R.outcome)),
    reason: R.reason || null, launch_date: R.launch || null, note: R.note || null, offline: !navigator.onLine, happened_at: new Date().toISOString() };
  Object.entries(R.qual).forEach(([k, v]) => { if (v) p[k] = v; });
  applyGate(p, s, R);
  applyLog(p); queueOp({ kind: 'log', p });
  closeLayer();
  const inQueue = Q && Q.ids[Q.idx] === s.id && $('.screen');
  toast('اتسجل ✓', null);
  if (inQueue) nextInQueue(); else render();
}

/* ---------- whatsapp ---------- */
function openWa(shopId) {
  const s = S.shops.find((x) => x.id === shopId); const c = primaryContact(shopId); if (!s || !c) return;
  const fill = (t) => t.replaceAll('{contact}', c.name || 'فندم').replaceAll('{me}', S.profile?.full_name || '').replaceAll('{shop}', s.name);
  const el = openLayer(`<h3>رسالة واتساب</h3>${WA_TEMPLATES.map(([l, t]) => `<a class="btn block" style="justify-content:flex-start;text-align:start;height:auto;padding:10px 14px" target="_blank" rel="noopener" href="https://wa.me/${waNumber(c.phone_normalized)}?text=${encodeURIComponent(fill(t))}" data-wago="${esc(shopId)}"><span><b>${esc(l)}</b><br><span class="muted small">${esc(fill(t))}</span></span></a>`).join('')}
    <a class="btn block" target="_blank" rel="noopener" href="https://wa.me/${waNumber(c.phone_normalized)}" data-wago="${esc(shopId)}">افتح الشات من غير رسالة</a><div class="pinned"><button class="btn block" data-act="x">إلغاء</button></div>`);
  el.addEventListener('click', (e) => { const a = e.target.closest('[data-wago]'); if (a) { markCall(shopId, 'whatsapp'); setTimeout(() => closeLayer(), 300); } if (e.target.closest('[data-act=x]')) closeLayer(); });
}

/* ---------- other sheets ---------- */
function openStageChange(shopId) {
  const s = S.shops.find((x) => x.id === shopId);
  pickStage(s, s.stage, (st) => {
    const R = { stage: st, step: st === 'رفض' ? '' : (s.next_step || 'رن تاني'), when: st === 'رفض' ? null : (s.next_step_at || at(1, 20, 30).toISOString()), reason: '', launch: '' };
    const el = openLayer('<div id="sc"></div>');
    const draw = () => {
      const ok = st === 'رفض' ? !!R.reason : R.step && R.when && (st !== 'مضى' || R.launch);
      $('#sc', el).innerHTML = `<h3>${pill(st)}</h3>
        ${st === 'مضى' ? `<label class="f">تاريخ التشغيل المتفق عليه<input class="in num" type="date" id="sc-launch" value="${esc(R.launch)}"></label>` : ''}
        ${st === 'رفض' || st === 'مؤجل' ? `<div class="chips">${REASONS.map((r) => `<button class="chip ${R.reason === r ? 'on' : ''}" data-r="${esc(r)}">${esc(r)}</button>`).join('')}</div>` : ''}
        ${TERMINAL.includes(st) ? '' : `<label class="f">الخطوة الجاية<input class="in" id="sc-step" value="${esc(R.step)}"></label><label class="f">الميعاد<input class="in num" type="datetime-local" id="sc-when" value="${R.when ? toLocalInput(R.when) : ''}"></label>`}
        <div class="pinned"><button class="btn primary block" data-act="sc-save" ${ok ? '' : 'disabled'}>حفظ</button></div>`;
    };
    el.addEventListener('click', (e) => { const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.r) { R.reason = t.dataset.r; draw(); }
      if (t.dataset.act === 'sc-save') { const p = { client_uuid: uuid(), shop_id: s.id, channel: 'stage_change', outcome: null, stage_after: st, next_step: TERMINAL.includes(st) ? null : R.step, next_step_at: TERMINAL.includes(st) ? null : R.when, reason: R.reason || null, launch_date: R.launch || null, offline: !navigator.onLine, happened_at: new Date().toISOString() }; applyLog(p); queueOp({ kind: 'log', p }); closeLayer(); toast('اتغيرت المرحلة ✓'); render(); }
    });
    el.addEventListener('input', (e) => { if (e.target.id === 'sc-step') R.step = e.target.value; if (e.target.id === 'sc-when' && e.target.value) R.when = new Date(e.target.value).toISOString(); if (e.target.id === 'sc-launch') R.launch = e.target.value; });
    el.addEventListener('change', () => draw());
    draw();
  });
}
function openQual(shopId) {
  const s = S.shops.find((x) => x.id === shopId); const vals = {}; QUAL.forEach(([k]) => (vals[k] = s[k] ?? ''));
  const el = openLayer('<div id="qe"></div>');
  const draw = () => { $('#qe', el).innerHTML = `<h3>بيانات ${esc(s.name)}</h3>${QUAL.map(([k, l, opts]) => `<div class="f"><span class="muted small">${esc(l)}</span>${qualInput(k, opts, vals[k])}</div>`).join('')}<div class="pinned"><button class="btn primary block" data-act="qe-save">حفظ</button></div>`; };
  el.addEventListener('input', (e) => { const { qn, qt } = e.target.dataset; if (qn) vals[qn] = toDigits(e.target.value); if (qt) vals[qt] = e.target.value.trim(); });
  el.addEventListener('click', (e) => { const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.q) { vals[t.dataset.q] = vals[t.dataset.q] === t.dataset.v ? '' : t.dataset.v; draw(); }
    if (t.dataset.act === 'qe-save') { const patch = {}; QUAL.forEach(([k]) => { patch[k] = vals[k] || null; }); Object.assign(s, patch); queueOp({ kind: 'update', id: s.id, patch }); closeLayer(); toast('اتحفظ ✓'); render(); } });
  draw();
}
function openEditContact(cid) {
  const c = S.contacts.find((x) => x.id === cid); if (!c) return; const s = S.shops.find((x) => x.id === c.shop_id);
  const st = { name: c.name || '', role: ROLES.includes(c.role) ? c.role : '', kind: c.kind || 'shop' };
  const el = openLayer('<div id="ec"></div>');
  const draw = () => { $('#ec', el).innerHTML = `<h3>${phoneHtml(c.phone_normalized)}</h3><label class="f">الاسم<input class="in" id="ec-n" value="${esc(st.name)}"></label><div class="chips">${ROLES.map((r) => `<button class="chip ${st.role === r ? 'on' : ''}" data-r="${esc(r)}">${esc(r)}</button>`).join('')}</div><div class="muted small">نوع الرقم</div><div class="chips"><button class="chip ${st.kind === 'shop' ? 'on' : ''}" data-k="shop">رقم المحل</button><button class="chip ${st.kind === 'manager' ? 'on' : ''}" data-k="manager">رقم المسؤول</button></div><div class="pinned"><button class="btn primary block" data-act="ec-save">حفظ</button></div>`; };
  el.addEventListener('click', (e) => { const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.r) { st.role = st.role === t.dataset.r ? '' : t.dataset.r; draw(); }
    else if (t.dataset.k) { st.kind = t.dataset.k; draw(); }
    else if (t.dataset.act === 'ec-save') {
      const patch = { name: st.name.trim() || null, role: st.role || c.role, kind: st.kind }; Object.assign(c, patch); queueOp({ kind: 'cupdate', id: c.id, patch });
      if (s && st.name.trim() && st.role) { const sp = { info_missing: false, unknown_count: 0 }; Object.assign(s, sp); queueOp({ kind: 'update', id: s.id, patch: sp }); }
      closeLayer(); toast('اتحفظ ✓'); render(); } });
  el.addEventListener('input', (e) => { if (e.target.id === 'ec-n') st.name = e.target.value; });
  draw();
}
function openGNote(shopId) {
  const s = S.shops.find((x) => x.id === shopId);
  const el = openLayer(`<h3>ملاحظة جوجل</h3><div class="muted small">اكتب اللي شفته بكلامك (التقييم تقريبًا، وفيه شكوى توصيل ولا لأ). متنسخش كلام المراجعات.</div><textarea class="in" id="gn" rows="3">${esc(s.google_note || '')}</textarea><label class="f">رابط المحل على جوجل ماب<input class="in" id="gu" dir="ltr" value="${esc(s.google_maps_url || '')}"></label><div class="pinned"><button class="btn primary block" data-act="gn-save">حفظ</button></div>`);
  el.addEventListener('click', (e) => { if (e.target.closest('[data-act=gn-save]')) { const patch = { google_note: $('#gn', el).value.trim() || null, google_maps_url: $('#gu', el).value.trim() || null, google_checked_at: new Date().toISOString().slice(0, 10) }; Object.assign(s, patch); queueOp({ kind: 'update', id: s.id, patch }); closeLayer(); render(); } });
}
function openAddContact(shopId) {
  const el = openLayer(`<h3>رقم جديد</h3><label class="f">الرقم<input class="in num" id="cn-p" dir="ltr" inputmode="tel"></label><label class="f">الاسم<input class="in" id="cn-n"></label><div class="muted small">نوع الرقم</div><div class="chips" id="cn-k"><button class="chip" data-k="shop">رقم المحل</button><button class="chip on" data-k="manager">رقم المسؤول</button></div><div class="chips" id="cn-r"><button class="chip on" data-v="مسؤول الأوردرات">مسؤول الأوردرات</button><button class="chip" data-v="صاحب القرار">صاحب القرار</button><button class="chip" data-v="موظف">موظف</button><button class="chip" data-v="تاني">تاني</button></div><div class="err" id="cn-e"></div><div class="pinned"><button class="btn primary block" data-act="cn-save">حفظ</button></div>`);
  el.addEventListener('click', (e) => { const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.v) pickChip($('#cn-r', el), t);
    if (t.dataset.k) pickChip($('#cn-k', el), t);
    if (t.dataset.act === 'cn-save') { const raw = $('#cn-p', el).value.trim(); const n = normPhone(raw); if (n.length < 8) { $('#cn-e', el).textContent = 'اكتب رقم صحيح'; return; }
      const dup = S.contacts.find((c) => c.phone_normalized === n);
      const contact = { id: uuid(), shop_id: shopId, name: $('#cn-n', el).value.trim() || null, role: $('#cn-r .chip.on', el)?.dataset.v || 'مسؤول الأوردرات', kind: $('#cn-k .chip.on', el)?.dataset.k || 'manager', phone_raw: raw, phone_normalized: n, is_primary: !primaryContact(shopId) };
      S.contacts.push(contact); queueOp({ kind: 'contact', contact });
      { const sh = S.shops.find((x) => x.id === shopId); if (sh && sh.next_step === NEEDNUM) { const patch = { next_step: 'رن تاني', next_step_at: new Date().toISOString() }; Object.assign(sh, patch); queueOp({ kind: 'update', id: sh.id, patch }); } } closeLayer(); toast(dup ? 'اتحفظ — الرقم ده موجود على محل تاني كمان' : 'اتحفظ ✓'); if ($('.screen')) renderQueue(); else render(); } });
}
function openNewRound() {
  const el = openLayer(`<h3>جولة جديدة</h3><label class="f">الاسم<input class="in" id="nr-n" placeholder="جولة ٤ — صن مول ٢"></label><div class="grid2"><label class="f">من<input class="in num" type="date" id="nr-s" value="${new Date().toISOString().slice(0, 10)}"></label><label class="f">لحد<input class="in num" type="date" id="nr-e"></label></div><div class="grid2"><label class="f">الحد الأدنى<input class="in num" type="number" id="nr-min" value="10"></label><label class="f">الهدف<input class="in num" type="number" id="nr-max" value="20"></label></div><div class="f"><span class="muted small">المولات</span><div class="chips" id="nr-m">${S.malls.filter((m) => m.name !== 'مش مؤكد').map((m) => `<button class="chip" data-m="${esc(m.name)}">${esc(m.name)}</button>`).join('')}</div></div><div class="muted small">الجولة الشغالة دلوقتي هتتقفل، ومحلاتها المفتوحة تنتقل للجديدة.</div><div class="err" id="nr-err"></div><div class="pinned"><button class="btn primary block" data-act="nr-save">ابدأ الجولة</button></div>`);
  el.addEventListener('click', async (e) => { const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.m) t.classList.toggle('on');
    if (t.dataset.act === 'nr-save') {
      const name = $('#nr-n', el).value.trim(); const s = $('#nr-s', el).value; const en = $('#nr-e', el).value;
      if (!name || !s || !en) { $('#nr-err', el).textContent = 'كمّل الاسم والتواريخ'; return; }
      if (!navigator.onLine) { $('#nr-err', el).textContent = 'محتاج نت عشان تعمل جولة'; return; }
      const old = activeRound();
      const { data, error } = await sb.from('rounds').insert({ name, start_date: s, end_date: en, min_target: +$('#nr-min', el).value || 10, stretch_target: +$('#nr-max', el).value || 20, malls: [...el.querySelectorAll('#nr-m .chip.on')].map((c) => c.dataset.m) }).select().single();
      if (error) { $('#nr-err', el).textContent = friendlyErr(error); return; }
      if (old) { await sb.from('rounds').update({ status: 'archived' }).eq('id', old.id); await sb.from('shops').update({ round_id: data.id }).eq('round_id', old.id).not('stage', 'in', '("اتسجل في البوت","رفض")'); }
      await loadAll(); closeLayer(); toast('الجولة بدأت ✓'); render();
    } });
}

/* ---------- render ---------- */
function render() {
  const app = $('#app');
  if (!S.session) { $('#nav').classList.add('hidden'); app.innerHTML = viewLogin(); return; }
  if (S.profile && (!S.profile.approved || S.profile.active === false)) { $('#nav').classList.add('hidden'); app.innerHTML = `${topBar('E-KaCrm')}<main class="page"><div class="empty"><h2>حسابك مستني التفعيل</h2><div>صاحب الشغل لازم يفعّلك الأول. أول ما يفعّلك افتح تاني.</div><button class="btn" data-act="refresh">جرّب تاني</button><button class="btn ghost" data-act="logout">خروج</button></div></main>`; renderSync(); return; }
  renderNav();
  if (S.view?.startsWith('shop:')) { const id = S.view.slice(5); app.innerHTML = viewShop(id); if (!S.acts[id] && navigator.onLine) loadActs(id).then(() => { if (S.view === 'shop:' + id) { app.innerHTML = viewShop(id); renderSync(); } }); }
  else if (S.view?.startsWith('add')) { app.innerHTML = viewAdd(S.view.split(':')[1]); }
  else app.innerHTML = ({ today: viewToday, list: viewList, malls: viewMalls, more: viewMore, admin: isOwner() ? viewAdmin : viewToday }[S.tab] || viewToday)();
  renderSync();
}
function viewLogin(mode = 'in', msg = '') {
  return `<main class="page" style="padding-top:12vh"><div class="row between"><h1 style="margin:0">E-KaCrm</h1>${themeBtn()}</div>
    <div class="card page" style="padding:16px" id="login" data-mode="${mode}">
      ${mode === 'up' ? '<label class="f">اسمك<input class="in" id="l-name" autocomplete="name"></label>' : ''}
      <label class="f">الإيميل<input class="in" id="l-email" type="email" dir="ltr" autocomplete="email"></label>
      <label class="f">كلمة السر<input class="in" id="l-pass" type="password" dir="ltr" autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}"></label>
      <div class="${msg.startsWith('✓') ? 'muted' : 'err'}" id="l-msg">${esc(msg)}</div>
      <button class="btn primary block" data-act="${mode === 'up' ? 'signup' : 'signin'}">${mode === 'up' ? 'اعمل حساب' : 'دخول'}</button>
      <button class="btn ghost block" data-act="${mode === 'up' ? 'to-in' : 'to-up'}">${mode === 'up' ? 'عندي حساب' : 'أول مرة؟ اعمل حساب'}</button>
    </div>${installBtn()}</main>`;
}

/* ---------- events ---------- */
document.addEventListener('click', async (e) => {
  const t = e.target.closest('[data-act],[data-tab],[data-shop],[data-call],[data-wa],[data-result],[data-comment],[data-open],[data-sub],[data-qo],[data-qw],[data-qm],[data-g],[data-editc],[data-stage],[data-qual],[data-gnote],[data-addcontact],[data-visit],[data-addmall],[data-filter],[data-approve],[data-stoprep],[data-delshop],[data-theme-set],#a-mall .chip,#a-type .chip,#a-role .chip');
  if (!t) return;
  const d = t.dataset;
  if (t.closest('#a-mall,#a-type,#a-role') && t.classList.contains('chip')) { pickChip(t.parentElement, t); dupCheck(); return; }
  const cur = () => (Q ? S.shops.find((x) => x.id === Q.ids[Q.idx]) : null);
  if (d.call) { markCall(d.call, 'call'); if (QR && QR.shopId === d.call) QR.called = true; return; }
  if (d.g) { if (!d.g.startsWith('qr:')) return; const s = cur(); if (!s) return; const R = qrFor(s); const [, k, ...rest] = d.g.split(':'); const v = rest.join(':'); if (k === 'r') { R.crole = R.crole === v ? '' : v; if (R.crole === UNK) R.cname = ''; } else if (k === 'm') { R.mgr = R.mgr === v ? '' : v; } renderQueue(); return; }
  if (d.editc) return openEditContact(d.editc);
  if (d.open) { const L = tabLists(); const sub = SUBS.some(([k]) => k === S.sub) ? S.sub : 'next'; openCall(L[sub].map((x) => x.id), d.open); return; }
  if (d.sub) { S.sub = d.sub; ls.set('eka_sub', d.sub); render(); return; }
  if (d.qo) { const s = cur(); if (!s) return; const R = qrFor(s); if (['رفض', 'مؤجل'].includes(d.qo)) { R.outcome = d.qo; return openResult(s.id, 'call', d.qo, R.note, gateSnap(R)); } R.outcome = R.outcome === d.qo ? '' : d.qo; if (R.outcome !== 'كلمني بعد شوية' && R.when && Math.abs(new Date(R.when) - Date.now()) < 3600e3) R.when = null; renderQueue(); return; }
  if (d.qw) { const s = cur(); if (!s) return; const R = qrFor(s); if (d.qw === 'pick') { R.pick = !R.pick; if (!R.pick) R.when = null; } else { R.when = R.when && Math.abs(new Date(R.when) - new Date(d.qw)) < 60e3 ? null : d.qw; R.pick = false; } renderQueue(); return; }
  if (d.qm) { const s = cur(); if (!s) return; const R = qrFor(s); R.when = new Date(Date.now() + (+d.qm) * 60e3).toISOString(); R.pick = false; renderQueue(); return; }
  if (d.tab) { S.tab = d.tab; S.view = null; while (layers.length) closeLayer(); render(); window.scrollTo(0, 0); return; }
  if (d.shop) { if (layers.length && t.closest('.screen')) { closeLayer(); Q = null; } S.view = 'shop:' + d.shop; history.pushState({ v: 1 }, ''); render(); window.scrollTo(0, 0); return; }
  if (d.wa) return openWa(d.wa);
  if (d.comment) return openResult(d.comment, 'note');
  if (d.result) return openResult(d.result, 'call');
  if (d.visit) return openResult(d.visit, 'visit');
  if (d.stage) return openStageChange(d.stage);
  if (d.qual) return openQual(d.qual);
  if (d.gnote) return openGNote(d.gnote);
  if (d.addcontact) return openAddContact(d.addcontact);
  if (d.addmall) { S.view = 'add:' + d.addmall; history.pushState({ v: 1 }, ''); render(); return; }
  if (d.filter) { S.filters[d.filter] = !S.filters[d.filter]; render(); return; }
  if (d.themeSet) return setTheme(d.themeSet);
  if (d.stoprep) { confirmStopRep(d.stoprep); return; }
  if (d.delshop) { confirmDeleteShop(d.delshop); return; }
  if (d.approve) { const { error } = await sb.rpc('approve_user', { target: d.approve }); if (error) toast(friendlyErr(error)); else { toast('اتفعّل ✓'); await loadAll(); render(); } return; }
  switch (d.act) {
    case 'theme': return setTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light');
    case 'back': history.back(); return;
    case 'install': return installApp();
    case 'queue': return startQueue();
    case 'close-queue': { try { if (Q && QR && S.shops.find((x) => x.id === QR.shopId) && (QR.note.trim() || QR.outcome || QR.when)) saveInline(true, true); } catch (er) { /* never trap */ } Q = null; QR = null; closeLayer(); render(); return; }
    case 'qr-force': return saveInline(true);
    case 'q-skip': return skipCurrent();
    case 'qr-save': return saveInline();
    case 'qr-more': { const s = cur(); if (!s) return; const R = qrFor(s); return openResult(s.id, 'call', R.outcome, R.note, gateSnap(R)); }
    case 'add': S.view = 'add'; history.pushState({ v: 1 }, ''); render(); return;
    case 'save-add': return saveAdd(false);
    case 'save-add-call': return saveAdd(true);
    case 'refresh': try { await loadAll(); toast('اتحدّث ✓'); } catch (er) { toast('مفيش نت'); } render(); return;
    case 'logout': await sb.auth.signOut(); localStorage.clear(); location.reload(); return;
    case 'new-round': return openNewRound();
    case 'archive-round': { const r = activeRound(); if (!r) return; const { error } = await sb.from('rounds').update({ status: 'archived' }).eq('id', r.id); if (error) toast(friendlyErr(error)); else { await loadAll(); render(); toast('الجولة اتقفلت'); } return; }
    case 'to-up': $('#app').innerHTML = viewLogin('up'); return;
    case 'to-in': $('#app').innerHTML = viewLogin('in'); return;
    case 'signin': case 'signup': return doAuth(d.act);
  }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') { S.filters.q = e.target.value; const pos = e.target.selectionStart; render(); const q = $('#q'); q.focus(); try { q.setSelectionRange(pos, pos); } catch (er) {} }
  if (e.target.id === 'a-phone' || e.target.id === 'a-mphone' || e.target.id === 'a-name') dupCheck();
  if (e.target.id === 'qr-note' && QR) { QR.note = e.target.value; refreshQr(); }
  if (e.target.id === 'qr-cname' && QR) { QR.cname = e.target.value; refreshQr(); }
  if (e.target.id === 'qr-mphone' && QR) { QR.mphone = e.target.value; refreshQr(); }
  if (e.target.id === 'qr-when' && e.target.value && QR) { QR.when = new Date(e.target.value).toISOString(); }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'qr-when' && Q) { renderQueue(); return; }
  if (e.target.id === 'fstage') { S.filters.stage = e.target.value; render(); }
  if (e.target.id === 'fmall') { S.filters.mall = e.target.value; render(); }
  if (e.target.dataset.assign) { const s = S.shops.find((x) => x.id === e.target.dataset.assign); const v = e.target.value || null; s.assigned_to = v; queueOp({ kind: 'update', id: s.id, patch: { assigned_to: v } }); toast('اتحوّل ✓'); }
});
async function doAuth(kind) {
  const email = $('#l-email').value.trim(); const password = $('#l-pass').value; const msg = $('#l-msg');
  if (!email || password.length < 6) { msg.textContent = 'اكتب الإيميل وكلمة سر 6 حروف على الأقل'; return; }
  msg.textContent = '…';
  if (kind === 'signup') {
    const full_name = $('#l-name').value.trim(); if (!full_name) { msg.textContent = 'اكتب اسمك'; return; }
    const { error } = await sb.auth.signUp({ email, password, options: { data: { full_name } } });
    if (error) { msg.textContent = error.message.includes('registered') ? 'الإيميل ده عنده حساب — ادخل' : 'حصلت مشكلة: ' + error.message; return; }
    await sb.auth.signOut();
    $('#app').innerHTML = viewLogin('in', '✓ اتعمل الحساب. صاحب الشغل لازم يفعّلك، وبعدها ادخل. (لو جالك إيميل تأكيد، تجاهله)');
    return;
  }
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) { msg.textContent = /confirm/i.test(error.message) ? 'حسابك لسه مستني التفعيل من صاحب الشغل' : 'الإيميل أو كلمة السر غلط'; return; }
  S.session = data.session; await boot();
}

/* ---------- boot ---------- */
async function boot() {
  S.sub = ls.get('eka_sub', 'next');
  loadCache();
  const { data } = await sb.auth.getSession(); S.session = data.session;
  if (!S.session) { render(); return; }
  render();
  try { await loadAll(); } catch (e) { /* offline: use cache */ }
  render(); flush(); checkPending();
}
window.addEventListener('online', () => { flush(); loadAll().then(render).catch(() => {}); });
window.addEventListener('offline', renderSync);
setInterval(() => { flush(); }, 30000);
sb.auth.onAuthStateChange((ev, session) => { if (ev === 'SIGNED_OUT') { S.session = null; render(); } else if (session) S.session = session; });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
boot();
