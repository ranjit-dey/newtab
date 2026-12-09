/**
 * Omnibar Smart Calculator & Live Unit Converter
 * Detects mathematical expressions and conversions in real-time in the center search bar.
 * Strict compliance with Rules: Crisp SVGs only (zero emojis), little rounded corners.
 */

(function () {
  'use strict';

  const OMNI_ICONS = {
    calculator: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"></rect><line x1="8" y1="6" x2="16" y2="6"></line><line x1="16" y1="14" x2="16" y2="18"></line><path d="M16 10h.01"></path><path d="M12 10h.01"></path><path d="M8 10h.01"></path><path d="M12 14h.01"></path><path d="M8 14h.01"></path><path d="M12 18h.01"></path><path d="M8 18h.01"></path></svg>`,
    converter: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"></polyline><path d="M3 11V9a4 4 0 0 1 4-4h14"></path><polyline points="7 23 3 19 7 15"></polyline><path d="M21 13v2a4 4 0 0 1-4 4H3"></path></svg>`,
    check: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>`
  };

  class OmniController {
    constructor() {
      this.searchInput = null;
      this.previewEl = null;
      this.currentResult = null;
      this.enabled = true;
    }

    init() {
      this.searchInput = document.getElementById('search-input');
      const searchContainer = document.getElementById('search-container');
      if (!this.searchInput || !searchContainer) return;

      // Create preview element if not exists
      this.previewEl = document.getElementById('omnictrl-preview');
      if (!this.previewEl) {
        this.previewEl = document.createElement('div');
        this.previewEl.id = 'omnictrl-preview';
        this.previewEl.className = 'omnictrl-preview glass-card';
        this.previewEl.style.display = 'none';
        searchContainer.appendChild(this.previewEl);
      }

      this.bindEvents();
    }

    bindEvents() {
      this.searchInput.addEventListener('input', () => {
        this.evaluateQuery(this.searchInput.value.trim());
      });

      this.searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Tab' && this.currentResult !== null && this.previewEl.style.display !== 'none') {
          e.preventDefault();
          this.applyResult();
        } else if (e.key === 'Escape') {
          this.hidePreview();
        }
      });

      this.previewEl.addEventListener('click', () => {
        this.applyResult();
      });

      // Hide on click outside
      document.addEventListener('click', (e) => {
        if (!this.searchInput.contains(e.target) && !this.previewEl.contains(e.target)) {
          this.hidePreview();
        }
      });
    }

    evaluateQuery(text) {
      if (!text || text.length < 2) {
        this.hidePreview();
        return;
      }

      // 1. Try Unit Conversion first
      const unitResult = this.tryUnitConversion(text);
      if (unitResult) {
        this.showPreview(unitResult.type, unitResult.expr, unitResult.result, unitResult.unit);
        return;
      }

      // 2. Try Math Expression
      const mathResult = this.tryMathEvaluation(text);
      if (mathResult) {
        this.showPreview('math', text, mathResult, '');
        return;
      }

      this.hidePreview();
    }

    tryMathEvaluation(query) {
      // Must contain math operators or functions and numbers
      if (!/[0-9]/.test(query)) return null;

      // Support "X% of Y"
      const pctMatch = query.match(/^([0-9.]+)\s*%\s*(?:of)\s*([0-9.]+)$/i);
      if (pctMatch) {
        const pct = parseFloat(pctMatch[1]);
        const total = parseFloat(pctMatch[2]);
        if (!isNaN(pct) && !isNaN(total)) {
          const val = (pct / 100) * total;
          return Number.isInteger(val) ? val.toString() : val.toFixed(4).replace(/\.?0+$/, '');
        }
      }

      // Check if string contains only valid math characters
      // numbers, +, -, *, /, %, ^, (, ), ., sqrt, abs, sin, cos, tan, pi, e
      let sanitized = query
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

      // Security check: only allow safe Math operations and numbers
      if (!/^[0-9+\-*/().Math,sqrtabsincoepPIE]+$/.test(sanitized)) {
        return null;
      }

      // Must have at least one operator to avoid triggering on plain numbers
      if (!/[+\-*/%]/.test(query) && !/sqrt|abs|sin|cos|tan|\^/i.test(query)) {
        return null;
      }

      try {
        // MV3 CSP-safe recursive-descent math evaluator (zero eval / new Function)
        const result = this.safeEvaluateMath(sanitized);

        if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
          return Number.isInteger(result) ? result.toLocaleString() : parseFloat(result.toFixed(6)).toString();
        }
      } catch (err) {
        return null;
      }

      return null;
    }

    safeEvaluateMath(expr) {
      const tokens = [];
      let i = 0;
      while (i < expr.length) {
        const ch = expr[i];
        if (/[0-9.]/.test(ch)) {
          let numStr = '';
          while (i < expr.length && /[0-9.]/.test(expr[i])) {
            numStr += expr[i++];
          }
          const num = parseFloat(numStr);
          if (isNaN(num)) return NaN;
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

      const parseExpr = () => {
        let left = parseTerm();
        while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
          const op = consume().value;
          const right = parseTerm();
          left = op === '+' ? left + right : left - right;
        }
        return left;
      };

      const parseTerm = () => {
        let left = parsePower();
        while (peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/' || peek().value === '%')) {
          const op = consume().value;
          const right = parsePower();
          if (op === '*') left *= right;
          else if (op === '/') left /= right;
          else left %= right;
        }
        return left;
      };

      const parsePower = () => {
        let base = parseUnary();
        if (peek() && peek().type === 'op' && peek().value === '**') {
          consume();
          const exp = parsePower();
          return Math.pow(base, exp);
        }
        return base;
      };

      const parseUnary = () => {
        if (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
          const op = consume().value;
          const val = parseUnary();
          return op === '-' ? -val : val;
        }
        return parsePrimary();
      };

      const parsePrimary = () => {
        const tok = peek();
        if (!tok) return NaN;
        if (tok.type === 'num') {
          consume();
          return tok.value;
        }
        if (tok.type === 'fn') {
          const fnName = consume().value;
          if (!peek() || peek().value !== '(') return NaN;
          consume(); // '('
          const arg = parseExpr();
          if (!peek() || peek().value !== ')') return NaN;
          consume(); // ')'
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

    tryUnitConversion(query) {
      const match = query.match(/^([0-9.]+)\s*([a-z°]+)\s*(?:to|in|=)\s*([a-z°]+)$/i);
      if (!match) return null;

      const val = parseFloat(match[1]);
      const from = match[2].toLowerCase();
      const to = match[3].toLowerCase();

      if (isNaN(val)) return null;

      // Temperature
      if ((from === 'c' || from === '°c') && (to === 'f' || to === '°f')) {
        const res = (val * 9 / 5) + 32;
        return { type: 'unit', expr: `${val}°C to °F`, result: res.toFixed(1), unit: '°F' };
      }
      if ((from === 'f' || from === '°f') && (to === 'c' || to === '°c')) {
        const res = (val - 32) * 5 / 9;
        return { type: 'unit', expr: `${val}°F to °C`, result: res.toFixed(1), unit: '°C' };
      }

      // Distance / Length
      const lengthMap = {
        km: 1000, m: 1, cm: 0.01, mm: 0.001,
        miles: 1609.344, mile: 1609.344, mi: 1609.344,
        feet: 0.3048, ft: 0.3048,
        inches: 0.0254, inch: 0.0254, in: 0.0254,
        yards: 0.9144, yd: 0.9144
      };
      if (lengthMap[from] && lengthMap[to]) {
        const meters = val * lengthMap[from];
        const res = meters / lengthMap[to];
        return { type: 'unit', expr: `${val} ${from} to ${to}`, result: parseFloat(res.toFixed(4)).toString(), unit: to };
      }

      // Weight / Mass
      const weightMap = {
        kg: 1000, g: 1, mg: 0.001,
        lbs: 453.592, lb: 453.592,
        oz: 28.3495
      };
      if (weightMap[from] && weightMap[to]) {
        const grams = val * weightMap[from];
        const res = grams / weightMap[to];
        return { type: 'unit', expr: `${val} ${from} to ${to}`, result: parseFloat(res.toFixed(4)).toString(), unit: to };
      }

      // Web Pixels & REM (16px base)
      if (from === 'px' && to === 'rem') {
        const res = val / 16;
        return { type: 'unit', expr: `${val}px to rem`, result: parseFloat(res.toFixed(4)).toString(), unit: 'rem' };
      }
      if (from === 'rem' && to === 'px') {
        const res = val * 16;
        return { type: 'unit', expr: `${val}rem to px`, result: parseFloat(res.toFixed(1)).toString(), unit: 'px' };
      }

      // Time
      const timeMap = {
        seconds: 1, s: 1, sec: 1,
        minutes: 60, min: 60, mins: 60, m: 60,
        hours: 3600, hr: 3600, hrs: 3600, h: 3600,
        days: 86400, day: 86400, d: 86400
      };
      if (timeMap[from] && timeMap[to]) {
        const seconds = val * timeMap[from];
        const res = seconds / timeMap[to];
        return { type: 'unit', expr: `${val} ${from} to ${to}`, result: parseFloat(res.toFixed(4)).toString(), unit: to };
      }

      return null;
    }

    showPreview(type, expr, result, unit) {
      if (!this.previewEl) return;
      this.currentResult = `${result}${unit ? ' ' + unit : ''}`;

      const icon = type === 'math' ? OMNI_ICONS.calculator : OMNI_ICONS.converter;

      this.previewEl.innerHTML = `
        <div class="omnictrl-left">
          <span class="omnictrl-icon">${icon}</span>
          <span class="omnictrl-expr">${this.escapeHtml(expr)}</span>
          <span class="omnictrl-equals">=</span>
          <span class="omnictrl-result">${this.escapeHtml(this.currentResult)}</span>
        </div>
        <div class="omnictrl-right">
          <span class="omnictrl-hint">Press Tab to use</span>
        </div>
      `;

      this.previewEl.style.display = 'flex';
    }

    hidePreview() {
      if (this.previewEl) {
        this.previewEl.style.display = 'none';
      }
      this.currentResult = null;
    }

    applyResult() {
      if (this.currentResult !== null && this.searchInput) {
        this.searchInput.value = this.currentResult;
        navigator.clipboard?.writeText(this.currentResult).catch(() => {});

        if (this.previewEl) {
          const hint = this.previewEl.querySelector('.omnictrl-hint');
          if (hint) {
            hint.innerHTML = `${OMNI_ICONS.check} Copied to clipboard`;
            setTimeout(() => this.hidePreview(), 800);
          }
        }
      }
    }

    escapeHtml(str) {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }
  }

  window.OmniController = new OmniController();
})();
