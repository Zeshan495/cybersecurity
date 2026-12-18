# Cybersecurity App — Shared Contract (all agents must follow)

App name: **Cybersecurity**. Offline-first learning app, Beginner → Expert + "Cybersecurity with AI".
Single web codebase (vanilla HTML/CSS/JS, ES modules, no framework, no CDN — everything bundled locally so it works offline in Electron and Capacitor).

## Folder layout
```
www/                      ← the web app (Capacitor webDir, Electron loads www/index.html)
  index.html
  css/                    ← UI agent
  js/                     ← UI agent (app shell, router, renderer, quiz engine, progress)
  js/animations/          ← UI agent (one ES module per animation id, see catalog)
  data/curriculum.json    ← DATA agent (index of levels/modules, references lesson files)
  data/lessons/<lessonId>.json ← DATA agent (one file per lesson)
  assets/icons/           ← UI agent (app icon SVG + PNG 1024)
```

## data/curriculum.json
```json
{
  "app": "Cybersecurity",
  "version": "1.0.0",
  "levels": [
    {
      "id": "beginner", "title": "Beginner", "color": "#22d3ee", "icon": "shield",
      "description": "...",
      "modules": [
        { "id": "b1-foundations", "title": "...", "summary": "...",
          "lessons": [ { "id": "b1-l1-what-is-cybersecurity", "title": "...", "minutes": 8 } ] }
      ]
    }
  ]
}
```
Level ids (exactly, in this order): `beginner`, `intermediate`, `advanced`, `expert`, `ai-security`.

## data/lessons/<lessonId>.json
```json
{
  "id": "b1-l1-what-is-cybersecurity",
  "title": "...",
  "level": "beginner",
  "minutes": 8,
  "objectives": ["...", "..."],
  "blocks": [ ... ],
  "keyTerms": [ { "term": "...", "definition": "..." } ],
  "quiz": [ { "q": "...", "options": ["a","b","c","d"], "answer": 1, "explain": "..." } ]
}
```
### Block types (renderer supports exactly these)
- `{ "type": "heading", "text": "..." }`
- `{ "type": "text", "md": "Paragraph. Supports **bold**, *italic*, `code`, and [links](https://...)." }`
- `{ "type": "list", "ordered": false, "items": ["...", "..."] }`
- `{ "type": "callout", "variant": "tip" | "warning" | "defense" | "info", "title": "...", "text": "..." }`
- `{ "type": "animation", "id": "<catalog id>", "caption": "..." }`
- `{ "type": "code", "lang": "bash|python|sql|http|js|text", "code": "..." }`
- `{ "type": "table", "headers": ["..."], "rows": [["..."]] }`
- `{ "type": "steps", "items": [ { "title": "...", "text": "..." } ] }`
- `{ "type": "compare", "left": {"title":"...","items":["..."]}, "right": {"title":"...","items":["..."]} }`

## Animation catalog (UI agent implements ALL; data agent may ONLY use these ids)
Each module `www/js/animations/<id>.js` exports `default function mount(container, opts) → { destroy() }`.
Animations are self-contained SVG/Canvas, looping, with Play/Pause + Step controls, respecting prefers-reduced-motion.

| id | shows |
|---|---|
| cia-triad | Confidentiality / Integrity / Availability triangle, each side lighting up with examples |
| threat-landscape | attackers → attack vectors → assets |
| packet-journey | a packet travelling through OSI/TCP-IP layers (encapsulation/decapsulation) |
| tcp-handshake | SYN, SYN-ACK, ACK between client and server |
| dns-resolution | browser → resolver → root → TLD → authoritative |
| http-request | request/response with headers, HTTPS lock |
| symmetric-encryption | one shared key encrypting/decrypting |
| asymmetric-encryption | public/private key pair, encrypt + sign |
| hashing-salting | password → salt → hash, why rainbow tables fail |
| tls-handshake | ClientHello, certificate, key exchange, encrypted channel |
| password-attack | brute-force vs dictionary vs MFA blocking it |
| mfa-flow | password + second factor approval |
| phishing-flow | fake email → fake site → credential theft → detection signs |
| malware-types | virus/worm/trojan/ransomware spreading differences |
| ransomware-lifecycle | entry → spread → encrypt → extortion → backups recovery |
| firewall-filter | packets hitting rules, allowed/blocked |
| ids-ips | traffic monitored, alert vs block |
| vpn-tunnel | encrypted tunnel over public internet |
| mitm-attack | attacker intercepting between two parties, TLS preventing it |
| ddos-attack | botnet flooding server, mitigation/CDN absorbing |
| sql-injection | input reaching query unsafely vs parameterized query |
| xss-attack | injected script running in victim browser vs output encoding/CSP |
| csrf-attack | forged request riding a session vs CSRF token/SameSite |
| buffer-overflow | stack frame, overflow overwriting return address, canaries/ASLR |
| defense-in-depth | concentric security layers |
| zero-trust | verify every request: identity, device, policy engine |
| kill-chain | Cyber Kill Chain / MITRE ATT&CK stages |
| incident-response | prepare → detect → contain → eradicate → recover → lessons |
| siem-pipeline | logs → collect → correlate → alert → analyst |
| cloud-shared-responsibility | provider vs customer responsibility stack |
| pki-chain | root CA → intermediate → leaf certificate trust chain |
| ai-threat-detection | ML model learning normal vs anomalous traffic |
| prompt-injection | malicious instruction hidden in data reaching an LLM, guardrails |
| adversarial-ml | tiny perturbation fooling a classifier |
| data-poisoning | poisoned training data corrupting model |
| deepfake-detection | real vs synthetic media signals |
| ai-soc-agent | AI assistant triaging alerts with human in the loop |

## Safety rules for content
Educational & defensive. Explain how attacks work conceptually and how to defend. No working exploit payloads, malware code, or step-by-step instructions to attack real systems. Code samples should show vulnerable-vs-secure patterns (e.g. string-concat query vs parameterized query) and defensive tooling. Always mention legal/ethical practice (only test systems you own or are authorized to test; use labs like TryHackMe, Hack The Box, OWASP Juice Shop, PortSwigger Web Security Academy).
