// Animation registry: id -> lazy loader. Each module default-exports mount(container, opts) -> { destroy() }.
// Static import() strings (not template literals) so bundlers / Capacitor can see every file.
export const ANIMATIONS = {
  'cia-triad': () => import('./cia-triad.js'),
  'threat-landscape': () => import('./threat-landscape.js'),
  'packet-journey': () => import('./packet-journey.js'),
  'tcp-handshake': () => import('./tcp-handshake.js'),
  'dns-resolution': () => import('./dns-resolution.js'),
  'http-request': () => import('./http-request.js'),
  'symmetric-encryption': () => import('./symmetric-encryption.js'),
  'asymmetric-encryption': () => import('./asymmetric-encryption.js'),
  'hashing-salting': () => import('./hashing-salting.js'),
  'tls-handshake': () => import('./tls-handshake.js'),
  'password-attack': () => import('./password-attack.js'),
  'mfa-flow': () => import('./mfa-flow.js'),
  'phishing-flow': () => import('./phishing-flow.js'),
  'malware-types': () => import('./malware-types.js'),
  'ransomware-lifecycle': () => import('./ransomware-lifecycle.js'),
  'firewall-filter': () => import('./firewall-filter.js'),
  'ids-ips': () => import('./ids-ips.js'),
  'vpn-tunnel': () => import('./vpn-tunnel.js'),
  'mitm-attack': () => import('./mitm-attack.js'),
  'ddos-attack': () => import('./ddos-attack.js'),
  'sql-injection': () => import('./sql-injection.js'),
  'xss-attack': () => import('./xss-attack.js'),
  'csrf-attack': () => import('./csrf-attack.js'),
  'buffer-overflow': () => import('./buffer-overflow.js'),
  'defense-in-depth': () => import('./defense-in-depth.js'),
  'zero-trust': () => import('./zero-trust.js'),
  'kill-chain': () => import('./kill-chain.js'),
  'incident-response': () => import('./incident-response.js'),
  'siem-pipeline': () => import('./siem-pipeline.js'),
  'cloud-shared-responsibility': () => import('./cloud-shared-responsibility.js'),
  'pki-chain': () => import('./pki-chain.js'),
  'ai-threat-detection': () => import('./ai-threat-detection.js'),
  'prompt-injection': () => import('./prompt-injection.js'),
  'adversarial-ml': () => import('./adversarial-ml.js'),
  'data-poisoning': () => import('./data-poisoning.js'),
  'deepfake-detection': () => import('./deepfake-detection.js'),
  'ai-soc-agent': () => import('./ai-soc-agent.js'),
};

export const ANIMATION_IDS = Object.keys(ANIMATIONS);

/** Mount an animation by id. Resolves to a handle with destroy(). Unknown ids render a friendly placeholder. */
export async function mountAnimation(id, container, opts = {}) {
  const loader = ANIMATIONS[id];
  if (!loader) {
    const d = document.createElement('div');
    d.className = 'ax ax-error';
    d.textContent = `Animation "${id}" is not available.`;
    container.appendChild(d);
    return { destroy() { d.remove(); } };
  }
  const mod = await loader();
  return mod.default(container, opts);
}
