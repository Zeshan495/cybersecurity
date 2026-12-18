const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../www/data');
const levels = ['beginner', 'intermediate', 'advanced', 'expert', 'ai'].map((f) => require('./' + f));

// Extra animations inserted at a block index: lessonId -> [index, animationId, caption]
const EXTRA = {
  'a1-l1-owasp-top10': [1, 'http-request', 'Every part of an HTTP request — path, headers, cookies and body — can be controlled by an attacker.'],
  'a1-l6-ssrf-misconfig-integrity': [3, 'firewall-filter', 'Egress rules stop a URL-fetching service from reaching internal addresses and metadata endpoints.'],
  'a1-l7-api-security': [1, 'http-request', 'Every API call is an HTTP request; authenticate and authorize each one on the server.'],
  'a3-l1-pentest-methodology': [2, 'kill-chain', 'Pentest phases mirror the stages a real attacker goes through, but under contract and within scope.'],
  'a3-l2-security-tooling': [4, 'packet-journey', 'Wireshark lets you see each layer of a packet, exactly as in this encapsulation view.'],
  'a4-l3-mobile-security': [4, 'mitm-attack', 'Apps that skip certificate validation let anyone on the network intercept traffic.'],
  'ai1-l1-ai-ml-fundamentals': [3, 'ai-threat-detection', 'A model learns patterns from training data, then applies them to new data at inference time.'],
  'ai2-l1-owasp-llm-top10': [1, 'prompt-injection', 'Untrusted content enters the context window alongside trusted instructions — the root of LLM01.'],
  'b3-l6-device-phone-security': [7, 'ddos-attack', 'Hijacked IoT devices with default passwords become botnets that flood websites.'],
  'b3-l8-privacy-basics': [4, 'phishing-flow', 'Details from your public footprint make spear-phishing messages far more convincing.'],
  'e1-l1-threat-modeling': [1, 'threat-landscape', 'Threat modeling asks which actors and vectors could reach each asset in your design.'],
  'e1-l3-threat-intelligence': [3, 'kill-chain', 'Intelligence about adversary TTPs maps onto each stage of an intrusion.'],
  'e2-l3-digital-forensics': [1, 'incident-response', 'Forensics feeds detection & analysis, scoping, eradication and lessons learned.'],
  'i1-l3-ports-protocols': [4, 'firewall-filter', 'Only ports that must be public should pass the firewall; everything else is dropped.'],
  'i4-l1-iam': [1, 'mfa-flow', 'Authentication proves identity, ideally with more than one factor, before authorization is decided.'],
  'i4-l2-windows-hardening': [3, 'kill-chain', 'AD attacks sit in the credential access, privilege escalation and lateral movement stages.'],
  'i4-l3-linux-hardening': [3, 'firewall-filter', 'A host firewall with default deny exposes only the services the server is meant to offer.'],
  'i5-l1-vuln-management': [1, 'ransomware-lifecycle', 'Unpatched internet-facing systems are a leading entry point for ransomware.']
};

fs.mkdirSync(path.join(ROOT, 'lessons'), { recursive: true });
const curriculum = { app: 'Cybersecurity', version: '1.0.0', levels: [] };
for (const lv of levels) {
  const level = { id: lv.id, title: lv.title, color: lv.color, icon: lv.icon, description: lv.description, modules: [] };
  for (const m of lv.modules) {
    const mod = { id: m.id, title: m.title, summary: m.summary, lessons: [] };
    for (const l of m.lessons) {
      if (EXTRA[l.id]) { const [i, aid, cap] = EXTRA[l.id]; l.blocks.splice(i, 0, { type: 'animation', id: aid, caption: cap }); }
      mod.lessons.push({ id: l.id, title: l.title, minutes: l.minutes });
      const lesson = {
        id: l.id, title: l.title, level: lv.id, minutes: l.minutes,
        objectives: l.obj, blocks: l.blocks,
        keyTerms: l.terms.map(([term, definition]) => ({ term, definition })),
        quiz: l.quiz.map(([q, options, answer, explain]) => {
          // deterministic rebalance: swap correct option into a hash-chosen slot
          let h = 0; for (const ch of q) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
          const opts = options.slice(), target = h % opts.length;
          [opts[answer], opts[target]] = [opts[target], opts[answer]];
          return { q, options: opts, answer: target, explain };
        })
      };
      fs.writeFileSync(path.join(ROOT, 'lessons', l.id + '.json'), JSON.stringify(lesson, null, 2) + '\n');
    }
    level.modules.push(mod);
  }
  curriculum.levels.push(level);
}
fs.writeFileSync(path.join(ROOT, 'curriculum.json'), JSON.stringify(curriculum, null, 2) + '\n');
console.log('built');
