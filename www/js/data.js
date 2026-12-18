// Content loading (curriculum + lessons) and derived helpers.
//
// Data location (relative to index.html):
//   data/curriculum.json
//   data/lessons/<lessonId>.json
// Override with  window.CYBER_CONFIG = { dataBase: 'some/path/' }  (set before js/app.js loads)
// or, for development, the query string  ?data=<dir>  → data/<dir>/  (e.g. copy tools/sample-data to www/data/sample)
//
// Offline fallback: if fetch() of JSON fails (e.g. a webview that blocks fetch on file://),
// the app injects <script src="data/bundle.js">, which must set
//   window.CYBER_DATA = { curriculum: {...}, lessons: { "<id>": {...}, ... } }
// Generate it with:  node tools/build-data-bundle.mjs
import { store } from './store.js';

const LEVEL_ORDER = ['beginner', 'intermediate', 'advanced', 'expert', 'ai-security'];
const DEFAULT_COLORS = { beginner: '#22d3ee', intermediate: '#34d399', advanced: '#a78bfa', expert: '#f472b6', 'ai-security': '#fbbf24' };
// A level unlocks when its prerequisite level is >= UNLOCK_PCT complete (or "Unlock all" is on).
const PREREQ = { intermediate: 'beginner', advanced: 'intermediate', expert: 'advanced', 'ai-security': 'beginner' };
const UNLOCK_PCT = 60;

function resolveBase() {
  const cfg = (window.CYBER_CONFIG && window.CYBER_CONFIG.dataBase) || null;
  if (cfg) return cfg.endsWith('/') ? cfg : cfg + '/';
  try {
    const q = new URLSearchParams(location.search).get('data');
    if (q && /^[\w-]+$/.test(q)) return `data/${q}/`;
  } catch {}
  return 'data/';
}
let BASE = resolveBase();
export const dataBase = () => BASE;

let curriculum = null, curriculumP = null, usingSample = false;
const lessonCache = new Map();
let bundleP = null;

function loadBundle() {
  if (window.CYBER_DATA) return Promise.resolve(window.CYBER_DATA);
  if (bundleP) return bundleP;
  bundleP = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = BASE + 'bundle.js';
    s.onload = () => window.CYBER_DATA ? resolve(window.CYBER_DATA) : reject(new Error('bundle.js did not define CYBER_DATA'));
    s.onerror = () => reject(new Error('No data/bundle.js'));
    document.head.appendChild(s);
  });
  return bundleP;
}

async function getJSON(path) {
  const r = await fetch(BASE + path, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`${r.status} loading ${BASE + path}`);
  return r.json();
}

