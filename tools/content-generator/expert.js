const { H, T, L, C, A, K, TB, S, CMP, ETHICS } = require('./h');

module.exports = {
  id: 'expert', title: 'Expert', color: '#f59e0b', icon: 'crown',
  description: 'Think like a security leader: threat modeling, ATT&CK, threat intelligence, SOC, incident response, forensics, malware analysis, zero trust, DevSecOps, GRC and careers.',
  modules: [
    {
      id: 'e1-threat-understanding', title: 'Understanding Adversaries', summary: 'Threat modeling, the Cyber Kill Chain, MITRE ATT&CK and threat intelligence.',
      lessons: [
        {
          id: 'e1-l1-threat-modeling', title: 'Threat Modeling with STRIDE', minutes: 12,
          obj: ['Explain why threat modeling happens at design time', 'Apply the four key questions of threat modeling', 'Use STRIDE to find threats in a data-flow diagram', 'Prioritize and track mitigations'],
          blocks: [
            T('**Threat modeling** is structured thinking about what could go wrong in a system *before* attackers find it. It is the main tool against OWASP’s "Insecure Design" category, and it is far cheaper than fixing flaws after release.'),
            S([['What are we working on?', 'Draw a data-flow diagram: users, processes, data stores, external systems, and trust boundaries.'], ['What can go wrong?', 'Walk each element and data flow with STRIDE.'], ['What are we going to do about it?', 'Mitigate, eliminate, transfer or accept each threat.'], ['Did we do a good job?', 'Review, test the mitigations, and update the model when the design changes.']]),
            TB(['STRIDE', 'Threat', 'Property violated', 'Example mitigation'], [
              ['S', 'Spoofing', 'Authentication', 'MFA, mutual TLS, signed tokens'],
              ['T', 'Tampering', 'Integrity', 'Signatures, hashes, input validation'],
              ['R', 'Repudiation', 'Non-repudiation', 'Tamper-evident audit logs'],
              ['I', 'Information disclosure', 'Confidentiality', 'Encryption, access control'],
              ['D', 'Denial of service', 'Availability', 'Rate limits, quotas, autoscaling'],
              ['E', 'Elevation of privilege', 'Authorization', 'Least privilege, sandboxing']
            ]),
            H('Worked example: a password-reset feature'),
            L(['**S**: attacker requests reset for someone else → send link only to verified email; do not reveal whether the account exists', '**T**: token modified in URL → random 128-bit single-use token stored server-side', '**R**: user denies changing password → log resets with IP and notify the user', '**I**: token leaks via Referer header → set Referrer-Policy, short expiry', '**D**: mass reset emails → rate limit per account and IP', '**E**: reset flow lets you set another user’s password → bind token to one account']),
            TB(['Other methods', 'Focus'], [['PASTA', 'Risk-centric, attacker simulation, business impact'], ['LINDDUN', 'Privacy threats'], ['Attack trees', 'Goal decomposition from the attacker’s view'], ['MAESTRO / AI-specific', 'Threats to agentic and ML systems']]),
            C('tip', 'Keep it lightweight', 'A whiteboard, a diagram and 45 minutes with developers beats a 60-page document nobody reads. Revisit models whenever the architecture changes.')
          ],
          terms: [['Threat modeling', 'Structured identification and mitigation of threats in a design.'], ['STRIDE', 'Spoofing, Tampering, Repudiation, Information disclosure, DoS, Elevation of privilege.'], ['Data-flow diagram', 'Diagram of processes, stores, flows and trust boundaries.'], ['Trust boundary', 'Place where data crosses between different privilege levels.'], ['PASTA', 'Process for Attack Simulation and Threat Analysis.']],
          quiz: [
            ['When is threat modeling most valuable?', ['After a breach only', 'During design, before building', 'Never', 'Only for audits'], 1, 'Design-time fixes are cheapest.'],
            ['In STRIDE, "R" stands for…', ['Ransomware', 'Repudiation', 'Reconnaissance', 'Rootkit'], 1, 'Denying an action; countered by audit logs.'],
            ['Which STRIDE threat violates confidentiality?', ['Spoofing', 'Tampering', 'Information disclosure', 'Denial of service'], 2, 'Disclosure exposes data.'],
            ['Mitigation for Elevation of privilege?', ['Rate limiting', 'Least privilege and sandboxing', 'Backups', 'CDN'], 1, 'Restrict what each component can do.'],
            ['First step in threat modeling?', ['Buy tools', 'Understand and diagram what you are building', 'Run Nmap', 'Write the report'], 1, 'You must know the system first.']
          ]
        },
        {
          id: 'e1-l2-kill-chain-attack', title: 'Cyber Kill Chain & MITRE ATT&CK', minutes: 12,
          obj: ['Describe the seven Cyber Kill Chain stages', 'Navigate MITRE ATT&CK tactics, techniques and procedures', 'Map detections and controls to ATT&CK', 'Use ATT&CK for gap analysis and adversary emulation planning'],
          blocks: [
            T('Attacks are not single events; they are **campaigns** with stages. Models let defenders break an attack into steps and disrupt any one of them.'),
            A('kill-chain', 'An intrusion progresses through stages; defenders can break the chain at any link.'),
            TB(['Kill Chain stage', 'Attacker activity', 'Defender opportunity'], [['Reconnaissance', 'Research targets', 'Limit public info, monitor scanning'], ['Weaponization', 'Prepare payload', 'Threat intel on tooling'], ['Delivery', 'Email, web, USB', 'Email filtering, user reporting'], ['Exploitation', 'Trigger vulnerability', 'Patching, exploit mitigations'], ['Installation', 'Persistence', 'EDR, application control'], ['Command & Control', 'Remote control channel', 'Egress filtering, DNS monitoring'], ['Actions on objectives', 'Steal, encrypt, destroy', 'DLP, segmentation, backups']]),
            H('MITRE ATT&CK'),
            T('**ATT&CK** is a free knowledge base of real adversary behavior. It organizes **tactics** (the *why*: goals like Persistence) and **techniques** (the *how*: e.g. T1059 Command and Scripting Interpreter), with **procedures** describing how specific groups did it.'),
            TB(['Enterprise tactic (examples)', 'Goal'], [['Reconnaissance / Resource Development', 'Prepare the attack'], ['Initial Access', 'Get in (phishing T1566, exploit public app T1190, valid accounts T1078)'], ['Execution', 'Run code'], ['Persistence', 'Stay in'], ['Privilege Escalation', 'Gain higher rights'], ['Defense Evasion', 'Avoid detection'], ['Credential Access', 'Steal credentials'], ['Discovery', 'Learn the environment'], ['Lateral Movement', 'Move between systems'], ['Collection', 'Gather target data'], ['Command and Control', 'Communicate with implants'], ['Exfiltration', 'Steal data out'], ['Impact', 'Disrupt, encrypt, destroy (T1486)']]),
            S([['Pick relevant threats', 'Which groups target your sector?'], ['Map their techniques', 'Use ATT&CK Navigator layers.'], ['Map your coverage', 'Which techniques do your logs and detections cover?'], ['Close gaps', 'Prioritize detections and controls for uncovered, high-use techniques.'], ['Test', 'Validate with purple-team exercises using frameworks like Atomic Red Team in a lab.']]),
            C('info', 'Related frameworks', '**D3FEND** maps defensive techniques; **MITRE ATLAS** extends ATT&CK-style thinking to attacks on AI systems (covered in the AI track).')
          ],
          terms: [['Cyber Kill Chain', 'Lockheed Martin’s seven-stage intrusion model.'], ['MITRE ATT&CK', 'Knowledge base of adversary tactics and techniques.'], ['TTPs', 'Tactics, Techniques and Procedures.'], ['Tactic', 'Adversary’s goal at a stage.'], ['Technique', 'How a tactic is achieved.'], ['ATT&CK Navigator', 'Tool for visualizing coverage layers.']],
          quiz: [
            ['In ATT&CK, a tactic represents…', ['A specific tool', 'The adversary’s goal (the why)', 'A CVE', 'A firewall rule'], 1, 'Techniques are the how.'],
            ['Egress filtering primarily disrupts which Kill Chain stage?', ['Reconnaissance', 'Command & Control', 'Weaponization', 'Delivery'], 1, 'It blocks implants calling out.'],
            ['T1486 "Data Encrypted for Impact" falls under which tactic?', ['Impact', 'Discovery', 'Initial Access', 'Collection'], 0, 'Ransomware encryption is an impact technique.'],
            ['Main defensive use of ATT&CK?', ['Writing malware', 'Mapping detection coverage and finding gaps', 'Choosing passwords', 'Billing'], 1, 'Coverage and gap analysis.'],
            ['Which framework catalogs defensive countermeasures?', ['D3FEND', 'STRIDE', 'OSI', 'CVSS'], 0, 'MITRE D3FEND maps defensive techniques.']
          ]
        },
        {
          id: 'e1-l3-threat-intelligence', title: 'Cyber Threat Intelligence', minutes: 11,
          obj: ['Distinguish strategic, operational, tactical and technical intelligence', 'Apply the intelligence lifecycle', 'Use the Pyramid of Pain to value indicators', 'Share intelligence with STIX/TAXII and TLP'],
          blocks: [
            T('**Threat intelligence** is evidence-based knowledge about adversaries that helps decision-making. Raw data (a list of IPs) is not intelligence until it is analyzed and relevant to *your* organization.'),
            TB(['Type', 'Audience', 'Example'], [['Strategic', 'Executives, board', 'Ransomware groups increasingly target our sector'], ['Operational', 'Security leaders, IR', 'Campaign targeting our VPN product this month'], ['Tactical', 'SOC, engineers', 'TTPs mapped to ATT&CK'], ['Technical', 'Tools', 'IOCs: hashes, domains, IPs']]),
            S([['Direction', 'Define intelligence requirements: what decisions must it support?'], ['Collection', 'OSINT, vendor feeds, ISACs, internal telemetry.'], ['Processing', 'Normalize, deduplicate, translate.'], ['Analysis', 'Assess relevance, confidence and implications.'], ['Dissemination', 'Deliver in the right format to the right people.'], ['Feedback', 'Was it useful? Refine requirements.']]),
            H('Pyramid of Pain'),
            TB(['Indicator (bottom → top)', 'Pain to attacker when blocked'], [['Hash values', 'Trivial — recompile'], ['IP addresses', 'Easy — new server'], ['Domain names', 'Simple — register another'], ['Network/host artifacts', 'Annoying'], ['Tools', 'Challenging'], ['TTPs', 'Tough — must change behavior']]),
            C('defense', 'Aim high', 'Detections built on behaviors (TTPs) last far longer than IOC blocklists. Use IOCs for quick wins and hunting, but invest in behavior-based detection.'),
            H('Sharing'),
            L(['**STIX** — standard language for describing threat intel objects', '**TAXII** — transport protocol to share STIX', '**TLP** (Traffic Light Protocol 2.0): RED, AMBER(+STRICT), GREEN, CLEAR define sharing limits', '**ISACs/ISAOs** — sector communities that share intel', '**MISP / OpenCTI** — open-source threat intel platforms'])
          ],
          terms: [['CTI', 'Cyber Threat Intelligence.'], ['IOC', 'Indicator of Compromise, e.g. malicious hash or domain.'], ['Pyramid of Pain', 'Model ranking indicators by how costly they are for attackers to change.'], ['STIX/TAXII', 'Standards for representing and sharing threat intelligence.'], ['TLP', 'Traffic Light Protocol for sharing restrictions.'], ['ISAC', 'Information Sharing and Analysis Center.']],
          quiz: [
            ['Which indicator is hardest for attackers to change?', ['Hash', 'IP address', 'TTPs', 'Domain'], 2, 'Behavior is costly to change.'],
            ['Strategic intelligence is aimed at…', ['Firewalls', 'Executives and decision makers', 'Malware sandboxes', 'Interns only'], 1, 'Big-picture risk trends.'],
            ['TLP:RED means…', ['Share publicly', 'For named recipients only, no further sharing', 'Share within the community', 'Urgent patch'], 1, 'Most restrictive level.'],
            ['First phase of the intelligence lifecycle?', ['Collection', 'Direction / requirements', 'Analysis', 'Feedback'], 1, 'Define what you need to know.'],
            ['TAXII is used to…', ['Describe malware', 'Transport and share STIX data', 'Encrypt disks', 'Scan ports'], 1, 'Transport protocol for CTI.']
          ]
        }
      ]
    },
    {
      id: 'e2-detection-response', title: 'Detection & Response', summary: 'SOC operations, SIEM, threat hunting, incident response, forensics and malware analysis.',
      lessons: [
        {
          id: 'e2-l1-soc-siem', title: 'SOC Operations & SIEM', minutes: 12,
          obj: ['Describe SOC roles and tiers', 'Explain the SIEM data pipeline and correlation', 'Write and tune detection logic', 'Measure SOC performance (MTTD, MTTR)'],
          blocks: [
            T('A **Security Operations Center (SOC)** monitors, detects and responds to threats around the clock. Its central tool is usually a **SIEM**, often paired with **SOAR** for automation and **EDR/XDR** for endpoint visibility.'),
            A('siem-pipeline', 'Logs are collected, parsed, enriched and correlated into alerts that analysts triage.'),
            TB(['Role', 'Responsibility'], [['Tier 1 analyst', 'Triage alerts, gather context, escalate'], ['Tier 2 / incident responder', 'Deep investigation, containment'], ['Tier 3 / threat hunter', 'Proactive hunting, advanced analysis'], ['Detection engineer', 'Build and tune detections as code'], ['SOC manager', 'Process, metrics, staffing']]),
            H('Detection as code'),
            K('text', '# Sigma rule (vendor-neutral detection format) — illustrative\ntitle: Office Application Spawning Script Interpreter\nlogsource: { category: process_creation, product: windows }\ndetection:\n  parent:\n    ParentImage|endswith: ["\\\\winword.exe", "\\\\excel.exe"]\n  child:\n    Image|endswith: ["\\\\powershell.exe", "\\\\cmd.exe", "\\\\wscript.exe"]\n  condition: parent and child\nlevel: high\ntags: [attack.execution, attack.t1059]'),
            K('sql', '-- Example SIEM-style query: many failed logons followed by a success\nSELECT user, src_ip, COUNT(*) AS failures\nFROM auth_events\nWHERE outcome = \'failure\' AND ts > now() - INTERVAL \'15 minutes\'\nGROUP BY user, src_ip\nHAVING COUNT(*) > 20;'),
            TB(['Metric', 'Meaning'], [['MTTD', 'Mean time to detect'], ['MTTR', 'Mean time to respond/recover'], ['Alert precision', 'True positives / all alerts'], ['Coverage', 'ATT&CK techniques with detections']]),
            C('warning', 'Alert fatigue', 'Thousands of low-quality alerts lead to missed attacks. Tune noisy rules, enrich alerts with context, automate repetitive steps with SOAR, and add AI-assisted triage carefully (see the AI track).'),
            C('tip', 'Practice', 'Free tools like Wazuh, Elastic Security and Splunk’s free training, plus blue-team platforms (LetsDefend, Blue Team Labs Online, TryHackMe SOC paths) let you practice triage.')
          ],
          terms: [['SOC', 'Security Operations Center.'], ['SIEM', 'Security Information and Event Management.'], ['SOAR', 'Security Orchestration, Automation and Response.'], ['XDR', 'Extended Detection and Response across endpoints, network, cloud and identity.'], ['Sigma', 'Generic signature format for SIEM detections.'], ['MTTD / MTTR', 'Mean time to detect / respond.']],
          quiz: [
            ['What does a SIEM do?', ['Encrypts disks', 'Collects, correlates and alerts on security events', 'Hosts websites', 'Writes malware'], 1, 'Central visibility and correlation.'],
            ['SOAR is used to…', ['Automate response workflows', 'Replace logs', 'Scan ports', 'Write CVEs'], 0, 'Playbooks automate repetitive steps.'],
            ['Word spawning PowerShell is suspicious because…', ['It is slow', 'It is a common malicious macro execution pattern', 'Word cannot run', 'It uses UDP'], 1, 'Maps to ATT&CK T1059.'],
            ['Alert fatigue is reduced by…', ['Adding more noisy rules', 'Tuning, enrichment and automation', 'Turning off the SIEM', 'Ignoring alerts'], 1, 'Quality over quantity.'],
            ['MTTD measures…', ['How fast threats are detected', 'Disk speed', 'Patch count', 'Number of analysts'], 0, 'Mean time to detect.']
          ]
        },
        {
          id: 'e2-l2-incident-response', title: 'Incident Response', minutes: 12,
          obj: ['Follow the incident response lifecycle', 'Make containment decisions without destroying evidence', 'Coordinate communication, legal and regulatory reporting', 'Run tabletop exercises and post-incident reviews'],
          blocks: [
            T('Every organization will have incidents. What matters is how quickly and calmly it responds. **Incident response (IR)** is a practiced process, not improvisation. NIST SP 800-61 Rev. 3 (2025) aligns IR with the CSF 2.0 functions; the classic lifecycle below remains the common teaching model.'),
            A('incident-response', 'Prepare, detect & analyze, contain, eradicate, recover, and learn — in a continuous loop.'),
            S([['Preparation', 'IR plan, roles, contact lists, playbooks, logging, tools, legal counsel, retainer, out-of-band communication.'], ['Detection & analysis', 'Validate the alert, scope affected systems, classify severity, start a timeline.'], ['Containment', 'Short-term (isolate hosts, disable accounts, block IOCs) then long-term (segmentation, temporary fixes).'], ['Eradication', 'Remove malware and persistence, close the entry point, reset credentials.'], ['Recovery', 'Restore from clean backups, monitor closely, return to normal operations.'], ['Lessons learned', 'Blameless review within weeks: what worked, what failed, action items.']]),
            CMP('Common mistakes', ['Wiping machines before collecting evidence', 'Discussing the incident on compromised email/chat', 'Resetting one password while the attacker has others', 'No decision authority defined'], 'Good practice', ['Preserve volatile evidence first when feasible', 'Use out-of-band communications', 'Coordinated eviction: reset all credentials at once', 'Clear incident commander and RACI']),
            TB(['Severity', 'Example', 'Response'], [['Low', 'Blocked phishing attempt', 'Ticket, routine handling'], ['Medium', 'Single malware infection contained by EDR', 'IR team investigation'], ['High', 'Compromised admin account', 'Incident commander, leadership informed'], ['Critical', 'Ransomware spreading / data breach', 'Full IR, legal, executives, regulators, external help']]),
            C('info', 'Regulatory clocks', 'Many laws impose reporting deadlines: GDPR requires notifying the supervisory authority within 72 hours of becoming aware of a personal-data breach (where required); NIS2 has an early warning within 24 hours for significant incidents; US public companies disclose material incidents to the SEC within four business days of determining materiality.'),
            C('tip', 'Tabletop exercises', 'Walk leadership and technical teams through a realistic scenario (e.g. ransomware on a Friday night) twice a year. You will find gaps in the plan safely.')
          ],
          terms: [['Incident', 'Event that actually or potentially jeopardizes CIA of systems or data.'], ['Containment', 'Limiting the spread and impact of an incident.'], ['Eradication', 'Removing the threat from the environment.'], ['Playbook', 'Step-by-step guide for a specific incident type.'], ['Tabletop exercise', 'Discussion-based rehearsal of an incident.'], ['Incident commander', 'Person who leads and coordinates the response.']],
          quiz: [
            ['Correct order?', ['Contain → Detect → Prepare', 'Prepare → Detect/Analyze → Contain → Eradicate → Recover → Lessons', 'Recover → Prepare → Detect', 'Eradicate → Detect → Contain'], 1, 'The standard lifecycle.'],
            ['Why use out-of-band communication during IR?', ['It is cheaper', 'The attacker may be monitoring corporate email/chat', 'Regulators require phones', 'Faster typing'], 1, 'Assume compromised channels.'],
            ['Isolating an infected host from the network is…', ['Eradication', 'Containment', 'Recovery', 'Preparation'], 1, 'Stop the spread first.'],
            ['GDPR breach notification to the authority is generally due within…', ['24 hours', '72 hours', '30 days', '1 year'], 1, '72 hours after becoming aware, where notification is required.'],
            ['A blameless post-incident review focuses on…', ['Firing someone', 'Improving processes and controls', 'Hiding the incident', 'Deleting logs'], 1, 'Learning, not blame.']
          ]
        },
        {
          id: 'e2-l3-digital-forensics', title: 'Digital Forensics Fundamentals', minutes: 11,
          obj: ['Explain forensic principles: integrity, chain of custody, order of volatility', 'Describe disk, memory, network and cloud forensics', 'Build an investigation timeline', 'Know common forensic artifacts and tools'],
          blocks: [
            T('**Digital forensics** is collecting and analyzing digital evidence in a way that is reliable and, if needed, admissible in court. In incident response it answers: *what happened, when, how, and what was affected?*'),
            H('Core principles'),
            L(['**Integrity**: work on verified copies; hash evidence (SHA-256) at acquisition and before analysis', '**Chain of custody**: document who handled evidence, when and why', '**Order of volatility**: collect the most short-lived data first', '**Documentation**: every action recorded so others can reproduce findings']),
            TB(['Order of volatility (most → least)', 'Examples'], [['CPU registers, cache', 'Rarely collected in practice'], ['Memory (RAM)', 'Running processes, network connections, decrypted keys'], ['Network state', 'Active connections, ARP cache'], ['Disk', 'Files, logs, registry'], ['Remote logs & backups', 'SIEM, cloud audit logs'], ['Archives', 'Tape, offline media']]),
            TB(['Area', 'Typical artifacts / tools'], [['Windows', 'Event logs, Prefetch, Amcache, ShimCache, registry, $MFT, browser history'], ['Linux/macOS', 'auth logs, shell history, cron, launchd, unified logs'], ['Memory', 'Volatility 3 for processes, injected code, network sockets'], ['Disk', 'Write blockers, FTK Imager, Autopsy/Sleuth Kit'], ['Network', 'PCAPs, Zeek logs, NetFlow'], ['Cloud', 'CloudTrail/Activity logs, snapshot acquisition, identity provider logs']]),
            S([['Acquire', 'Image memory and disk with verified hashes.'], ['Preserve', 'Store originals read-only; analyze copies.'], ['Extract', 'Parse artifacts with tools like Plaso (log2timeline).'], ['Timeline', 'Merge events into a super-timeline around key timestamps.'], ['Correlate', 'Combine host, network and identity evidence.'], ['Report', 'Facts, confidence levels and methodology.']]),
            C('warning', 'Do not "just reboot"', 'Rebooting or running antivirus scans on a compromised machine can destroy memory evidence and change timestamps. Isolate it from the network instead and follow the playbook.')
          ],
          terms: [['Chain of custody', 'Documentation of evidence handling from collection to court.'], ['Order of volatility', 'Collecting the most volatile evidence first.'], ['Forensic image', 'Bit-for-bit copy of storage media.'], ['Write blocker', 'Device preventing changes to evidence drives.'], ['Super-timeline', 'Combined timeline of events from many artifacts.'], ['Volatility', 'Open-source memory forensics framework.']],
          quiz: [
            ['Which should be collected first?', ['Archived backups', 'RAM contents', 'Printed reports', 'Disk images of old laptops'], 1, 'Memory is lost on power-off.'],
            ['Why hash evidence?', ['Compress it', 'Prove it has not changed', 'Encrypt it', 'Speed up analysis'], 1, 'Matching hashes prove integrity.'],
            ['Chain of custody records…', ['Network routes', 'Who handled evidence and when', 'Passwords', 'Malware names'], 1, 'Needed for admissibility.'],
            ['Best first action on a suspected compromised server (per playbook)?', ['Reboot it', 'Isolate it from the network while preserving state', 'Delete suspicious files', 'Reinstall OS'], 1, 'Preserve evidence, stop spread.'],
            ['Volatility is used for…', ['Disk encryption', 'Memory forensics', 'Port scanning', 'Phishing'], 1, 'Analyzes RAM images.']
          ]
        },
        {
          id: 'e2-l4-malware-analysis', title: 'Malware Analysis Concepts', minutes: 12,
          obj: ['Differentiate static, dynamic and behavioral analysis', 'Set up safe sandboxing principles', 'Extract IOCs and map behavior to ATT&CK', 'Write YARA rules for detection'],
          blocks: [
            T('**Malware analysis** reveals what a malicious file does so defenders can detect, contain and remove it. It is done in isolated environments by trained analysts — never on a personal or production machine.'),
            C('warning', 'Safety first', 'Only analyze samples in an isolated lab (dedicated VM, no shared folders, host-only or simulated network, snapshots) under your organization’s policy. Never execute unknown files on your own computer and never distribute samples irresponsibly.'),
            TB(['Approach', 'What you do', 'Pros / cons'], [['Basic static', 'Hashes, file type, strings, imports, signatures, packer detection — without running it', 'Safe and quick / limited by obfuscation'], ['Advanced static', 'Disassembly/decompilation (Ghidra, IDA)', 'Deep understanding / time-consuming'], ['Dynamic', 'Run in a sandbox and observe processes, files, registry, network', 'Reveals behavior / may detect sandbox and hide'], ['Memory analysis', 'Inspect unpacked code in RAM', 'Defeats packing / needs expertise']]),
            S([['Triage', 'Hash, check reputation (internal intel, VirusTotal per policy), file type.'], ['Static review', 'Strings, imports, sections, entropy (packed?).'], ['Sandbox detonation', 'Automated (CAPE, ANY.RUN, Joe Sandbox) or manual in a lab VM.'], ['Behavior mapping', 'Map actions to ATT&CK techniques.'], ['Extract IOCs', 'Hashes, domains, IPs, mutexes, file paths, registry keys.'], ['Write detections', 'YARA, Sigma and EDR rules; share intel.']]),
            K('text', 'rule Suspected_Infostealer_Strings\n{\n  meta:\n    description = "Training example: flags files referencing browser credential stores"\n    author = "Cybersecurity app"\n  strings:\n    $a = "Login Data" ascii wide\n    $b = "Cookies" ascii wide\n    $c = "wallet.dat" ascii wide\n  condition:\n    uint16(0) == 0x5A4D and 2 of them   // PE file with 2+ strings\n}'),
            A('malware-types', 'Analysis tells you which family behavior you are facing: worm-like spread, trojan persistence, ransomware encryption.'),
            C('info', 'Anti-analysis tricks', 'Malware may check for VMs, debuggers, low uptime or no user activity, and delay execution. Analysts make sandboxes look realistic and rely on memory analysis.')
          ],
          terms: [['Static analysis', 'Examining malware without executing it.'], ['Dynamic analysis', 'Running malware in a controlled environment to observe behavior.'], ['Sandbox', 'Isolated environment for safe execution.'], ['Packer', 'Tool that compresses/obfuscates executables.'], ['YARA', 'Pattern-matching language for identifying malware.'], ['Ghidra', 'Open-source reverse-engineering suite from the NSA.']],
          quiz: [
            ['Examining strings and imports without running a file is…', ['Dynamic analysis', 'Static analysis', 'Penetration testing', 'Fuzzing'], 1, 'No execution involved.'],
            ['Where should malware be detonated?', ['Your personal laptop', 'An isolated sandbox / lab VM', 'A production server', 'A shared drive'], 1, 'Isolation is mandatory.'],
            ['High entropy in a file section often suggests…', ['Plain text', 'Packing or encryption', 'A small file', 'No code'], 1, 'Compressed/encrypted data looks random.'],
            ['YARA rules are used to…', ['Encrypt disks', 'Match patterns that identify malware', 'Scan ports', 'Manage passwords'], 1, 'Pattern matching for detection.'],
            ['Why might malware behave normally in a sandbox?', ['It is harmless', 'It detects the analysis environment and hides', 'Sandboxes fix it', 'It needs updates'], 1, 'Anti-analysis checks.']
          ]
        },
        {
          id: 'e2-l5-threat-hunting', title: 'Threat Hunting', minutes: 10,
          obj: ['Explain proactive, hypothesis-driven hunting', 'Use ATT&CK and intel to build hypotheses', 'Hunt with baselines and stacking', 'Turn hunt findings into detections'],
          blocks: [
            T('Detections catch what you already know to look for. **Threat hunting** assumes an attacker may already be inside and proactively searches for evidence that automated tools missed.'),
            S([['Hypothesis', 'E.g. "An attacker is using scheduled tasks for persistence on servers" (ATT&CK T1053).'], ['Data', 'Identify required telemetry: process creation, task creation events.'], ['Investigate', 'Query, stack, visualize, pivot.'], ['Findings', 'Escalate true incidents to IR.'], ['Improve', 'Convert useful logic into automated detections; fix logging gaps.']]),
            H('Techniques'),
            L(['**Stacking / frequency analysis**: rare things are interesting (a process seen on only 2 of 5,000 hosts)', '**Baselining**: compare to known-good behavior', '**Pivoting**: from one suspicious host/user/IP to related activity', '**Intel-driven**: search for TTPs of groups targeting your sector', '**Beaconing analysis**: regular, periodic outbound connections']),
            K('sql', '-- Stack scheduled-task commands across the fleet; rare ones need review\nSELECT task_command, COUNT(DISTINCT host) AS hosts\nFROM scheduled_task_events\nWHERE ts > now() - INTERVAL \'30 days\'\nGROUP BY task_command\nORDER BY hosts ASC\nLIMIT 50;'),
            A('ai-threat-detection', 'Anomaly detection models can help hunters surface rare or unusual behavior for human review.'),
            C('tip', 'Measure hunting', 'Track hypotheses tested, new detections created, telemetry gaps closed and incidents found — not just "hours hunted".')
          ],
          terms: [['Threat hunting', 'Proactive search for undetected threats.'], ['Hypothesis', 'Testable assumption about attacker activity.'], ['Stacking', 'Counting occurrences to find rare outliers.'], ['Beaconing', 'Regular check-ins from malware to C2.'], ['Pivoting', 'Following related evidence from one artifact to another.']],
          quiz: [
            ['Threat hunting assumes…', ['Everything is safe', 'An attacker may already be present undetected', 'Only external scans matter', 'Alerts catch everything'], 1, 'Assume breach.'],
            ['Stacking helps find…', ['Common benign activity', 'Rare outliers worth investigating', 'Passwords', 'CVEs'], 1, 'Rarity is a signal.'],
            ['Good hunts start with…', ['A random query', 'A clear hypothesis', 'Deleting logs', 'Buying tools'], 1, 'Hypothesis-driven approach.'],
            ['A successful hunt should end with…', ['Nothing documented', 'New or improved automated detections', 'Turning off EDR', 'A firewall reboot'], 1, 'Operationalize findings.'],
            ['Regular outbound connections every 60 seconds to a rare domain may indicate…', ['Beaconing to C2', 'Normal browsing', 'Printer jobs', 'DNS caching'], 0, 'Periodic beacons are classic C2.']
          ]
        }
      ]
    },
    {
      id: 'e3-architecture', title: 'Security Architecture & Engineering', summary: 'Red/blue/purple teaming, zero trust, defense in depth and DevSecOps with supply-chain security.',
      lessons: [
        {
          id: 'e3-l1-red-blue-purple', title: 'Red, Blue & Purple Teaming', minutes: 10,
          obj: ['Define red, blue and purple team roles', 'Explain adversary emulation vs penetration testing', 'Run a purple team exercise to improve detection', 'Measure outcomes'],
          blocks: [
            TB(['Team', 'Mission'], [['Red', 'Emulate real adversaries with authorization to test people, process and technology'], ['Blue', 'Defend: prevent, detect, respond'], ['Purple', 'Red and blue collaborate openly to improve detection in real time'], ['White', 'Referees: rules of engagement, deconfliction, scoring']]),
            CMP('Red team engagement', ['Objective-based (e.g. reach payroll data)', 'Stealthy; blue team usually unaware', 'Tests detection and response end to end', 'Weeks to months'], 'Purple team exercise', ['Technique-by-technique', 'Open collaboration', 'Immediate tuning of detections', 'Days']),
            S([['Choose threat', 'Pick an adversary relevant to your sector and its ATT&CK techniques.'], ['Plan', 'Define techniques, safe test procedures, success criteria, rules of engagement.'], ['Execute', 'Red runs each technique in a controlled way (e.g. Atomic Red Team in lab or approved hosts).'], ['Observe', 'Blue checks: logged? alerted? blocked?'], ['Improve', 'Tune or create detections, then re-run.'], ['Report', 'Coverage before vs after.']]),
            A('kill-chain', 'Purple teams walk each stage and technique, checking whether defenders can see and stop it.'),
            C('info', 'Breach and attack simulation', 'BAS tools continuously run safe simulations of attacker techniques to validate controls between human-led exercises.'),
            ETHICS
          ],
          terms: [['Red team', 'Authorized adversary emulation team.'], ['Blue team', 'Defensive security team.'], ['Purple teaming', 'Collaborative exercise to improve detection and response.'], ['Adversary emulation', 'Reproducing a specific threat actor’s TTPs.'], ['BAS', 'Breach and Attack Simulation tools.']],
          quiz: [
            ['Purple teaming is best described as…', ['A secret attack', 'Red and blue collaborating to improve defenses', 'A compliance audit', 'A firewall brand'], 1, 'Collaboration is the point.'],
            ['Red team engagements primarily test…', ['Code style', 'Detection and response against realistic adversaries', 'Printer settings', 'Website design'], 1, 'End-to-end defensive capability.'],
            ['The white team’s role is to…', ['Attack', 'Referee and manage rules of engagement', 'Write code', 'Sell products'], 1, 'They deconflict and oversee.'],
            ['A successful purple exercise outputs…', ['Improved detection coverage', 'Deleted logs', 'More admin accounts', 'Nothing'], 0, 'Measured coverage improvement.']
          ]
        },
        {
          id: 'e3-l2-zero-trust', title: 'Zero Trust Architecture', minutes: 12,
          obj: ['Explain why perimeter security is insufficient', 'Describe zero trust principles and NIST SP 800-207 components', 'Design policy decisions using identity, device and context', 'Plan an incremental zero trust journey'],
          blocks: [
            T('Traditional security trusted anything inside the network ("castle and moat"). With cloud, remote work and stolen credentials, the inside is no longer safe. **Zero trust** means: **never trust, always verify** — every request, every time.'),
            A('zero-trust', 'Every access request is checked by a policy engine against identity, device health and context before reaching the resource.'),
            H('Principles'),
            L(['Verify explicitly: authenticate and authorize every request using all available signals', 'Least privilege: just-in-time, just-enough access', 'Assume breach: minimize blast radius, segment, encrypt end to end, monitor continuously']),
            TB(['NIST SP 800-207 component', 'Role'], [['Policy Engine (PE)', 'Decides allow/deny using policy and signals'], ['Policy Administrator (PA)', 'Establishes or tears down the session'], ['Policy Enforcement Point (PEP)', 'Gateway that enforces the decision in front of the resource'], ['Signal sources', 'Identity provider, device management/EDR, threat intel, logs']]),
            CMP('Perimeter model', ['Trusted internal network', 'VPN gives broad access', 'One-time login check', 'Flat network'], 'Zero trust', ['No implicit trust by location', 'Per-application access (ZTNA)', 'Continuous evaluation of risk', 'Micro-segmentation']),
            S([['Identity', 'Strong SSO + phishing-resistant MFA everywhere.'], ['Devices', 'Inventory, compliance and health checks.'], ['Networks', 'Segment; replace broad VPN with ZTNA.'], ['Applications & workloads', 'Per-app access, workload identity, mTLS.'], ['Data', 'Classify, encrypt, DLP.'], ['Visibility & automation', 'Central logging, analytics, automated response.']]),
            C('tip', 'A journey, not a product', 'No single product "is" zero trust. CISA’s Zero Trust Maturity Model describes progressing from traditional to optimal across identity, devices, networks, apps and data.')
          ],
          terms: [['Zero trust', 'Security model that removes implicit trust and verifies each request.'], ['Policy Enforcement Point', 'Component enforcing access decisions.'], ['Micro-segmentation', 'Fine-grained isolation between workloads.'], ['ZTNA', 'Zero Trust Network Access.'], ['Continuous verification', 'Re-evaluating trust during a session.']],
          quiz: [
            ['Zero trust’s core idea?', ['Trust the internal network', 'Never trust, always verify', 'No passwords', 'Only firewalls'], 1, 'Each request is verified.'],
            ['Which component makes the allow/deny decision in NIST 800-207?', ['PEP', 'Policy Engine', 'Router', 'DNS'], 1, 'PE decides; PEP enforces.'],
            ['"Assume breach" leads to…', ['Flat networks', 'Segmentation and minimizing blast radius', 'Fewer logs', 'Shared admin accounts'], 1, 'Limit damage.'],
            ['Can you buy zero trust as one product?', ['Yes', 'No — it is an architecture and journey', 'Only in the cloud', 'Only for banks'], 1, 'It spans identity, devices, network, apps and data.'],
            ['Which signal is commonly used in zero trust decisions?', ['Device health', 'Screen brightness', 'Keyboard layout', 'Wallpaper'], 0, 'Device posture is key context.']
          ]
        },
        {
          id: 'e3-l3-defense-in-depth', title: 'Defense in Depth & Security Architecture', minutes: 10,
          obj: ['Explain layered security and why single controls fail', 'Classify controls by type and function', 'Apply secure design principles', 'Design a layered architecture for a web application'],
          blocks: [
            T('No control is perfect. **Defense in depth** stacks independent layers so that when one fails, another catches the attack. Think of the "Swiss cheese model": holes in one slice are covered by the next.'),
            A('defense-in-depth', 'Concentric layers — policies, physical, perimeter, network, host, application and data — each slow or stop an attacker.'),
            TB(['Control type', 'Examples'], [['Administrative', 'Policies, training, background checks'], ['Technical', 'Firewalls, MFA, encryption, EDR'], ['Physical', 'Locks, badges, cameras']]),
            TB(['Control function', 'Examples'], [['Preventive', 'MFA, patching, input validation'], ['Detective', 'SIEM alerts, IDS, audits'], ['Corrective', 'Restoring backups, patch after incident'], ['Deterrent', 'Warning banners, legal notices'], ['Compensating', 'Extra monitoring when a fix is impossible']]),
            H('Secure design principles (Saltzer & Schroeder and beyond)'),
            L(['Least privilege', 'Fail-safe defaults (deny by default)', 'Economy of mechanism (keep it simple)', 'Complete mediation (check every access)', 'Separation of duties', 'Open design (no security by obscurity)', 'Secure by default and by design', 'Minimize attack surface']),
            H('Example: layered web application'),
            S([['Edge', 'CDN + DDoS protection + WAF.'], ['Identity', 'SSO, passkeys/MFA, rate limiting.'], ['Application', 'Secure coding, authZ checks, dependency scanning.'], ['Data', 'Encryption at rest, field-level encryption for sensitive data, least-privilege DB users.'], ['Infrastructure', 'Private subnets, hardened images, patching.'], ['Monitoring', 'Centralized logs, alerting, IR playbooks, backups.']])
          ],
          terms: [['Defense in depth', 'Layered, independent security controls.'], ['Preventive control', 'Stops an incident from occurring.'], ['Detective control', 'Identifies an incident in progress or after the fact.'], ['Separation of duties', 'Splitting critical tasks among people to prevent fraud or error.'], ['Security by obscurity', 'Relying on secrecy of design instead of real controls.']],
          quiz: [
            ['Defense in depth means…', ['One very strong firewall', 'Multiple independent layers of controls', 'Hiding the server', 'Only antivirus'], 1, 'Layers cover each other’s gaps.'],
            ['A SIEM alert is which control function?', ['Preventive', 'Detective', 'Corrective', 'Deterrent'], 1, 'It detects.'],
            ['Restoring from backup after ransomware is…', ['Preventive', 'Detective', 'Corrective', 'Deterrent'], 2, 'It corrects the impact.'],
            ['Requiring two people to approve large payments is…', ['Separation of duties', 'Obscurity', 'Open design', 'Fail-open'], 0, 'Prevents single-person fraud.'],
            ['"Open design" means security should not rely on…', ['Strong keys', 'Keeping the design secret', 'Logging', 'MFA'], 1, 'Assume attackers know the design.']
          ]
        },
        {
          id: 'e3-l4-devsecops-supply-chain', title: 'DevSecOps & Software Supply Chain Security', minutes: 13,
          obj: ['Integrate security into CI/CD (shift left and shield right)', 'Use SAST, DAST, SCA, secret scanning and IaC scanning', 'Explain supply chain attacks and defenses: SBOM, signing, SLSA', 'Secure build pipelines themselves'],
          blocks: [
            T('**DevSecOps** makes security part of everyday development instead of a final gate. Meanwhile, **software supply chain** attacks — compromising dependencies, build systems or update channels — have become one of the most impactful threats, now #3 in the OWASP Top 10:2025.'),
            TB(['Pipeline stage', 'Security activity', 'Tools (examples)'], [['Plan/design', 'Threat modeling, security requirements', 'OWASP Threat Dragon'], ['Code', 'IDE linting, pre-commit secret scanning', 'Semgrep, gitleaks'], ['Build', 'SAST, SCA, SBOM generation, signing', 'CodeQL, OSV-Scanner, Syft, cosign'], ['Test', 'DAST, API testing, fuzzing', 'OWASP ZAP, Schemathesis'], ['Deploy', 'IaC & container scanning, admission policies', 'Checkov, Trivy, Kyverno'], ['Run', 'Runtime protection, monitoring, bug bounty', 'Falco, WAF, SIEM']]),
            H('Supply chain attacks (well-known patterns)'),
            L(['Compromised build system inserting a backdoor into signed updates (SolarWinds, 2020)', 'Long-term social engineering of an open-source maintainer to plant a backdoor (xz-utils, 2024)', 'Typosquatted and malicious packages in npm/PyPI', 'Dependency confusion: public package with the same name as an internal one', 'Self-propagating worms stealing tokens from npm package maintainers', 'Hijacked CI actions or tokens leaking secrets']),
            H('Defenses'),
            TB(['Control', 'Purpose'], [['SBOM (SPDX, CycloneDX)', 'Ingredient list of components to find affected software fast'], ['SLSA levels', 'Framework for build integrity and provenance'], ['Signing & provenance (Sigstore)', 'Verify who built what, from which source'], ['Lockfiles + pinned versions/hashes', 'Prevent unexpected dependency changes'], ['Private registries / scoped packages', 'Stop dependency confusion'], ['Least-privilege CI tokens, OIDC to cloud', 'Limit impact of pipeline compromise'], ['OpenSSF Scorecard', 'Assess health of open-source projects']]),
            K('bash', '# Generate an SBOM and scan it (run on your own project)\nsyft dir:. -o cyclonedx-json > sbom.json\ngrype sbom:sbom.json\n# Lock dependencies exactly\nnpm ci            # installs exactly what package-lock.json specifies\npip install --require-hashes -r requirements.txt'),
            C('warning', 'Protect the pipeline', 'CI/CD systems hold secrets and can ship code to production — they are crown jewels. Require code review, protected branches, MFA, ephemeral runners, and pin third-party actions to commit SHAs.')
          ],
          terms: [['DevSecOps', 'Integrating security into development and operations workflows.'], ['SAST / DAST', 'Static / Dynamic Application Security Testing.'], ['SCA', 'Software Composition Analysis of third-party dependencies.'], ['SBOM', 'Software Bill of Materials.'], ['SLSA', 'Supply-chain Levels for Software Artifacts.'], ['Dependency confusion', 'Tricking build tools into installing a malicious public package instead of an internal one.']],
          quiz: [
            ['An SBOM is…', ['A firewall rule', 'An inventory of software components', 'A malware type', 'A pentest report'], 1, 'Like an ingredients label.'],
            ['SCA tools find…', ['Vulnerable third-party dependencies', 'Weak Wi-Fi', 'Phishing emails', 'Physical intrusions'], 0, 'Composition analysis of libraries.'],
            ['Pinning CI actions to a commit SHA prevents…', ['Slow builds', 'A tag being moved to malicious code', 'Code reviews', 'Logging'], 1, 'Tags can be changed; SHAs cannot.'],
            ['The xz-utils incident illustrated…', ['A DDoS', 'A long-term social engineering attack on an open-source maintainer', 'An SQL injection', 'A Wi-Fi attack'], 1, 'Trust in maintainers was abused.'],
            ['SLSA focuses on…', ['Password policy', 'Build integrity and provenance', 'Physical security', 'Email filtering'], 1, 'Levels for supply-chain integrity.']
          ]
        }
      ]
    },
    {
      id: 'e4-leadership', title: 'Governance, Risk & Career', summary: 'GRC, privacy law and building your cybersecurity career.',
      lessons: [
        {
          id: 'e4-l1-grc-privacy-law', title: 'Governance, Risk, Compliance & Privacy Law', minutes: 12,
          obj: ['Explain governance, risk management and compliance', 'Perform qualitative and quantitative risk analysis', 'Know major regulations: GDPR, NIS2, DORA, HIPAA, PCI DSS', 'Manage third-party risk'],
          blocks: [
            T('**GRC** connects security to the business: **Governance** sets direction and accountability, **Risk management** decides what to fix first, and **Compliance** proves you meet laws, contracts and standards.'),
            H('Risk management'),
            S([['Identify', 'Assets, threats, vulnerabilities.'], ['Analyze', 'Likelihood and impact (qualitative heat map or quantitative).'], ['Evaluate', 'Compare to risk appetite.'], ['Treat', 'Mitigate, transfer (insurance), avoid, or accept — with an owner.'], ['Monitor', 'Risk register reviewed regularly.']]),
            K('text', 'Quantitative example:\nSingle Loss Expectancy (SLE)  = Asset value x Exposure factor\n                               = $500,000 x 0.4 = $200,000\nAnnualized Rate (ARO)         = 0.25 (once every 4 years)\nAnnualized Loss (ALE)         = SLE x ARO = $50,000 / year\n-> A control costing $20,000/yr that cuts ARO in half saves $25,000/yr.'),
            TB(['Regulation / standard', 'Scope', 'Security highlights'], [['GDPR', 'Personal data of people in the EU', 'Security of processing, 72-hour breach notification, fines up to 4% of global turnover'], ['NIS2', 'Essential and important entities in the EU', 'Risk management measures, management accountability, 24h early warning'], ['DORA', 'EU financial sector (applies since Jan 2025)', 'ICT risk, incident reporting, resilience testing, third-party oversight'], ['EU Cyber Resilience Act', 'Products with digital elements sold in the EU', 'Secure-by-design, vulnerability handling; reporting obligations phase in from 2026'], ['HIPAA', 'US health data', 'Administrative, physical, technical safeguards'], ['PCI DSS v4.x', 'Payment card data', 'Network security, encryption, MFA, logging'], ['India DPDP Act', 'Digital personal data in India', 'Consent, security safeguards, breach notification']]),
            H('Third-party risk'),
            T('Vendors and SaaS providers can be your weakest link. Assess them before onboarding (questionnaires, SOC 2/ISO 27001 reports), limit their access, put security terms in contracts and monitor continuously.'),
            C('tip', 'Speak business', 'Executives decide with money and risk. Translate technical findings into business impact: downtime, fines, lost customers, likelihood.')
          ],
          terms: [['GRC', 'Governance, Risk and Compliance.'], ['Risk appetite', 'Amount of risk an organization is willing to accept.'], ['Risk register', 'Tracked list of risks, owners and treatments.'], ['ALE', 'Annualized Loss Expectancy = SLE x ARO.'], ['NIS2', 'EU directive on cybersecurity for essential and important entities.'], ['Third-party risk', 'Risk introduced by vendors and partners.']],
          quiz: [
            ['Buying cyber insurance is which risk treatment?', ['Avoid', 'Transfer', 'Accept', 'Mitigate'], 1, 'Financial impact is transferred.'],
            ['If SLE is $100,000 and ARO is 0.5, ALE is…', ['$50,000', '$200,000', '$100,500', '$0.5'], 0, '100,000 x 0.5 = 50,000.'],
            ['GDPR’s maximum fine for the most serious infringements is up to…', ['1% of profit', '4% of global annual turnover (or €20M)', '$1,000', 'No fines'], 1, 'Whichever is higher.'],
            ['DORA applies to…', ['EU financial entities', 'US hospitals', 'Video games', 'Only cloud providers'], 0, 'Digital Operational Resilience Act for the financial sector.'],
            ['Why review SOC 2 or ISO 27001 reports from vendors?', ['They are fun', 'To assess third-party security assurance', 'They replace contracts', 'Required by DNS'], 1, 'Part of vendor due diligence.']
          ]
        },
        {
          id: 'e4-l2-careers-certifications', title: 'Career Roadmap & Certifications', minutes: 10,
          obj: ['Map career paths from entry level to leadership', 'Choose certifications for your goals', 'Build a portfolio that proves skills', 'Plan continuous learning'],
          blocks: [
            T('Cybersecurity has many paths. Certifications open doors, but employers value **demonstrated skills**: labs, write-ups, projects and curiosity.'),
            TB(['Stage', 'Typical roles', 'Useful certifications'], [
              ['Foundation', 'Help desk, junior analyst, IT support', 'CompTIA A+/Network+, ISC2 CC, Google Cybersecurity Certificate'],
              ['Entry security', 'SOC analyst, junior security engineer', 'CompTIA Security+, CySA+, Blue Team Level 1, Microsoft SC-200'],
              ['Offensive', 'Pentester, red teamer', 'eJPT, PNPT, CEH, OSCP, CPTS (Hack The Box)'],
              ['Specialist', 'Cloud, AppSec, forensics, AI security', 'AWS/Azure/GCP security certs, CCSP, GIAC (GCIH, GCFA, GWAPT), OSWE'],
              ['Senior / leadership', 'Architect, manager, CISO', 'CISSP, CISM, CISA, CRISC, SABSA']
            ]),
            S([['Learn fundamentals', 'Networking, Linux, Windows, scripting (Python, Bash, PowerShell).'], ['Practice in labs', 'TryHackMe, Hack The Box, PortSwigger Academy, CTFs, blue-team labs.'], ['Build a portfolio', 'GitHub projects, home-lab write-ups, detection rules, blog posts.'], ['Get certified strategically', 'Match certs to job postings you want.'], ['Network', 'Local meetups, OWASP chapters, BSides conferences, online communities.'], ['Keep learning', 'Follow advisories, vendor research, and AI security developments.']]),
            CMP('Weak résumé', ['List of tools with no evidence', 'Certificates only', 'Generic objective'], 'Strong résumé', ['Links to lab write-ups and GitHub', 'Measurable outcomes', 'Clear specialization and continuous learning']),
            C('tip', 'Soft skills matter', 'Clear writing, explaining risk to non-experts, teamwork under pressure and ethics are as important as technical skills.'),
            C('info', 'AI is changing roles', 'Analysts increasingly supervise AI assistants for triage and investigations. Learning AI security (next level!) is a strong differentiator.')
          ],
          terms: [['Security+', 'CompTIA entry-level security certification.'], ['OSCP', 'Hands-on offensive certification from OffSec.'], ['CISSP', 'ISC2 certification for experienced security professionals.'], ['CISM', 'ISACA certification for security management.'], ['Portfolio', 'Public evidence of skills: projects, write-ups, code.']],
          quiz: [
            ['Which cert is a common entry-level security baseline?', ['CISSP', 'CompTIA Security+', 'CISM', 'OSWE'], 1, 'Security+ is widely requested for entry roles.'],
            ['OSCP is known for…', ['Multiple-choice theory only', 'A hands-on practical exam', 'Management topics', 'Cloud billing'], 1, 'Practical penetration testing exam.'],
            ['CISSP targets…', ['Absolute beginners', 'Experienced professionals and leaders', 'Only developers', 'Only students'], 1, 'Requires years of experience.'],
            ['Best way to prove skills without job experience?', ['Only list tools', 'Portfolio of labs, write-ups and projects', 'Lie on résumé', 'Wait'], 1, 'Demonstrated evidence stands out.']
          ]
        }
      ]
    }
  ]
};
