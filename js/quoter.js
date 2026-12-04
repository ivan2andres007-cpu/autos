// Cotizador orientativo por rangos de Solar Import (sin precio fijo exacto)
const SHIPPING_USD = 2200;
const MIN_RATE = 0.30;
const MAX_RATE = 0.50;
const PYG_PER_USD = 7850;
const WA_NUMBER = '595985440004';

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

function parseDigits(raw) {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  const val = parseInt(digits, 10);
  return Number.isFinite(val) ? Math.min(val, 500000) : 0;
}

function initQuoter() {
  const $ = (id) => document.getElementById(id);
  const originEl = $('q-origin');
  const segmentEl = $('q-segment');
  const fobEl = $('q-fob');
  const rangeUsdEl = $('q-range-usd');
  if (!originEl || !segmentEl || !fobEl || !rangeUsdEl) return;

  const rangePygEl = $('q-range-pyg-vals');
  const valFobEl = $('q-val-fob');
  const valTaxEl = $('q-val-tax');
  const waBtn = $('calc-wa');
  const barFob = $('q-bar-fob');
  const barShip = $('q-bar-ship');
  const barTax = $('q-bar-tax');

  function render() {
    // Se usa el valor tal como está escrito; vacío o 0 muestra solo el envío fijo
    const fob = parseDigits(fobEl.value);
    const taxMin = Math.round(fob * MIN_RATE);
    const taxMax = Math.round(fob * MAX_RATE);
    const minUSD = fob + SHIPPING_USD + taxMin;
    const maxUSD = fob + SHIPPING_USD + taxMax;
    const minPYG = Math.round((minUSD * PYG_PER_USD) / 10000) * 10000;
    const maxPYG = Math.round((maxUSD * PYG_PER_USD) / 10000) * 10000;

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
        'Hola Solar Import, quiero consultar una importación:',
        `• Modalidad y origen: ${originLabel}`,
        `• Segmento: ${segmentLabel}`,
        `• Valor en origen: ${fmtUSD(fob)} USD`,
        `• Rango estimado puesto en Paraguay: ${fmtUSD(minUSD)} a ${fmtUSD(maxUSD)} USD (aprox. ${fmtPYG(minPYG)} a ${fmtPYG(maxPYG)})`,
      ].join('\n');
      waBtn.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
    }
  }

  // Actualización inmediata mientras se escribe y al confirmar
  fobEl.addEventListener('input', render);
  fobEl.addEventListener('change', () => {
    const v = parseDigits(fobEl.value);
    fobEl.value = v ? v.toLocaleString('en-US') : '';
    render();
  });
  originEl.addEventListener('change', render);
  segmentEl.addEventListener('change', () => {
    const preset = SEGMENT_DEFAULTS[segmentEl.value];
    if (preset) fobEl.value = preset.toLocaleString('en-US');
    render();
  });

  document.querySelectorAll('[data-pick-segment]').forEach((link) => {
    link.addEventListener('click', () => {
      const key = link.getAttribute('data-pick-segment');
      if (key && SEGMENT_DEFAULTS[key]) {
        segmentEl.value = key;
        fobEl.value = SEGMENT_DEFAULTS[key].toLocaleString('en-US');
        render();
      }
    });
  });

  render();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initQuoter);
} else {
  initQuoter();
}
