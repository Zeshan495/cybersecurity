const { H, T, L, C, A, K, TB, S, CMP, ETHICS } = require('./h');

module.exports = {
  id: 'advanced', title: 'Advanced', color: '#f472b6', icon: 'bug',
  description: 'Web and API security with the OWASP Top 10, memory corruption, penetration testing methodology, cloud, containers, mobile and wireless security.',
  modules: [
    {
      id: 'a1-web-security', title: 'Web Application Security', summary: 'OWASP Top 10 (2025) with vulnerable-vs-secure code for each major class.',
      lessons: [
        {
          id: 'a1-l1-owasp-top10', title: 'Web Security Fundamentals & the OWASP Top 10', minutes: 11,
          obj: ['Explain the web security model (same-origin policy, trust boundaries)', 'List the OWASP Top 10:2025 categories', 'Describe what changed from the 2021 list', 'Adopt a "never trust input" mindset'],
          blocks: [
            T('Web applications are the front door of most organizations. **OWASP** (Open Worldwide Application Security Project) publishes the **Top 10**, a consensus list of the most critical web application risks, based on data from hundreds of thousands of applications.'),
            H('OWASP Top 10:2025'),
            TB(['#', 'Category', 'In short'], [
              ['A01', 'Broken Access Control', 'Users can act outside their permissions (now includes SSRF)'],
              ['A02', 'Security Misconfiguration', 'Defaults, verbose errors, open storage, missing hardening'],
              ['A03', 'Software Supply Chain Failures', 'Vulnerable or malicious dependencies, build and distribution compromise'],
              ['A04', 'Cryptographic Failures', 'Weak or missing encryption, bad key handling'],
              ['A05', 'Injection', 'SQL, OS command, XSS and other interpreter injection'],
              ['A06', 'Insecure Design', 'Missing security thinking at design time'],
              ['A07', 'Authentication Failures', 'Weak login, session and credential handling'],
              ['A08', 'Software or Data Integrity Failures', 'Untrusted updates, insecure deserialization'],
              ['A09', 'Security Logging & Alerting Failures', 'Attacks not recorded or not acted on'],
              ['A10', 'Mishandling of Exceptional Conditions', 'Errors that fail open, leak data or crash unsafely']
            ]),
            C('info', 'What changed since 2021', 'Supply chain risk grew into its own category at #3, SSRF was folded into Broken Access Control, and a new category for mishandling exceptional conditions was added. Broken Access Control remains #1.'),
            H('Core web security ideas'),
            L(['**Trust boundary**: anything from the browser (forms, headers, cookies, JSON) is attacker-controlled', '**Same-origin policy**: scripts from one origin cannot read another origin’s data', '**Server-side enforcement**: client-side checks are for usability only', '**Defense in depth**: validation + encoding + least privilege + monitoring']),
            CMP('Insecure mindset', ['"Nobody will change that hidden field"', 'Validation only in JavaScript', 'Detailed stack traces in production', 'Admin panel hidden by obscure URL'], 'Secure mindset', ['All input is untrusted', 'Server validates and authorizes every request', 'Generic errors to users, detailed logs internally', 'Admin protected by authentication + authorization']),
            ETHICS
          ],
          terms: [['OWASP', 'Open Worldwide Application Security Project, a nonprofit for software security.'], ['OWASP Top 10', 'Awareness list of the most critical web app risks.'], ['Trust boundary', 'Point where data passes between different trust levels.'], ['Same-origin policy', 'Browser rule isolating content from different origins.'], ['Insecure design', 'Flaws from missing security requirements or threat modeling.']],
          quiz: [
            ['Which category is #1 in the OWASP Top 10:2025?', ['Injection', 'Broken Access Control', 'Cryptographic Failures', 'SSRF'], 1, 'Broken Access Control stays at A01.'],
            ['Which new category appears at A03 in 2025?', ['Software Supply Chain Failures', 'XSS', 'Insecure Design', 'SSRF'], 0, 'Supply chain risk was expanded and elevated.'],
            ['Where must security checks be enforced?', ['Only in the browser', 'On the server', 'In CSS', 'In the URL'], 1, 'Clients can be fully controlled by attackers.'],
            ['In the 2025 list, SSRF is part of…', ['Injection', 'Broken Access Control', 'Logging Failures', 'It was removed entirely'], 1, 'SSRF merged into A01.'],
            ['Hidden form fields can be…', ['Trusted', 'Modified by any user', 'Encrypted automatically', 'Only read by servers'], 1, 'Everything sent from the client is attacker-controlled.']
          ]
        },
        {
          id: 'a1-l2-sql-injection', title: 'Injection: SQL, Command & More', minutes: 12,
          obj: ['Explain why injection happens (mixing code and data)', 'Compare vulnerable string-concatenated queries with parameterized queries', 'Recognize OS command and NoSQL injection patterns', 'Apply layered defenses'],
          blocks: [
            T('**Injection** happens when untrusted data is sent to an interpreter (SQL engine, shell, LDAP, template engine) as part of a command. The interpreter cannot tell where your code ends and the user’s data begins.'),
            A('sql-injection', 'Unsafe input becomes part of the SQL command; with a parameterized query, the same input is treated purely as data.'),
            H('SQL injection: vulnerable vs secure'),
            K('python', '# VULNERABLE: user input concatenated into SQL\nquery = "SELECT * FROM users WHERE email = \'" + email + "\'"\ncursor.execute(query)\n\n# SECURE: parameterized query (placeholders)\ncursor.execute("SELECT * FROM users WHERE email = %s", (email,))'),
            K('js', '// VULNERABLE (Node.js)\ndb.query(`SELECT * FROM orders WHERE id = ${req.params.id}`);\n\n// SECURE\ndb.query("SELECT * FROM orders WHERE id = ?", [req.params.id]);'),
            T('With parameterization, the database compiles the query structure first and binds the input as a value, so special characters cannot change the logic.'),
            H('Impact'),
            L(['Reading data you should not see (entire user tables)', 'Bypassing login checks', 'Modifying or deleting data', 'In some configurations, running commands on the database server']),
            H('Command injection'),
            K('python', '# VULNERABLE: shell=True with user input\nsubprocess.run("ping -c 1 " + host, shell=True)\n\n# SECURE: no shell, argument list, plus allow-list validation\nimport ipaddress, subprocess\nipaddress.ip_address(host)              # raises if not a valid IP\nsubprocess.run(["ping", "-c", "1", host], shell=False, timeout=5)'),
            TB(['Defense layer', 'Why'], [['Parameterized queries / ORM', 'Primary fix — separates code and data'], ['Allow-list input validation', 'Rejects unexpected formats early'], ['Least-privilege DB accounts', 'Limits damage if injection happens'], ['Avoid shells and eval()', 'Removes interpreters from the path'], ['WAF', 'Extra layer, never the only fix'], ['SAST/DAST in CI', 'Finds injection before release']]),
            C('warning', 'Escaping is not enough', 'Hand-written escaping and blocklists ("remove quotes") are routinely bypassed. Use parameterization.'),
            C('tip', 'Practice legally', 'PortSwigger Web Security Academy has free SQL injection labs designed for learning.')
          ],
          terms: [['Injection', 'Untrusted data interpreted as code or commands.'], ['SQL injection', 'Manipulating database queries through unsanitized input.'], ['Parameterized query', 'Query with placeholders where input is bound as data.'], ['ORM', 'Object-Relational Mapper that builds queries safely by default.'], ['Command injection', 'Input executed by an OS shell.'], ['Allow-list', 'Accept only known-good values.']],
          quiz: [
            ['Root cause of injection?', ['Slow servers', 'Mixing untrusted data into commands without separation', 'Using HTTPS', 'Long passwords'], 1, 'Interpreters cannot distinguish code from data.'],
            ['Best primary defense against SQL injection?', ['Hiding error messages', 'Parameterized queries', 'Blocklisting quotes', 'Using GET instead of POST'], 1, 'Placeholders bind input as data.'],
            ['Why use a least-privilege database account?', ['Faster queries', 'Limits damage if injection occurs', 'Required by SQL', 'Stops phishing'], 1, 'Defense in depth.'],
            ['Safer way to run a system command with user input in Python?', ['shell=True with concatenation', 'Argument list with shell=False plus validation', 'eval()', 'os.system()'], 1, 'No shell interpretation of input.'],
            ['A WAF should be seen as…', ['The only fix needed', 'An additional layer, not a replacement for secure code', 'Useless', 'A database'], 1, 'WAFs can be bypassed.']
          ]
        },
        {
          id: 'a1-l3-xss', title: 'Cross-Site Scripting (XSS)', minutes: 11,
          obj: ['Explain reflected, stored and DOM-based XSS', 'Understand impact on users and sessions', 'Apply context-aware output encoding and safe DOM APIs', 'Use Content Security Policy as defense in depth'],
          blocks: [
            T('**XSS** lets an attacker run their JavaScript in another user’s browser, inside a trusted site. It is a form of injection where the "interpreter" is the victim’s browser.'),
            A('xss-attack', 'Unencoded user content becomes executable script in the victim’s browser; output encoding and CSP keep it as harmless text.'),
            TB(['Type', 'Where the payload lives'], [['Reflected', 'In the request (e.g. URL parameter) and reflected in the response'], ['Stored', 'Saved on the server (comments, profiles) and shown to many users'], ['DOM-based', 'Client-side JavaScript writes untrusted data into the page unsafely']]),
            H('Impact'),
            L(['Act as the victim within the site (change email, make purchases)', 'Steal data shown on the page', 'Show fake login forms inside the real site', 'Steal session tokens not protected by HttpOnly']),
            H('Vulnerable vs secure'),
            K('js', '// VULNERABLE: untrusted data inserted as HTML\ncomment.innerHTML = userInput;\n\n// SECURE: insert as text\ncomment.textContent = userInput;\n\n// If you truly need rich HTML, sanitize with a vetted library\ncomment.innerHTML = DOMPurify.sanitize(userInput);'),
            K('text', '<!-- Server templates: rely on auto-escaping -->\n<p>{{ username }}</p>           <!-- escaped by default (Jinja2, React JSX, etc.) -->\n<p>{{ username | safe }}</p>    <!-- DANGEROUS: turns escaping off -->'),
            C('defense', 'Content Security Policy', 'A strict CSP such as `script-src \'self\' \'nonce-…\'; object-src \'none\'; base-uri \'none\'` blocks inline scripts that the developer did not explicitly allow. Combine with HttpOnly cookies and Trusted Types.'),
            CMP('Risky patterns', ['innerHTML, document.write with user data', 'dangerouslySetInnerHTML in React', 'Disabling template auto-escaping', 'Building URLs with javascript: schemes'], 'Safe patterns', ['textContent / framework escaping', 'Context-aware encoding (HTML, attribute, JS, URL)', 'Sanitizer for rich text', 'Strict CSP + Trusted Types'])
          ],
          terms: [['XSS', 'Cross-Site Scripting: injecting scripts into pages viewed by others.'], ['Stored XSS', 'Malicious script saved on the server and served to users.'], ['DOM XSS', 'XSS caused by unsafe client-side JavaScript.'], ['Output encoding', 'Converting special characters so they display as text.'], ['CSP', 'Content Security Policy restricting which scripts can run.'], ['Trusted Types', 'Browser API forcing safe handling of DOM injection sinks.']],
          quiz: [
            ['Which XSS type affects every visitor of a comment page?', ['Reflected', 'Stored', 'DOM-based', 'Blind SQL'], 1, 'Stored XSS persists on the server.'],
            ['Safest way to display user text in the DOM?', ['innerHTML', 'textContent', 'eval()', 'document.write'], 1, 'textContent never parses HTML.'],
            ['What does CSP mainly do against XSS?', ['Encrypts cookies', 'Restricts which scripts are allowed to execute', 'Hashes passwords', 'Blocks DDoS'], 1, 'It is a defense-in-depth layer.'],
            ['HttpOnly cookies help because…', ['They stop all XSS', 'JavaScript (including injected scripts) cannot read them', 'They are encrypted', 'They expire faster'], 1, 'Reduces session theft impact.'],
            ['In React, which is risky?', ['Rendering {name} in JSX', 'dangerouslySetInnerHTML with user input', 'Using state', 'Using props'], 1, 'It bypasses React’s escaping.']
          ]
        },
        {
          id: 'a1-l4-csrf', title: 'Cross-Site Request Forgery (CSRF) & Clickjacking', minutes: 9,
          obj: ['Explain how CSRF abuses automatic cookie sending', 'Apply CSRF tokens and SameSite cookies', 'Understand clickjacking and frame protections', 'Know when CSRF does not apply (token-based APIs)'],
          blocks: [
            T('In **CSRF**, a malicious site makes your browser send a request to a site where you are logged in. Because the browser automatically attaches your cookies, the target site thinks *you* made the request.'),
            A('csrf-attack', 'A forged request rides the victim’s session; a CSRF token or SameSite cookie stops it.'),
            S([['Victim logs in', 'Bank sets a session cookie.'], ['Victim visits attacker page', 'In another tab, perhaps via a link.'], ['Hidden form auto-submits', 'It targets the bank’s "transfer" endpoint.'], ['Browser attaches cookie', 'Bank sees a valid session and processes the request — unless defended.']]),
            K('text','<!-- SECURE: server-generated per-session token in forms -->\n<form method="POST" action="/transfer">\n  <input type="hidden" name="csrf_token" value="{{ csrf_token }}">\n  ...\n</form>'),
            K('http', 'Set-Cookie: session=abc123; Secure; HttpOnly; SameSite=Lax'),
            TB(['Defense', 'How it helps'], [['Synchronizer / double-submit token', 'Attacker cannot read or guess the token'], ['SameSite=Lax/Strict cookies', 'Browser does not send the cookie on cross-site POSTs'], ['Re-authentication for critical actions', 'Password/MFA before transfers'], ['Check Origin/Referer headers', 'Reject cross-origin state changes'], ['Never change state with GET', 'GET should be safe and idempotent']]),
            H('Clickjacking'),
            T('The attacker loads your site in an invisible frame and tricks the user into clicking buttons. Defend with `Content-Security-Policy: frame-ancestors \'self\'` (or `X-Frame-Options: DENY`).'),
            C('info', 'APIs with bearer tokens', 'If an API authenticates with an `Authorization: Bearer` header the browser does not attach automatically, classic CSRF does not apply — but you must protect the token from XSS.')
          ],
          terms: [['CSRF', 'Cross-Site Request Forgery: forcing a logged-in browser to send unwanted requests.'], ['CSRF token', 'Unpredictable value required in state-changing requests.'], ['SameSite', 'Cookie attribute controlling cross-site sending.'], ['Clickjacking', 'Tricking users into clicking hidden framed content.'], ['frame-ancestors', 'CSP directive controlling who may frame a page.']],
          quiz: [
            ['CSRF works because…', ['Browsers automatically send cookies with requests to the site', 'Passwords are weak', 'HTTPS is broken', 'JavaScript is disabled'], 0, 'Ambient credentials ride along.'],
            ['Which cookie attribute helps prevent CSRF?', ['HttpOnly', 'SameSite', 'Path', 'Domain'], 1, 'SameSite limits cross-site sending.'],
            ['Why must state-changing actions not use GET?', ['GET is slow', 'GET requests are easily triggered by links/images and should be safe', 'GET is encrypted', 'Browsers block GET'], 1, 'Keep GET side-effect free.'],
            ['Best protection against clickjacking?', ['CSP frame-ancestors / X-Frame-Options', 'Long passwords', 'Rate limiting', 'Antivirus'], 0, 'Prevents your pages being framed by others.'],
            ['An attacker cannot forge a valid CSRF token because…', ['It is unpredictable and tied to the user’s session', 'It is public', 'It is in the URL', 'It never changes'], 0, 'Same-origin policy prevents reading it.']
          ]
        },
        {
          id: 'a1-l5-access-control-auth', title: 'Broken Access Control & Authentication Failures', minutes: 12,
          obj: ['Recognize IDOR, privilege escalation and missing function-level checks', 'Implement server-side authorization correctly', 'Identify authentication and session weaknesses', 'Design secure login, reset and session flows'],
          blocks: [
            T('**Broken access control** is the #1 web risk: the app checks that you are logged in but not whether *you* are allowed to see or change *that* specific thing.'),
            TB(['Flaw', 'Example'], [['IDOR', 'Changing /invoice/1001 to /invoice/1002 shows someone else’s invoice'], ['Vertical escalation', 'A normal user reaches /admin functions'], ['Horizontal escalation', 'User A edits User B’s profile'], ['Missing function-level check', 'API endpoint hidden in UI but callable directly'], ['Mass assignment', 'Sending "role":"admin" in a profile update JSON'], ['CORS misconfiguration', 'Allowing any origin with credentials']]),
            K('python', '# VULNERABLE: trusts the ID from the URL\n@app.get("/invoices/<int:inv_id>")\ndef get_invoice(inv_id):\n    return Invoice.query.get(inv_id)\n\n# SECURE: enforce ownership on the server\n@app.get("/invoices/<int:inv_id>")\n@login_required\ndef get_invoice(inv_id):\n    inv = Invoice.query.filter_by(id=inv_id, owner_id=current_user.id).first_or_404()\n    return inv'),
            C('defense', 'Access control principles', 'Deny by default; check authorization on every request on the server; centralize the logic; use allow-lists for writable fields; log access-control failures and alert on spikes.'),
            H('Authentication failures'),
            CMP('Weak', ['No rate limiting → credential stuffing', 'Different errors for "bad user" vs "bad password"', 'Predictable reset tokens', 'Session ID not rotated after login', 'Long-lived sessions with no logout'], 'Strong', ['MFA / passkeys; breached-password checks', 'Generic error messages', 'Random, single-use, short-lived reset tokens', 'New session ID after login and privilege change', 'Idle and absolute timeouts; server-side invalidation']),
            A('password-attack', 'Rate limiting, breached-password checks and MFA stop automated credential attacks.'),
            C('warning', 'JWT pitfalls', 'Always verify JWT signatures with a fixed expected algorithm, check expiry/audience/issuer, never accept "alg: none", and keep tokens short-lived.')
          ],
          terms: [['IDOR', 'Insecure Direct Object Reference: accessing objects by changing identifiers without authorization checks.'], ['Privilege escalation', 'Gaining rights beyond what was granted.'], ['Mass assignment', 'Binding request fields directly to objects, letting users set protected attributes.'], ['Session fixation', 'Forcing a known session ID on a victim before login.'], ['JWT', 'JSON Web Token, a signed token format for claims.']],
          quiz: [
            ['Changing an ID in the URL reveals another user’s data. This is…', ['XSS', 'IDOR', 'CSRF', 'DDoS'], 1, 'Missing object-level authorization.'],
            ['Where must authorization be enforced?', ['Hidden buttons in the UI', 'Server-side on every request', 'In the URL', 'In CSS'], 1, 'Hiding UI elements is not security.'],
            ['Why rotate the session ID after login?', ['Speed', 'Prevent session fixation', 'Required by DNS', 'To log out users'], 1, 'Old pre-login IDs could be known to attackers.'],
            ['Which JWT setting is dangerous?', ['Short expiry', 'Accepting alg: none', 'Verifying audience', 'Using strong keys'], 1, 'Unsigned tokens could be forged.'],
            ['Login says "user does not exist" vs "wrong password". The risk?', ['None', 'Username enumeration', 'SQL injection', 'Clickjacking'], 1, 'Attackers learn valid usernames.']
          ]
        },
        {
          id: 'a1-l6-ssrf-misconfig-integrity', title: 'SSRF, Misconfiguration, Integrity & Error Handling', minutes: 12,
          obj: ['Explain SSRF and why cloud metadata is a target', 'Recognize common security misconfigurations', 'Understand insecure deserialization and integrity failures', 'Handle exceptional conditions safely (fail closed)'],
          blocks: [
            H('Server-Side Request Forgery (SSRF)'),
            T('SSRF happens when an app fetches a URL supplied by the user (image import, webhook, PDF render) and the attacker points it at **internal** addresses the server can reach but they cannot — internal admin panels or the cloud **instance metadata service** that can hand out credentials.'),
            K('python', '# VULNERABLE: fetch any URL the user gives\nrequests.get(request.json["url"])\n\n# SAFER: allow-list schemes/hosts, resolve and block internal ranges,\n# disable redirects, and run fetchers in an isolated network segment\nALLOWED_HOSTS = {"images.partner.example"}\nu = urlparse(url)\nif u.scheme != "https" or u.hostname not in ALLOWED_HOSTS:\n    abort(400)\nrequests.get(url, allow_redirects=False, timeout=5)'),
            C('defense', 'Cloud metadata', 'Use IMDSv2 on AWS (session tokens, hop limit), least-privilege instance roles, and egress firewall rules blocking internal ranges from fetcher services.'),
            H('Security misconfiguration'),
            L(['Default credentials and sample apps left enabled', 'Directory listing and verbose stack traces in production', 'Public cloud storage buckets', 'Unnecessary HTTP methods, ports or debug endpoints', 'Missing security headers', 'Overly permissive CORS']),
            H('Integrity failures & insecure deserialization'),
            T('Deserializing untrusted data with formats that can instantiate arbitrary objects (Python pickle, Java native serialization, unsafe YAML loaders) may let attackers trigger code execution. Integrity failures also include auto-updates or CI/CD pipelines that accept unsigned code.'),
            K('python', '# VULNERABLE: untrusted bytes into pickle\ndata = pickle.loads(request.data)\n\n# SECURE: data-only format + schema validation\ndata = json.loads(request.data)\nOrderSchema().load(data)\n\n# YAML: use the safe loader\nconfig = yaml.safe_load(text)'),
            H('Mishandling exceptional conditions'),
            CMP('Fail open', ['Auth service times out → user let in', 'Exception reveals stack trace and SQL', 'Partial transaction left half-applied'], 'Fail closed', ['Errors deny access by default', 'Generic message to user, details in secure logs', 'Transactions roll back on error', 'Resource limits and timeouts everywhere']),
            ETHICS
          ],
          terms: [['SSRF', 'Server-Side Request Forgery: making the server send requests to unintended destinations.'], ['IMDS', 'Instance Metadata Service in cloud VMs.'], ['Deserialization', 'Turning bytes back into objects.'], ['Misconfiguration', 'Insecure settings, defaults or missing hardening.'], ['Fail closed', 'On error, default to the secure (deny) state.']],
          quiz: [
            ['SSRF lets an attacker…', ['Run scripts in a user’s browser', 'Make the server send requests to internal resources', 'Crack passwords', 'Jam Wi-Fi'], 1, 'The server becomes the attacker’s proxy.'],
            ['Why is the cloud metadata service an SSRF target?', ['It hosts the website', 'It can return temporary cloud credentials', 'It stores logs', 'It is public'], 1, 'Credentials enable cloud takeover.'],
            ['Safer alternative to pickle for untrusted data?', ['marshal', 'JSON with schema validation', 'eval', 'exec'], 1, 'JSON is data-only.'],
            ['An auth timeout that lets users in is an example of…', ['Failing open', 'Failing closed', 'Defense in depth', 'Least privilege'], 0, 'Secure systems fail closed.'],
            ['Showing stack traces to users is a…', ['Feature', 'Security misconfiguration / information disclosure', 'Requirement', 'Encryption method'], 1, 'Leaks internal details useful to attackers.']
          ]
        },
        {
          id: 'a1-l7-api-security', title: 'API Security', minutes: 11,
          obj: ['Know the OWASP API Security Top 10 (2023) themes', 'Explain BOLA, broken function-level auth and excessive data exposure', 'Apply authentication, rate limiting and schema validation', 'Secure GraphQL and webhooks'],
          blocks: [
            T('Modern apps — including mobile apps like this one — talk to backends through **APIs**. APIs expose business logic directly, so authorization bugs are even more common than in classic web pages.'),
            TB(['OWASP API Top 10 2023 (selected)', 'Meaning'], [['API1 BOLA', 'Broken Object Level Authorization — IDOR on API objects'], ['API2 Broken Authentication', 'Weak token handling, no rate limits'], ['API3 BOPLA', 'Broken Object Property Level Authorization — excessive data exposure / mass assignment'], ['API4 Unrestricted Resource Consumption', 'No limits → DoS and cost explosions'], ['API5 BFLA', 'Broken Function Level Authorization — user calls admin endpoints'], ['API6 Unrestricted Access to Sensitive Business Flows', 'Automated abuse (scalping, spam)'], ['API7 SSRF', 'Server-side request forgery'], ['API8 Security Misconfiguration', 'CORS, verbose errors, missing TLS'], ['API9 Improper Inventory Management', 'Forgotten old API versions'], ['API10 Unsafe Consumption of APIs', 'Blindly trusting third-party APIs']]),
            K('js', '// VULNERABLE: returns the whole DB object (password hash, role, internal flags)\nres.json(user);\n\n// SECURE: explicit response shape (allow-list of fields)\nres.json({ id: user.id, displayName: user.displayName, avatar: user.avatarUrl });'),
            S([['Authenticate', 'OAuth 2.0/OIDC tokens, short-lived, validated on every call.'], ['Authorize per object & function', 'Check ownership and role on the server.'], ['Validate', 'Strict schemas (OpenAPI/JSON Schema), reject unknown fields.'], ['Limit', 'Rate limits, quotas, pagination caps, payload size limits.'], ['Inventory', 'Document every API and version; retire old ones.'], ['Monitor', 'Log and alert on abuse patterns.']]),
            C('info', 'GraphQL', 'Disable introspection in production if not needed, limit query depth and complexity, and enforce authorization in resolvers.'),
            C('defense', 'Webhooks', 'Verify webhook signatures (HMAC) and timestamps to prevent spoofed or replayed calls.'),
            C('warning', 'Secrets in mobile apps', 'Anything shipped in an app binary can be extracted. Never embed admin API keys in mobile or desktop apps; use per-user tokens issued by your backend.')
          ],
          terms: [['API', 'Application Programming Interface used by programs to communicate.'], ['BOLA', 'Broken Object Level Authorization.'], ['BFLA', 'Broken Function Level Authorization.'], ['Rate limiting', 'Restricting the number of requests per client over time.'], ['OpenAPI', 'Specification describing REST APIs, useful for validation.'], ['HMAC', 'Keyed hash used to verify message authenticity.']],
          quiz: [
            ['BOLA is essentially…', ['XSS in APIs', 'IDOR for API objects', 'DDoS', 'Weak TLS'], 1, 'Object-level authorization missing.'],
            ['Returning entire database objects in API responses risks…', ['Excessive data exposure', 'Faster apps', 'CSRF', 'Nothing'], 0, 'Return only needed fields.'],
            ['Forgotten /v1 endpoints still running are an example of…', ['Improper inventory management', 'Strong security', 'Rate limiting', 'Encryption'], 0, 'Old versions often lack new protections.'],
            ['How should webhook receivers verify senders?', ['Trust the IP only', 'Verify an HMAC signature and timestamp', 'Ignore it', 'Use GET'], 1, 'Prevents spoofing and replay.'],
            ['Should you embed admin API keys in a mobile app?', ['Yes, if obfuscated', 'No — app binaries can be extracted', 'Only on Android', 'Only on iOS'], 1, 'Assume the binary is public.']
          ]
        }
      ]
    },
    {
      id: 'a2-systems-security', title: 'Systems & Exploitation Concepts', summary: 'Memory corruption concepts and modern exploit mitigations.',
      lessons: [
        {
          id: 'a2-l1-memory-corruption', title: 'Memory Corruption & Exploit Mitigations', minutes: 13,
          obj: ['Explain stack and heap memory at a high level', 'Describe how a buffer overflow corrupts control data', 'Explain mitigations: stack canaries, DEP/NX, ASLR, CFI', 'Know why memory-safe languages matter'],
          blocks: [
            T('Programs written in C and C++ manage memory manually. If a program writes more data into a buffer than it can hold, it overwrites neighboring memory. When that memory includes **control data** such as a saved return address, an attacker might redirect execution.'),
            A('buffer-overflow', 'An oversized input spills past a buffer on the stack toward the saved return address; a canary, NX and ASLR stop the hijack.'),
            H('Vulnerable vs secure (C)'),
            K('text', '/* VULNERABLE: no bounds check */\nvoid greet(const char *name) {\n    char buf[16];\n    strcpy(buf, name);          /* overflows if name > 15 chars */\n    printf("Hi %s\\n", buf);\n}\n\n/* SAFER: bounded copy and length check */\nvoid greet(const char *name) {\n    char buf[16];\n    if (strlen(name) >= sizeof(buf)) return;   /* reject */\n    snprintf(buf, sizeof(buf), "%s", name);\n    printf("Hi %s\\n", buf);\n}'),
            TB(['Bug class', 'Idea'], [['Stack buffer overflow', 'Overwrite local data and saved return address'], ['Heap overflow', 'Corrupt heap metadata or adjacent objects'], ['Use-after-free', 'Using memory after it was freed and reused'], ['Integer overflow', 'Size calculations wrap around, leading to small allocations'], ['Format string', 'User input used as a printf format']]),
            H('Mitigations'),
            TB(['Mitigation', 'What it does'], [['Stack canary', 'Secret value before the return address; checked before returning'], ['DEP / NX', 'Marks stack and heap non-executable'], ['ASLR', 'Randomizes memory layout so addresses are unpredictable'], ['CFI / CET shadow stacks', 'Validates control-flow targets and return addresses in hardware'], ['PIE / RELRO / FORTIFY_SOURCE', 'Compiler and linker hardening'], ['Sandboxing', 'Limits what a compromised process can do']]),
            C('info', 'Memory-safe languages', 'Major vendors have reported that a large share (often around 70%) of their serious security bugs are memory-safety issues. Rust, Go, Swift, Java, C# and Kotlin eliminate most of these classes, which is why governments and industry now push memory-safe roadmaps.'),
            C('defense', 'For developers', 'Compile with modern hardening flags, fuzz your parsers (libFuzzer, AFL++), run sanitizers (ASan, UBSan) in CI, and prefer memory-safe languages for new code.'),
            ETHICS
          ],
          terms: [['Buffer overflow', 'Writing beyond the bounds of a memory buffer.'], ['Stack canary', 'Guard value detecting stack overwrites.'], ['DEP/NX', 'Prevents code execution from data memory.'], ['ASLR', 'Address Space Layout Randomization.'], ['Use-after-free', 'Accessing memory after it has been freed.'], ['Fuzzing', 'Automated testing with large amounts of malformed input.']],
          quiz: [
            ['What does a stack canary detect?', ['Phishing', 'Overwrites of the stack before return', 'Weak passwords', 'Network scans'], 1, 'A changed canary aborts the program.'],
            ['ASLR makes exploitation harder by…', ['Encrypting memory', 'Randomizing memory addresses', 'Blocking ports', 'Hashing data'], 1, 'Attackers cannot predict addresses.'],
            ['DEP/NX prevents…', ['Running code from data regions like the stack', 'Reading files', 'DNS lookups', 'Logging'], 0, 'Injected data cannot execute directly.'],
            ['Which language feature eliminates most overflow bugs?', ['Manual memory management', 'Memory safety (e.g. Rust)', 'Global variables', 'Macros'], 1, 'Bounds and lifetime checks prevent these bugs.'],
            ['Fuzzing helps by…', ['Encrypting code', 'Finding crashes from unexpected inputs', 'Writing documentation', 'Blocking attacks at runtime'], 1, 'Crashes often reveal memory bugs.']
          ]
        }
      ]
    },
    {
      id: 'a3-offensive-methodology', title: 'Penetration Testing Methodology', summary: 'How professional, authorized security testing works and the tools testers use.',
      lessons: [
        {
          id: 'a3-l1-pentest-methodology', title: 'Penetration Testing Methodology & Ethics', minutes: 12,
          obj: ['Describe the phases of a penetration test', 'Explain scoping, rules of engagement and legal authorization', 'Differentiate vulnerability scans, pentests and red team operations', 'Write findings that lead to fixes'],
          blocks: [
            T('A **penetration test** is an authorized, simulated attack to find and demonstrate weaknesses so they can be fixed. It is a professional service with contracts, scope and reporting — not freelance hacking.'),
            ETHICS,
            S([['Pre-engagement', 'Scope, objectives, rules of engagement, emergency contacts, legal authorization, testing windows.'], ['Reconnaissance', 'Passive (OSINT) and active information gathering about in-scope targets.'], ['Scanning & enumeration', 'Identify live hosts, services, versions and potential weaknesses.'], ['Vulnerability analysis', 'Validate findings, remove false positives, assess impact.'], ['Exploitation (controlled)', 'Demonstrate impact safely within scope, avoiding disruption.'], ['Post-exploitation', 'Assess what an attacker could reach, then clean up artifacts.'], ['Reporting', 'Executive summary, technical findings, evidence, risk ratings and remediation.'], ['Retest', 'Verify fixes.']]),
            TB(['Assessment', 'Goal', 'Depth'], [['Vulnerability scan', 'Broad automated list of known issues', 'Shallow'], ['Penetration test', 'Find and prove exploitable weaknesses in scope', 'Deep, time-boxed'], ['Red team', 'Emulate a real adversary to test detection & response', 'Stealthy, objective-based'], ['Bug bounty', 'Crowd-sourced testing of defined scope', 'Continuous']]),
            TB(['Test type', 'Tester knowledge'], [['Black box', 'No prior information'], ['Gray box', 'Some info, e.g. user account'], ['White box', 'Full info: source code, architecture']]),
            H('Methodologies'),
            L(['PTES (Penetration Testing Execution Standard)', 'OWASP Web Security Testing Guide (WSTG)', 'OWASP MASTG for mobile', 'NIST SP 800-115', 'OSSTMM']),
            C('tip', 'A good finding', 'Title, severity, affected assets, clear description, evidence, business impact, reproduction notes for the client’s team, and specific remediation guidance.'),
            C('warning', 'Scope creep is illegal', 'Third-party services (cloud providers, SaaS, CDNs) may have their own testing policies. Authorization from your client does not automatically authorize testing someone else’s infrastructure.')
          ],
          terms: [['Penetration test', 'Authorized simulated attack to find exploitable weaknesses.'], ['Rules of engagement', 'Document defining what testers may and may not do.'], ['Reconnaissance', 'Gathering information about targets.'], ['OSINT', 'Open-source intelligence from public sources.'], ['Black/gray/white box', 'Levels of prior knowledge given to testers.'], ['Retest', 'Verifying that reported issues have been fixed.']],
          quiz: [
            ['What must exist before any pentest activity?', ['A cool tool', 'Signed authorization and agreed scope', 'A VPN', 'A Kali VM'], 1, 'Authorization is mandatory.'],
            ['Which assessment focuses on testing detection and response stealthily?', ['Vulnerability scan', 'Red team operation', 'Code review', 'Audit'], 1, 'Red teams emulate adversaries end to end.'],
            ['White-box testing means the tester…', ['Has no information', 'Has full information such as source code', 'Only uses OSINT', 'Tests physical locks'], 1, 'Full knowledge enables deeper review.'],
            ['Most valuable part of a pentest for the client?', ['Screenshots of tools', 'Clear report with risk and remediation', 'Number of scans run', 'Length of the test'], 1, 'Findings must lead to fixes.'],
            ['Your client uses a SaaS provider. Can you test the SaaS platform?', ['Yes, client permission covers it', 'Only if the SaaS provider’s policy allows it', 'Always', 'Only at night'], 1, 'Third parties need their own authorization.']
          ]
        },
        {
          id: 'a3-l2-security-tooling', title: 'Security Tooling Overview: Nmap, Wireshark, Burp & More', minutes: 12,
          obj: ['Know what core security tools do and when defenders and testers use them', 'Interpret basic Nmap and Wireshark output', 'Understand intercepting proxies like Burp Suite and ZAP', 'Use tools only in authorized environments'],
          blocks: [
            T('Professionals use a standard toolkit. Understanding these tools helps both testers *and* defenders, because defenders must recognize what scanning and exploitation activity looks like in their logs.'),
            ETHICS,
            TB(['Tool', 'Category', 'Defensive use'], [
              ['Nmap', 'Network discovery & port scanning', 'Audit your own exposure; verify firewall rules'],
              ['Wireshark / tcpdump', 'Packet capture & analysis', 'Troubleshoot, investigate incidents, learn protocols'],
              ['Burp Suite / OWASP ZAP', 'Intercepting web proxy & scanner', 'Test your web apps; DAST in CI (ZAP)'],
              ['Metasploit Framework', 'Exploitation framework with modules', 'Validate patching, build detections, train defenders in labs'],
              ['Nessus / OpenVAS', 'Vulnerability scanning', 'Vulnerability management programs'],
              ['Hashcat / John', 'Password auditing', 'Audit password policy strength (authorized only)'],
              ['BloodHound', 'AD attack path mapping', 'Find and remove risky privilege paths'],
              ['Nuclei / Trivy / Semgrep', 'Templates, container & code scanning', 'Shift-left security checks']
            ]),
            K('bash', '# In YOUR lab (host-only network)\nnmap -sn 192.168.56.0/24          # which lab hosts are up\nnmap -sV -p 1-1000 192.168.56.10   # service versions on a lab VM\n\n# Example output\nPORT   STATE SERVICE VERSION\n22/tcp open  ssh     OpenSSH 9.6\n80/tcp open  http    nginx 1.24'),
            H('Wireshark basics'),
            L(['Capture filter vs display filter (e.g. `http`, `dns`, `tcp.port == 443`, `ip.addr == 10.0.0.5`)', 'Follow TCP stream to read a conversation', 'Statistics → Conversations to spot heavy talkers', 'You will see TLS handshakes but encrypted application data']),
            H('Intercepting proxies'),
            T('Burp Suite and ZAP sit between your browser and a test web app so you can view and modify requests. This is how testers find access-control and input-handling flaws — and how developers can verify their own fixes.'),
            C('defense', 'Detecting tool activity', 'Port scans, scanner user agents, bursts of 404s, and Metasploit-style payloads leave traces. SOC teams tune IDS and SIEM rules to catch them — another reason defenders should know the tools.')
          ],
          terms: [['Nmap', 'Network mapper for host discovery and port scanning.'], ['Wireshark', 'Graphical packet analyzer.'], ['Burp Suite', 'Web security testing platform with intercepting proxy.'], ['OWASP ZAP', 'Open-source web app scanner and proxy.'], ['Metasploit', 'Framework for developing and executing exploit modules in authorized tests.'], ['DAST', 'Dynamic Application Security Testing of running apps.']],
          quiz: [
            ['Which tool is primarily a packet analyzer?', ['Nmap', 'Wireshark', 'Burp Suite', 'Hashcat'], 1, 'Wireshark captures and decodes packets.'],
            ['An intercepting proxy like Burp lets you…', ['Crack Wi-Fi', 'View and modify HTTP requests to a test app', 'Scan ports only', 'Encrypt disks'], 1, 'It sits between browser and app.'],
            ['Defenders benefit from knowing offensive tools because…', ['They can attack competitors', 'They can recognize and detect such activity', 'It is required by law', 'Tools are free'], 1, 'Know what attacks look like.'],
            ['Which Wireshark display filter shows DNS traffic?', ['dns', 'port80', 'show dns', 'filter:dns'], 0, 'Display filters use protocol names.'],
            ['Where may you run Nmap scans?', ['Any IP on the internet', 'Systems you own or are authorized to test', 'Your school network without asking', 'Neighbors’ Wi-Fi'], 1, 'Unauthorized scanning can be illegal.']
          ]
        }
      ]
    },
    {
      id: 'a4-platforms', title: 'Cloud, Containers, Mobile & Wireless', summary: 'Securing modern platforms: cloud shared responsibility, Kubernetes, mobile apps and Wi-Fi.',
      lessons: [
        {
          id: 'a4-l1-cloud-security', title: 'Cloud Security & Shared Responsibility', minutes: 12,
          obj: ['Explain the shared responsibility model for IaaS, PaaS and SaaS', 'Identify the most common cloud misconfigurations', 'Apply cloud IAM best practices', 'Use CSPM, logging and guardrails'],
          blocks: [
            T('In the cloud, the provider secures the infrastructure, but **you** secure what you put in it and how you configure it. Most cloud breaches come from customer-side misconfiguration and stolen credentials, not provider hacks.'),
            A('cloud-shared-responsibility', 'The responsibility line moves up the stack from IaaS to PaaS to SaaS — but data, identities and access are always yours.'),
            TB(['Layer', 'IaaS', 'PaaS', 'SaaS'], [['Data & access', 'Customer', 'Customer', 'Customer'], ['Application', 'Customer', 'Customer', 'Provider'], ['OS / runtime', 'Customer', 'Provider', 'Provider'], ['Virtualization, network, hardware, facilities', 'Provider', 'Provider', 'Provider']]),
            H('Top cloud risks'),
            L(['Public storage buckets and snapshots', 'Over-privileged IAM roles and long-lived access keys', 'Secrets in code repositories', 'Exposed management ports and databases', 'Missing logging (CloudTrail, Activity Logs, Audit Logs)', 'Unmonitored third-party integrations and SaaS OAuth apps']),
            K('text', '// Least-privilege AWS IAM policy (read one bucket only)\n{\n  "Version": "2012-10-17",\n  "Statement": [{\n    "Effect": "Allow",\n    "Action": ["s3:GetObject"],\n    "Resource": "arn:aws:s3:::reports-prod/*"\n  }]\n}'),
            S([['Identity first', 'SSO + MFA for humans, roles with short-lived credentials for workloads, no root key usage.'], ['Guardrails', 'Organization policies (SCPs, Azure Policy) that block public buckets and risky regions.'], ['Encrypt', 'KMS-managed keys, encryption at rest and in transit by default.'], ['Log & detect', 'Enable audit logs in all accounts, send to a central account, use GuardDuty / Defender for Cloud.'], ['Posture management', 'CSPM/CNAPP to continuously detect misconfigurations.'], ['Infrastructure as Code', 'Review and scan Terraform/CloudFormation before deploy.']]),
            C('warning', 'Leaked keys are found in minutes', 'Bots scan public code repositories for cloud keys constantly. Use secret scanning and push protection, and rotate any exposed key immediately.')
          ],
          terms: [['Shared responsibility model', 'Division of security duties between cloud provider and customer.'], ['IaaS / PaaS / SaaS', 'Infrastructure, Platform and Software as a Service.'], ['CSPM', 'Cloud Security Posture Management.'], ['CNAPP', 'Cloud-Native Application Protection Platform.'], ['KMS', 'Key Management Service.'], ['IaC', 'Infrastructure as Code.']],
          quiz: [
            ['In SaaS, who is responsible for user access and data classification?', ['Provider only', 'Customer', 'Nobody', 'The ISP'], 1, 'Data and access are always the customer’s.'],
            ['Most common cause of cloud breaches?', ['Provider data center break-ins', 'Customer misconfiguration and stolen credentials', 'Quantum computers', 'Solar flares'], 1, 'Configuration and identity are the weak points.'],
            ['Best practice for workload credentials?', ['Long-lived access keys in code', 'Short-lived role-based credentials', 'Shared root account', 'Email the keys'], 1, 'Temporary credentials reduce exposure.'],
            ['What does CSPM do?', ['Writes code', 'Continuously detects cloud misconfigurations', 'Stops phishing', 'Encrypts email'], 1, 'Posture management finds risky settings.'],
            ['You accidentally pushed a cloud key to a public repo. First step?', ['Delete the commit and hope', 'Revoke/rotate the key immediately and review activity', 'Wait', 'Make the repo private only'], 1, 'Assume it was already harvested.']
          ]
        },
        {
          id: 'a4-l2-containers-kubernetes', title: 'Container & Kubernetes Security', minutes: 12,
          obj: ['Explain container isolation and its limits', 'Build secure container images', 'Harden Kubernetes: RBAC, pod security, network policies, secrets', 'Know the 4C model and runtime detection'],
          blocks: [
            T('Containers package an app with its dependencies and share the host kernel. They are lightweight and fast — but they are **not** a full security boundary like a VM.'),
            TB(['4C layer', 'Examples'], [['Cloud', 'Account IAM, network, managed control plane'], ['Cluster', 'RBAC, admission control, audit logs, API server access'], ['Container', 'Images, runtime privileges, capabilities'], ['Code', 'Dependencies, secrets, app vulnerabilities']]),
            A('defense-in-depth', 'Each layer (cloud, cluster, container, code) adds its own controls.'),
            H('Secure images'),
            K('text', '# Dockerfile: hardened pattern\nFROM gcr.io/distroless/python3-debian12   # minimal base, no shell\nCOPY --chown=10001:10001 app/ /app\nUSER 10001                                 # non-root\nENTRYPOINT ["python3", "/app/main.py"]'),
            L(['Use minimal, trusted, pinned base images (by digest)', 'Scan images (Trivy, Grype) and sign them (Sigstore cosign)', 'Never bake secrets into images', 'Run as non-root with a read-only filesystem']),
            H('Kubernetes hardening'),
            K('text', '# Pod securityContext excerpt\nsecurityContext:\n  runAsNonRoot: true\n  allowPrivilegeEscalation: false\n  readOnlyRootFilesystem: true\n  capabilities:\n    drop: ["ALL"]\n  seccompProfile:\n    type: RuntimeDefault'),
            TB(['Control', 'Purpose'], [['RBAC least privilege', 'Limit who/what can call the API'], ['Pod Security Admission (restricted)', 'Block privileged pods, host mounts'], ['NetworkPolicies', 'Default-deny pod-to-pod traffic'], ['Secrets management', 'Encrypt etcd, use external vaults'], ['Admission policies (Kyverno/OPA Gatekeeper)', 'Enforce signed images and settings'], ['Runtime detection (Falco)', 'Alert on shells in containers, unexpected syscalls']]),
            C('warning', 'Privileged containers', 'A privileged container or one with the host filesystem or Docker socket mounted can usually take over the node. Treat these as critical findings.')
          ],
          terms: [['Container', 'Isolated process environment sharing the host kernel.'], ['Image', 'Template from which containers are created.'], ['Kubernetes RBAC', 'Role-based permissions for the Kubernetes API.'], ['NetworkPolicy', 'Kubernetes rules controlling pod traffic.'], ['Pod Security Admission', 'Built-in enforcement of pod security standards.'], ['Falco', 'Open-source runtime threat detection for containers.']],
          quiz: [
            ['Containers differ from VMs because they…', ['Have their own kernel', 'Share the host kernel', 'Cannot run Linux', 'Are always secure'], 1, 'Kernel sharing weakens isolation.'],
            ['Why run containers as non-root?', ['Speed', 'Limits impact of a container compromise', 'Required by Docker', 'Smaller images'], 1, 'Least privilege inside containers.'],
            ['Default-deny pod traffic is achieved with…', ['NetworkPolicies', 'ConfigMaps', 'Labels', 'Ingress only'], 0, 'NetworkPolicies control pod communication.'],
            ['Mounting the Docker socket into a container…', ['Is harmless', 'Often allows host takeover', 'Improves logging', 'Is required'], 1, 'It grants control of the container runtime.'],
            ['Tool for signing container images?', ['cosign (Sigstore)', 'Wireshark', 'Nmap', 'Hashcat'], 0, 'Signing enables verification at admission.']
          ]
        },
        {
          id: 'a4-l3-mobile-security', title: 'Mobile App Security (Android & iOS)', minutes: 11,
          obj: ['Understand Android and iOS security models (sandboxing, permissions, signing)', 'Know the OWASP Mobile Top 10 themes', 'Store data and secrets securely on devices', 'Protect network traffic and backend APIs'],
          blocks: [
            T('Mobile apps — including Capacitor/Cordova hybrid apps like this one — run on devices you do not control. Assume attackers can install your app on a rooted/jailbroken device and inspect everything inside it.'),
            TB(['Platform feature', 'Android', 'iOS'], [['App sandbox', 'Linux UID per app + SELinux', 'Sandbox containers'], ['Code signing', 'APK/AAB signing; Play Integrity', 'Mandatory Apple signing'], ['Secure key storage', 'Android Keystore / StrongBox', 'Keychain / Secure Enclave'], ['Permissions', 'Runtime permissions', 'Runtime permissions + privacy manifests']]),
            H('OWASP Mobile Top 10 (2024) themes'),
            L(['Improper credential usage (hardcoded keys)', 'Inadequate supply chain security (risky SDKs)', 'Insecure authentication/authorization', 'Insufficient input/output validation', 'Insecure communication', 'Inadequate privacy controls', 'Insufficient binary protections', 'Security misconfiguration', 'Insecure data storage', 'Insufficient cryptography']),
            CMP('Insecure', ['Tokens in SharedPreferences / localStorage in plain text', 'API keys hardcoded in the APK', 'Accepting any TLS certificate', 'Exported Android components without permission checks', 'Debuggable release build'], 'Secure', ['Tokens in Keystore/Keychain', 'Backend issues per-user, short-lived tokens', 'Strict TLS (optionally pinning)', 'android:exported="false" unless needed', 'Release builds signed, minified, not debuggable']),
            C('info', 'Hybrid apps (WebView)', 'Lock down navigation to your own origin, disable remote debugging in release, apply a strict CSP, avoid loading remote code, and treat JavaScript bridges as an attack surface.'),
            C('defense', 'Testing', 'Use the OWASP MASVS (requirements) and MASTG (testing guide). Static analysis tools like MobSF can scan your own APK/IPA for common issues.')
          ],
          terms: [['App sandbox', 'Isolation preventing apps from accessing each other’s data.'], ['Keystore / Keychain', 'Secure OS storage for keys and secrets.'], ['Rooting / jailbreaking', 'Removing platform restrictions to gain full control.'], ['MASVS', 'OWASP Mobile Application Security Verification Standard.'], ['Exported component', 'Android component accessible to other apps.']],
          quiz: [
            ['Where should a mobile app store auth tokens?', ['Plain text file', 'Keystore / Keychain', 'In the app icon', 'Public storage'], 1, 'Hardware-backed secure storage.'],
            ['Hardcoding an admin API key in an APK is risky because…', ['APKs are signed', 'Anyone can extract it from the binary', 'Keys expire', 'Android blocks it'], 1, 'Assume the binary is public.'],
            ['In hybrid WebView apps you should…', ['Load any remote site', 'Restrict navigation and apply a strict CSP', 'Enable remote debugging in release', 'Disable TLS'], 1, 'The WebView is a browser inside your app.'],
            ['What is MASTG?', ['A malware family', 'OWASP Mobile Application Security Testing Guide', 'An Android API', 'A firewall'], 1, 'Companion testing guide to MASVS.'],
            ['An exported Android activity without checks may allow…', ['Other apps to invoke it unexpectedly', 'Faster startup', 'Better UI', 'Nothing'], 0, 'Restrict exported components.']
          ]
        },
        {
          id: 'a4-l4-wireless-security', title: 'Wireless Security: Wi‑Fi, Bluetooth & RF', minutes: 10,
          obj: ['Compare WEP, WPA2 and WPA3', 'Understand WPA2-Personal handshake capture risk and WPA3 SAE', 'Explain enterprise Wi-Fi with 802.1X/EAP', 'Recognize rogue AP, deauthentication and Bluetooth risks'],
          blocks: [
            T('Wireless signals travel through walls and into parking lots. Anyone nearby can listen, so wireless security depends heavily on strong encryption and authentication.'),
            TB(['Standard', 'Status', 'Notes'], [['WEP', 'Broken', 'Crackable in minutes'], ['WPA (TKIP)', 'Deprecated', 'Do not use'], ['WPA2-Personal (PSK, AES)', 'Acceptable with long passphrase', 'Captured handshakes allow offline guessing of weak passphrases'], ['WPA3-Personal (SAE)', 'Recommended', 'Resists offline dictionary attacks; forward secrecy'], ['WPA2/3-Enterprise (802.1X)', 'Best for organizations', 'Per-user credentials or certificates via RADIUS']]),
            H('Common wireless threats'),
            L(['**Rogue access points** plugged into the corporate network', '**Evil twin** APs imitating a corporate SSID to harvest credentials', '**Deauthentication** frames forcing clients to disconnect (mitigated by Protected Management Frames, mandatory in WPA3)', '**Weak PSKs** shared widely and never rotated', '**Bluetooth** flaws and unwanted pairing; tracking via BLE', '**RFID/NFC badge cloning** for physical access']),
            A('mitm-attack', 'Evil twin and rogue AP attacks are a wireless form of man-in-the-middle.'),
            S([['Use WPA3 or WPA2/3-Enterprise', 'Per-user auth with EAP-TLS certificates is strongest.'], ['Validate server certificates', 'Configure clients to trust only your RADIUS certificate to stop evil twins.'], ['Enable PMF', 'Protected Management Frames block deauth spoofing.'], ['Wireless IDS', 'Detect rogue and evil-twin APs.'], ['Segment', 'Separate guest and IoT SSIDs from corporate networks.']]),
            ETHICS
          ],
          terms: [['WPA3', 'Current Wi-Fi security protocol using SAE.'], ['SAE', 'Simultaneous Authentication of Equals, WPA3’s handshake.'], ['802.1X', 'Port-based network access control used in enterprise Wi-Fi.'], ['Rogue AP', 'Unauthorized access point connected to a network.'], ['PMF', 'Protected Management Frames (802.11w).'], ['EAP-TLS', 'Certificate-based enterprise authentication.']],
          quiz: [
            ['Which Wi-Fi protection is broken?', ['WPA3', 'WEP', 'WPA2-Enterprise', 'EAP-TLS'], 1, 'WEP is trivially crackable.'],
            ['WPA3-Personal improves on WPA2-PSK by…', ['Using WEP', 'Resisting offline dictionary attacks with SAE', 'Removing passwords', 'Using TKIP'], 1, 'SAE prevents offline guessing from captured handshakes.'],
            ['Best Wi-Fi option for a company?', ['Shared PSK on a sticky note', 'WPA2/3-Enterprise with 802.1X', 'Open network', 'WEP'], 1, 'Per-user credentials and revocation.'],
            ['Protected Management Frames help against…', ['Deauthentication spoofing', 'SQL injection', 'Phishing', 'Ransomware'], 0, 'PMF authenticates management frames.'],
            ['Why should clients validate the RADIUS server certificate?', ['Speed', 'To avoid sending credentials to an evil twin', 'Required by DNS', 'To save battery'], 1, 'Prevents credential harvesting by fake APs.']
          ]
        }
      ]
    }
  ]
};
