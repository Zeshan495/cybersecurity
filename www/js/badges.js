// Achievement definitions and awarding.
import { store } from './store.js';
import { levelProgress, flatLessons } from './data.js';
import { toast } from './ui.js';

export const LEVEL_BADGE = {
  beginner: ['Shield Bearer', 'shield'], intermediate: ['Network Guardian', 'network'], advanced: ['Threat Hunter', 'target'],
  expert: ['Elite Defender', 'award'], 'ai-security': ['AI Sentinel', 'brain'],
};

export function badgeList(curr) {
  const s = store.state;
  const done = store.completedCount();
  const perfect = Object.values(s.quizBest).filter(q => q.pct === 100).length;
  const best = Math.max(s.streak.best || 0, store.streak());
  const aiDone = curr ? flatLessons(curr).some(l => l.levelId === 'ai-security' && store.isComplete(l.id)) : false;
  const list = [
    { id: 'first-lesson', name: 'First Steps', desc: 'Complete your first lesson', icon: 'check', color: 'var(--cyan)', got: done >= 1 },
    { id: 'five-lessons', name: 'Quick Learner', desc: 'Complete 5 lessons', icon: 'bolt', color: 'var(--cyan)', got: done >= 5 },
    { id: 'twenty-five', name: 'Dedicated', desc: 'Complete 25 lessons', icon: 'book', color: 'var(--violet)', got: done >= 25 },
    { id: 'fifty', name: 'Scholar', desc: 'Complete 50 lessons', icon: 'award', color: 'var(--amber)', got: done >= 50 },
    { id: 'perfect', name: 'Flawless', desc: 'Score 100% on a quiz', icon: 'star', color: 'var(--amber)', got: perfect >= 1 },
    { id: 'perfect-10', name: 'Perfectionist', desc: '10 perfect quizzes', icon: 'sparkles', color: 'var(--pink)', got: perfect >= 10 },
    { id: 'streak-3', name: 'On Fire', desc: '3-day learning streak', icon: 'flame', color: '#fb923c', got: best >= 3 },
    { id: 'streak-7', name: 'Week Warrior', desc: '7-day streak', icon: 'flame', color: 'var(--red)', got: best >= 7 },
    { id: 'streak-30', name: 'Unstoppable', desc: '30-day streak', icon: 'flame', color: 'var(--violet)', got: best >= 30 },
    { id: 'xp-1000', name: 'XP Hoarder', desc: 'Earn 1,000 XP', icon: 'bolt', color: 'var(--amber)', got: s.xp >= 1000 },
    { id: 'ai-explorer', name: 'AI Explorer', desc: 'Finish an AI security lesson', icon: 'bot', color: 'var(--amber)', got: aiDone },
  ];
  if (curr) curr.levels.forEach(L => {
    const [name, icon] = LEVEL_BADGE[L.id] || [L.title + ' Master', 'award'];
    const p = levelProgress(L);
    list.push({ id: 'level-' + L.id, name, desc: `Complete all of ${L.title}`, icon, color: L.color, got: p.total > 0 && p.done === p.total });
  });
  return list.map(b => ({ ...b, at: s.badges[b.id] || null }));
}

/** Award any newly-earned badges. Returns the list of new ones. */
export function checkBadges(curr, { silent = false } = {}) {
  const fresh = [];
  for (const b of badgeList(curr)) if (b.got && store.awardBadge(b.id)) fresh.push(b);
  if (!silent) fresh.forEach((b, i) => setTimeout(() => toast(`Badge unlocked: ${b.name}`, 'award', 3200), 600 + i * 700));
  return fresh;
}
