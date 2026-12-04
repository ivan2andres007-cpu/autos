const SHIPPING_USD = 2200;
const MIN_RATE = 0.30;
const MAX_RATE = 0.50;
const FALLBACK_PYG_PER_USD = 6340;
const WA_NUMBER = '595985440004';
const RATE_CACHE_KEY = 'solar_usd_pyg_daily_v1';

let pygPerUsd = FALLBACK_PYG_PER_USD;
let rateSourceLabel = 'cambio ref.';

const SEGMENT_DEFAULTS = {
  economico: 8500,
  'suv-eco': 12000,
  mediano: 15000,
  'pickup-med': 21000,
  'alta-gama': 34000,
  deportivo: 36500,
};

const fmtUSD = (n) => '$' + Math.round(n).toLocaleString('en-US');
const fmtPYG = (n) => 'Gs.\u00a0' + Math.round(n).toLocaleString('es-PY');
const round10k = (n) => Math.round(n / 10000) * 10000;

function parseDigits(raw) {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  const val = parseInt(digits, 10);
  return Number.isFinite(val) ? Math.min(val, 500000) : 0;
}

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function updateCatalogPrices() {
  document.querySelectorAll('.unit-price-pyg[data-usd]').forEach((el) => {
    const usd = Number(el.getAttribute('data-usd'));
    if (Number.isFinite(usd) && usd > 0) {
      const pyg = round10k(usd * pygPerUsd);
      el.textContent = `Contado llave en mano \u00b7 Aprox. ${fmtPYG(pyg)}`;
    }
  });
}

