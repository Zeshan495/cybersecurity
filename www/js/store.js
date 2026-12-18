// Progress, XP, streaks, badges and settings, persisted in localStorage (fails soft).
const KEY = 'cyber.progress.v1';
const listeners = new Set();

const DEFAULTS = () => ({
  v: 1,
  onboarded: false,
  completed: {},        // lessonId -> { at, score }
  quizBest: {},         // lessonId -> { correct, total, pct }
  viewed: {},           // lessonId -> timestamp
  xp: 0,
  streak: { count: 0, best: 0, last: null },
  days: [],             // ISO dates with activity (last 120)
  lastLesson: null,
  badges: {},           // badgeId -> timestamp
  settings: { theme: 'light', textSize: 1, reduceMotion: false, unlockAll: false, readingFocus: false },
});

let mem = null;
function load() {
  if (mem) return mem;
  let data = null;
  try { const raw = localStorage.getItem(KEY); data = raw ? JSON.parse(raw) : null; } catch { data = null; }
  const d = DEFAULTS();
  mem = data && typeof data === 'object' ? { ...d, ...data, settings: { ...d.settings, ...(data.settings || {}) }, streak: { ...d.streak, ...(data.streak || {}) } } : d;
  return mem;
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* quota / private mode: keep in memory */ }
  listeners.forEach(fn => { try { fn(mem); } catch {} });
}

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayDiff = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);

export const store = {
  get state() { return load(); },
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  settings() { return load().settings; },
  setSetting(k, v) { load().settings[k] = v; save(); },
  setOnboarded() { load().onboarded = true; save(); },

  isComplete(id) { return !!load().completed[id]; },
  completedCount() { return Object.keys(load().completed).length; },

  /** Mark daily activity, update streak. */
  touch() {
    const s = load(), t = today();
    if (s.streak.last !== t) {
      const gap = s.streak.last ? dayDiff(s.streak.last, t) : null;
      s.streak.count = gap === 1 ? s.streak.count + 1 : 1;
      s.streak.best = Math.max(s.streak.best, s.streak.count);
      s.streak.last = t;
    }
    if (!s.days.includes(t)) { s.days.push(t); if (s.days.length > 120) s.days = s.days.slice(-120); }
  },
  /** Current streak (0 if broken). */
  streak() {
    const s = load();
    if (!s.streak.last) return 0;
    return dayDiff(s.streak.last, today()) <= 1 ? s.streak.count : 0;
  },
  viewLesson(id) { const s = load(); s.viewed[id] = Date.now(); s.lastLesson = id; this.touch(); save(); },

  /** Record quiz result; returns { xpGained, firstCompletion, perfectFirst, passed }. */
  recordQuiz(id, correct, total) {
    const s = load();
    const pct = total ? Math.round(correct / total * 100) : 100;
    const prev = s.quizBest[id];
    const passed = pct >= 60;
    let xp = Math.max(0, correct - (prev ? prev.correct : 0)) * 10;
    const perfectFirst = pct === 100 && !(prev && prev.pct === 100);
    if (perfectFirst) xp += 25;
    const firstCompletion = passed && !s.completed[id];
    if (firstCompletion) { xp += 50; s.completed[id] = { at: Date.now(), score: pct }; }
    else if (s.completed[id]) s.completed[id].score = Math.max(s.completed[id].score || 0, pct);
    if (!prev || correct > prev.correct) s.quizBest[id] = { correct, total, pct };
    s.xp += xp;
    this.touch();
    save();
    return { xpGained: xp, firstCompletion, perfectFirst, passed, pct };
  },
  /** For lessons without a quiz. */
  markComplete(id) {
    const s = load();
    if (s.completed[id]) return 0;
    s.completed[id] = { at: Date.now(), score: null };
    s.xp += 50; this.touch(); save();
    return 50;
  },
  awardBadge(id) { const s = load(); if (s.badges[id]) return false; s.badges[id] = Date.now(); save(); return true; },
  reset() { const keep = load().settings; mem = DEFAULTS(); mem.settings = keep; mem.onboarded = true; save(); },
};

export const RANKS = [
  [0, 'Recruit'], [150, 'Apprentice'], [400, 'Defender'], [800, 'Analyst'], [1400, 'Threat Hunter'], [2200, 'Security Engineer'], [3500, 'Architect'], [5000, 'CISO'],
];
export function rankFor(xp) {
  let i = 0; while (i + 1 < RANKS.length && xp >= RANKS[i + 1][0]) i++;
  const [min, name] = RANKS[i]; const next = RANKS[i + 1];
  return { name, level: i + 1, min, next: next ? next[0] : null, nextName: next ? next[1] : null, pct: next ? (xp - min) / (next[0] - min) * 100 : 100 };
}
