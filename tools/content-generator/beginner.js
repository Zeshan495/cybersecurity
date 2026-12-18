const { H, T, L, C, A, K, TB, S, CMP, ETHICS } = require('./h');

module.exports = {
  id: 'beginner', title: 'Beginner', color: '#22d3ee', icon: 'shield',
  description: 'Start from zero: what cybersecurity is, how computers and the internet work, and how to protect yourself from everyday threats.',
  modules: [
    {
      id: 'b1-foundations', title: 'Foundations of Security', summary: 'What cybersecurity means, the CIA triad, and who attacks what and why.',
      lessons: [
        {
          id: 'b1-l1-what-is-cybersecurity', title: 'What Is Cybersecurity?', minutes: 8,
          obj: ['Define cybersecurity in plain language', 'Explain why security matters for people, companies and governments', 'Name the main areas (domains) of the field', 'Recognize common cybersecurity career paths'],
          blocks: [
            T('**Cybersecurity** is the practice of protecting computers, networks, data and the people who use them from damage, theft and misuse. It covers everything from a strong password on your phone to a team defending a national power grid.'),
            H('Why it matters'),
            T('Almost everything now runs on software: banking, hospitals, schools, cars, elections and your social life. When that software is attacked, the harm is real: stolen savings, leaked medical records, cancelled surgeries, or a factory that stops working. Security is about keeping these systems **trustworthy**.'),
            A('threat-landscape', 'Attackers use many different paths (vectors) to reach valuable assets. Security puts defenses along each path.'),
            H('The big domains'),
            TB(['Domain', 'What it protects', 'Example task'], [
              ['Network security', 'Traffic moving between systems', 'Configuring a firewall'],
              ['Application security', 'Websites, apps and APIs', 'Reviewing code for injection bugs'],
              ['Endpoint security', 'Laptops, phones, servers', 'Deploying antivirus/EDR'],
              ['Identity & access', 'Who can log in and do what', 'Enforcing multi-factor authentication'],
              ['Cloud security', 'Services in AWS, Azure, GCP', 'Locking down storage buckets'],
              ['Security operations', 'Detection & response 24/7', 'Investigating an alert'],
              ['Governance, risk, compliance', 'Policy, law, business risk', 'Running a risk assessment']
            ]),
            H('Defenders and attackers'),
            CMP('Defensive (Blue team)', ['Monitor systems and logs', 'Harden configurations', 'Respond to incidents', 'Teach users to spot scams'],
                'Offensive (Red team / ethical hackers)', ['Simulate real attackers with permission', 'Find weaknesses before criminals do', 'Write reports with fixes', 'Always work under a signed scope']),
            H('Careers you can grow into'),
            L(['SOC analyst — watches alerts and investigates suspicious activity', 'Penetration tester — legally hacks systems to find weaknesses', 'Security engineer — builds and automates defenses', 'Incident responder / forensic analyst — handles breaches', 'Cloud security engineer', 'Application security engineer', 'GRC analyst — policy, risk and compliance', 'AI security specialist — protects AI systems and uses AI for defense']),
            C('tip', 'How to use this app', 'Go level by level. Each lesson ends with a quiz; aim for 100% before moving on. Watch each animation step by step with the Step button — that is where the "aha" moments happen.'),
            ETHICS
          ],
          terms: [['Cybersecurity', 'Protecting systems, networks, data and people from digital attacks and misuse.'], ['Asset', 'Anything of value that needs protecting: data, devices, accounts, reputation.'], ['Threat', 'Anything that could cause harm to an asset, such as a criminal group or a flood.'], ['Vulnerability', 'A weakness that a threat could exploit.'], ['Risk', 'The chance that a threat exploits a vulnerability, combined with the impact if it does.'], ['Blue team', 'Defenders who protect, detect and respond.'], ['Red team', 'Authorized testers who emulate attackers to find weaknesses.']],
          quiz: [
            ['Which best describes cybersecurity?', ['Making computers run faster', 'Protecting systems, data and people from digital harm', 'Building websites', 'Repairing hardware'], 1, 'Cybersecurity is about protection of systems, networks, data and the people using them.'],
            ['A weakness that could be exploited is called a…', ['Threat', 'Asset', 'Vulnerability', 'Control'], 2, 'A vulnerability is a weakness; a threat is what might exploit it.'],
            ['Which role legally simulates attackers to find weaknesses?', ['SOC analyst', 'Penetration tester', 'GRC analyst', 'Help desk'], 1, 'Penetration testers (red team) attack systems with written permission to find problems first.'],
            ['Risk is best described as…', ['Any piece of malware', 'Likelihood of a threat exploiting a weakness, times the impact', 'A firewall rule', 'A strong password'], 1, 'Risk combines how likely something is to happen with how bad it would be.'],
            ['Before testing a system for weaknesses you must…', ['Ask on a forum', 'Have explicit written authorization', 'Use a VPN', 'Do it at night'], 1, 'Testing without permission is illegal in most countries. Always get written authorization.']
          ]
        },
        {
          id: 'b1-l2-cia-triad', title: 'The CIA Triad', minutes: 8,
          obj: ['Explain confidentiality, integrity and availability', 'Match attacks to the property they break', 'Match defenses to the property they protect', 'Understand trade-offs between the three'],
          blocks: [
            T('Almost every security decision protects one of three properties. Together they are called the **CIA triad** (nothing to do with the intelligence agency).'),
            A('cia-triad', 'Watch each side of the triangle light up with real-world examples of attacks and defenses.'),
            TB(['Property', 'Meaning', 'Broken by', 'Protected by'], [
              ['Confidentiality', 'Only authorized people can read the data', 'Data leaks, eavesdropping, stolen passwords', 'Encryption, access control, MFA'],
              ['Integrity', 'Data is accurate and not secretly changed', 'Tampering, malware altering files, fake transactions', 'Hashes, digital signatures, version control, audit logs'],
              ['Availability', 'Systems and data work when needed', 'DDoS, ransomware, hardware failure, power cuts', 'Backups, redundancy, DDoS protection, patching']
            ]),
            H('Real-world examples'),
            L(['A hospital ransomware attack mainly hits **availability**: doctors cannot open records.', 'A celebrity photo leak breaks **confidentiality**.', 'An attacker changing the bank account number on an invoice breaks **integrity**.', 'Many attacks hit several at once: ransomware gangs now encrypt (availability) *and* steal data (confidentiality).']),
            H('Trade-offs'),
            T('Pushing one property too far can hurt another. Locking data behind ten approvals improves confidentiality but reduces availability. Good security finds the right **balance for the risk**.'),
            C('info', 'Beyond CIA', 'Security pros often add **Authenticity** (is it really from who it claims?), **Non-repudiation** (the sender cannot deny sending it) and **Privacy**. You will see these again in cryptography.'),
            C('tip', 'Use it as a checklist', 'When you look at any system, ask three questions: Who can read it? Who can change it? What happens if it goes down?')
          ],
          terms: [['Confidentiality', 'Keeping information secret from unauthorized people.'], ['Integrity', 'Ensuring information is accurate and has not been tampered with.'], ['Availability', 'Ensuring systems and data are accessible when needed.'], ['Non-repudiation', 'Proof that someone performed an action so they cannot deny it.'], ['Authenticity', 'Assurance that data or a user is genuine.']],
          quiz: [
            ['A DDoS attack takes a website offline. Which property is attacked?', ['Confidentiality', 'Integrity', 'Availability', 'Non-repudiation'], 2, 'Making a service unreachable attacks availability.'],
            ['Encrypting a laptop disk mainly protects…', ['Availability', 'Confidentiality', 'Integrity', 'Speed'], 1, 'Encryption keeps data unreadable to anyone without the key.'],
            ['An attacker edits an invoice to change bank details. Which property is broken?', ['Integrity', 'Availability', 'Confidentiality', 'None'], 0, 'Unauthorized modification of data is an integrity violation.'],
            ['Which control best supports availability?', ['Tested backups and redundancy', 'Hashing passwords', 'Hiding the server name', 'Longer passwords'], 0, 'Backups and redundant systems keep services running or let you restore quickly.'],
            ['Modern ransomware that encrypts AND steals data affects…', ['Only availability', 'Only confidentiality', 'Both availability and confidentiality', 'Only integrity'], 2, 'Double extortion makes data unavailable and also leaks it.']
          ]
        },
        {
          id: 'b1-l3-threats-actors-attack-surface', title: 'Threats, Threat Actors & Attack Surface', minutes: 10,
          obj: ['Distinguish threats, vulnerabilities and risks', 'Describe the main types of threat actors and their motives', 'Explain what an attack surface is and how to reduce it', 'Name common attack vectors'],
          blocks: [
            T('To defend well you must think about **who** might attack, **why**, and **how** they could get in.'),
            H('Threat actors'),
            TB(['Actor', 'Motivation', 'Typical skill / resources'], [
              ['Cybercriminals', 'Money (ransomware, fraud, data sales)', 'Low to very high; often organized like businesses'],
              ['Nation-state groups (APTs)', 'Espionage, sabotage, geopolitics', 'Very high, patient, well funded'],
              ['Hacktivists', 'Ideology, protest, publicity', 'Varies; often DDoS and defacement'],
              ['Insiders', 'Revenge, money, or simple mistakes', 'Already have legitimate access'],
              ['Script kiddies', 'Curiosity, bragging', 'Low; use ready-made tools'],
              ['Competitors / spies', 'Trade secrets', 'Medium to high']
            ]),
            A('threat-landscape', 'Threat actors use vectors such as email, web apps, stolen credentials and supply chains to reach assets.'),
            H('Attack vectors'),
            L(['Phishing and social engineering', 'Stolen or weak credentials', 'Unpatched software vulnerabilities', 'Misconfigured cloud services', 'Malicious or compromised third-party software (supply chain)', 'Removable media and physical access', 'Exposed remote access (RDP, VPN) without MFA']),
            H('Attack surface'),
            T('Your **attack surface** is the sum of all the places an attacker could try to get in: every internet-facing server, open port, user account, app, API, employee inbox and vendor connection. The bigger it is, the harder it is to defend.'),
            S([['Inventory', 'You cannot protect what you do not know exists. List devices, software, accounts and cloud services.'], ['Remove', 'Uninstall unused apps, close unused ports, delete stale accounts.'], ['Restrict', 'Put admin interfaces behind VPN/MFA; apply least privilege.'], ['Monitor', 'Watch what remains for changes and suspicious activity.']]),
            C('defense', 'Rule of thumb', 'Every feature, account or open port is something to defend. If you do not need it, turn it off.'),
            C('info', 'Risk formula', 'A simple way to think: **Risk = Likelihood x Impact**. A severe vulnerability on an isolated test machine may be lower risk than a medium one on your public login page.')
          ],
          terms: [['Threat actor', 'A person or group that carries out an attack.'], ['APT', 'Advanced Persistent Threat: a skilled, well-resourced group (often state-backed) that stays hidden for long periods.'], ['Attack vector', 'The path or method used to gain access, e.g. phishing email.'], ['Attack surface', 'All points where an attacker could try to enter or extract data.'], ['Insider threat', 'Risk from people inside the organization, malicious or accidental.'], ['Exploit', 'A technique or code that takes advantage of a vulnerability.']],
          quiz: [
            ['Which actor is primarily motivated by money?', ['Hacktivist', 'Cybercriminal', 'Nation-state', 'Researcher'], 1, 'Cybercriminals are financially motivated: ransomware, fraud and data theft.'],
            ['What is an attack surface?', ['The screen of a hacked device', 'All points where an attacker could try to get in', 'The firewall', 'A type of malware'], 1, 'Attack surface = every exposed entry point.'],
            ['Which action REDUCES attack surface?', ['Opening more ports', 'Disabling unused services and accounts', 'Installing more plugins', 'Sharing admin passwords'], 1, 'Removing what you do not need reduces what must be defended.'],
            ['An employee accidentally emails a customer list to the wrong person. This is…', ['An APT', 'An insider threat (accidental)', 'A DDoS', 'Hacktivism'], 1, 'Insider threats include honest mistakes, not only malicious insiders.'],
            ['APT groups are best known for being…', ['Noisy and quick', 'Patient, skilled and stealthy', 'Unskilled', 'Only interested in defacement'], 1, 'APTs persist quietly in networks for long periods, often for espionage.']
          ]
        }
      ]
    },
    {
      id: 'b2-how-it-works', title: 'How Computers & the Internet Work', summary: 'The technical basics every security learner needs: operating systems, networks, IP, ports, DNS and HTTP(S).',
      lessons: [
        {
          id: 'b2-l1-how-computers-work', title: 'How Computers Work (for Security)', minutes: 9,
          obj: ['Describe CPU, memory, storage and the operating system', 'Explain processes, users and permissions', 'Understand why updates and least privilege matter', 'Know the difference between kernel and user space'],
          blocks: [
            T('Attackers target the way computers work, so understanding the basics helps you understand every attack later.'),
            TB(['Component', 'Role', 'Security angle'], [
              ['CPU', 'Executes instructions', 'Hardware flaws (e.g. Spectre/Meltdown) can leak data between programs'],
              ['RAM (memory)', 'Holds running programs and data', 'Passwords and keys may sit in memory; memory bugs allow code execution'],
              ['Storage (SSD/HDD)', 'Keeps files permanently', 'Encrypt it so a stolen laptop does not leak data'],
              ['Operating system', 'Manages hardware, users, processes', 'Its permission model is a key line of defense'],
              ['Firmware/BIOS/UEFI', 'Starts the machine', 'Secure Boot stops tampered boot code']
            ]),
            H('Processes and privileges'),
            T('Every running program is a **process** that runs as some **user**. The OS decides what each user may touch. The all-powerful account is `root` on Linux/macOS and `Administrator`/`SYSTEM` on Windows. The **kernel** is the core of the OS with full hardware access; normal apps run in restricted **user space**.'),
            C('defense', 'Least privilege', 'Use a standard account for daily work and elevate only when needed. If malware runs as a normal user, it can do far less damage than if it runs as admin.'),
            H('Software, bugs and patches'),
            T('Software is written by humans, so it has bugs. Some bugs are **vulnerabilities**. When vendors fix them they release **patches**. Attackers often reverse-engineer patches to target people who have not updated yet, so updating quickly is one of the most effective defenses there is.'),
            CMP('Unpatched device', ['Known public vulnerabilities', 'Automated attacks find it quickly', 'Old browser and plugins'], 'Patched device', ['Known holes closed', 'Automatic updates on', 'Unsupported software removed']),
            C('tip', 'Try it', 'Open your OS settings and find (1) automatic updates, (2) your account type (standard or admin), (3) disk encryption: FileVault on macOS, BitLocker on Windows.')
          ],
          terms: [['Operating system (OS)', 'Software that manages hardware, users and programs, e.g. macOS, Windows, Linux, Android.'], ['Process', 'A running instance of a program.'], ['Kernel', 'The core of the OS with full control over hardware.'], ['Root / Administrator', 'The most privileged account on a system.'], ['Patch', 'An update that fixes bugs or vulnerabilities.'], ['Least privilege', 'Giving users and programs only the access they need, nothing more.']],
          quiz: [
            ['Why should you use a standard (non-admin) account day to day?', ['It is faster', 'Malware running as you can do less damage', 'Admins cannot browse the web', 'It saves battery'], 1, 'Least privilege limits the impact of a compromise.'],
            ['What is a patch?', ['A sticker on a laptop', 'An update that fixes bugs or vulnerabilities', 'A type of virus', 'A network cable'], 1, 'Patches fix known problems, including security holes.'],
            ['Which part of the OS has full hardware access?', ['User space', 'Kernel', 'Browser', 'Shell'], 1, 'The kernel runs with the highest privilege.'],
            ['Full-disk encryption mainly protects against…', ['Phishing', 'Data theft from a lost or stolen device', 'DDoS', 'Weak Wi-Fi'], 1, 'If the device is stolen, the data stays unreadable without the key.'],
            ['Why do attackers study newly released patches?', ['To install them', 'To learn the flaw and attack unpatched systems', 'To sell them', 'They do not'], 1, 'Patch diffing reveals the bug; unpatched systems become targets.']
          ]
        },
        {
          id: 'b2-l2-networking-basics', title: 'Networking Basics: IP, MAC, Ports & Routers', minutes: 11,
          obj: ['Explain IP addresses (IPv4/IPv6) and private vs public addresses', 'Describe MAC addresses, switches and routers', 'Understand ports and why they matter to security', 'Follow a packet from your laptop to a website'],
          blocks: [
            T('A **network** is computers talking to each other. The **internet** is a network of networks. Data travels in small chunks called **packets**.'),
            H('Addresses'),
            TB(['Address', 'Example', 'Used for'], [
              ['IPv4', '192.168.1.20', 'Identifying a device on a network (32-bit, ~4.3 billion addresses)'],
              ['IPv6', '2001:db8::1', 'Newer, 128-bit, practically unlimited addresses'],
              ['MAC address', 'a4:83:e7:12:34:56', 'Identifying a network card on the local network'],
              ['Port', '443', 'Identifying which program/service on a device should receive the data']
            ]),
            T('Private ranges like `10.x.x.x`, `172.16–31.x.x` and `192.168.x.x` are used inside homes and offices. Your router uses **NAT** to share one public IP address among all devices at home.'),
            H('Devices on the path'),
            L(['**Switch** — connects devices on the same local network using MAC addresses.', '**Router** — moves packets between networks using IP addresses.', '**Access point** — gives Wi-Fi access to the local network.', '**Firewall** — decides which traffic is allowed.']),
            A('packet-journey', 'A packet is wrapped in headers (encapsulation) on the way down and unwrapped on the way up at the destination.'),
            H('Ports and services'),
            T('An IP address gets data to the right *house*; a **port** gets it to the right *room*. A web server listens on port 443 (HTTPS), SSH on 22. An **open port** means a program is listening and reachable — every open port is part of your attack surface.'),
            K('bash', '# See your own network configuration (safe, read-only)\n# macOS / Linux\nifconfig        # or: ip addr\n# Windows\nipconfig /all\n\n# Which programs are listening on your own machine?\n# macOS / Linux\nlsof -i -P | grep LISTEN\n# Windows\nnetstat -ano | findstr LISTENING'),
            C('defense', 'Security takeaway', 'Close services you do not need, keep the router firmware updated, change default router passwords and disable remote admin on home routers.')
          ],
          terms: [['IP address', 'Numeric address identifying a device on a network.'], ['MAC address', 'Hardware address of a network interface, used on the local network.'], ['Port', 'A number (0–65535) identifying a service on a device.'], ['NAT', 'Network Address Translation: many private devices share one public IP.'], ['Router', 'Forwards packets between different networks.'], ['Packet', 'A small unit of data sent across a network with headers and payload.']],
          quiz: [
            ['Which address is private (not routable on the internet)?', ['8.8.8.8', '192.168.1.10', '1.1.1.1', '142.250.1.1'], 1, '192.168.0.0/16 is a private range.'],
            ['What does a port number identify?', ['The physical cable', 'A specific service/program on a device', 'The country', 'The MAC vendor'], 1, 'Ports direct traffic to the right application.'],
            ['Which device forwards packets between different networks?', ['Switch', 'Router', 'Keyboard', 'Hub'], 1, 'Routers work with IP addresses between networks.'],
            ['Why are open ports a security concern?', ['They waste electricity', 'Each one is a reachable service an attacker could target', 'They slow Wi-Fi', 'They are illegal'], 1, 'Every listening service increases the attack surface.'],
            ['How many bits is an IPv6 address?', ['32', '64', '128', '256'], 2, 'IPv6 uses 128-bit addresses.']
          ]
        },
        {
          id: 'b2-l3-dns', title: 'DNS: The Internet’s Phone Book', minutes: 9,
          obj: ['Explain how DNS turns names into IP addresses', 'Follow a full DNS resolution step by step', 'Name common DNS record types', 'Describe DNS attacks and defenses (spoofing, hijacking, DoH/DNSSEC)'],
          blocks: [
            T('Humans remember `example.com`; computers need `93.184.215.14`. The **Domain Name System (DNS)** translates names into IP addresses.'),
            A('dns-resolution', 'Your browser asks a resolver, which asks the root, then the TLD (.com), then the authoritative server for the domain.'),
            S([['Cache check', 'The browser and OS check if they already know the answer.'], ['Recursive resolver', 'Your ISP or a public resolver (e.g. 1.1.1.1) is asked.'], ['Root server', 'Points the resolver to the right top-level domain servers.'], ['TLD server', 'The .com servers point to the domain’s authoritative name server.'], ['Authoritative server', 'Returns the actual IP address.'], ['Cache & connect', 'The answer is cached for its TTL and the browser connects.']]),
            TB(['Record', 'Purpose'], [['A / AAAA', 'Name to IPv4 / IPv6 address'], ['CNAME', 'Alias to another name'], ['MX', 'Mail servers for the domain'], ['TXT', 'Text data, used for SPF, DKIM, DMARC email security'], ['NS', 'Which servers are authoritative']]),
            K('bash', '# Look up DNS records (safe, read-only)\nnslookup example.com\ndig example.com A +short\ndig example.com MX +short'),
            H('DNS threats'),
            L(['**DNS spoofing / cache poisoning** — fake answers send you to an attacker’s server.', '**Domain hijacking** — attacker takes over the registrar account and changes records.', '**Typosquatting** — registering look-alike names like `examp1e.com`.', '**DNS tunneling** — malware hides data inside DNS queries to sneak it out.']),
            C('defense', 'Defenses', '**DNSSEC** cryptographically signs records; **DNS over HTTPS/TLS** encrypts lookups; registrar accounts need MFA and registry lock; security teams monitor DNS logs for tunneling and newly registered look-alike domains.')
          ],
          terms: [['DNS', 'System translating domain names to IP addresses.'], ['Resolver', 'Server that performs DNS lookups on behalf of clients.'], ['TTL', 'Time To Live: how long a DNS answer can be cached.'], ['DNSSEC', 'Extensions that digitally sign DNS data to prevent forgery.'], ['DoH', 'DNS over HTTPS: encrypts DNS queries.'], ['Typosquatting', 'Registering domains that look like popular ones to trick users.']],
          quiz: [
            ['What is the main job of DNS?', ['Encrypt traffic', 'Translate names into IP addresses', 'Block malware', 'Assign MAC addresses'], 1, 'DNS maps human-friendly names to IP addresses.'],
            ['Which server finally answers with the domain’s IP?', ['Root server', 'TLD server', 'Authoritative name server', 'Your keyboard'], 2, 'Authoritative servers hold the domain’s records.'],
            ['Which record type lists mail servers?', ['A', 'MX', 'CNAME', 'AAAA'], 1, 'MX = Mail eXchanger.'],
            ['DNSSEC mainly protects against…', ['Forged DNS answers', 'Slow websites', 'Weak passwords', 'Phishing emails'], 0, 'DNSSEC signatures let resolvers verify answers are genuine.'],
            ['Malware hiding stolen data inside DNS queries is called…', ['DNS tunneling', 'DNS caching', 'Load balancing', 'NAT'], 0, 'DNS tunneling abuses DNS as a covert channel; monitor for unusual query volume and long random subdomains.']
          ]
        },
        {
          id: 'b2-l4-http-https', title: 'HTTP & HTTPS: How the Web Talks', minutes: 10,
          obj: ['Describe an HTTP request and response', 'Explain methods, status codes, headers and cookies', 'Understand what HTTPS protects and what it does not', 'Recognize key security headers'],
          blocks: [
            T('When you open a website, your browser sends an **HTTP request** and the server sends back a **response**. HTTP is the language of the web; **HTTPS** is the same language inside an encrypted TLS tunnel.'),
            A('http-request', 'A request with method, path and headers goes out; a response with status code, headers and body comes back. With HTTPS, it is all encrypted.'),
            K('http', 'GET /account HTTP/1.1\nHost: shop.example\nCookie: session=8f3a...\nUser-Agent: Mozilla/5.0\n\nHTTP/1.1 200 OK\nContent-Type: text/html\nSet-Cookie: session=8f3a...; Secure; HttpOnly; SameSite=Lax\nStrict-Transport-Security: max-age=31536000'),
            TB(['Part', 'Examples'], [['Methods', 'GET (read), POST (submit), PUT/PATCH (update), DELETE'], ['Status codes', '200 OK, 301 redirect, 401 unauthenticated, 403 forbidden, 404 not found, 500 server error'], ['Headers', 'Host, Cookie, Authorization, Content-Type'], ['Body', 'HTML, JSON, form data']]),
            H('Cookies and sessions'),
            T('HTTP is **stateless**, so websites use **cookies** to remember you. After login, a session cookie proves who you are. If an attacker steals it, they can become you — that is why cookie flags matter: `Secure` (HTTPS only), `HttpOnly` (JavaScript cannot read it), `SameSite` (limits cross-site sending).'),
            CMP('HTTPS protects', ['Contents from eavesdroppers on Wi-Fi', 'Data from being modified in transit', 'That you reached the real domain (certificate)'], 'HTTPS does NOT protect', ['You from a phishing site that has its own valid certificate', 'Against bugs in the website itself', 'Against malware on your device']),
            C('warning', 'The padlock is not a trust badge', 'Most phishing sites use HTTPS too. The padlock means the connection is encrypted, not that the site is honest. Always check the domain name.'),
            C('defense', 'Security headers to know', '`Strict-Transport-Security` (force HTTPS), `Content-Security-Policy` (limit scripts), `X-Content-Type-Options: nosniff`, `X-Frame-Options`/`frame-ancestors` (stop clickjacking).')
          ],
          terms: [['HTTP', 'HyperText Transfer Protocol, used by browsers and servers.'], ['HTTPS', 'HTTP over TLS encryption.'], ['Status code', 'Three-digit number describing the result of a request.'], ['Cookie', 'Small data stored by the browser and sent back to the site.'], ['Session', 'Server-side memory of a logged-in user, linked by a token or cookie.'], ['HSTS', 'Header telling browsers to always use HTTPS for a site.']],
          quiz: [
            ['Which HTTP method is typically used to submit a login form?', ['GET', 'POST', 'DELETE', 'HEAD'], 1, 'POST sends data in the request body.'],
            ['What does status code 403 mean?', ['OK', 'Not found', 'Forbidden', 'Server error'], 2, '403 means you are known but not allowed.'],
            ['The HttpOnly cookie flag…', ['Encrypts the cookie', 'Prevents JavaScript from reading the cookie', 'Deletes the cookie', 'Makes it work only on HTTP'], 1, 'HttpOnly reduces the impact of XSS stealing session cookies.'],
            ['A site shows a padlock. What can you conclude?', ['The site is safe and honest', 'The connection is encrypted to that domain', 'It has no vulnerabilities', 'It is a government site'], 1, 'HTTPS only secures the connection; phishing sites have padlocks too.'],
            ['Which header forces browsers to use HTTPS?', ['Content-Type', 'Strict-Transport-Security', 'Cookie', 'User-Agent'], 1, 'HSTS tells the browser to refuse plain HTTP for that site.']
          ]
        }
      ]
    },
    {
      id: 'b3-personal-security', title: 'Protecting Yourself', summary: 'Passwords, MFA, phishing, malware, safe browsing, device security, backups and privacy.',
      lessons: [
        {
          id: 'b3-l1-passwords-managers', title: 'Passwords & Password Managers', minutes: 9,
          obj: ['Explain how attackers guess or steal passwords', 'Create strong passphrases', 'Understand why password reuse is dangerous', 'Use a password manager and passkeys'],
          blocks: [
            T('Stolen or weak passwords are behind a large share of breaches. Attackers rarely "guess" your password by hand — they use automation and leaked password lists.'),
            A('password-attack', 'Brute force tries every combination, dictionary attacks try common words and leaked passwords, and MFA blocks the attacker even when the password is right.'),
            TB(['Attack', 'How it works', 'Defense'], [
              ['Brute force', 'Try every combination', 'Length; rate limiting; lockouts'],
              ['Dictionary', 'Try common words and leaked passwords', 'Avoid common/predictable passwords'],
              ['Credential stuffing', 'Reuse passwords leaked from another site', 'Unique password per site; MFA'],
              ['Password spraying', 'Try one common password across many accounts', 'Banned-password lists; MFA; monitoring'],
              ['Phishing', 'Trick you into typing it on a fake site', 'Password manager autofill; passkeys']
            ]),
            H('What makes a strong password'),
            L(['**Length beats complexity**: a 4–5 random word passphrase like `orbit-candle-mango-river` is strong and memorable.', '**Unique** for every site, so one leak does not unlock everything.', '**Not personal**: no pet names, birthdays or keyboard patterns.']),
            CMP('Weak', ['Summer2024!', 'password123', 'Same password everywhere', 'Name + birth year'], 'Strong', ['Random passphrase of 4+ words', 'Generated 16+ character password', 'Unique per account', 'Stored in a password manager']),
            H('Password managers and passkeys'),
            T('A **password manager** generates and stores unique passwords, protected by one strong master password plus MFA. It also only autofills on the real domain — a quiet anti-phishing feature. **Passkeys** go further: they replace passwords with a key pair on your device that cannot be phished or reused.'),
            C('tip', 'Check if you were breached', 'Services like Have I Been Pwned let you check whether your email appeared in known breaches. If so, change that password and anywhere you reused it.'),
            C('defense', 'For organizations', 'Follow NIST SP 800-63B guidance: prefer length, check new passwords against breached lists, drop forced periodic changes unless compromise is suspected, and store passwords using slow salted hashes.')
          ],
          terms: [['Credential stuffing', 'Using leaked username/password pairs on other sites.'], ['Password spraying', 'Trying a few common passwords across many accounts.'], ['Passphrase', 'A password made of several random words.'], ['Password manager', 'Software that generates, stores and autofills unique passwords.'], ['Passkey', 'Phishing-resistant passwordless login based on public-key cryptography (FIDO2/WebAuthn).']],
          quiz: [
            ['Which is the strongest choice?', ['P@ssw0rd!', 'Summer2024', 'quartz-ladder-velvet-orbit', 'Your dog’s name + 1'], 2, 'Long random passphrases are both strong and memorable.'],
            ['Credential stuffing works because people…', ['Use MFA', 'Reuse passwords across sites', 'Use password managers', 'Use passkeys'], 1, 'A leak from one site unlocks others when passwords are reused.'],
            ['How does a password manager help against phishing?', ['It blocks emails', 'It will not autofill on a look-alike domain', 'It encrypts Wi-Fi', 'It deletes malware'], 1, 'Autofill is tied to the exact domain.'],
            ['Password spraying is…', ['Many passwords against one account', 'One or few common passwords against many accounts', 'Physical theft', 'Encrypting passwords'], 1, 'Spraying avoids lockouts by trying few guesses per account.'],
            ['Why are passkeys phishing-resistant?', ['They are longer', 'The private key never leaves the device and is bound to the real site', 'They expire daily', 'They are emailed to you'], 1, 'Passkeys use public-key crypto tied to the origin; there is nothing to type into a fake site.']
          ]
        },
        {
          id: 'b3-l2-mfa', title: 'Multi-Factor Authentication (MFA)', minutes: 8,
          obj: ['Name the three authentication factor types', 'Compare SMS, app, push and hardware-key MFA', 'Recognize MFA fatigue and SIM-swap attacks', 'Enable phishing-resistant MFA'],
          blocks: [
            T('**MFA** requires two or more different kinds of proof. Even if your password leaks, the attacker still needs the second factor.'),
            TB(['Factor type', 'Examples'], [['Something you know', 'Password, PIN'], ['Something you have', 'Phone app, hardware security key, smart card'], ['Something you are', 'Fingerprint, face scan']]),
            A('mfa-flow', 'The password alone is not enough — the login waits for approval from a second factor.'),
            H('Not all MFA is equal'),
            TB(['Method', 'Strength', 'Weakness'], [
              ['SMS codes', 'Better than nothing', 'SIM swapping, interception, phishing'],
              ['Authenticator app (TOTP)', 'Good', 'Codes can still be phished in real time'],
              ['Push approval', 'Good with number matching', 'MFA fatigue / push bombing'],
              ['Hardware key / passkey (FIDO2)', 'Best — phishing-resistant', 'Must keep a backup key']
            ]),
            H('Attacks against MFA'),
            L(['**MFA fatigue**: attacker spams push requests hoping you tap Approve to make it stop.', '**SIM swap**: attacker convinces your carrier to move your number to their SIM to receive SMS codes.', '**Adversary-in-the-middle phishing**: a fake site relays your password and code to the real site in real time and steals the session cookie.']),
            C('warning', 'Never approve a login you did not start', 'If you get an unexpected MFA prompt, deny it and change your password — someone already has it.'),
            C('defense', 'Best practice', 'Turn on MFA everywhere, starting with email (it resets everything else), banking, and cloud storage. Prefer passkeys or hardware keys, and save recovery codes offline.')
          ],
          terms: [['MFA', 'Multi-factor authentication: two or more different factor types.'], ['TOTP', 'Time-based One-Time Password generated by an authenticator app.'], ['FIDO2 / WebAuthn', 'Standards for phishing-resistant authentication with keys and passkeys.'], ['MFA fatigue', 'Spamming push prompts until a user approves.'], ['SIM swapping', 'Hijacking a phone number by transferring it to an attacker’s SIM.']],
          quiz: [
            ['A password plus a fingerprint uses which factors?', ['Know + have', 'Know + are', 'Have + have', 'Only know'], 1, 'Password = know; fingerprint = are.'],
            ['Which MFA method is most phishing-resistant?', ['SMS', 'Email codes', 'FIDO2 hardware key / passkey', 'Security questions'], 2, 'FIDO2 binds authentication to the real site origin.'],
            ['You get an MFA push you did not request. What should you do?', ['Approve it', 'Deny it and change your password', 'Ignore it forever', 'Post about it'], 1, 'Someone has your password; deny and change it.'],
            ['Which account should get MFA first?', ['A game forum', 'Your primary email', 'A newsletter', 'A weather app'], 1, 'Email is used to reset everything else.'],
            ['SIM swapping mainly defeats…', ['Hardware keys', 'SMS-based codes', 'Passkeys', 'Disk encryption'], 1, 'The attacker receives your SMS codes once they control your number.']
          ]
        },
        {
          id: 'b3-l3-phishing-social-engineering', title: 'Phishing & Social Engineering', minutes: 10,
          obj: ['Explain how phishing campaigns work end to end', 'Spot red flags in emails, texts and calls', 'Know the main social engineering techniques', 'Respond correctly when you click something suspicious'],
          blocks: [
            T('**Social engineering** attacks people instead of machines. It is often easier to trick someone into giving a password than to break encryption. **Phishing** is the most common form.'),
            A('phishing-flow', 'A fake email leads to a look-alike site that harvests credentials. Step through to see each warning sign.'),
            H('Flavors of phishing'),
            TB(['Type', 'Channel / target'], [['Phishing', 'Mass emails to many people'], ['Spear phishing', 'Tailored to one person or team using research'], ['Whaling', 'Targets executives'], ['Smishing', 'SMS / messaging apps'], ['Vishing', 'Phone calls, now often with AI-cloned voices'], ['Quishing', 'Malicious QR codes'], ['BEC', 'Business Email Compromise: fake CEO/vendor asks for payment']]),
            H('Red flags'),
            L(['Urgency or fear: "Your account will be closed in 1 hour"', 'Sender domain slightly off: `micros0ft-support.com`', 'Unexpected attachments (.zip, .html, .iso, macro documents)', 'Links whose real destination differs from the text — hover first', 'Requests to bypass normal process: gift cards, new bank details, secrecy', 'Generic greetings or unusual tone from a known contact']),
            H('Psychological levers'),
            L(['Authority (boss, police, IT)', 'Urgency and scarcity', 'Fear and curiosity', 'Helpfulness and reciprocity', 'Social proof ("everyone has done this")']),
            S([['Stop', 'Do not enter anything else.'], ['Disconnect if malware is suspected', 'Take the device off the network.'], ['Report', 'Use the Report Phishing button or tell IT/security immediately.'], ['Change passwords', 'From a known-good device, and check MFA settings.'], ['Watch accounts', 'Look for unusual logins, forwarding rules or payments.']]),
            C('defense', 'Verify out of band', 'If a message asks for money, credentials or changes, contact the person through a channel you already trust (known phone number, in person) — never the contact details in the message.'),
            C('info', 'AI makes phishing look better', 'Generative AI removes spelling mistakes and enables cloned voices. Rely on process checks and phishing-resistant MFA, not just on spotting typos. See the AI track for more.')
          ],
          terms: [['Phishing', 'Fraudulent messages tricking people into revealing data or running malware.'], ['Spear phishing', 'Targeted phishing using personal details.'], ['BEC', 'Business Email Compromise: fraud using real or spoofed business emails to redirect payments.'], ['Pretexting', 'Inventing a believable scenario to manipulate someone.'], ['Smishing / Vishing', 'Phishing via SMS / voice calls.'], ['Out-of-band verification', 'Confirming a request through a separate trusted channel.']],
          quiz: [
            ['An email from your "CEO" urgently asks you to buy gift cards. Best response?', ['Buy them quickly', 'Verify via a known phone number or in person', 'Reply asking if it is real', 'Forward to friends'], 1, 'Verify out of band; replying goes to the attacker.'],
            ['Spear phishing differs from phishing because it is…', ['Sent by SMS', 'Targeted and personalized', 'Always harmless', 'Only for executives'], 1, 'Spear phishing is tailored to specific people.'],
            ['Which is the biggest red flag?', ['Company logo present', 'Link text says bank.com but points to bank-secure-login.xyz', 'Email sent on Monday', 'Polite tone'], 1, 'Mismatched link destinations are classic phishing.'],
            ['You entered your password on a phishing page. First steps?', ['Ignore it', 'Change the password from a trusted device and report it', 'Delete the email only', 'Restart the router'], 1, 'Change credentials and report so the team can respond.'],
            ['Why are typos no longer a reliable phishing indicator?', ['Attackers now use AI to write fluent messages', 'Spell checkers block phishing', 'Phishing is extinct', 'Typos were never present'], 0, 'Generative AI produces polished text; focus on context and verification.']
          ]
        },
        {
          id: 'b3-l4-malware-types', title: 'Malware Types Explained', minutes: 10,
          obj: ['Differentiate virus, worm, trojan, ransomware, spyware and more', 'Explain how malware spreads', 'Know the signs of infection', 'Apply layered malware defenses'],
          blocks: [
            T('**Malware** (malicious software) is any program designed to harm, spy, steal or take control. Types are defined by *how they spread* and *what they do*.'),
            A('malware-types', 'Compare how a virus needs a host file, a worm spreads by itself, a trojan disguises itself, and ransomware locks files.'),
            TB(['Type', 'How it spreads / behaves'], [
              ['Virus', 'Attaches to legitimate files; spreads when the file is run'],
              ['Worm', 'Self-propagates across networks by exploiting vulnerabilities'],
              ['Trojan', 'Pretends to be useful software (cracked games, fake updates)'],
              ['Ransomware', 'Encrypts files and/or steals data, demands payment'],
              ['Spyware / Infostealer', 'Secretly collects passwords, cookies, crypto wallets'],
              ['Keylogger', 'Records keystrokes'],
              ['Rootkit', 'Hides deep in the OS to conceal itself and other malware'],
              ['Botnet agent', 'Turns the device into a remotely controlled "zombie"'],
              ['Adware', 'Floods you with ads, often bundled with free software'],
              ['Fileless malware', 'Lives in memory and abuses built-in tools like PowerShell']
            ]),
            H('Signs of infection'),
            L(['Sudden slowness, high CPU or fan noise', 'Unknown programs, browser extensions or toolbars', 'Security tools disabled unexpectedly', 'Friends receive messages you did not send', 'Files renamed with strange extensions and a ransom note']),
            H('Layered defenses'),
            L(['Keep OS, browser and apps patched', 'Use modern antivirus / EDR', 'Install software only from official stores and vendors', 'Avoid cracked software — a top infostealer source', 'Standard user accounts, not admin', 'Email attachment filtering and macro blocking', 'Offline backups for ransomware recovery']),
            C('warning', 'Infostealers are huge right now', 'Infostealers grab saved browser passwords and session cookies. Stolen cookies can bypass MFA, so a single infected personal laptop can lead to a corporate breach.'),
            C('info', 'Want to analyze malware?', 'Malware analysis is an expert skill done in isolated sandboxes. You will learn the concepts in the Expert level — never run suspicious files on your own computer.')
          ],
          terms: [['Malware', 'Software designed to cause harm or gain unauthorized access.'], ['Worm', 'Malware that spreads by itself across networks.'], ['Trojan', 'Malware disguised as legitimate software.'], ['Rootkit', 'Malware that hides itself deep in the system.'], ['Infostealer', 'Malware that steals credentials, cookies and wallets.'], ['EDR', 'Endpoint Detection and Response: monitors devices for malicious behavior.']],
          quiz: [
            ['Which malware spreads across networks without user action?', ['Trojan', 'Worm', 'Adware', 'Keylogger'], 1, 'Worms self-propagate.'],
            ['A "free cracked game" that secretly installs a backdoor is a…', ['Worm', 'Trojan', 'Rootkit', 'Firewall'], 1, 'Trojans disguise themselves as something useful.'],
            ['Why are stolen session cookies dangerous?', ['They slow the browser', 'They can let attackers bypass passwords and MFA', 'They contain viruses', 'They are harmless'], 1, 'A valid session cookie is already logged in.'],
            ['Best defense to RECOVER from ransomware?', ['Paying', 'Tested offline backups', 'Turning the screen off', 'Renaming files'], 1, 'Offline, tested backups let you restore without paying.'],
            ['Fileless malware often abuses…', ['Printer drivers only', 'Built-in tools like PowerShell', 'USB cables', 'Screen savers'], 1, 'Living-off-the-land techniques use trusted built-in tools.']
          ]
        },
        {
          id: 'b3-l5-safe-browsing-wifi', title: 'Safe Browsing & Wi‑Fi Security', minutes: 8,
          obj: ['Browse safely and judge links and downloads', 'Understand risks of public Wi-Fi', 'Secure your home router and Wi-Fi', 'Manage browser extensions and permissions'],
          blocks: [
            H('Safer browsing habits'),
            L(['Keep the browser auto-updated', 'Check the domain, not just the padlock', 'Type important addresses or use bookmarks instead of clicking links', 'Download software only from official sources', 'Review extensions: remove ones you do not use — extensions can read every page', 'Block pop-up notification requests from unknown sites', 'Ignore "your computer is infected" pop-ups — these are scams']),
            H('Public Wi‑Fi'),
            T('On open networks, attackers can create an **evil twin** hotspot with the same name, or watch unencrypted traffic. HTTPS protects most web traffic today, but DNS leaks, outdated apps and captive portals still carry risk.'),
            A('vpn-tunnel', 'A VPN wraps your traffic in an encrypted tunnel across the untrusted network.'),
            CMP('Risky', ['Joining any "Free_Airport_WiFi"', 'Logging into banking on unknown networks', 'Auto-join open networks enabled', 'File sharing on'], 'Safer', ['Use your phone hotspot', 'Use a reputable VPN on untrusted networks', 'Forget networks after use', 'Firewall on, sharing off']),
            H('Securing home Wi‑Fi'),
            S([['Change router admin password', 'Default credentials are public.'], ['Use WPA3 (or WPA2-AES)', 'Never WEP or open networks.'], ['Strong Wi-Fi passphrase', 'Long and unique.'], ['Update firmware', 'Enable auto-updates if available.'], ['Disable WPS and remote admin', 'Common attack paths.'], ['Guest network for IoT', 'Keep smart devices away from laptops.']]),
            C('tip', 'Think before scanning QR codes', 'A QR code is just a hidden link. Check the URL preview before opening it, especially on parking meters and posters.')
          ],
          terms: [['Evil twin', 'A fake Wi-Fi hotspot mimicking a legitimate one.'], ['WPA3', 'Current Wi-Fi security standard with stronger protections.'], ['VPN', 'Virtual Private Network: encrypted tunnel for your traffic.'], ['Browser extension', 'Add-on that can access page content; a privacy and security risk if malicious.'], ['WPS', 'Wi-Fi Protected Setup: convenience feature with known weaknesses.']],
          quiz: [
            ['An evil twin is…', ['A backup router', 'A fake hotspot imitating a real one', 'A strong password', 'A type of antivirus'], 1, 'Attackers clone network names to lure victims.'],
            ['Which Wi‑Fi security setting is best?', ['WEP', 'Open', 'WPA3', 'WPS only'], 2, 'WPA3 is the current standard.'],
            ['A pop-up says your PC is infected and to call a number. It is most likely…', ['Microsoft support', 'A tech support scam', 'Your antivirus', 'Your ISP'], 1, 'Legitimate vendors do not cold-alert via browser pop-ups with phone numbers.'],
            ['Why should you remove unused browser extensions?', ['They use colors', 'They can read and change pages you visit', 'They are illegal', 'They block HTTPS'], 1, 'Extensions are powerful and can be sold or hijacked.'],
            ['Safest option for sensitive tasks while traveling?', ['Open café Wi-Fi', 'Your phone hotspot or a reputable VPN', 'Any network with a nice name', 'Bluetooth'], 1, 'Use a network you control or an encrypted tunnel.']
          ]
        },
        {
          id: 'b3-l6-device-phone-security', title: 'Device & Phone Security', minutes: 9,
          obj: ['Secure laptops and phones with locks, encryption and updates', 'Manage app permissions', 'Handle lost or stolen devices', 'Understand IoT risks'],
          blocks: [
            T('Your phone holds your email, banking, photos and MFA. Protecting the device protects everything else.'),
            H('Baseline checklist'),
            L(['Strong screen lock (6+ digit PIN or passphrase) plus biometrics', 'Automatic OS and app updates', 'Full-disk encryption (on by default on modern iPhone/Android; turn on FileVault/BitLocker on computers)', 'Find My / Find My Device enabled with remote wipe', 'Apps only from official stores', 'Review app permissions: location, microphone, camera, contacts, accessibility', 'Lock screen notifications hidden for sensitive apps']),
            TB(['Permission', 'Why to be careful'], [['Accessibility (Android)', 'Can read the screen and tap for you — abused by banking trojans'], ['Device admin / profiles', 'Can control or monitor the device'], ['SMS access', 'Can read one-time codes'], ['Location "always"', 'Constant tracking'], ['Microphone/camera', 'Surveillance']]),
            H('Lost or stolen device'),
            S([['Locate', 'Use Find My / Find My Device.'], ['Lock and display message', 'Mark as lost.'], ['Wipe if needed', 'Remote erase protects your data.'], ['Revoke sessions', 'Sign out of email and cloud accounts from another device; change passwords.'], ['Call your carrier', 'Prevent SIM misuse.']]),
            H('Smart (IoT) devices'),
            T('Cameras, doorbells, TVs and plugs often ship with weak defaults and stop getting updates. Botnets like Mirai built huge armies from IoT devices with default passwords.'),
            C('defense', 'IoT hygiene', 'Change defaults, update firmware, put IoT on a separate guest network, and disable features you do not use (remote access, UPnP).'),
            C('tip', 'Sideloading', 'Installing apps from outside the official store (APK files from random sites) is a top cause of Android malware. Stick to trusted stores unless you know exactly what you are installing.')
          ],
          terms: [['Remote wipe', 'Erasing a lost device’s data over the internet.'], ['Sideloading', 'Installing apps outside the official store.'], ['IoT', 'Internet of Things: connected everyday devices.'], ['Botnet', 'A network of hijacked devices controlled by an attacker.'], ['App permissions', 'Access rights an app requests to device features and data.']],
          quiz: [
            ['Which Android permission is especially abused by banking trojans?', ['Flashlight', 'Accessibility service', 'Vibration', 'Wallpaper'], 1, 'Accessibility can read the screen and perform taps.'],
            ['First step after losing your phone?', ['Buy a new one', 'Locate and lock it remotely', 'Post on social media', 'Wait a week'], 1, 'Locate and lock, then wipe if needed.'],
            ['Mirai botnet mainly spread through…', ['Phishing', 'IoT devices with default passwords', 'USB drives', 'Fake apps'], 1, 'Default credentials on IoT devices.'],
            ['Why put IoT devices on a guest network?', ['Faster streaming', 'To isolate them from your computers', 'Required by law', 'It saves power'], 1, 'Segmentation limits what a compromised device can reach.'],
            ['Sideloading APKs from random websites is risky because…', ['They are always bigger', 'They bypass store security checks and are a common malware source', 'They cannot run', 'They require root'], 1, 'Official stores scan apps; random sites do not.']
          ]
        },
        {
          id: 'b3-l7-backups-ransomware', title: 'Backups & Ransomware Resilience', minutes: 8,
          obj: ['Apply the 3-2-1(-1-0) backup rule', 'Explain how ransomware operates', 'Design backups that survive ransomware', 'Understand why testing restores is essential'],
          blocks: [
            T('Backups are your last line of defense against ransomware, hardware failure, theft and mistakes. But a backup you have never restored is just a hope.'),
            A('ransomware-lifecycle', 'Ransomware enters, spreads, steals and encrypts data, then extorts — and good backups break the cycle.'),
            H('The 3-2-1-1-0 rule'),
            TB(['Number', 'Meaning'], [['3', 'Three copies of your data'], ['2', 'On two different types of storage'], ['1', 'One copy off-site (or in the cloud)'], ['1', 'One copy offline or immutable (cannot be changed or deleted)'], ['0', 'Zero errors when you test restores']]),
            H('Why ransomware targets backups'),
            T('Modern ransomware operators first look for backup servers and delete or encrypt them, because it forces victims to pay. That is why at least one copy must be **offline** or **immutable** and backup systems need separate credentials with MFA.'),
            CMP('Weak backup', ['USB drive always plugged in', 'Same admin password as domain', 'Never tested', 'Only sync (deletions sync too)'], 'Resilient backup', ['Offline/immutable copy', 'Separate credentials + MFA', 'Regular restore tests', 'Versioned with retention']),
            C('warning', 'Sync is not backup', 'Cloud sync (like a shared folder) copies encryption and deletion instantly. Make sure your service keeps version history or use a real backup tool.'),
            C('info', 'Should victims pay?', 'Law enforcement agencies generally advise against paying: it funds crime, does not guarantee decryption, and stolen data may still be leaked. Some jurisdictions restrict payments. Report incidents to authorities.')
          ],
          terms: [['Backup', 'A copy of data kept for recovery.'], ['Immutable backup', 'A backup that cannot be altered or deleted for a set period.'], ['RPO', 'Recovery Point Objective: how much data loss is acceptable.'], ['RTO', 'Recovery Time Objective: how quickly service must be restored.'], ['Double extortion', 'Ransomware that encrypts and also threatens to leak stolen data.']],
          quiz: [
            ['In 3-2-1, the "1" means…', ['One password', 'One copy off-site', 'One antivirus', 'One day of retention'], 1, 'One copy stored off-site protects against local disasters.'],
            ['Why must at least one backup be offline or immutable?', ['It is cheaper', 'Ransomware tries to destroy reachable backups', 'Laws require tape', 'It is faster'], 1, 'Attackers target backups to force payment.'],
            ['Is cloud file sync alone a backup?', ['Yes, always', 'No — deletions and encryption can sync too', 'Only on Mondays', 'Only for photos'], 1, 'Without versioning, sync replicates damage.'],
            ['What does "0" in 3-2-1-1-0 refer to?', ['Zero cost', 'Zero errors in restore tests', 'Zero copies', 'Zero days'], 1, 'Verified, tested restores.'],
            ['RTO measures…', ['Acceptable data loss', 'How fast service must be restored', 'Encryption strength', 'Number of backups'], 1, 'Recovery Time Objective = downtime tolerance.']
          ]
        },
        {
          id: 'b3-l8-privacy-basics', title: 'Privacy Basics & Your Digital Footprint', minutes: 8,
          obj: ['Distinguish privacy from security', 'Understand how personal data is collected and used', 'Reduce your digital footprint', 'Know your basic rights under privacy laws'],
          blocks: [
            T('**Security** protects data from unauthorized access. **Privacy** is about *who should* have your data and what they may do with it. You can have security without privacy (a company securely storing everything about you).'),
            H('How data is collected'),
            L(['Cookies and trackers across websites', 'Mobile app SDKs sharing location and device IDs', 'Data brokers combining public records and purchases', 'Social media posts and photo metadata (EXIF location)', 'Loyalty cards and smart devices']),
            H('Why attackers love your footprint'),
            T('Public information fuels **OSINT** (open-source intelligence): your pet’s name, birthday, employer and family names help attackers guess security answers and craft convincing spear-phishing.'),
            S([['Audit', 'Search your name; review what is public on social profiles.'], ['Lock down', 'Set accounts to private; limit who sees friends lists and birthdays.'], ['Minimize', 'Share less; delete old accounts.'], ['Block trackers', 'Use privacy-respecting browsers or tracker-blocking extensions.'], ['Opt out', 'Request removal from data brokers where available.'], ['Fake answers', 'Use random answers for security questions and store them in your password manager.']]),
            TB(['Law', 'Region', 'Key idea'], [['GDPR', 'EU/EEA', 'Rights to access, correct, delete; strict rules on processing'], ['CCPA/CPRA', 'California', 'Right to know, delete and opt out of sale/sharing'], ['DPDP Act', 'India', 'Consent-based processing and data principal rights']]),
            C('tip', 'Strip photo metadata', 'Photos can contain GPS coordinates. Most phones let you remove location before sharing.')
          ],
          terms: [['Privacy', 'Individuals’ control over how their personal data is collected and used.'], ['PII', 'Personally Identifiable Information: data that can identify a person.'], ['OSINT', 'Intelligence gathered from publicly available sources.'], ['Data broker', 'Company that collects and sells personal data.'], ['GDPR', 'EU General Data Protection Regulation.']],
          quiz: [
            ['Privacy differs from security because privacy focuses on…', ['Firewalls', 'Who should have your data and how it is used', 'Encryption speed', 'Malware'], 1, 'Privacy is about appropriate use and control of personal data.'],
            ['Why should security question answers be random?', ['They are shorter', 'Real answers can often be found via OSINT', 'Banks require it', 'They are encrypted'], 1, 'Mother’s maiden name or pet names are often public.'],
            ['EXIF data in photos may reveal…', ['Your password', 'GPS location', 'Bank PIN', 'Nothing'], 1, 'Photos can include location metadata.'],
            ['GDPR gives individuals the right to…', ['Hack companies', 'Access and request deletion of their data', 'Free internet', 'Free software'], 1, 'Access, rectification, erasure and more.']
          ]
        }
      ]
    },
    {
      id: 'b4-first-tools', title: 'Your First Security Skills', summary: 'The command line and the ethics and lab setup every learner needs.',
      lessons: [
        {
          id: 'b4-l1-linux-command-line', title: 'Linux & the Command Line for Security', minutes: 12,
          obj: ['Navigate the Linux filesystem', 'Read and understand file permissions', 'Use core commands to inspect files, processes and network', 'Understand why security tools run on Linux'],
          blocks: [
            T('Most servers, cloud workloads and security tools run on **Linux**. Being comfortable in the terminal is a core skill. macOS has a similar Unix terminal, so most commands work there too.'),
            H('Navigation & files'),
            K('bash', 'pwd                 # where am I?\nls -la              # list files including hidden ones, with permissions\ncd /var/log         # change directory\ncat file.txt        # print a file\nless /var/log/syslog # page through a large file\ngrep "Failed" auth.log   # search for text\nfind / -name "*.conf" 2>/dev/null  # find files'),
            H('Permissions'),
            K('text', '-rwxr-x---  1 alice devs  4096  app.sh\n │└┬┘└┬┘└┬┘\n │ │  │  └── others: no access\n │ │  └───── group (devs): read + execute\n │ └──────── owner (alice): read, write, execute\n └────────── file type (- file, d directory)'),
            T('`r`=read (4), `w`=write (2), `x`=execute (1). So `chmod 750 app.sh` gives owner 7 (rwx), group 5 (r-x), others 0. `sudo` runs a command as root — use it carefully.'),
            K('bash', 'chmod 600 ~/.ssh/id_ed25519   # private key: owner read/write only\nchown alice:devs report.txt  # change owner and group\nsudo apt update && sudo apt upgrade   # patch Debian/Ubuntu'),
            H('Inspecting the system'),
            TB(['Command', 'What it shows'], [['whoami / id', 'Current user and groups'], ['ps aux / top', 'Running processes'], ['ss -tulpn', 'Listening ports and owning processes'], ['journalctl / /var/log', 'System logs'], ['last / lastlog', 'Login history'], ['sha256sum file', 'File hash to verify integrity']]),
            C('defense', 'Security habits', 'Never `chmod 777` to "fix" an error, protect SSH keys with `600`, verify downloads with `sha256sum`, and avoid running everything as root.'),
            C('tip', 'Practice safely', 'Install a Linux VM (UTM on Apple Silicon Macs, VirtualBox elsewhere) or use free beginner rooms on TryHackMe and OverTheWire Bandit to build command-line muscle memory.')
          ],
          terms: [['Shell', 'Command-line interpreter such as bash or zsh.'], ['sudo', 'Run a command with elevated (root) privileges.'], ['chmod', 'Change file permissions.'], ['File permissions', 'Read/write/execute rights for owner, group and others.'], ['Hash (sha256sum)', 'Fingerprint of a file used to verify integrity.']],
          quiz: [
            ['What does `chmod 600 key` do?', ['Everyone can read', 'Owner read/write only', 'Delete the file', 'Make it executable for all'], 1, '6 = rw for owner, 0 for group and others.'],
            ['Which command lists listening ports with processes?', ['ls -la', 'ss -tulpn', 'pwd', 'cat'], 1, 'ss (or netstat) shows sockets and listening services.'],
            ['Why is `chmod 777` dangerous?', ['It deletes files', 'Anyone can read, modify and execute the file', 'It encrypts files', 'It is slow'], 1, 'World-writable files can be tampered with by any user.'],
            ['What does `sudo` do?', ['Shuts down', 'Runs a command as root (elevated)', 'Opens a browser', 'Creates a user'], 1, 'sudo elevates privileges for one command.'],
            ['How can you verify a downloaded file was not tampered with?', ['Rename it', 'Compare its SHA-256 hash with the publisher’s', 'Open it', 'Zip it'], 1, 'Matching hashes confirm integrity.']
          ]
        },
        {
          id: 'b4-l2-ethics-labs', title: 'Ethics, Law & Building a Home Lab', minutes: 9,
          obj: ['Understand the legal boundaries of security testing', 'Explain responsible disclosure and bug bounties', 'Set up a safe, isolated practice lab', 'Choose legal training platforms'],
          blocks: [
            T('Security skills are powerful. The same knowledge that protects can harm. The difference between a security professional and a criminal is **authorization**.'),
            ETHICS,
            H('The law'),
            T('Most countries have computer misuse laws (e.g. the US Computer Fraud and Abuse Act, the UK Computer Misuse Act, India’s IT Act). Scanning, logging in or exploiting systems without permission can be a crime — even "just to look" or "to help".'),
            H('Doing it right'),
            S([['Written permission', 'A signed scope/rules of engagement listing targets, dates, techniques and contacts.'], ['Stay in scope', 'Never touch systems not listed.'], ['Minimize harm', 'Avoid data destruction, service disruption and accessing personal data beyond what is needed.'], ['Report responsibly', 'Give findings privately to the owner with time to fix.'], ['Protect findings', 'Treat reports and data as confidential.']]),
            H('Responsible disclosure & bug bounties'),
            T('Found a bug by accident? Look for the organization’s `security.txt` file or vulnerability disclosure policy. **Bug bounty** platforms (HackerOne, Bugcrowd, Intigriti) let you legally test in-scope programs and get rewarded.'),
            H('Build a home lab'),
            L(['A virtual machine host: UTM (Apple Silicon), VirtualBox or VMware', 'An attacker VM (e.g. Kali Linux) and deliberately vulnerable targets (Metasploitable, OWASP Juice Shop, DVWA)', 'An **isolated host-only network** so vulnerable machines are never exposed to the internet', 'Snapshots so you can reset after experiments']),
            TB(['Platform', 'Good for'], [['TryHackMe', 'Guided beginner paths'], ['Hack The Box', 'Realistic machines and Academy courses'], ['PortSwigger Web Security Academy', 'Free web security labs'], ['OWASP Juice Shop', 'Modern vulnerable web app to run locally'], ['OverTheWire', 'Linux and wargames'], ['picoCTF / CTFtime', 'Capture-the-flag competitions']])
          ],
          terms: [['Authorization', 'Explicit permission from the system owner to test.'], ['Rules of engagement', 'Agreed scope, methods and limits of a security test.'], ['Responsible disclosure', 'Privately reporting a vulnerability to the owner before publicizing it.'], ['Bug bounty', 'Program that rewards researchers for reporting vulnerabilities in scope.'], ['Home lab', 'Isolated personal environment for safe practice.'], ['CTF', 'Capture The Flag: security competition with challenges.']],
          quiz: [
            ['What separates ethical hacking from crime?', ['Using Kali Linux', 'Explicit authorization from the owner', 'Hacking at night', 'Using a VPN'], 1, 'Authorization is the key legal and ethical line.'],
            ['You find a bug on a company site by accident. Best action?', ['Post it on social media', 'Report it privately via their disclosure policy', 'Exploit it to prove it', 'Sell it'], 1, 'Responsible disclosure gives the owner time to fix.'],
            ['Why use a host-only network in your lab?', ['Faster internet', 'Keeps vulnerable machines isolated from the internet', 'Required by Kali', 'It is free'], 1, 'Isolation prevents exposing deliberately vulnerable systems.'],
            ['Which is a legal place to practice web hacking?', ['Your school’s website', 'PortSwigger Web Security Academy', 'A random online shop', 'A government portal'], 1, 'Purpose-built labs are legal practice environments.'],
            ['What is security.txt?', ['A virus', 'A file telling researchers how to report vulnerabilities', 'A password file', 'A firewall rule'], 1, 'It is a standard file listing security contacts and policies.']
          ]
        }
      ]
    }
  ]
};
