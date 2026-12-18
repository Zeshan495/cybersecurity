import { createPlayer, C, panel } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'HTTP request & response',
    build(k) {
      const br = k.node(70, 110, 112, 64, { icon: 'globe', label: 'Browser', color: C.cyan });
      const sv = k.node(490, 110, 112, 64, { icon: 'server', label: 'shop.example', color: C.violet });
      const wire = k.line(130, 110, 430, 110, { sw: 3 });
      const tunnel = k.rect(130, 88, 300, 44, { rx: 22, fill: `color-mix(in srgb, ${C.green} 12%, transparent)`, stroke: C.green, sw: 2, dash: '8 6' });
      const lock = k.icon('lock', 280, 70, 22, { color: C.green });
      const eve = k.node(280, 190, 120, 50, { icon: 'hacker', label: 'Eavesdropper', color: C.red, iconSize: 20 });
      const eveLine = k.line(280, 132, 280, 164, { color: C.red, dash: '3 5' });
      const eveSees = k.text(280, 232, '', { cls: 'sm mono', color: C.red });
      const tok = k.token('GET /login', { color: C.cyan, mono: true });
      const req = panel(k, 16, 250, 256, 102, { icon: false, lines: 3, lh: 18, top: 52 });
      const res = panel(k, 288, 250, 256, 102, { icon: false, lines: 3, lh: 18, top: 52 });
      req.lines.forEach(l => l.classList.add('mono')); res.lines.forEach(l => l.classList.add('mono'));
      return { br, sv, wire, tunnel, lock, eve, eveLine, eveSees, tok, req, res };
    },
    steps: [
      { caption: 'HTTP is request/response. The browser sends a method (GET/POST), a path and headers like Host, Cookie and User-Agent.' },
      { caption: 'The server answers with a status code (200 OK, 404, 500), response headers (Set-Cookie, Content-Type) and a body.' },
      { caption: 'Plain HTTP is readable by anyone on the path, such as public Wi-Fi or a compromised router. Passwords and cookies leak.' },
      { caption: 'HTTPS = HTTP inside TLS. The same request travels encrypted; an eavesdropper only sees scrambled bytes and the server name.' },
      { caption: 'Security headers harden it further: HSTS forces HTTPS, Secure + HttpOnly cookies, and Content-Security-Policy limits scripts.' },
    ],
    update(i, r, k) {
      const https = i >= 3;
      k.show([r.tunnel, r.lock], https);
      r.wire.style.stroke = https ? C.green : C.border;
      k.show([r.eve, r.eveLine, r.eveSees], i >= 2 && i <= 3);
      k.setText(r.eveSees, i === 2 ? 'pass=hunter2  ✓ read' : '9f#Kq@1z…  ✗ unreadable');
      r.eveSees.style.fill = i === 2 ? C.red : C.green;
      k.hl(r.eve, i === 2, C.red);
      const toServer = i !== 1;
      k.setText(r.tok.label, i === 1 ? '200 OK' : (https ? '🔒 encrypted' : 'POST /login'));
      r.tok.bg.style.stroke = i === 1 ? C.violet : (https ? C.green : C.cyan);
      k.move(r.tok, toServer ? 150 : 400, 110, true);
      k.after(80, () => k.move(r.tok, toServer ? 400 : 150, 110, false, 1600));
      k.hl(r.br, !toServer); k.hl(r.sv, toServer);
      r.req.set({ title: i === 4 ? 'Request (HTTPS)' : 'Request', color: C.cyan, lines: i === 0 ? ['GET /login HTTP/1.1', 'Host: shop.example', 'Cookie: session=…'] : ['POST /login HTTP/1.1', 'Host: shop.example', 'user=ana&pass=•••••'] });
      r.res.set({ title: i === 4 ? 'Response headers' : 'Response', color: i === 4 ? C.green : C.violet, lines: i === 4 ? ['Strict-Transport-Security', 'Set-Cookie: …; Secure; HttpOnly', 'Content-Security-Policy'] : ['HTTP/1.1 200 OK', 'Content-Type: text/html', 'Set-Cookie: session=…'] });
      k.opacity(r.res.g, i >= 1 ? 1 : .35);
    },
  });
}