function normalise(c) {
  const levels = (c.levels || []).slice().sort((a, b) => {
    const ia = LEVEL_ORDER.indexOf(a.id), ib = LEVEL_ORDER.indexOf(b.id);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  levels.forEach((L, li) => {
    L.color = L.color || DEFAULT_COLORS[L.id] || '#22d3ee';
    L.index = li;
    L.modules = L.modules || [];
    L.modules.forEach((m, mi) => { m.index = mi; m.lessons = m.lessons || []; m.lessons.forEach(ls => { ls.levelId = L.id; ls.moduleId = m.id; }); });
  });
  return { ...c, levels };
}

export function getCurriculum() {
  if (curriculum) return Promise.resolve(curriculum);
  if (curriculumP) return curriculumP;
  curriculumP = (async () => {
    try { curriculum = normalise(await getJSON('curriculum.json')); }
    catch (e) {
      try { const b = await loadBundle(); curriculum = normalise(b.curriculum); }
      catch (e2) { console.error('[data] could not load curriculum', e, e2); throw e; }
    }
    return curriculum;
  })();
  curriculumP.catch(() => { curriculumP = null; });
  return curriculumP;
}
export const isUsingSample = () => usingSample;

export async function getLesson(id) {
  if (lessonCache.has(id)) return lessonCache.get(id);
  const p = (async () => {
    try { return await getJSON(`lessons/${encodeURIComponent(id)}.json`); }
    catch (e) {
      try { const b = await loadBundle(); if (b.lessons && b.lessons[id]) return b.lessons[id]; } catch {}
      throw e;
    }
  })();
  lessonCache.set(id, p);
  p.catch(() => lessonCache.delete(id));
  return p;
}

/** Load every lesson (for search & glossary). Concurrency-limited; missing files are skipped. */
let allP = null;
export function getAllLessons() {
  if (allP) return allP;
  allP = (async () => {
    const c = await getCurriculum();
    const ids = flatLessons(c).map(l => l.id);
    const out = [];
    let i = 0;
    const worker = async () => { while (i < ids.length) { const id = ids[i++]; try { out.push(await getLesson(id)); } catch { /* skip */ } } };
    await Promise.all(Array.from({ length: 8 }, worker));
    const order = new Map(ids.map((id, j) => [id, j]));
    return out.sort((a, b) => order.get(a.id) - order.get(b.id));
  })();
  allP.catch(() => { allP = null; });
  return allP;
}

export function flatLessons(c = curriculum) {
  const out = [];
  if (!c) return out;
  c.levels.forEach(L => L.modules.forEach(m => m.lessons.forEach(ls => out.push(ls))));
  return out;
}
export const levelById = id => curriculum && curriculum.levels.find(l => l.id === id);

export function lessonContext(id, c = curriculum) {
  if (!c) return null;
  for (const L of c.levels) for (const m of L.modules) {
    const j = m.lessons.findIndex(x => x.id === id);
    if (j >= 0) {
      const flat = levelLessons(L);
      const k = flat.findIndex(x => x.id === id);
      return { level: L, module: m, meta: m.lessons[j], indexInLevel: k, prev: flat[k - 1] || null, next: flat[k + 1] || null };
    }
  }
  return null;
}

export const levelLessons = L => L.modules.flatMap(m => m.lessons);

export function levelProgress(L) {
  const ls = levelLessons(L);
  const done = ls.filter(x => store.isComplete(x.id)).length;
  return { done, total: ls.length, pct: ls.length ? done / ls.length * 100 : 0 };
}

export function overallProgress(c = curriculum) {
  const ls = flatLessons(c);
  const done = ls.filter(x => store.isComplete(x.id)).length;
  return { done, total: ls.length, pct: ls.length ? done / ls.length * 100 : 0 };
}

export function isLevelUnlocked(L) {
  if (store.settings().unlockAll) return true;
  const pre = PREREQ[L.id];
  if (!pre) return L.index === 0 || !curriculum.levels.find(x => x.id === pre);
  const P = curriculum.levels.find(x => x.id === pre);
  return !P || levelProgress(P).pct >= UNLOCK_PCT;
}
export const unlockRequirement = L => {
  const pre = PREREQ[L.id]; const P = pre && curriculum.levels.find(x => x.id === pre);
  return P ? `Complete ${UNLOCK_PCT}% of ${P.title}` : '';
};

/** Lessons unlock sequentially inside a level. */
export function isLessonUnlocked(id) {
  if (store.settings().unlockAll) return true;
  const ctx = lessonContext(id);
  if (!ctx) return true;
  if (!isLevelUnlocked(ctx.level)) return false;
  if (ctx.indexInLevel === 0) return true;
  return store.isComplete(ctx.prev.id) || store.isComplete(id);
}

/** Next recommended lesson for "Continue learning". */
export function nextUp(c = curriculum) {
  const s = store.state;
  if (s.lastLesson && !store.isComplete(s.lastLesson)) { const ctx = lessonContext(s.lastLesson); if (ctx) return ctx.meta; }
  for (const L of c.levels) {
    if (!isLevelUnlocked(L)) continue;
    const n = levelLessons(L).find(x => !store.isComplete(x.id));
    if (n) return n;
  }
  return null;
}
