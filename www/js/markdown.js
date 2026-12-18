// Mini markdown (inline only) + lightweight syntax tinting. Output is always escaped first.
import { esc } from './ui.js';

/** **bold**, *italic*, `code`, [text](https://url). Also supports _italic_ and line breaks. */
export function inlineMd(src) {
  const codes = [];
  let s = esc(src).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = s
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    .replace(/(^|\W)_([^_\s][^_]*)_(?=\W|$)/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, t, u) => `<a href="${u}" target="_blank" rel="noopener noreferrer" class="ext">${t}</a>`)
    .replace(/\n/g, '<br>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[+i]}</code>`);
}

const KW = {
  python: 'def class return if elif else for while in import from as with try except finally raise not and or is None True False lambda pass yield async await print',
  js: 'const let var function return if else for while of in new class extends import from export default async await try catch finally throw typeof null undefined true false this',
  sql: 'SELECT FROM WHERE AND OR INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE DROP JOIN ON AS ORDER BY GROUP LIMIT UNION NOT NULL LIKE IN PREPARE EXECUTE GRANT REVOKE',
  bash: 'sudo if then else fi for do done while case esac function echo export cd ls cat grep chmod chown apt brew pip npm curl ssh nmap openssl git',
};
KW.javascript = KW.js; KW.sh = KW.bash; KW.shell = KW.bash; KW.py = KW.python;

export function highlight(code, lang = 'text') {
  lang = (lang || 'text').toLowerCase();
  if (lang === 'text' || lang === 'plain') return esc(code);
  if (lang === 'http') {
    return code.split('\n').map(line => {
      let m;
      if ((m = line.match(/^(GET|POST|PUT|DELETE|PATCH|HEAD|OPTIONS)\s+(\S+)(\s+HTTP\/[\d.]+)?$/))) return `<span class="tk-k">${m[1]}</span> <span class="tk-s">${esc(m[2])}</span><span class="tk-c">${esc(m[3] || '')}</span>`;
      if ((m = line.match(/^(HTTP\/[\d.]+)\s+(\d{3})(.*)$/))) return `<span class="tk-c">${m[1]}</span> <span class="tk-n">${m[2]}</span><span class="tk-v">${esc(m[3])}</span>`;
      if ((m = line.match(/^([\w-]+):(.*)$/))) return `<span class="tk-h">${esc(m[1])}</span>:<span class="tk-s">${esc(m[2])}</span>`;
      return esc(line);
    }).join('\n');
  }
  const words = new Set((KW[lang] || '').split(' ').filter(Boolean).map(w => lang === 'sql' ? w.toUpperCase() : w));
  const comment = lang === 'sql' ? '--[^\\n]*' : (lang === 'python' || lang === 'py' || lang === 'bash' || lang === 'sh' || lang === 'shell') ? '#[^\\n]*' : '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/';
  const re = new RegExp(`(${comment})|("(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*'|\`[^\`]*\`)|(\\b\\d+(?:\\.\\d+)?\\b)|([A-Za-z_][\\w]*)(?=\\s*\\()|([A-Za-z_][\\w-]*)|(\\$\\{?\\w+\\}?)|([=<>!+\\-*/%&|]+)`, 'g');
  let out = '', last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    const [t, c, s, n, f, w, v, o] = m;
    if (c) out += `<span class="tk-c">${esc(t)}</span>`;
    else if (s) out += `<span class="tk-s">${esc(t)}</span>`;
    else if (n) out += `<span class="tk-n">${t}</span>`;
    else if (f) out += words.has(lang === 'sql' ? f.toUpperCase() : f) ? `<span class="tk-k">${esc(t)}</span>` : `<span class="tk-f">${esc(t)}</span>`;
    else if (w) out += words.has(lang === 'sql' ? w.toUpperCase() : w) ? `<span class="tk-k">${esc(t)}</span>` : esc(t);
    else if (v) out += `<span class="tk-v">${esc(t)}</span>`;
    else if (o) out += `<span class="tk-o">${esc(t)}</span>`;
    else out += esc(t);
    last = m.index + t.length;
    if (t.length === 0) re.lastIndex++;
  }
  return out + esc(code.slice(last));
}
