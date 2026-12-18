const { H, T, L, C, A, K, TB, S, CMP, ETHICS } = require('./h');

module.exports = {
  id: 'intermediate', title: 'Intermediate', color: '#a78bfa', icon: 'lock',
  description: 'Go deeper into networking, cryptography, network defense, identity, system hardening, logging and security frameworks.',
  modules: [
    {
      id: 'i1-networking-deep', title: 'Networking Deep Dive', summary: 'OSI and TCP/IP models, TCP vs UDP, and the ports and protocols you will meet daily.',
      lessons: [
        {
          id: 'i1-l1-osi-tcpip', title: 'The OSI & TCP/IP Models', minutes: 11,
          obj: ['Name the 7 OSI layers and 4 TCP/IP layers', 'Explain encapsulation and decapsulation', 'Map protocols and devices to layers', 'Map attacks and defenses to layers'],
          blocks: [
            T('Networking is complex, so we split it into **layers**. Each layer has one job and talks only to the layers above and below. The **OSI model** (7 layers) is used for teaching and troubleshooting; the **TCP/IP model** (4 layers) is what the internet actually runs on.'),
            A('packet-journey', 'Watch data get wrapped with a header at each layer on the way down (encapsulation) and unwrapped on the way up.'),
            TB(['#', 'OSI layer', 'TCP/IP layer', 'Examples', 'Attacks / defenses'], [
              ['7', 'Application', 'Application', 'HTTP, DNS, SMTP, SSH', 'SQLi, XSS / WAF, secure coding'],
              ['6', 'Presentation', 'Application', 'TLS encryption, encoding', 'Weak ciphers / modern TLS'],
              ['5', 'Session', 'Application', 'Session setup', 'Session hijacking / secure tokens'],
              ['4', 'Transport', 'Transport', 'TCP, UDP, ports', 'SYN flood / SYN cookies, firewalls'],
              ['3', 'Network', 'Internet', 'IP, ICMP, routers', 'IP spoofing / filtering, IPsec'],
              ['2', 'Data link', 'Link', 'Ethernet, MAC, switches, Wi-Fi', 'ARP spoofing, MAC flooding / port security, 802.1X'],
              ['1', 'Physical', 'Link', 'Cables, radio, fiber', 'Wiretapping, jamming / physical security']
            ]),
            C('tip', 'Memory trick', 'From layer 1 up: **P**lease **D**o **N**ot **T**hrow **S**ausage **P**izza **A**way.'),
            H('Encapsulation names'),
            TB(['Layer', 'Data unit (PDU)'], [['Application', 'Data / message'], ['Transport', 'Segment (TCP) / datagram (UDP)'], ['Network', 'Packet'], ['Data link', 'Frame'], ['Physical', 'Bits']]),
            T('Knowing the layer of a problem tells you which tool to use: a **firewall** mostly works at layers 3–4, a **web application firewall** at layer 7, and **802.1X** network access control at layer 2.'),
            C('info', 'Why defenders care', 'Attacks at lower layers (like ARP spoofing on a LAN) can undermine everything above. Defense in depth means protecting multiple layers so one failure is not fatal.')
          ],
          terms: [['OSI model', 'Seven-layer conceptual model of network communication.'], ['TCP/IP model', 'Four-layer practical model used by the internet.'], ['Encapsulation', 'Adding headers as data moves down the layers.'], ['PDU', 'Protocol Data Unit: the name for data at a given layer.'], ['ARP spoofing', 'Faking ARP replies to redirect local traffic.'], ['WAF', 'Web Application Firewall operating at layer 7.']],
          quiz: [
            ['At which OSI layer do routers and IP operate?', ['2', '3', '4', '7'], 1, 'Layer 3 = Network.'],
            ['SQL injection is an attack at which layer?', ['Physical', 'Data link', 'Transport', 'Application'], 3, 'It targets application logic at layer 7.'],
            ['What is the PDU name at the transport layer for TCP?', ['Frame', 'Segment', 'Bit', 'Packet'], 1, 'TCP units are segments.'],
            ['ARP spoofing happens at which layer?', ['Data link (2)', 'Network (3)', 'Session (5)', 'Application (7)'], 0, 'ARP maps IPs to MACs on the local link.'],
            ['Encapsulation means…', ['Removing headers', 'Adding headers as data moves down the stack', 'Encrypting all data', 'Compressing packets'], 1, 'Each layer wraps the data with its own header.']
          ]
        },
        {
          id: 'i1-l2-tcp-udp', title: 'TCP Handshake, UDP & Connection States', minutes: 10,
          obj: ['Explain the TCP three-way handshake', 'Compare TCP and UDP', 'Understand TCP flags and connection teardown', 'Describe SYN floods and how SYN cookies help'],
          blocks: [
            T('**TCP** is reliable: it sets up a connection, numbers every byte, re-sends lost data and keeps order. Before any data moves, the two sides perform a **three-way handshake**.'),
            A('tcp-handshake', 'Client sends SYN, server answers SYN-ACK, client confirms with ACK — then data flows.'),
            S([['SYN', 'Client: "I want to talk; my starting sequence number is X."'], ['SYN-ACK', 'Server: "OK; my sequence number is Y, and I acknowledge X+1."'], ['ACK', 'Client: "Acknowledged Y+1." Connection ESTABLISHED.'], ['FIN / ACK', 'Either side closes gracefully; RST aborts immediately.']]),
            CMP('TCP', ['Connection-oriented', 'Reliable, ordered delivery', 'Slower, more overhead', 'Web (HTTP/1.1, HTTP/2), SSH, email'], 'UDP', ['Connectionless', 'No delivery guarantee', 'Fast, low overhead', 'DNS, VoIP, gaming, streaming, QUIC/HTTP3']),
            TB(['Flag', 'Meaning'], [['SYN', 'Start connection'], ['ACK', 'Acknowledge'], ['FIN', 'Finish gracefully'], ['RST', 'Reset / abort'], ['PSH', 'Push data now'], ['URG', 'Urgent data']]),
            H('SYN flood'),
            T('An attacker sends huge numbers of SYNs (often with spoofed IPs) and never completes the handshake. The server keeps half-open connections in memory until it runs out — an **availability** attack.'),
            C('defense', 'Mitigations', '**SYN cookies** let the server avoid storing state until the final ACK arrives; plus rate limiting, upstream DDoS scrubbing and load balancers.'),
            C('info', 'Connection states in logs', 'Firewall and `ss` output show states like SYN_SENT, ESTABLISHED, TIME_WAIT. Many half-open (SYN_RECV) connections can signal a SYN flood or scanning.')
          ],
          terms: [['Three-way handshake', 'SYN, SYN-ACK, ACK exchange that opens a TCP connection.'], ['Sequence number', 'Counter TCP uses to order and acknowledge bytes.'], ['UDP', 'Connectionless transport protocol without delivery guarantees.'], ['SYN flood', 'DoS attack exhausting server resources with half-open connections.'], ['SYN cookies', 'Technique to handle SYNs without storing state.'], ['QUIC', 'Modern UDP-based transport used by HTTP/3.']],
          quiz: [
            ['Correct order of the TCP handshake?', ['ACK, SYN, SYN-ACK', 'SYN, SYN-ACK, ACK', 'SYN, ACK, FIN', 'FIN, ACK, SYN'], 1, 'SYN → SYN-ACK → ACK.'],
            ['Which protocol is connectionless?', ['TCP', 'UDP', 'SSH', 'HTTPS over TCP'], 1, 'UDP sends datagrams without a handshake.'],
            ['A SYN flood attacks which CIA property?', ['Confidentiality', 'Integrity', 'Availability', 'Authenticity'], 2, 'It exhausts resources to deny service.'],
            ['Which TCP flag aborts a connection immediately?', ['FIN', 'RST', 'ACK', 'PSH'], 1, 'RST resets the connection.'],
            ['HTTP/3 runs over…', ['TCP', 'QUIC over UDP', 'ICMP', 'ARP'], 1, 'HTTP/3 uses QUIC, built on UDP.']
          ]
        },
        {
          id: 'i1-l3-ports-protocols', title: 'Common Ports & Protocols', minutes: 10,
          obj: ['Memorize the most common ports', 'Identify insecure legacy protocols and their secure replacements', 'Understand why exposed services are risky', 'Map ports to typical attacks'],
          blocks: [
            T('Security analysts see port numbers all day in firewall rules, scans and alerts. Knowing the common ones by heart speeds everything up.'),
            TB(['Port', 'Protocol', 'Notes'], [
              ['20/21', 'FTP', 'Plaintext — replace with SFTP/FTPS'],
              ['22', 'SSH / SFTP', 'Secure remote admin; brute-force target'],
              ['23', 'Telnet', 'Plaintext — never use'],
              ['25 / 587', 'SMTP', 'Email sending; 587 for authenticated submission'],
              ['53', 'DNS', 'UDP & TCP; tunneling and amplification abuse'],
              ['80 / 443', 'HTTP / HTTPS', 'Web; 443 is TLS'],
              ['110/143 → 995/993', 'POP3/IMAP → secure variants', 'Use TLS versions'],
              ['135/139/445', 'RPC / NetBIOS / SMB', 'Windows file sharing; worm favorite (WannaCry)'],
              ['389 / 636', 'LDAP / LDAPS', 'Directory services'],
              ['1433 / 3306 / 5432', 'MSSQL / MySQL / PostgreSQL', 'Databases — never expose to internet'],
              ['3389', 'RDP', 'Remote desktop; top ransomware entry point'],
              ['6379 / 27017', 'Redis / MongoDB', 'Often exposed without auth'],
              ['161/162', 'SNMP', 'Use v3; v1/v2c community strings are weak']
            ]),
            CMP('Insecure legacy', ['Telnet', 'FTP', 'HTTP', 'SNMPv1/v2c', 'LDAP (plain)'], 'Secure replacement', ['SSH', 'SFTP / FTPS', 'HTTPS', 'SNMPv3', 'LDAPS / StartTLS']),
            C('warning', 'Exposed RDP and databases', 'Internet search engines continuously index exposed services. Unprotected RDP, SMB and databases are found within hours and attacked automatically.'),
            C('defense', 'Rule', 'Only expose what must be public (usually 443). Put admin protocols (SSH, RDP) behind a VPN or zero-trust access with MFA, and keep databases on private networks.'),
            K('bash', '# Check what YOUR OWN machine exposes (Linux)\nsudo ss -tulpn\n# Check a host you own or are authorized to test\nnmap -sV 192.168.56.10   # lab VM on host-only network'),
            ETHICS
          ],
          terms: [['Well-known ports', 'Ports 0–1023 assigned to common services.'], ['SMB', 'Server Message Block, Windows file sharing (445).'], ['RDP', 'Remote Desktop Protocol (3389).'], ['SNMP', 'Simple Network Management Protocol for device monitoring.'], ['Plaintext protocol', 'Sends data, including passwords, unencrypted.']],
          quiz: [
            ['Which port is HTTPS by default?', ['80', '443', '22', '3389'], 1, 'HTTPS uses 443.'],
            ['Secure replacement for Telnet?', ['FTP', 'SSH', 'SMB', 'HTTP'], 1, 'SSH encrypts remote sessions.'],
            ['Port 3389 is…', ['DNS', 'RDP', 'MySQL', 'SMTP'], 1, 'RDP — never expose it directly to the internet.'],
            ['WannaCry spread using which service?', ['SMB (445)', 'DNS (53)', 'SSH (22)', 'HTTP (80)'], 0, 'It exploited an SMBv1 vulnerability.'],
            ['Where should a production database port be reachable from?', ['The whole internet', 'Only trusted application servers on a private network', 'Any Wi-Fi', 'Social media'], 1, 'Databases belong on private networks with strict access.']
          ]
        }
      ]
    },
    {
      id: 'i2-cryptography', title: 'Cryptography', summary: 'Symmetric and asymmetric encryption, hashing, salting, TLS and PKI.',
      lessons: [
        {
          id: 'i2-l1-symmetric', title: 'Crypto Basics & Symmetric Encryption', minutes: 10,
          obj: ['Explain plaintext, ciphertext, keys and algorithms', 'Describe how symmetric encryption works', 'Know modern algorithms (AES, ChaCha20) and modes', 'Understand the key distribution problem'],
          blocks: [
            T('**Cryptography** turns readable **plaintext** into unreadable **ciphertext** using an **algorithm** and a **key**. The algorithm can be public — security comes from keeping the key secret (Kerckhoffs’s principle).'),
            A('symmetric-encryption', 'The same shared key locks and unlocks the message.'),
            H('Symmetric encryption'),
            T('One key both encrypts and decrypts. It is **fast**, so it protects bulk data: disk encryption, VPN tunnels and TLS traffic after the handshake.'),
            TB(['Algorithm', 'Status'], [['AES-128/256', 'Standard, hardware-accelerated, secure'], ['ChaCha20-Poly1305', 'Secure, fast on phones without AES hardware'], ['3DES', 'Deprecated'], ['DES, RC4', 'Broken — never use']]),
            H('Modes matter'),
            CMP('Bad', ['ECB mode — identical blocks give identical ciphertext (the famous "ECB penguin")', 'Reusing a nonce/IV with the same key', 'Encryption without integrity'], 'Good', ['Authenticated encryption: AES-GCM or ChaCha20-Poly1305', 'Unique nonce for every message', 'Keys from a secure random generator or KDF']),
            K('python', '# Defensive example: authenticated encryption with the "cryptography" library\nfrom cryptography.hazmat.primitives.ciphers.aead import AESGCM\nimport os\n\nkey = AESGCM.generate_key(bit_length=256)  # store in a KMS / keychain, not in code\naes = AESGCM(key)\nnonce = os.urandom(12)                    # never reuse with the same key\nct = aes.encrypt(nonce, b"secret report", b"header")\npt = aes.decrypt(nonce, ct, b"header")      # fails loudly if tampered'),
            H('The key distribution problem'),
            T('If you and a friend have never met, how do you agree on a shared key over an internet someone is watching? Sending it in plain text defeats the purpose. This is solved by **asymmetric cryptography** (next lesson).'),
            C('warning', 'Never roll your own crypto', 'Use well-reviewed libraries and standard algorithms. Homemade crypto is almost always broken.')
          ],
          terms: [['Plaintext / Ciphertext', 'Readable data / encrypted data.'], ['Key', 'Secret value controlling encryption and decryption.'], ['Symmetric encryption', 'Same key used to encrypt and decrypt.'], ['AES', 'Advanced Encryption Standard, the most used symmetric cipher.'], ['AEAD', 'Authenticated encryption that provides confidentiality and integrity.'], ['Nonce / IV', 'Unique value per encryption to ensure different ciphertexts.']],
          quiz: [
            ['In symmetric encryption…', ['Two different keys are used', 'The same key encrypts and decrypts', 'No key is used', 'Only hashing is used'], 1, 'Symmetric = shared key.'],
            ['Which is a modern recommended cipher mode?', ['ECB', 'AES-GCM', 'RC4', 'DES'], 1, 'AES-GCM provides authenticated encryption.'],
            ['Kerckhoffs’s principle says security should depend on…', ['Secret algorithm', 'Secret key', 'Hidden source code', 'Obscure file names'], 1, 'Assume the algorithm is public; protect the key.'],
            ['Main weakness of symmetric crypto alone?', ['Too slow', 'Securely sharing the key', 'Cannot encrypt files', 'Only works offline'], 1, 'The key distribution problem.'],
            ['Why is ECB mode bad?', ['Too slow', 'Identical plaintext blocks produce identical ciphertext, leaking patterns', 'Needs two keys', 'It is a hash'], 1, 'Patterns remain visible.']
          ]
        },
        {
          id: 'i2-l2-asymmetric', title: 'Asymmetric Encryption & Digital Signatures', minutes: 11,
          obj: ['Explain public/private key pairs', 'Describe encryption vs signing', 'Understand key exchange (Diffie-Hellman)', 'Recognize RSA, ECC and post-quantum algorithms'],
          blocks: [
            T('**Asymmetric (public-key) cryptography** uses a pair of mathematically linked keys. The **public key** can be shared with the world; the **private key** never leaves its owner.'),
            A('asymmetric-encryption', 'Anyone can lock a message with Bob’s public key, but only Bob’s private key unlocks it. Signing works in reverse.'),
            CMP('Encryption (confidentiality)', ['Encrypt with recipient’s PUBLIC key', 'Only recipient’s PRIVATE key decrypts', 'Solves "how do I send a secret"'], 'Digital signature (integrity + authenticity)', ['Sign with your PRIVATE key', 'Anyone verifies with your PUBLIC key', 'Proves who sent it and that it was not changed (non-repudiation)']),
            H('Key exchange'),
            T('Asymmetric crypto is slow, so in practice it is used to **agree on a symmetric key**. **(EC)Diffie-Hellman** lets two parties create a shared secret over a public channel. With **ephemeral** keys (ECDHE), each session gets a fresh key — this is **forward secrecy**: stealing the server key later cannot decrypt old traffic.'),
            TB(['Algorithm', 'Use', 'Notes'], [['RSA (2048+ bits)', 'Encryption, signatures', 'Widely used, large keys'], ['ECDSA / Ed25519', 'Signatures', 'Smaller, faster keys'], ['ECDHE / X25519', 'Key exchange', 'Forward secrecy'], ['ML-KEM (Kyber), ML-DSA (Dilithium)', 'Post-quantum KEM / signatures', 'NIST standards (FIPS 203/204), rolling out now']]),
            C('info', 'Quantum threat', 'A large quantum computer could break RSA and ECC. "Harvest now, decrypt later" attacks store encrypted traffic today. Browsers and messaging apps are already adopting hybrid post-quantum key exchange.'),
            K('bash', '# Generate an SSH key pair (safe, defensive)\nssh-keygen -t ed25519 -C "laptop-2026"\n# id_ed25519      -> PRIVATE key (keep secret, chmod 600)\n# id_ed25519.pub  -> PUBLIC key (copy to servers)'),
            C('defense', 'Protect private keys', 'Store them in hardware (Secure Enclave, TPM, YubiKey, HSM) when possible, protect them with a passphrase, and rotate them if a device is lost.')
          ],
          terms: [['Public key', 'Shareable key used to encrypt to someone or verify their signatures.'], ['Private key', 'Secret key used to decrypt or sign.'], ['Digital signature', 'Cryptographic proof of origin and integrity.'], ['Diffie-Hellman', 'Method for two parties to derive a shared secret over a public channel.'], ['Forward secrecy', 'Compromise of long-term keys does not expose past sessions.'], ['Post-quantum cryptography', 'Algorithms believed to resist quantum computer attacks.']],
          quiz: [
            ['To send Bob a secret, you encrypt with…', ['Your private key', 'Bob’s public key', 'Bob’s private key', 'A hash'], 1, 'Only Bob’s private key can decrypt it.'],
            ['A digital signature is created with…', ['The signer’s private key', 'The signer’s public key', 'A shared password', 'The recipient’s public key'], 0, 'Sign with private, verify with public.'],
            ['Forward secrecy ensures…', ['Faster encryption', 'Past sessions stay safe even if the long-term key leaks later', 'No certificates needed', 'Passwords are hashed'], 1, 'Ephemeral keys protect past traffic.'],
            ['Why combine asymmetric and symmetric crypto?', ['Asymmetric is slow, so it is used to agree on a fast symmetric key', 'Symmetric is insecure', 'It is required by HTTP', 'To save disk space'], 0, 'Hybrid systems get the best of both.'],
            ['ML-KEM is…', ['A hash function', 'A NIST post-quantum key encapsulation standard', 'A firewall', 'A malware family'], 1, 'Standardized in FIPS 203.']
          ]
        },
        {
          id: 'i2-l3-hashing-salting', title: 'Hashing, Salting & Password Storage', minutes: 10,
          obj: ['Explain properties of cryptographic hash functions', 'Distinguish hashing from encryption', 'Explain salts, rainbow tables and slow hashes', 'Store passwords correctly'],
          blocks: [
            T('A **hash function** turns any input into a fixed-size fingerprint. It is **one-way**: you cannot reverse it. Change one bit of input and the output changes completely (the avalanche effect).'),
            TB(['Property', 'Meaning'], [['Deterministic', 'Same input → same hash'], ['Pre-image resistant', 'Cannot find input from hash'], ['Collision resistant', 'Hard to find two inputs with the same hash'], ['Avalanche', 'Small change → totally different hash']]),
            CMP('Hashing', ['One-way', 'No key', 'Fixed-size output', 'Integrity checks, password storage'], 'Encryption', ['Two-way (reversible with key)', 'Uses a key', 'Output size ~ input size', 'Confidentiality']),
            A('hashing-salting', 'A random salt is added to each password before hashing, so identical passwords produce different hashes and precomputed rainbow tables become useless.'),
            H('Storing passwords'),
            T('Never store passwords in plain text or with reversible encryption. Use a **slow, salted, purpose-built password hash** so each guess is expensive for an attacker who steals the database.'),
            TB(['Choice', 'Verdict'], [['Plaintext / encrypted', 'Never'], ['MD5 / SHA-1 / plain SHA-256', 'Too fast — GPUs try billions per second'], ['bcrypt', 'Good'], ['scrypt', 'Good (memory-hard)'], ['Argon2id', 'Recommended (memory-hard)'], ['PBKDF2 (high iterations)', 'Acceptable, common for compliance']]),
            K('python', '# Vulnerable: fast unsalted hash\nimport hashlib\nstored = hashlib.md5(password.encode()).hexdigest()   # DON\'T\n\n# Secure: Argon2id with automatic salt (argon2-cffi)\nfrom argon2 import PasswordHasher\nph = PasswordHasher()\nstored = ph.hash(password)          # includes random salt + parameters\nph.verify(stored, login_attempt)     # raises on mismatch'),
            C('info', 'Pepper', 'A **pepper** is an extra secret added to all hashes and stored separately from the database (e.g. in an HSM). If only the database leaks, cracking becomes much harder.'),
            C('tip', 'Other uses of hashes', 'File integrity (sha256sum), digital signatures (sign the hash), Git commits, malware identification (IOC hashes), and blockchain.')
          ],
          terms: [['Hash function', 'One-way function producing a fixed-size digest.'], ['Salt', 'Random unique value added to each password before hashing.'], ['Rainbow table', 'Precomputed table of hashes for common passwords.'], ['Collision', 'Two different inputs producing the same hash.'], ['Argon2id', 'Modern memory-hard password hashing algorithm.'], ['Pepper', 'Secret value added to hashes, stored apart from the database.']],
          quiz: [
            ['Which is true of hashing?', ['It is reversible with a key', 'It is one-way', 'It needs a public key', 'Output size varies with input'], 1, 'Hashes cannot be reversed.'],
            ['What defeats rainbow tables?', ['Longer usernames', 'Unique salts per password', 'Encrypting the hash with ECB', 'Using MD5'], 1, 'Salts make precomputation impractical.'],
            ['Best choice for password storage?', ['SHA-1', 'MD5', 'Argon2id', 'AES encryption'], 2, 'Argon2id is slow and memory-hard by design.'],
            ['Why is plain SHA-256 a poor password hash?', ['It is broken', 'It is too fast for attackers with GPUs', 'It is too long', 'It is reversible'], 1, 'Speed helps attackers; password hashes must be slow.'],
            ['Two users with the same password and proper salting will have…', ['The same hash', 'Different hashes', 'No hash', 'Encrypted passwords'], 1, 'Unique salts produce unique hashes.']
          ]
        },
        {
          id: 'i2-l4-tls-pki', title: 'TLS, Certificates & PKI', minutes: 12,
          obj: ['Walk through a TLS 1.3 handshake', 'Explain X.509 certificates and the chain of trust', 'Describe certificate validation and revocation', 'Identify TLS misconfigurations'],
          blocks: [
            T('**TLS** (Transport Layer Security) is what puts the S in HTTPS. It combines everything you have learned: asymmetric crypto to authenticate and agree on keys, symmetric crypto for speed, and hashes/MACs for integrity.'),
            A('tls-handshake', 'ClientHello, ServerHello with certificate, key exchange, then an encrypted channel.'),
            S([['ClientHello', 'Client sends supported versions, cipher suites and its key share.'], ['ServerHello', 'Server picks parameters and sends its key share.'], ['Certificate + proof', 'Server sends its certificate and signs the handshake with its private key.'], ['Verify', 'Client validates the certificate chain, name and dates.'], ['Finished', 'Both derive session keys; all further data is encrypted (TLS 1.3 does this in one round trip).']]),
            H('Certificates and PKI'),
            T('A **certificate** binds a public key to a name (like `bank.example`) and is signed by a **Certificate Authority (CA)**. Your device ships with a list of trusted root CAs. **PKI** (Public Key Infrastructure) is the whole system of CAs, policies and revocation.'),
            A('pki-chain', 'Trust flows from a root CA to an intermediate CA to the leaf certificate for the website.'),
            TB(['Check', 'Fails when'], [['Signature chain', 'Not chaining to a trusted root'], ['Hostname', 'Name does not match the site'], ['Validity dates', 'Expired or not yet valid'], ['Revocation', 'Revoked via CRL/OCSP'], ['Key usage', 'Certificate not meant for server auth']]),
            CMP('Misconfigurations', ['TLS 1.0/1.1 or SSLv3 enabled', 'Weak ciphers (RC4, 3DES, export)', 'Expired certificates', 'Missing HSTS', 'Apps that skip certificate validation'], 'Good configuration', ['TLS 1.2 + 1.3 only', 'AEAD ciphers with forward secrecy', 'Automated renewal (ACME / Let’s Encrypt)', 'HSTS enabled', 'Strict validation; pinning only where justified']),
            K('bash', '# Inspect a certificate (safe)\nopenssl s_client -connect example.com:443 -servername example.com </dev/null \\\n  | openssl x509 -noout -subject -issuer -dates'),
            C('info', 'Certificate Transparency', 'Every publicly trusted certificate is logged in public CT logs. Defenders monitor them to spot certificates issued for look-alike or their own domains unexpectedly.')
          ],
          terms: [['TLS', 'Protocol securing data in transit.'], ['Certificate (X.509)', 'Signed document binding a public key to an identity.'], ['Certificate Authority', 'Trusted entity that issues certificates.'], ['Chain of trust', 'Path of signatures from leaf certificate to trusted root.'], ['OCSP / CRL', 'Mechanisms to check if a certificate was revoked.'], ['Certificate Transparency', 'Public logs of issued certificates.']],
          quiz: [
            ['During TLS, what proves the server owns its certificate?', ['The URL', 'Signing handshake data with the private key', 'A cookie', 'The IP address'], 1, 'Only the key owner can produce a valid signature.'],
            ['Which TLS versions should be enabled today?', ['SSLv3 and TLS 1.0', 'TLS 1.2 and 1.3', 'Only TLS 1.1', 'All of them'], 1, 'Older versions have known weaknesses.'],
            ['A browser warning says the name does not match. This means…', ['The certificate is for a different hostname', 'The site is fast', 'TLS 1.3 is used', 'Cookies are disabled'], 0, 'Hostname mismatch could indicate MITM or misconfiguration.'],
            ['What does an intermediate CA do?', ['Hosts websites', 'Issues leaf certificates on behalf of the root', 'Encrypts traffic', 'Blocks malware'], 1, 'Roots are kept offline; intermediates do daily signing.'],
            ['Certificate Transparency logs help defenders…', ['Speed up TLS', 'Detect unexpected certificates for their domains', 'Store passwords', 'Block DDoS'], 1, 'Monitoring CT reveals mis-issued or phishing certificates.']
          ]
        }
      ]
    },
    {
      id: 'i3-network-defense', title: 'Network Attacks & Defenses', summary: 'Firewalls, IDS/IPS, VPNs, man-in-the-middle and DDoS.',
      lessons: [
        {
          id: 'i3-l1-firewalls', title: 'Firewalls & Network Segmentation', minutes: 10,
          obj: ['Explain packet filtering, stateful and next-gen firewalls', 'Read and write simple firewall rules', 'Apply default-deny and least privilege to networks', 'Design segmentation with DMZs and VLANs'],
          blocks: [
            T('A **firewall** enforces rules about which traffic may pass between networks or into a host. It is like a guard checking every packet against a list.'),
            A('firewall-filter', 'Packets hit the rule list top to bottom; the first matching rule allows or blocks them.'),
            TB(['Type', 'Looks at', 'Notes'], [['Packet filter', 'IP, port, protocol', 'Simple, stateless'], ['Stateful', 'Connection state too', 'Allows return traffic automatically'], ['Next-gen (NGFW)', 'Applications, users, threats', 'Deep inspection, IPS, URL filtering'], ['WAF', 'HTTP requests', 'Protects web apps (layer 7)'], ['Host firewall', 'Traffic on one machine', 'Windows Defender Firewall, pf, nftables/ufw']]),
            K('bash', '# Host firewall on Ubuntu with ufw (default deny inbound)\nsudo ufw default deny incoming\nsudo ufw default allow outgoing\nsudo ufw allow from 10.0.5.0/24 to any port 22 proto tcp   # SSH only from admin subnet\nsudo ufw allow 443/tcp\nsudo ufw enable\nsudo ufw status verbose'),
            C('defense', 'Default deny', 'Block everything, then allow only what is needed. Also filter **outbound (egress)** traffic: it can stop malware calling home and data exfiltration.'),
            H('Segmentation'),
            T('A flat network lets an attacker who compromises one laptop reach everything. **Segmentation** splits the network into zones (VLANs/subnets) with firewalls between them, limiting **lateral movement**.'),
            L(['**DMZ** for public-facing servers', 'Separate zones for users, servers, databases, management, OT/IoT, guests', '**Micro-segmentation** for workload-to-workload rules in data centers and cloud']),
            C('warning', 'Rule sprawl', 'Old "any-any" rules and forgotten exceptions accumulate. Review rule sets regularly and remove unused rules.')
          ],
          terms: [['Firewall', 'Device or software that filters traffic by rules.'], ['Stateful inspection', 'Tracking connection state to allow legitimate return traffic.'], ['NGFW', 'Next-generation firewall with application awareness and threat prevention.'], ['DMZ', 'Network zone for public-facing services, isolated from internal networks.'], ['Egress filtering', 'Restricting outbound traffic.'], ['Lateral movement', 'Attacker moving from one compromised system to others.']],
          quiz: [
            ['Best default policy for inbound traffic?', ['Allow all', 'Deny all, allow only what is required', 'Allow from any private IP', 'Random'], 1, 'Default deny minimizes exposure.'],
            ['Why filter outbound traffic?', ['Faster downloads', 'To limit malware command-and-control and exfiltration', 'To save IP addresses', 'Not needed'], 1, 'Egress control catches compromised hosts calling out.'],
            ['A DMZ is used for…', ['Internal databases', 'Public-facing servers isolated from the internal network', 'Backups', 'Guest Wi-Fi only'], 1, 'DMZ separates internet-facing systems.'],
            ['Segmentation mainly limits…', ['Bandwidth', 'Lateral movement', 'Encryption', 'DNS'], 1, 'Zones contain breaches.'],
            ['A WAF primarily protects…', ['Wi-Fi', 'Web applications at layer 7', 'Hard drives', 'Email clients'], 1, 'WAFs inspect HTTP traffic.']
          ]
        },
        {
          id: 'i3-l2-ids-ips', title: 'Intrusion Detection & Prevention (IDS/IPS)', minutes: 9,
          obj: ['Differentiate IDS and IPS', 'Compare signature-based and anomaly-based detection', 'Understand false positives and negatives', 'Read a basic detection rule'],
          blocks: [
            T('Firewalls decide based on rules about *where* traffic goes. **IDS/IPS** look *inside* traffic or host activity for signs of attacks.'),
            A('ids-ips', 'An IDS watches a copy of traffic and raises alerts; an IPS sits inline and can block malicious packets.'),
            CMP('IDS (detection)', ['Passive — monitors a copy (SPAN/TAP)', 'Raises alerts', 'No risk of blocking legit traffic', 'Analyst must respond'], 'IPS (prevention)', ['Inline in the traffic path', 'Can drop/block automatically', 'False positive can break business', 'Faster containment']),
            TB(['Method', 'Strength', 'Weakness'], [['Signature-based', 'Precise for known attacks', 'Misses new / modified attacks'], ['Anomaly-based', 'Can catch novel attacks', 'More false positives; needs baselining'], ['Behavior/heuristic', 'Detects suspicious sequences', 'Needs tuning']]),
            K('text', '# Illustrative Suricata-style rule (detection only)\nalert http any any -> $HOME_NET any (msg:"Possible SQLi keyword in URI"; \\\n  http.uri; content:"UNION"; nocase; content:"SELECT"; nocase; distance:0; \\\n  classtype:web-application-attack; sid:1000001; rev:1;)'),
            TB(['Outcome', 'Meaning'], [['True positive', 'Real attack, alert fired'], ['False positive', 'Alert on benign activity'], ['True negative', 'Benign, no alert'], ['False negative', 'Real attack missed — the most dangerous']]),
            C('info', 'Network vs host', '**NIDS** (Snort, Suricata, Zeek) watch the network. **HIDS/EDR** (Wazuh, OSSEC, commercial EDR) watch processes, files and logs on endpoints. Encrypted traffic pushes more detection to endpoints.'),
            C('tip', 'Tuning', 'Too many false positives cause alert fatigue, and real attacks get ignored. Tune rules to your environment and measure precision.')
          ],
          terms: [['IDS', 'Intrusion Detection System: monitors and alerts.'], ['IPS', 'Intrusion Prevention System: inline and can block.'], ['Signature', 'Pattern matching a known attack.'], ['False positive', 'Alert on harmless activity.'], ['False negative', 'Missed real attack.'], ['Zeek', 'Open-source network monitoring framework that produces rich logs.']],
          quiz: [
            ['Key difference between IDS and IPS?', ['IDS blocks, IPS alerts', 'IPS is inline and can block; IDS alerts', 'No difference', 'IDS encrypts traffic'], 1, 'IPS sits in the path; IDS observes.'],
            ['Signature-based detection struggles with…', ['Known malware', 'New or modified attacks', 'Port scans it knows', 'Logs'], 1, 'No signature exists for novel attacks.'],
            ['Which outcome is most dangerous?', ['True positive', 'False positive', 'False negative', 'True negative'], 2, 'A missed attack goes unhandled.'],
            ['Why can an IPS false positive be costly?', ['It wastes disk', 'It can block legitimate business traffic', 'It deletes logs', 'It is illegal'], 1, 'Blocking real users disrupts operations.'],
            ['Anomaly-based detection requires…', ['A baseline of normal behavior', 'No data', 'Only signatures', 'Physical access'], 0, 'It flags deviations from normal.']
          ]
        },
        {
          id: 'i3-l3-vpns', title: 'VPNs & Secure Remote Access', minutes: 9,
          obj: ['Explain how VPN tunnels work', 'Compare site-to-site and remote-access VPNs', 'Know IPsec, WireGuard and SSL VPNs', 'Understand VPN limitations and modern alternatives (ZTNA)'],
          blocks: [
            T('A **VPN** creates an encrypted tunnel across an untrusted network (like the internet) so traffic between two points is private and tamper-proof.'),
            A('vpn-tunnel', 'Packets are encapsulated and encrypted inside the tunnel; outsiders only see encrypted traffic between the endpoints.'),
            TB(['Type', 'Use'], [['Site-to-site', 'Connects two offices or an office to the cloud permanently'], ['Remote access', 'Individual employees connect to the company network'], ['Consumer VPN', 'Privacy on public Wi-Fi; hides traffic from the local network/ISP']]),
            TB(['Protocol', 'Notes'], [['IPsec (IKEv2)', 'Standard for site-to-site, works at layer 3'], ['WireGuard', 'Modern, simple, fast, small codebase'], ['OpenVPN / SSL-VPN', 'TLS-based, works through most firewalls'], ['PPTP', 'Broken — never use']]),
            H('What a VPN does not do'),
            L(['It does not make you anonymous — the VPN provider sees your traffic metadata', 'It does not stop phishing or malware', 'Full-tunnel corporate VPNs give a connected device broad network access']),
            C('warning', 'VPN appliances are prime targets', 'Internet-facing VPN gateways from many vendors have had critical vulnerabilities exploited by ransomware and state actors. Patch them urgently and require MFA.'),
            C('defense', 'Toward zero trust', '**ZTNA** (Zero Trust Network Access) grants access to specific applications after checking identity and device health, instead of putting users on the whole network. You will study it in the Expert level.')
          ],
          terms: [['VPN', 'Encrypted tunnel over an untrusted network.'], ['IPsec', 'Suite of protocols securing IP traffic.'], ['WireGuard', 'Modern lightweight VPN protocol.'], ['Split tunneling', 'Only some traffic goes through the VPN.'], ['ZTNA', 'Zero Trust Network Access to individual applications.']],
          quiz: [
            ['Main purpose of a VPN?', ['Speed up internet', 'Encrypted tunnel over an untrusted network', 'Block all malware', 'Replace antivirus'], 1, 'VPNs protect traffic in transit.'],
            ['Which VPN protocol is broken and should not be used?', ['WireGuard', 'IPsec IKEv2', 'PPTP', 'OpenVPN'], 2, 'PPTP has known cryptographic weaknesses.'],
            ['Does a VPN protect you from phishing?', ['Yes, fully', 'No', 'Only on Fridays', 'Only on mobile'], 1, 'A VPN encrypts traffic; it does not judge what you click.'],
            ['Why are VPN gateways high-value targets?', ['They are internet-facing and grant network access', 'They store photos', 'They are cheap', 'They run games'], 0, 'Exploit the gateway and you are inside.'],
            ['ZTNA differs from traditional VPN by…', ['Giving full network access', 'Granting per-application access after identity and device checks', 'Not using encryption', 'Being slower'], 1, 'Least-privilege access per app.']
          ]
        },
        {
          id: 'i3-l4-mitm', title: 'Man-in-the-Middle Attacks', minutes: 10,
          obj: ['Explain how MITM attacks intercept traffic', 'Describe ARP spoofing, evil twin, DNS spoofing and SSL stripping conceptually', 'Explain why TLS with validation defeats MITM', 'Apply network and application defenses'],
          blocks: [
            T('In a **man-in-the-middle (MITM)** or **adversary-in-the-middle (AiTM)** attack, the attacker secretly sits between two parties, reading or altering what they exchange.'),
            A('mitm-attack', 'The attacker relays traffic between victim and server. With properly validated TLS, the attacker sees only encrypted data and certificate warnings.'),
            TB(['Technique', 'How the attacker gets in the middle', 'Defense'], [
              ['ARP spoofing', 'Fake ARP replies on the LAN claim to be the gateway', 'Dynamic ARP Inspection, 802.1X, encryption'],
              ['Evil twin Wi-Fi', 'Rogue hotspot with a familiar name', 'WPA3-Enterprise, VPN, avoid open networks'],
              ['DNS spoofing', 'Forged DNS answers', 'DNSSEC, DoH/DoT'],
              ['SSL stripping', 'Downgrading HTTPS to HTTP', 'HSTS + preload'],
              ['AiTM phishing proxy', 'Fake site relays login to real site and steals the session cookie', 'Phishing-resistant MFA (FIDO2), token binding, conditional access']
            ]),
            C('warning', 'Certificate warnings matter', 'If a browser or app shows a certificate error on a familiar site, especially on public Wi-Fi, do NOT click through. That warning is exactly what stops MITM.'),
            CMP('Vulnerable app', ['Accepts any certificate (validation disabled)', 'Sends tokens over HTTP', 'No HSTS'], 'Secure app', ['Full certificate and hostname validation', 'TLS everywhere', 'HSTS preload', 'Optional pinning for high-risk mobile apps']),
            K('python', '# Vulnerable: disabling verification (never in production)\nrequests.get("https://api.example", verify=False)\n\n# Secure: default verification (and optionally a custom CA bundle)\nrequests.get("https://api.example", timeout=10)'),
            ETHICS
          ],
          terms: [['MITM / AiTM', 'Attacker intercepting and possibly modifying communications.'], ['ARP spoofing', 'Poisoning ARP caches to redirect LAN traffic.'], ['SSL stripping', 'Downgrading a connection from HTTPS to HTTP.'], ['HSTS preload', 'Built-in browser list of HTTPS-only sites.'], ['Certificate pinning', 'App only accepts specific certificates or keys.']],
          quiz: [
            ['What makes MITM fail against HTTPS?', ['Fast Wi-Fi', 'Certificate validation proves the server identity', 'Cookies', 'Long URLs'], 1, 'Without the server’s private key the attacker cannot present a valid certificate.'],
            ['HSTS defends mainly against…', ['SQL injection', 'SSL stripping', 'Ransomware', 'Brute force'], 1, 'HSTS forces HTTPS so downgrade fails.'],
            ['AiTM phishing kits can bypass which MFA?', ['FIDO2 hardware keys', 'SMS and TOTP codes', 'Passkeys', 'None'], 1, 'Codes can be relayed; FIDO2 is origin-bound.'],
            ['`verify=False` in a client means…', ['Faster TLS', 'Certificate validation is disabled — MITM becomes possible', 'Stronger encryption', 'Nothing'], 1, 'Never disable verification in production.'],
            ['ARP spoofing works on…', ['The local network segment', 'Any website worldwide', 'Only DNS servers', 'Only IPv6'], 0, 'ARP is local to the broadcast domain.']
          ]
        },
        {
          id: 'i3-l5-ddos', title: 'DoS & DDoS Attacks', minutes: 9,
          obj: ['Differentiate DoS and DDoS', 'Classify volumetric, protocol and application-layer attacks', 'Explain amplification and botnets', 'Describe mitigation strategies'],
          blocks: [
            T('A **Denial-of-Service (DoS)** attack makes a service unavailable. A **Distributed DoS (DDoS)** uses thousands or millions of devices — usually a **botnet** of hijacked computers and IoT devices.'),
            A('ddos-attack', 'A botnet floods the target; a CDN/scrubbing network absorbs and filters the attack so real users still get through.'),
            TB(['Category', 'Target', 'Example'], [['Volumetric', 'Bandwidth', 'UDP floods, DNS/NTP/memcached amplification'], ['Protocol', 'Server/network state', 'SYN flood'], ['Application (L7)', 'App resources', 'HTTP floods hitting expensive pages, HTTP/2 rapid reset']]),
            H('Amplification'),
            T('Attackers send small requests with the victim’s spoofed IP to open servers (DNS, NTP, memcached) that send much larger responses to the victim. A tiny request can produce a reply tens to thousands of times bigger.'),
            S([['Prepare', 'Know your normal traffic, have a DDoS response plan and provider contacts.'], ['Absorb', 'Use CDN / anycast / cloud scrubbing services.'], ['Filter', 'Rate limiting, geo/IP reputation, WAF rules, challenge suspicious clients.'], ['Scale', 'Autoscaling and caching reduce load on origins.'], ['Hide origin', 'Do not expose origin IPs; allow traffic only from the CDN.']]),
            C('defense', 'Be a good internet citizen', 'Close open resolvers, enforce source-address validation (BCP 38) and secure IoT devices so your infrastructure is not used to attack others.'),
            C('info', 'Ransom DDoS', 'Some groups threaten a DDoS unless paid. Report to authorities and engage your DDoS provider rather than paying.')
          ],
          terms: [['DoS / DDoS', '(Distributed) Denial of Service attack on availability.'], ['Botnet', 'Network of compromised devices under attacker control.'], ['Amplification', 'Using third-party servers to multiply attack traffic.'], ['Scrubbing', 'Filtering attack traffic in a provider’s network.'], ['Anycast', 'Routing technique spreading traffic across many locations.']],
          quiz: [
            ['DDoS mainly attacks…', ['Confidentiality', 'Integrity', 'Availability', 'Authenticity'], 2, 'The goal is to make services unavailable.'],
            ['In an amplification attack, the attacker spoofs…', ['The victim’s IP address', 'Their own MAC', 'A certificate', 'A password'], 0, 'Responses are sent to the spoofed victim IP.'],
            ['An HTTP flood is which category?', ['Volumetric', 'Protocol', 'Application layer', 'Physical'], 2, 'It targets application resources.'],
            ['Why hide the origin server IP behind a CDN?', ['To look nice', 'So attackers cannot bypass the CDN protection', 'To speed DNS', 'It is required by TLS'], 1, 'Attackers otherwise hit the origin directly.'],
            ['BCP 38 refers to…', ['A password policy', 'Filtering spoofed source addresses at network edges', 'A TLS version', 'A malware family'], 1, 'Source address validation limits spoofing.']
          ]
        }
      ]
    },
    {
      id: 'i4-systems-identity', title: 'Identity, Hardening & Logging', summary: 'IAM, Windows and Linux hardening, and the logs that let you see attacks.',
      lessons: [
        {
          id: 'i4-l1-iam', title: 'Identity & Access Management (IAM)', minutes: 11,
          obj: ['Distinguish identification, authentication, authorization and accounting', 'Compare access control models (DAC, MAC, RBAC, ABAC)', 'Explain SSO, SAML, OAuth 2.0 and OpenID Connect', 'Apply least privilege, JIT access and access reviews'],
          blocks: [
            T('Identity is the new perimeter. Most breaches involve a stolen or misused identity, so controlling **who can access what** is central to security.'),
            TB(['Step (IAAA)', 'Question', 'Example'], [['Identification', 'Who do you claim to be?', 'Username'], ['Authentication', 'Prove it', 'Password + passkey'], ['Authorization', 'What may you do?', 'Role: read-only'], ['Accounting / auditing', 'What did you do?', 'Audit logs']]),
            TB(['Model', 'How access is decided'], [['DAC', 'Owner decides (file permissions)'], ['MAC', 'Central labels/clearances (military, SELinux)'], ['RBAC', 'By job role (HR, Finance, Admin)'], ['ABAC', 'By attributes: user, device, location, time, data sensitivity']]),
            H('Federation and SSO'),
            CMP('SAML 2.0 / OpenID Connect', ['Authentication — proving who the user is', 'Enables Single Sign-On across apps', 'OIDC adds an ID token on top of OAuth 2.0'], 'OAuth 2.0', ['Authorization — delegated access to APIs', 'Issues access tokens with scopes', 'Should not be used alone as "login"']),
            H('Privileged access'),
            L(['Separate admin accounts from daily accounts', '**Just-in-time (JIT)** elevation that expires automatically', '**PAM** vaults that rotate and record privileged credentials', 'Break-glass accounts stored securely and monitored']),
            S([['Joiner', 'Provision access based on role.'], ['Mover', 'Remove old access when roles change (avoid privilege creep).'], ['Leaver', 'Disable accounts immediately on departure.'], ['Review', 'Periodic access recertification by managers.']]),
            C('defense', 'Non-human identities', 'Service accounts, API keys and cloud workload identities now outnumber humans. Inventory them, scope them narrowly, rotate secrets, and prefer short-lived credentials.')
          ],
          terms: [['Authentication', 'Verifying identity.'], ['Authorization', 'Deciding what an authenticated identity may do.'], ['RBAC', 'Role-Based Access Control.'], ['ABAC', 'Attribute-Based Access Control.'], ['SSO', 'Single Sign-On: one login for many apps.'], ['OAuth 2.0', 'Framework for delegated authorization with access tokens.'], ['PAM', 'Privileged Access Management.']],
          quiz: [
            ['Checking whether a logged-in user may delete a record is…', ['Identification', 'Authentication', 'Authorization', 'Accounting'], 2, 'Authorization decides permissions.'],
            ['Which model grants access based on job function?', ['MAC', 'RBAC', 'DAC', 'None'], 1, 'Role-Based Access Control.'],
            ['OAuth 2.0 is primarily for…', ['Encrypting disks', 'Delegated authorization to APIs', 'Hashing passwords', 'Firewall rules'], 1, 'OIDC adds authentication on top.'],
            ['Privilege creep happens when…', ['Users keep old access after changing roles', 'Passwords are long', 'MFA is enabled', 'Logs are kept'], 0, 'Mover processes must remove old access.'],
            ['Just-in-time access means…', ['Permanent admin rights', 'Elevated rights granted temporarily when needed', 'Access only at midnight', 'No access ever'], 1, 'Reduces standing privileges.']
          ]
        },
        {
          id: 'i4-l2-windows-hardening', title: 'Windows & Active Directory Hardening', minutes: 11,
          obj: ['Understand Windows security building blocks (UAC, Defender, BitLocker)', 'Explain Active Directory and why attackers target it', 'Apply key hardening controls', 'Know common AD attack concepts and mitigations'],
          blocks: [
            T('Windows runs most corporate desktops, and **Active Directory (AD)** / **Entra ID** manages identities in most enterprises. Compromising AD often means compromising everything.'),
            TB(['Feature', 'Purpose'], [['UAC', 'Prompts before elevation to admin'], ['Microsoft Defender / EDR', 'Antivirus and behavior detection'], ['BitLocker', 'Full-disk encryption with TPM'], ['Credential Guard', 'Isolates credential secrets with virtualization'], ['LAPS', 'Unique, rotated local admin passwords per machine'], ['Attack Surface Reduction rules', 'Block risky behaviors like Office spawning scripts'], ['Windows Defender Firewall', 'Host-based filtering']]),
            H('Common AD attack concepts (and fixes)'),
            TB(['Concept', 'Idea', 'Mitigation'], [
              ['Pass-the-hash', 'Reusing captured NTLM hashes instead of passwords', 'LAPS, Credential Guard, disable NTLM where possible'],
              ['Kerberoasting', 'Requesting service tickets to crack weak service-account passwords offline', 'Long random/managed service account passwords (gMSA), AES'],
              ['Credential dumping', 'Extracting secrets from memory (LSASS)', 'LSA protection, EDR, no admin on workstations'],
              ['Excessive privileges', 'Too many Domain Admins, risky ACL paths', 'Tiered admin model, review paths with BloodHound (defensively)']
            ]),
            S([['Patch fast', 'Windows Update / WSUS / Intune with deadlines.'], ['Remove local admin', 'Users run as standard users; use LAPS.'], ['Tier administration', 'Domain admins only log into domain controllers (Tier 0).'], ['Block macros and scripts', 'Disable internet macros; constrained PowerShell; ASR rules.'], ['Enable logging', 'Sysmon, PowerShell script block logging, audit policies to SIEM.'], ['Baselines', 'Apply CIS Benchmarks or Microsoft security baselines.']]),
            K('text', '# Example PowerShell (run on your own machine) to check protections\nGet-MpComputerStatus | Select AMServiceEnabled, RealTimeProtectionEnabled\nGet-BitLockerVolume\nGet-LocalGroupMember -Group "Administrators"'),
            C('defense', 'Protect Tier 0', 'Domain controllers, AD admins, Entra ID global admins and identity sync servers are crown jewels. Use privileged access workstations and phishing-resistant MFA.')
          ],
          terms: [['Active Directory', 'Microsoft directory service for identities and policies in Windows networks.'], ['Entra ID', 'Microsoft’s cloud identity service (formerly Azure AD).'], ['LAPS', 'Local Administrator Password Solution.'], ['Kerberoasting', 'Offline cracking of service tickets for weak service-account passwords.'], ['Pass-the-hash', 'Authenticating with a stolen password hash.'], ['Group Policy', 'Central configuration management for Windows domains.']],
          quiz: [
            ['What does LAPS prevent?', ['Phishing', 'The same local admin password on every machine', 'DDoS', 'SQL injection'], 1, 'Unique passwords stop one hash unlocking all machines.'],
            ['Kerberoasting targets…', ['Weak service-account passwords', 'Wi-Fi keys', 'Browser cookies', 'BIOS'], 0, 'Use long managed passwords (gMSA).'],
            ['Tier 0 assets include…', ['Printers', 'Domain controllers and identity admins', 'Guest Wi-Fi', 'Web cache'], 1, 'They control the whole identity system.'],
            ['Credential Guard protects…', ['Disk files', 'Credential secrets in memory using virtualization', 'DNS', 'Email'], 1, 'Isolates LSA secrets.'],
            ['Which logging tool adds rich process and network telemetry on Windows?', ['Sysmon', 'Paint', 'Notepad', 'Calculator'], 0, 'Sysmon logs process creation, network connections and more.']
          ]
        },
        {
          id: 'i4-l3-linux-hardening', title: 'Linux Server Hardening', minutes: 10,
          obj: ['Harden SSH access', 'Apply patching, minimal packages and least privilege', 'Use host firewalls and mandatory access control', 'Audit a Linux server with standard tools'],
          blocks: [
            T('Linux runs most of the internet’s servers and containers. A freshly installed server should be hardened before it faces the network.'),
            S([['Update', 'Patch immediately; enable unattended security updates.'], ['Minimize', 'Remove unneeded packages and services.'], ['Users', 'Personal accounts with sudo; disable direct root login.'], ['SSH', 'Key-based auth only, MFA where possible, restricted sources.'], ['Firewall', 'nftables/ufw/firewalld default deny.'], ['MAC', 'Keep SELinux or AppArmor enforcing.'], ['Logging', 'Forward logs to a central SIEM; enable auditd.'], ['Integrity', 'File integrity monitoring (AIDE, Wazuh).']]),
            K('text', '# /etc/ssh/sshd_config  (hardened excerpt)\nPermitRootLogin no\nPasswordAuthentication no\nKbdInteractiveAuthentication no\nPubkeyAuthentication yes\nAllowGroups ssh-users\nMaxAuthTries 3\nX11Forwarding no'),
            CMP('Risky server', ['Root SSH with password', 'SELinux disabled to "make it work"', 'World-writable scripts in cron', 'No updates for months'], 'Hardened server', ['Key-only SSH, no root', 'SELinux/AppArmor enforcing', 'Strict file permissions', 'Automatic security patches']),
            K('bash', '# Audit your own server\nsudo lynis audit system            # hardening suggestions\nsudo ss -tulpn                      # listening services\nfind / -perm -4000 -type f 2>/dev/null   # list SUID binaries to review\nsudo journalctl -u ssh --since today | grep -i failed'),
            C('info', 'SUID binaries', 'Programs with the SUID bit run with the owner’s privileges (often root). Misconfigured SUID binaries are a classic privilege-escalation path, so review and minimize them.'),
            C('tip', 'Benchmarks', 'CIS Benchmarks and DISA STIGs give detailed, tested hardening checklists for each distribution.')
          ],
          terms: [['SSH hardening', 'Securing remote login: keys, no root, restricted access.'], ['SELinux / AppArmor', 'Mandatory access control frameworks limiting what processes can do.'], ['SUID', 'Permission bit running a program with its owner’s privileges.'], ['auditd', 'Linux audit daemon for detailed security events.'], ['Lynis', 'Open-source security auditing tool for Unix systems.'], ['Privilege escalation', 'Gaining higher permissions than originally granted.']],
          quiz: [
            ['Which SSH setting stops password guessing entirely?', ['PermitRootLogin yes', 'PasswordAuthentication no', 'X11Forwarding yes', 'Port 22'], 1, 'Key-only authentication removes password brute force.'],
            ['Why not disable SELinux to fix errors?', ['It is slow', 'It removes a key containment layer', 'It is required for SSH', 'It deletes files'], 1, 'Fix the policy instead of disabling protection.'],
            ['SUID binaries are risky because…', ['They are large', 'They run with the owner’s (often root) privileges', 'They are encrypted', 'They use UDP'], 1, 'Misconfigured ones enable privilege escalation.'],
            ['Which tool gives hardening suggestions on Linux?', ['Lynis', 'Photoshop', 'Excel', 'Paint'], 0, 'Lynis audits configuration.'],
            ['Best way to log in as admin on a hardened server?', ['Direct root login', 'Personal account + sudo', 'Shared admin password', 'Telnet'], 1, 'Accountability and least privilege.']
          ]
        },
        {
          id: 'i4-l4-logging', title: 'Logging & Monitoring Basics', minutes: 10,
          obj: ['Know which logs matter for security', 'Understand log formats, time sync and retention', 'Recognize suspicious patterns in logs', 'Explain centralized logging'],
          blocks: [
            T('You cannot detect or investigate what you did not log. Logs are the CCTV footage of your systems.'),
            TB(['Source', 'Useful events'], [['Identity provider', 'Logins, MFA failures, impossible travel, new devices'], ['Endpoints/EDR', 'Process creation, script execution, persistence'], ['Windows Security log', '4624 logon, 4625 failed logon, 4688 process creation, 4720 user created'], ['Linux', 'auth.log / journal: sudo, SSH, cron'], ['Firewall / proxy / DNS', 'Connections, blocked traffic, domains contacted'], ['Cloud audit (CloudTrail, Azure Activity)', 'API calls, policy changes'], ['Web servers / WAF', 'Requests, errors, blocked attacks']]),
            K('text', 'Dec 18 09:14:02 web01 sshd[2211]: Failed password for invalid user admin from 203.0.113.50 port 51234 ssh2\nDec 18 09:14:03 web01 sshd[2213]: Failed password for invalid user test from 203.0.113.50 port 51240 ssh2\nDec 18 09:14:09 web01 sshd[2230]: Accepted publickey for alice from 10.0.5.12 port 50022 ssh2'),
            T('The first two lines show automated guessing of non-existent users from an external IP; the third is a normal key-based login from the admin subnet.'),
            H('Good logging practice'),
            L(['**Centralize** logs off the host so attackers cannot erase them', '**Synchronize time** (NTP) so events line up across systems', 'Use structured formats (JSON) and consistent fields', 'Set **retention** to meet investigation and legal needs', 'Protect integrity: write-once storage, restricted access', 'Never log secrets, full card numbers or passwords']),
            A('siem-pipeline', 'Logs flow from sources to a collector, are normalized and correlated in the SIEM, and become alerts for analysts.'),
            C('warning', 'Logging failures are an OWASP Top 10 category', 'Many breaches go unnoticed for months because nothing was logged or nobody looked. Logging must be paired with alerting.')
          ],
          terms: [['Log', 'Timestamped record of an event.'], ['SIEM', 'Security Information and Event Management: central log analysis and alerting.'], ['NTP', 'Network Time Protocol for clock synchronization.'], ['Retention', 'How long logs are kept.'], ['Event ID 4625', 'Windows event for a failed logon.']],
          quiz: [
            ['Why send logs to a central server?', ['To save disk', 'So attackers cannot easily delete them and analysts can correlate', 'To make them public', 'It is faster'], 1, 'Centralization protects and connects evidence.'],
            ['Why is time synchronization important?', ['Laptops need it to boot', 'To correlate events across systems accurately', 'For Wi-Fi speed', 'It is not'], 1, 'Timelines depend on consistent clocks.'],
            ['Many "Failed password for invalid user" lines from one IP suggest…', ['Normal logins', 'Automated brute-force or spraying', 'A backup job', 'DNS issues'], 1, 'Classic guessing pattern.'],
            ['What should never be written to logs?', ['Timestamps', 'Usernames', 'Plaintext passwords and secrets', 'Event IDs'], 2, 'Logs are widely accessible; secrets must not appear.'],
            ['Windows event 4625 means…', ['Successful logon', 'Failed logon', 'New process', 'User deleted'], 1, '4625 = an account failed to log on.']
          ]
        }
      ]
    },
    {
      id: 'i5-security-programs', title: 'Vulnerability Management & Frameworks', summary: 'CVE, CVSS, patching programs, and NIST CSF 2.0, ISO 27001 and CIS Controls.',
      lessons: [
        {
          id: 'i5-l1-vuln-management', title: 'Vulnerability Management, CVE & CVSS', minutes: 11,
          obj: ['Explain the vulnerability management lifecycle', 'Read CVE identifiers and CVSS scores', 'Prioritize using exploitability (KEV, EPSS) and context', 'Run a sustainable patch program'],
          blocks: [
            T('New vulnerabilities are published every day — tens of thousands per year. You cannot fix all of them at once, so **vulnerability management** is about finding, prioritizing and fixing what matters most.'),
            S([['Discover', 'Asset inventory: you cannot scan what you do not know.'], ['Scan & assess', 'Authenticated vulnerability scanning, SCA for code dependencies, cloud posture tools.'], ['Prioritize', 'Combine severity, exploitation in the wild, exposure and asset value.'], ['Remediate', 'Patch, upgrade, reconfigure, or apply compensating controls.'], ['Verify', 'Rescan to confirm the fix.'], ['Report', 'Track metrics like time-to-remediate and SLA compliance.']]),
            H('CVE, CWE and CVSS'),
            TB(['Term', 'What it is', 'Example'], [['CVE', 'Unique ID for a specific public vulnerability', 'CVE-2021-44228 (Log4Shell)'], ['CWE', 'Category of weakness', 'CWE-89 SQL injection'], ['CVSS', 'Severity score 0.0–10.0 (v3.1 and v4.0)', '10.0 Critical'], ['KEV', 'CISA’s Known Exploited Vulnerabilities catalog', 'Actively exploited — fix first'], ['EPSS', 'Probability a CVE will be exploited soon', '0.97 = very likely']]),
            TB(['CVSS score', 'Severity'], [['0.1–3.9', 'Low'], ['4.0–6.9', 'Medium'], ['7.0–8.9', 'High'], ['9.0–10.0', 'Critical']]),
            C('warning', 'CVSS is not risk', 'A 9.8 on an isolated lab box may matter less than a 7.5 on your internet-facing VPN that is listed in KEV. Prioritize with exploitation data and business context.'),
            CMP('Ad-hoc patching', ['Patch when someone remembers', 'No inventory', 'Fix by CVSS only', 'No verification'], 'Mature program', ['Defined SLAs (e.g. KEV within days)', 'Automated inventory and scanning', 'Risk-based prioritization', 'Rescan and metrics']),
            C('info', 'Zero-days', 'A **zero-day** is a vulnerability exploited before a patch exists. Defense in depth, EDR, segmentation and fast mitigations (config changes, WAF rules) buy time.')
          ],
          terms: [['CVE', 'Common Vulnerabilities and Exposures identifier.'], ['CVSS', 'Common Vulnerability Scoring System for severity.'], ['CWE', 'Common Weakness Enumeration: types of weaknesses.'], ['KEV', 'CISA Known Exploited Vulnerabilities catalog.'], ['EPSS', 'Exploit Prediction Scoring System.'], ['Zero-day', 'Vulnerability exploited before a fix is available.'], ['Compensating control', 'Alternative safeguard when the primary fix is not possible.']],
          quiz: [
            ['A CVSS score of 9.3 is…', ['Low', 'Medium', 'High', 'Critical'], 3, '9.0–10.0 is Critical.'],
            ['Which should usually be patched FIRST?', ['A medium CVE on an internal printer', 'A vulnerability listed in CISA KEV on your internet-facing VPN', 'A low CVE on a lab VM', 'Cosmetic UI bugs'], 1, 'Known exploitation + exposure = top priority.'],
            ['CWE-89 refers to…', ['XSS', 'SQL injection', 'Buffer overflow', 'CSRF'], 1, 'CWE-89 is SQL injection.'],
            ['What does EPSS estimate?', ['Patch cost', 'Probability of exploitation', 'Number of users', 'Encryption strength'], 1, 'EPSS predicts exploitation likelihood.'],
            ['After patching, you should…', ['Delete the scanner', 'Rescan to verify the fix', 'Disable logging', 'Ignore it'], 1, 'Verification closes the loop.']
          ]
        },
        {
          id: 'i5-l2-frameworks', title: 'Security Frameworks: NIST CSF 2.0, ISO 27001 & CIS Controls', minutes: 10,
          obj: ['Explain why organizations use frameworks', 'Describe the six NIST CSF 2.0 functions', 'Understand ISO/IEC 27001 and certification', 'Use CIS Controls as a prioritized to-do list'],
          blocks: [
            T('Frameworks give organizations a common language and a structured way to build and measure a security program, instead of buying random tools.'),
            H('NIST Cybersecurity Framework 2.0'),
            T('Released in 2024, CSF 2.0 broadened the framework to every kind of organization and added **Govern** as a sixth function at the center.'),
            TB(['Function', 'Focus', 'Examples'], [['Govern', 'Strategy, roles, policy, supply-chain risk', 'Risk appetite, security leadership'], ['Identify', 'Assets and risks', 'Inventory, risk assessment'], ['Protect', 'Safeguards', 'IAM, training, encryption, patching'], ['Detect', 'Find attacks', 'Monitoring, SIEM'], ['Respond', 'Act on incidents', 'IR plan, communication'], ['Recover', 'Restore', 'Backups, lessons learned']]),
            A('defense-in-depth', 'Frameworks turn into layers of controls: governance, people, process and technology working together.'),
            H('ISO/IEC 27001'),
            T('An international standard for an **Information Security Management System (ISMS)**. Organizations can be **certified** by an accredited auditor. The 2022 version has 93 Annex A controls grouped into organizational, people, physical and technological themes.'),
            H('CIS Critical Security Controls'),
            T('A prioritized list of 18 controls (v8/8.1) such as asset inventory, data protection, secure configuration, account management, vulnerability management and audit logs. **Implementation Groups (IG1–IG3)** tell smaller organizations where to start.'),
            TB(['Framework', 'Best for'], [['NIST CSF 2.0', 'Program structure and board communication'], ['ISO 27001', 'Certifiable management system, customer trust'], ['CIS Controls', 'Practical, prioritized technical actions'], ['NIST SP 800-53', 'Detailed control catalog (US government)'], ['PCI DSS v4', 'Card payment environments'], ['SOC 2', 'Service provider assurance reports']]),
            C('tip', 'Compliance is not security', 'Passing an audit is a snapshot. Use frameworks to drive real risk reduction, not just checkboxes.')
          ],
          terms: [['NIST CSF', 'NIST Cybersecurity Framework; version 2.0 has six functions.'], ['ISMS', 'Information Security Management System.'], ['ISO/IEC 27001', 'International certifiable standard for an ISMS.'], ['CIS Controls', 'Prioritized set of 18 security best practices.'], ['Control', 'A safeguard that reduces risk.']],
          quiz: [
            ['Which function was added in NIST CSF 2.0?', ['Detect', 'Govern', 'Recover', 'Protect'], 1, 'Govern was added in 2024.'],
            ['ISO/IEC 27001 is about…', ['Coding standards', 'An Information Security Management System that can be certified', 'Network cables', 'Only cloud'], 1, 'It defines ISMS requirements.'],
            ['How many CIS Controls are in v8?', ['5', '10', '18', '93'], 2, 'v8 consolidated to 18 controls.'],
            ['Backups and restoration plans fall under which CSF function?', ['Identify', 'Recover', 'Detect', 'Govern'], 1, 'Recover restores capabilities.'],
            ['"Compliance is not security" means…', ['Compliance is useless', 'Passing audits does not guarantee real protection', 'Frameworks are illegal', 'Security is optional'], 1, 'Use frameworks to reduce actual risk.']
          ]
        }
      ]
    }
  ]
};
