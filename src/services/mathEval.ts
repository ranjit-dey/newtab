export interface OmniEvalResult {
  kind: 'math' | 'unit';
  expr: string;
  result: string;
}

function safeEvaluateMath(expr: string): number {
  type Token = { type: 'num'; value: number } | { type: 'fn'; value: string } | { type: 'op'; value: string };
  const tokens: Token[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        numStr += expr[i++];
      }
      const num = parseFloat(numStr);
      if (Number.isNaN(num)) return NaN;
      tokens.push({ type: 'num', value: num });
      continue;
    }
    if (expr.startsWith('Math.PI', i)) {
      tokens.push({ type: 'num', value: Math.PI });
      i += 7;
      continue;
    }
    if (expr.startsWith('Math.E', i)) {
      tokens.push({ type: 'num', value: Math.E });
      i += 6;
      continue;
    }
    const fnMatch = expr.slice(i).match(/^Math\.(sqrt|abs|sin|cos|tan)\(/);
    if (fnMatch) {
      tokens.push({ type: 'fn', value: fnMatch[1] });
      tokens.push({ type: 'op', value: '(' });
      i += fnMatch[0].length;
      continue;
    }
    if (expr.startsWith('**', i)) {
      tokens.push({ type: 'op', value: '**' });
      i += 2;
      continue;
    }
    if ('+-*/%()'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    return NaN;
  }

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const parseExpr = (): number => {
    let left = parseTerm();
    while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value as string;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  const parseTerm = (): number => {
    let left = parsePower();
    while (peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/' || peek().value === '%')) {
      const op = consume().value as string;
      const right = parsePower();
      if (op === '*') left *= right;
      else if (op === '/') left /= right;
      else left %= right;
    }
    return left;
  };

  const parsePower = (): number => {
    const base = parseUnary();
    if (peek() && peek().type === 'op' && peek().value === '**') {
      consume();
      return Math.pow(base, parsePower());
    }
    return base;
  };

  const parseUnary = (): number => {
    if (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value as string;
      const val = parseUnary();
      return op === '-' ? -val : val;
    }
    return parsePrimary();
  };

  const parsePrimary = (): number => {
    const tok = peek();
    if (!tok) return NaN;
    if (tok.type === 'num') {
      consume();
      return tok.value;
    }
    if (tok.type === 'fn') {
      const fnName = consume().value as 'sqrt' | 'abs' | 'sin' | 'cos' | 'tan';
      if (!peek() || peek().value !== '(') return NaN;
      consume();
      const arg = parseExpr();
      if (!peek() || peek().value !== ')') return NaN;
      consume();
      return Math[fnName](arg);
    }
    if (tok.type === 'op' && tok.value === '(') {
      consume();
      const val = parseExpr();
      if (!peek() || peek().value !== ')') return NaN;
      consume();
      return val;
    }
    return NaN;
  };

  const res = parseExpr();
  return pos === tokens.length ? res : NaN;
}

export function evaluateOmnibarExpression(raw: string): OmniEvalResult | null {
  const query = raw.trim();
  if (query.length < 2) return null;

  // 1. Unit Conversion
  const match = query.match(/^([0-9.]+)\s*([a-z°]+)\s*(?:to|in|=)\s*([a-z°]+)$/i);
  if (match) {
    const val = parseFloat(match[1]);
    const from = match[2].toLowerCase();
    const to = match[3].toLowerCase();
    if (!Number.isNaN(val)) {
      if ((from === 'c' || from === '°c') && (to === 'f' || to === '°f')) {
        return { kind: 'unit', expr: `${val}°C to °F`, result: `${((val * 9) / 5 + 32).toFixed(1)} °F` };
      }
      if ((from === 'f' || from === '°f') && (to === 'c' || to === '°c')) {
        return { kind: 'unit', expr: `${val}°F to °C`, result: `${(((val - 32) * 5) / 9).toFixed(1)} °C` };
      }
      const lengthMap: Record<string, number> = {
        km: 1000, m: 1, cm: 0.01, mm: 0.001,
        miles: 1609.344, mile: 1609.344, mi: 1609.344,
        feet: 0.3048, ft: 0.3048,
        inches: 0.0254, inch: 0.0254, in: 0.0254,
        yards: 0.9144, yd: 0.9144
      };
      if (lengthMap[from] && lengthMap[to]) {
        const res = (val * lengthMap[from]) / lengthMap[to];
        return { kind: 'unit', expr: `${val} ${from} to ${to}`, result: `${parseFloat(res.toFixed(4))} ${to}` };
      }
      const weightMap: Record<string, number> = { kg: 1000, g: 1, mg: 0.001, lbs: 453.592, lb: 453.592, oz: 28.3495 };
      if (weightMap[from] && weightMap[to]) {
        const res = (val * weightMap[from]) / weightMap[to];
        return { kind: 'unit', expr: `${val} ${from} to ${to}`, result: `${parseFloat(res.toFixed(4))} ${to}` };
      }
      if (from === 'px' && to === 'rem') {
        return { kind: 'unit', expr: `${val}px to rem`, result: `${parseFloat((val / 16).toFixed(4))} rem` };
      }
      if (from === 'rem' && to === 'px') {
        return { kind: 'unit', expr: `${val}rem to px`, result: `${parseFloat((val * 16).toFixed(1))} px` };
      }
      const timeMap: Record<string, number> = {
        seconds: 1, s: 1, sec: 1,
        minutes: 60, min: 60, mins: 60, m: 60,
        hours: 3600, hr: 3600, hrs: 3600, h: 3600,
        days: 86400, day: 86400, d: 86400
      };
      if (timeMap[from] && timeMap[to]) {
        const res = (val * timeMap[from]) / timeMap[to];
        return { kind: 'unit', expr: `${val} ${from} to ${to}`, result: `${parseFloat(res.toFixed(4))} ${to}` };
      }
    }
  }

  // 2. Percentage ("X% of Y")
  const pctMatch = query.match(/^([0-9.]+)\s*%\s*of\s*([0-9.]+)$/i);
  if (pctMatch) {
    const pct = parseFloat(pctMatch[1]);
    const total = parseFloat(pctMatch[2]);
    if (!Number.isNaN(pct) && !Number.isNaN(total)) {
      const val = (pct / 100) * total;
      return {
        kind: 'math',
        expr: query,
        result: Number.isInteger(val) ? val.toLocaleString() : parseFloat(val.toFixed(4)).toString()
      };
    }
  }

  // 3. Math Expression
  if (!/[0-9]/.test(query)) return null;
  const sanitized = query
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/\^/g, '**')
    .replace(/sqrt\(/g, 'Math.sqrt(')
    .replace(/abs\(/g, 'Math.abs(')
    .replace(/sin\(/g, 'Math.sin(')
    .replace(/cos\(/g, 'Math.cos(')
    .replace(/tan\(/g, 'Math.tan(')
    .replace(/pi/g, 'Math.PI')
    .replace(/\be\b/g, 'Math.E');

  if (!/^[0-9+\-*/().Math,sqrtabsincoepPIE]+$/.test(sanitized)) return null;
  if (!/[+\-*/%]/.test(query) && !/sqrt|abs|sin|cos|tan|\^/i.test(query)) return null;

  const val = safeEvaluateMath(sanitized);
  if (typeof val === 'number' && !Number.isNaN(val) && Number.isFinite(val)) {
    return {
      kind: 'math',
      expr: query,
      result: Number.isInteger(val) ? val.toLocaleString() : parseFloat(val.toFixed(6)).toString()
    };
  }

  return null;
}
