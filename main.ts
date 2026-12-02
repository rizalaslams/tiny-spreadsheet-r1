// Tiny spreadsheet: evaluates the formula subset of kit SPEC.md v1, exactly.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const IN = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const E = (e) => ({ e });
const isE = (v) => !!v && typeof v === 'object' && typeof v.e === 'string';
const cells = (t) => {
  const o = [];
  for (const l of t.split('\n')) {
    if (!l) continue;
    const q = l.indexOf('\t'), ref = l.slice(0, q);
    o.push({ ref, c: ref.charCodeAt(0) - 64, r: +ref.slice(1), s: l.slice(q + 1), f: l[q + 1] === '=' });
  }
  return o;
};
const TOK = /\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const lex = (src) => {
  const o = [];
  let at = 0;
  while (at < src.length && !/^\s*$/.test(src.slice(at))) {
    TOK.lastIndex = at;
    const m = TOK.exec(src);
    at = TOK.lastIndex;
    o.push(m[1] !== undefined ? ['n', +m[1]] : m[2] !== undefined ? ['s', m[2].slice(1, -1).replaceAll('""', '"')] : m[3] !== undefined ? ['r', m[3].replaceAll('$', '')] : m[4] !== undefined ? ['w', m[4].toUpperCase()] : ['o', m[5]]);
  }
  return o;
};
const parse = (src) => {
  const ts = lex(src);
  let i = 0;
  const op = (v) => ts[i] !== undefined && ts[i][0] === 'o' && ts[i][1] === v;
  const bin = (nx, os) => () => {
    let a = nx();
    while (ts[i] !== undefined && ts[i][0] === 'o' && os.includes(ts[i][1])) {
      const p = ts[i++][1];
      a = ['b', p, a, nx()];
    }
    return a;
  };
  const atom = () => {
    const t = ts[i++];
    if (t === undefined) throw 0;
    if (t[0] === 'n' || t[0] === 's') return ['l', t[1]];
    if (t[0] === 'r') {
      const [p, z] = t[1].split(':');
      if (z === undefined) return ['f', p.charCodeAt(0) - 64, +p.slice(1)];
      const a = [p.charCodeAt(0) - 64, +p.slice(1)], b = [z.charCodeAt(0) - 64, +z.slice(1)];
      return ['g', Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
    }
    if (t[0] === 'w') {
      if (op('(')) {
        i++;
        const as = [];
        if (!op(')')) for (as.push(cmp()); op(','); as.push(cmp())) i++;
        if (!op(')')) throw 0;
        i++;
        return ['u', t[1], as];
      }
      return t[1] === 'TRUE' || t[1] === 'FALSE' ? ['l', t[1] === 'TRUE'] : ['m', t[1]];
    }
    if (t[1] === '(') {
      const e = cmp();
      i++;
      return e;
    }
    throw 0;
  };
  const un = () => (op('-') || op('+')) ? ['n', ts[i++][1], un()] : atom();
  const pc = () => {
    let a = un();
    while (op('%')) {
      i++;
      a = ['p', a];
    }
    return a;
  };
  const pow = bin(pc, ['^']);
  const mul = bin(pow, ['*', '/']);
  const add = bin(mul, ['+', '-']);
  const cat = bin(add, ['&']);
  function cmp() {
    return bin(cat, ['=', '<>', '<', '>', '<=', '>='])();
  }
  const t = cmp();
  if (i !== ts.length) throw 0;
  return t;
};
const sheet = (cs) => {
  const K = (c, r) => r * 32 + c;
  const at = new Map();
  const forms = cs.filter((f) => f.f);
  for (const f of cs) {
    if (f.f) f.v = undefined;
    else f.v = f.s[0] === "'" ? f.s.slice(1) : f.s === 'TRUE' ? true : f.s === 'FALSE' ? false : /^-?\d+(\.\d+)?$/.test(f.s) ? +f.s : f.s;
    at.set(K(f.c, f.r), f);
  }
  const dep = new Map();
  for (const f of forms) {
    const o = new Set();
    const w = (n) => {
      if (n[0] === 'f') {
        const g = at.get(K(n[1], n[2]));
        if (g !== undefined && g.f) o.add(g);
      } else if (n[0] === 'g') {
        for (const g of forms) if (g.c >= n[1] && g.c <= n[3] && g.r >= n[2] && g.r <= n[4]) o.add(g);
      } else if (n[0] === 'b') {
        w(n[2]);
        w(n[3]);
      } else if (n[0] === 'n' || n[0] === 'p') w(n[0] === 'n' ? n[2] : n[1]);
      else if (n[0] === 'u') for (const a of n[2]) w(a);
    };
    w(f.a = parse(f.s.slice(1)));
    dep.set(f, [...o]);
  }
  const circ = new Set();
  {
    let n = 0;
    const ix = new Map(), lo = new Map(), st = [], on = new Set();
    const vis = (v) => {
      ix.set(v, n);
      lo.set(v, n);
      n++;
      st.push(v);
      on.add(v);
      for (const d of dep.get(v)) {
        if (!ix.has(d)) {
          vis(d);
          lo.set(v, Math.min(lo.get(v), lo.get(d)));
        } else if (on.has(d)) lo.set(v, Math.min(lo.get(v), ix.get(d)));
      }
      if (lo.get(v) === ix.get(v)) {
        const c = [];
        let d;
        do {
          d = st.pop();
          on.delete(d);
          c.push(d);
        } while (d !== v);
        if (c.length > 1 || dep.get(v).includes(v)) for (const x of c) circ.add(x);
      }
    };
    for (const f of forms) if (!ix.has(f)) vis(f);
  }
  const NUMRE = /^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
  const fin = (x) => Number.isFinite(x) ? x : E('#NUM!');
  const num = (v) => {
    if (typeof v === 'number') return v;
    if (v === null) return 0;
    if (isE(v)) return v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    const m = NUMRE.exec(v);
    return m === null ? E('#VALUE!') : m[2] ? +m[1] / 100 : +m[1];
  };
  const txt = (v) => {
    if (typeof v === 'string') return v;
    if (v === null) return '';
    if (isE(v)) return v;
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    return v === 0 ? '0' : String(Number(v.toPrecision(15)));
  };
  const bool = (v) => {
    if (typeof v === 'boolean') return v;
    if (isE(v)) return v;
    if (v === null) return false;
    if (typeof v === 'number') return v !== 0;
    const u = v.toUpperCase();
    return u === 'TRUE' ? true : u === 'FALSE' ? false : E('#VALUE!');
  };
  const rank = (v) => typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2;
  const ord = (a, b) => {
    if (a === null && b === null) return 0;
    if (a === null) a = typeof b === 'number' ? 0 : typeof b === 'string' ? '' : false;
    else if (b === null) b = typeof a === 'number' ? 0 : typeof a === 'string' ? '' : false;
    const ra = rank(a), rb = rank(b);
    if (ra !== rb) return ra < rb ? -1 : 1;
    if (ra === 1) {
      const x = a.toLowerCase(), y = b.toLowerCase();
      return x < y ? -1 : x > y ? 1 : 0;
    }
    const x = +a, y = +b;
    return x < y ? -1 : x > y ? 1 : 0;
  };
  const rect = (n) => n[0] === 'g' ? n.slice(1) : n[0] === 'f' ? [n[1], n[2], n[1], n[2]] : null;
  const grid = (q) => {
    const o = [];
    for (let r = q[1]; r <= q[3]; r++) for (let c = q[0]; c <= q[2]; c++) o.push(val(c, r));
    return o;
  };
  const trunc = (v) => isE(v) ? v : Math.trunc(v);
  const nums = (as) => {
    const o = [];
    for (const a of as) {
      const q = rect(a);
      if (q !== null) {
        for (const v of grid(q)) {
          if (isE(v)) return v;
          if (typeof v === 'number') o.push(v);
        }
      } else {
        const v = num(ev(a));
        if (isE(v)) return v;
        o.push(v);
      }
    }
    return o;
  };
  const look = (v, xs, t) => {
    let f = -1;
    for (let k = 0; k < xs.length; k++) {
      const x = xs[k];
      if (x === null || isE(x) || rank(x) !== rank(v)) continue;
      const o = ord(x, v);
      if (t === 0) {
        if (o === 0) return k;
      } else if (t === 1 ? o <= 0 : o >= 0) f = k;
      else break;
    }
    return f;
  };
  const side = (as, L) => {
    if (as.length < 1 || as.length > 2) return E('#VALUE!');
    const t = txt(ev(as[0]));
    if (isE(t)) return t;
    const n = as.length === 2 ? trunc(num(ev(as[1]))) : 1;
    if (isE(n)) return n;
    return n < 0 ? E('#VALUE!') : L ? t.slice(0, n) : n === 0 ? '' : t.slice(-n);
  };
  const part = (as, k) => {
    if (as.length !== 1) return E('#VALUE!');
    const x = num(ev(as[0]));
    if (isE(x)) return x;
    const n = Math.floor(x);
    if (n < 61 || n > 2958465) return E('#NUM!');
    const d = new Date((n - 25569) * 864e5);
    return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()][k];
  };
  const FN = {
    SUM: (as) => {
      const xs = nums(as);
      if (isE(xs)) return xs;
      let s = 0;
      for (const x of xs) s += x;
      return fin(s);
    },
    AVERAGE: (as) => {
      const xs = nums(as);
      if (isE(xs)) return xs;
      let s = 0;
      for (const x of xs) s += x;
      return xs.length === 0 ? E('#DIV/0!') : fin(s / xs.length);
    },
    MIN: (as) => {
      const xs = nums(as);
      if (isE(xs)) return xs;
      let m = xs.length ? xs[0] : 0;
      for (const x of xs) if (x < m) m = x;
      return m;
    },
    MAX: (as) => {
      const xs = nums(as);
      if (isE(xs)) return xs;
      let m = xs.length ? xs[0] : 0;
      for (const x of xs) if (x > m) m = x;
      return m;
    },
    COUNT: (as) => {
      let n = 0;
      for (const a of as) {
        const q = rect(a);
        if (q !== null) {
          for (const v of grid(q)) if (typeof v === 'number') n++;
          continue;
        }
        const v = ev(a);
        if (typeof v === 'number' || typeof v === 'boolean' || (typeof v === 'string' && !isE(num(v)))) n++;
      }
      return n;
    },
    IF: (as) => {
      if (as.length < 2 || as.length > 3) return E('#VALUE!');
      const c = bool(ev(as[0]));
      return isE(c) ? c : c ? ev(as[1]) : as.length === 3 ? ev(as[2]) : false;
    },
    VLOOKUP: (as) => {
      if (as.length < 3 || as.length > 4) return E('#VALUE!');
      const v = ev(as[0]);
      if (isE(v)) return v;
      if (v === null) return E('#N/A');
      const q = rect(as[1]);
      if (q === null) return E('#VALUE!');
      const col = trunc(num(ev(as[2])));
      if (isE(col)) return col;
      const ap = as.length === 4 ? bool(ev(as[3])) : true;
      if (isE(ap)) return ap;
      if (col < 1) return E('#VALUE!');
      if (col > q[2] - q[0] + 1) return E('#REF!');
      const k = look(v, grid([q[0], q[1], q[0], q[3]]), ap ? 1 : 0);
      return k < 0 ? E('#N/A') : val(q[0] + col - 1, q[1] + k);
    },
    INDEX: (as) => {
      if (as.length < 2 || as.length > 3) return E('#VALUE!');
      const q = rect(as[0]);
      if (q === null) return E('#VALUE!');
      let row = trunc(num(ev(as[1]))), col = 1;
      if (isE(row)) return row;
      if (as.length === 3) {
        col = trunc(num(ev(as[2])));
        if (isE(col)) return col;
      } else if (q[1] === q[3] && q[2] > q[0]) {
        col = row;
        row = 1;
      }
      if (row < 1 || col < 1) return E('#VALUE!');
      if (row > q[3] - q[1] + 1 || col > q[2] - q[0] + 1) return E('#REF!');
      return val(q[0] + col - 1, q[1] + row - 1);
    },
    MATCH: (as) => {
      if (as.length < 2 || as.length > 3) return E('#VALUE!');
      const v = ev(as[0]);
      if (isE(v)) return v;
      if (v === null) return E('#N/A');
      const q = rect(as[1]);
      if (q === null) return E('#VALUE!');
      let t = 1;
      if (as.length === 3) {
        t = trunc(num(ev(as[2])));
        if (isE(t)) return t;
        t = Math.sign(t);
      }
      if (q[1] !== q[3] && q[0] !== q[2]) return E('#N/A');
      const k = look(v, grid(q), t);
      return k < 0 ? E('#N/A') : k + 1;
    },
    CONCAT: (as) => {
      let s = '';
      for (const a of as) {
        const q = rect(a);
        for (const v of q !== null ? grid(q) : [ev(a)]) {
          const t = txt(v);
          if (isE(t)) return t;
          s += t;
        }
      }
      return s;
    },
    LEFT: (as) => side(as, true),
    RIGHT: (as) => side(as, false),
    LEN: (as) => {
      if (as.length !== 1) return E('#VALUE!');
      const t = txt(ev(as[0]));
      return isE(t) ? t : t.length;
    },
    DATE: (as) => {
      if (as.length !== 3) return E('#VALUE!');
      const p = [];
      for (const a of as) {
        const x = trunc(num(ev(a)));
        if (isE(x)) return x;
        p.push(x);
      }
      const y = p[0], mo = y * 12 + p[1] - 1;
      if (y < 1900 || y > 9999) return E('#NUM!');
      const yy = Math.floor(mo / 12);
      const ser = Date.UTC(yy, mo - yy * 12, 1) / 864e5 + p[2] - 1 + 25569;
      return ser < 61 || ser > 2958465 ? E('#NUM!') : ser;
    },
    YEAR: (as) => part(as, 0),
    MONTH: (as) => part(as, 1),
    DAY: (as) => part(as, 2),
  };
  function ev(n) {
    const k = n[0];
    if (k === 'l') return n[1];
    if (k === 'f') return val(n[1], n[2]);
    if (k === 'g') return E('#VALUE!');
    if (k === 'm') return E('#NAME?');
    if (k === 'n') {
      const v = ev(n[2]);
      if (n[1] === '+') return v;
      const x = num(v);
      return isE(x) ? x : x === 0 ? 0 : -x;
    }
    if (k === 'p') {
      const x = num(ev(n[1]));
      return isE(x) ? x : x / 100;
    }
    if (k === 'u') {
      const f = FN[n[1]];
      return f === undefined ? E('#NAME?') : f(n[2]);
    }
    return bin(n[1], ev(n[2]), ev(n[3]));
  }
  function bin(p, a, b) {
    if (p === '&') {
      const s = txt(a);
      if (isE(s)) return s;
      const t = txt(b);
      return isE(t) ? t : s + t;
    }
    if ('=<>'.includes(p[0])) {
      if (isE(a)) return a;
      if (isE(b)) return b;
      const o = ord(a, b);
      return p === '=' ? o === 0 : p === '<>' ? o !== 0 : p === '<' ? o < 0 : p === '>' ? o > 0 : p === '<=' ? o <= 0 : o >= 0;
    }
    const x = num(a);
    if (isE(x)) return x;
    const y = num(b);
    if (isE(y)) return y;
    if (p === '+') return fin(x + y);
    if (p === '-') return fin(x - y);
    if (p === '*') return fin(x * y);
    if (p === '/') return y === 0 ? E('#DIV/0!') : fin(x / y);
    if (x === 0 && y === 0) return E('#NUM!');
    if (x === 0 && y < 0) return E('#DIV/0!');
    return fin(Math.pow(x, y));
  }
  const val = (c, r) => {
    const f = at.get(K(c, r));
    if (f === undefined) return null;
    if (!f.f) return f.v;
    if (circ.has(f)) return E('#CIRC!');
    if (f.v === undefined) f.v = ev(f.a) ?? 0;
    return f.v;
  };
  return val;
};
const fmt = (v) => isE(v) ? v.e : typeof v === 'boolean' ? v ? 'TRUE' : 'FALSE' : typeof v === 'string' ? JSON.stringify(v) : v === null || v === 0 ? '0' : String(v);
mkdirSync(OUT, { recursive: true });
for (const id of readdirSync(IN).sort()) {
  const cs = cells(readFileSync(join(IN, id, 'workbook.txt'), 'utf8'));
  const val = sheet(cs);
  let o = '';
  for (const f of cs) if (f.f) o += f.ref + '\t' + fmt(val(f.c, f.r)) + '\n';
  mkdirSync(join(OUT, id), { recursive: true });
  writeFileSync(join(OUT, id, 'values.txt'), o);
}