async function fetchJsonWithTimeout(url, ms = 5000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function loadDailyExchangeRate(onRateUpdated) {
  const today = getTodayKey();

  try {
    const cached = JSON.parse(localStorage.getItem(RATE_CACHE_KEY) || 'null');
    if (cached && cached.date === today && cached.rate > 4000 && cached.rate < 12000) {
      pygPerUsd = cached.rate;
      rateSourceLabel = 'cambio del d\u00eda:';
      onRateUpdated();
      return;
    }
  } catch (_) {}

  const providers = [
    async () => {
      const data = await fetchJsonWithTimeout('https://open.er-api.com/v6/latest/USD');
      return Number(data?.rates?.PYG);
    },
    async () => {
      const data = await fetchJsonWithTimeout('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json');
      return Number(data?.usd?.pyg);
    },
    async () => {
      const data = await fetchJsonWithTimeout('https://latest.currency-api.pages.dev/v1/currencies/usd.min.json');
      return Number(data?.usd?.pyg);
    },
  ];

  for (const getRate of providers) {
    try {
      const rawRate = await getRate();
      if (Number.isFinite(rawRate) && rawRate > 4000 && rawRate < 12000) {
        pygPerUsd = Math.round(rawRate);
        rateSourceLabel = 'cambio del d\u00eda:';
        try {
          localStorage.setItem(RATE_CACHE_KEY, JSON.stringify({ date: today, rate: pygPerUsd }));
        } catch (_) {}
        onRateUpdated();
        return;
      }
    } catch (_) {}
  }
}

function initQuoter() {
  const $ = (id) => document.getElementById(id);
  const originEl = $('q-origin');
  const segmentEl = $('q-segment');
  const fobEl = $('q-fob');
  const rangeUsdEl = $('q-range-usd');
  const rangePygEl = $('q-range-pyg-vals');
  const rateLabelEl = $('q-rate-label');
  const valFobEl = $('q-val-fob');
  const valTaxEl = $('q-val-tax');
  const waBtn = $('calc-wa');
  const barFob = $('q-bar-fob');
  const barShip = $('q-bar-ship');
  const barTax = $('q-bar-tax');

  function render() {
    updateCatalogPrices();

    if (rateLabelEl) {
      rateLabelEl.textContent = `(${rateSourceLabel} ${pygPerUsd.toLocaleString('es-PY')}\u00a0Gs/USD)`;
    }

    if (!originEl || !segmentEl || !fobEl || !rangeUsdEl) return;

    const fob = parseDigits(fobEl.value);
    const taxMin = Math.round(fob * MIN_RATE);
    const taxMax = Math.round(fob * MAX_RATE);
    const minUSD = fob + SHIPPING_USD + taxMin;
    const maxUSD = fob + SHIPPING_USD + taxMax;
    const minPYG = round10k(minUSD * pygPerUsd);
    const maxPYG = round10k(maxUSD * pygPerUsd);

    rangeUsdEl.textContent = `${fmtUSD(minUSD)} \u2013 ${fmtUSD(maxUSD)}\u00a0USD`;
    if (rangePygEl) rangePygEl.textContent = `Aprox. ${fmtPYG(minPYG)} a ${fmtPYG(maxPYG)}`;
    if (valFobEl) valFobEl.textContent = `${fmtUSD(fob)}\u00a0USD`;
    if (valTaxEl) valTaxEl.textContent = `${fmtUSD(taxMin)} a ${fmtUSD(taxMax)}\u00a0USD`;

    if (barFob && barShip && barTax) {
      const gap = 4, usable = 480 - gap * 2;
      const wFob = fob ? Math.max(8, Math.round((fob / maxUSD) * usable)) : 0;
      const wShip = Math.max(8, Math.round((SHIPPING_USD / maxUSD) * usable));
      const wTax = Math.max(8, usable - wFob - wShip);
      barFob.setAttribute('x', '0');
      barFob.setAttribute('width', String(wFob));
      barShip.setAttribute('x', String(wFob + gap));
      barShip.setAttribute('width', String(wShip));
      barTax.setAttribute('x', String(wFob + gap + wShip + gap));
      barTax.setAttribute('width', String(wTax));
    }

    if (waBtn) {
      const originLabel = originEl.options[originEl.selectedIndex]?.text || '';
      const segmentLabel = segmentEl.options[segmentEl.selectedIndex]?.text || '';
      const msg = [
        'Hola Solar Import, quiero consultar una importaci\u00f3n:',
        `\u2022 Modalidad y origen: ${originLabel}`,
        `\u2022 Segmento: ${segmentLabel}`,
        `\u2022 Valor en origen: ${fmtUSD(fob)} USD`,
        `\u2022 Rango estimado puesto en Paraguay: ${fmtUSD(minUSD)} a ${fmtUSD(maxUSD)} USD (aprox. ${fmtPYG(minPYG)} a ${fmtPYG(maxPYG)} al cambio de ${pygPerUsd.toLocaleString('es-PY')} Gs/USD)`,
      ].join('\n');
      waBtn.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
    }
  }

  if (fobEl) {
    fobEl.addEventListener('input', render);
    fobEl.addEventListener('keyup', render);
    fobEl.addEventListener('change', () => {
      const v = parseDigits(fobEl.value);
      fobEl.value = v ? v.toLocaleString('en-US') : '';
      render();
    });
  }
  if (originEl) originEl.addEventListener('change', render);
  if (segmentEl) {
    segmentEl.addEventListener('change', () => {
      const preset = SEGMENT_DEFAULTS[segmentEl.value];
      if (preset && fobEl) fobEl.value = preset.toLocaleString('en-US');
      render();
    });
  }

  document.querySelectorAll('[data-pick-segment]').forEach((link) => {
    link.addEventListener('click', () => {
      const key = link.getAttribute('data-pick-segment');
      if (key && SEGMENT_DEFAULTS[key] && segmentEl && fobEl) {
        segmentEl.value = key;
        fobEl.value = SEGMENT_DEFAULTS[key].toLocaleString('en-US');
        render();
      }
    });
  });

  render();
  loadDailyExchangeRate(render);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initQuoter);
} else {
  initQuoter();
}