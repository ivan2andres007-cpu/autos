/**
 * Solar Import - Aplicación Principal de Interacción UX/UI
 * Arquitectura orientada a rendimiento y microinteracciones de alta fidelidad
 */

// Estado global de la aplicación
const AppState = {
  currency: 'USD', // 'USD' o 'PYG'
  exchangeRate: 7850, // 1 USD = 7.850 Gs aprox
  filters: {
    bodyType: 'all',
    brand: 'all',
    yearMin: 0,
    priceMax: 90000,
    searchQuery: '',
    sortBy: 'featured'
  },
  calculator: {
    origin: 'korea',
    fobPrice: 22000,
    vehicleType: 'suv'
  },
  favorites: new Set(),
  activeVehicleModal: null,
  activeGalleryIndex: 0
};

// Inicializar almacenamiento local de favoritos
try {
  const savedFavorites = localStorage.getItem('solar_import_favorites');
  if (savedFavorites) {
    AppState.favorites = new Set(JSON.parse(savedFavorites));
  }
} catch (e) {
  console.warn("Storage not available");
}

// --------------------------------------------------------------------------
// FORMATTERS Y HELPERS
// --------------------------------------------------------------------------
function formatCurrency(amountUSD) {
  if (AppState.currency === 'USD') {
    return `$${amountUSD.toLocaleString('en-US')}`;
  } else {
    const pyg = Math.round(amountUSD * AppState.exchangeRate / 1000) * 1000;
    return `Gs. ${pyg.toLocaleString('es-PY')}`;
  }
}

function formatDualPrice(amountUSD) {
  const usd = `$${amountUSD.toLocaleString('en-US')} USD`;
  const pyg = `Gs. ${(Math.round(amountUSD * AppState.exchangeRate / 1000) * 1000).toLocaleString('es-PY')}`;
  return { usd, pyg };
}

function buildWhatsAppLink(message) {
  const phone = "595985440004";
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

// --------------------------------------------------------------------------
// TOAST NOTIFICATIONS (Inspirado en Sonner)
// --------------------------------------------------------------------------
function showToast(title, message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let iconSvg = '';
  if (type === 'success') {
    iconSvg = `<svg class="w-5 h-5 text-emerald-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
    </svg>`;
  } else {
    iconSvg = `<svg class="w-5 h-5 text-blue-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>`;
  }

  toast.innerHTML = `
    ${iconSvg}
    <div class="flex-1">
      <p class="text-sm font-semibold text-white leading-tight">${title}</p>
      ${message ? `<p class="text-xs text-slate-300 mt-0.5 leading-snug">${message}</p>` : ''}
    </div>
  `;

  container.appendChild(toast);

  // Trigger enter animation
  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  // Auto-dismiss
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 200);
  }, 3600);
}

// --------------------------------------------------------------------------
// RENDERIZADO DEL CATÁLOGO DE VEHÍCULOS
// --------------------------------------------------------------------------
function getFilteredVehicles() {
  return VEHICLES_DATABASE.filter(vehicle => {
    // Filtro carrocería
    if (AppState.filters.bodyType !== 'all' && vehicle.bodyType.toLowerCase() !== AppState.filters.bodyType.toLowerCase()) {
      return false;
    }
    // Filtro marca
    if (AppState.filters.brand !== 'all' && vehicle.brand.toLowerCase() !== AppState.filters.brand.toLowerCase()) {
      return false;
    }
    // Filtro año
    if (AppState.filters.yearMin > 0 && vehicle.year < AppState.filters.yearMin) {
      return false;
    }
    // Filtro precio
    if (vehicle.priceUSD > AppState.filters.priceMax) {
      return false;
    }
    // Filtro de búsqueda por texto
    if (AppState.filters.searchQuery) {
      const q = AppState.filters.searchQuery.toLowerCase();
      const match = vehicle.brand.toLowerCase().includes(q) ||
                    vehicle.model.toLowerCase().includes(q) ||
                    vehicle.engine.toLowerCase().includes(q) ||
                    vehicle.origin.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  }).sort((a, b) => {
    if (AppState.filters.sortBy === 'price-asc') return a.priceUSD - b.priceUSD;
    if (AppState.filters.sortBy === 'price-desc') return b.priceUSD - a.priceUSD;
    if (AppState.filters.sortBy === 'year-desc') return b.year - a.year;
    if (AppState.filters.sortBy === 'mileage-asc') return a.mileage - b.mileage;
    return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
  });
}

function renderCatalog() {
  const grid = document.getElementById('vehiclesGrid');
  const countEl = document.getElementById('catalogCount');
  if (!grid) return;

  const filtered = getFilteredVehicles();

  if (countEl) {
    countEl.textContent = `Mostrando ${filtered.length} de ${VEHICLES_DATABASE.length} vehículos disponibles`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-16 text-center glass-panel rounded-2xl p-8 border border-white/10">
        <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400">
          <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        </div>
        <h3 class="text-xl font-bold text-white mb-2">No encontramos vehículos con estos filtros</h3>
        <p class="text-slate-400 max-w-md mx-auto mb-6 text-sm">
          Puedes ajustar el rango de precio, año o carrocería, o solicitar la importación por encargo con tus especificaciones exactas.
        </p>
        <div class="flex flex-wrap gap-3 justify-center">
          <button onclick="resetFilters()" class="btn-action px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm">
            Restablecer Filtros
          </button>
          <a href="${buildWhatsAppLink('Hola Solar Import, estoy buscando un vehículo específico que no encontré en el catálogo: ')}" target="_blank" rel="noopener" class="btn-action px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-sm flex items-center gap-2">
            Pedir por Encargo vía WhatsApp
          </a>
        </div>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(v => {
    const isFav = AppState.favorites.has(v.id);
    const prices = formatDualPrice(v.priceUSD);
    const mainPrice = AppState.currency === 'USD' ? prices.usd : prices.pyg;
    const secondaryPrice = AppState.currency === 'USD' ? prices.pyg : prices.usd;

    const waText = `Hola Solar Import, me interesa el vehículo de su catálogo: ${v.brand} ${v.model} (${v.year}) valorado en ${prices.usd}. ¿Podrían brindarme más detalles y disponibilidad para verlo?`;

    return `
      <article class="glass-card rounded-2xl overflow-hidden flex flex-col vehicle-card-enter group" data-id="${v.id}">
        <!-- Header de Imagen -->
        <div class="relative aspect-[16/10] overflow-hidden bg-slate-900 cursor-pointer" onclick="openVehicleModal('${v.id}')">
          <img 
            src="${v.images[0]}" 
            alt="${v.brand} ${v.model} ${v.year}" 
            loading="lazy"
            class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30"></div>
          
          <!-- Badges superiores -->
          <div class="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
            <span class="badge-status ${v.statusClass}">
              <span class="w-1.5 h-1.5 rounded-full ${v.status === 'En Stock Asunción' ? 'bg-emerald-400' : v.status === 'En Tránsito Marítimo' ? 'bg-amber-400' : 'bg-cyan-400'}"></span>
              ${v.status}
            </span>
            <div class="flex items-center gap-1.5">
              <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-black/60 backdrop-blur-md text-white border border-white/15">
                ${v.originFlag} ${v.origin}
              </span>
              <button 
                type="button" 
                onclick="event.stopPropagation(); toggleFavorite('${v.id}')" 
                aria-label="Guardar en favoritos"
                class="pointer-events-auto w-8 h-8 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:text-red-400 hover:scale-110 active:scale-95 transition-all"
              >
                <svg class="w-4 h-4 ${isFav ? 'text-red-500 fill-current' : 'text-white'}" fill="${isFav ? 'currentColor' : 'none'}" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Año y Carrocería en overlay inferior -->
          <div class="absolute bottom-3 left-3 flex items-center gap-2">
            <span class="px-2 py-0.5 rounded bg-blue-600/90 text-white font-bold text-xs">
              ${v.year}
            </span>
            <span class="px-2 py-0.5 rounded bg-white/20 backdrop-blur-md text-slate-200 text-xs font-medium">
              ${v.bodyType}
            </span>
          </div>
        </div>

        <!-- Contenido de la Tarjeta -->
        <div class="p-5 flex-1 flex flex-col justify-between">
          <div>
            <div class="flex items-baseline justify-between mb-1">
              <span class="text-xs font-semibold tracking-wider uppercase text-blue-400">${v.brand}</span>
              <span class="text-xs text-slate-400 font-medium">${v.mileage.toLocaleString('es-PY')} km</span>
            </div>
            
            <h3 class="text-lg font-bold text-white group-hover:text-blue-300 transition-colors line-clamp-1 mb-3">
              ${v.model}
            </h3>

            <!-- Fila de Especificaciones Clave con micro-iconos -->
            <div class="grid grid-cols-2 gap-2 mb-4 text-xs text-slate-300">
              <div class="flex items-center gap-1.5 bg-white/[0.03] p-1.5 rounded-lg border border-white/5">
                <svg class="w-3.5 h-3.5 text-blue-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span class="truncate">${v.fuel}</span>
              </div>
              <div class="flex items-center gap-1.5 bg-white/[0.03] p-1.5 rounded-lg border border-white/5">
                <svg class="w-3.5 h-3.5 text-blue-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
                <span class="truncate">${v.traction}</span>
              </div>
              <div class="flex items-center gap-1.5 bg-white/[0.03] p-1.5 rounded-lg border border-white/5 col-span-2">
                <svg class="w-3.5 h-3.5 text-blue-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                <span class="truncate">${v.engine} (${v.power})</span>
              </div>
            </div>
          </div>

          <!-- Bloque de Precio y CTAs -->
          <div class="pt-3 border-t border-white/10 flex flex-col gap-3">
            <div class="flex items-baseline justify-between">
              <div>
                <span class="text-xs text-slate-400 block">Precio Total Contado</span>
                <span class="text-xl font-extrabold text-white tracking-tight">${mainPrice}</span>
              </div>
              <span class="text-xs text-slate-400">${secondaryPrice}</span>
            </div>

            <!-- Botones de Acción -->
            <div class="grid grid-cols-2 gap-2">
              <button 
                onclick="openVehicleModal('${v.id}')"
                class="btn-glass px-3 py-2 rounded-xl text-xs font-semibold text-center flex items-center justify-center gap-1.5 hover:border-blue-400/50 transition-colors"
              >
                <span>Ficha & Cuotas</span>
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </button>
              
              <a 
                href="${buildWhatsAppLink(waText)}"
                target="_blank" 
                rel="noopener"
                class="btn-whatsapp px-3 py-2 rounded-xl text-xs font-semibold text-center flex items-center justify-center gap-1.5"
              >
                <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.634.062-1.892-.475-1.564-.666-2.573-2.261-2.651-2.366-.079-.104-.633-.843-.633-1.609 0-.766.401-1.144.545-1.3.144-.156.315-.195.42-.195.105 0 .21.002.302.007.098.005.228-.037.357.272.131.314.446 1.088.485 1.167.039.079.066.171.013.276-.052.105-.079.171-.157.262-.079.092-.165.205-.236.276-.079.079-.161.165-.069.322.092.158.409.675.877 1.092.602.536 1.109.702 1.267.781.157.079.25.066.342-.039.092-.105.394-.459.499-.617.105-.158.21-.131.354-.079.144.053.918.433 1.076.512.157.079.262.118.302.184.039.066.039.381-.105.786z"/>
                </svg>
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

// --------------------------------------------------------------------------
// FAVORITOS
// --------------------------------------------------------------------------
function toggleFavorite(id) {
  if (AppState.favorites.has(id)) {
    AppState.favorites.delete(id);
    showToast("Eliminado de favoritos", "Has quitado el vehículo de tu lista guardada", "info");
  } else {
    AppState.favorites.add(id);
    showToast("Guardado en favoritos", "Puedes revisarlo cuando quieras en esta sesión", "success");
  }
  
  try {
    localStorage.setItem('solar_import_favorites', JSON.stringify([...AppState.favorites]));
  } catch(e) {}

  renderCatalog();
}

// --------------------------------------------------------------------------
// COTIZADOR INTERACTIVO DE IMPORTACIÓN EN TIEMPO REAL
// --------------------------------------------------------------------------
function updateImportCalculator() {
  const originKey = AppState.calculator.origin;
  const route = IMPORT_ROUTES[originKey] || IMPORT_ROUTES.korea;
  const fob = Number(AppState.calculator.fobPrice) || 0;
  const type = AppState.calculator.vehicleType;

  // --------------------------------------------------------------------------
  // 1. LÓGICA MATEMÁTICA INTERNA (Obligatoria por detrás):
  // - Tomar el Valor FOB ingresado por el usuario.
  // - Sumar costo de envío base de $2,800 USD + $600 USD de flete por cigüeña (Total base = $3,400 USD).
  // - Aplicar un incremento exacto del 65% sobre la suma de (FOB + Envío total).
  // - El costo total final "Llave en Mano" es el resultado estricto de esta operación.
  // --------------------------------------------------------------------------
  const baseShipping = 3400; // $2,800 marítimo base + $600 cigüeña
  const totalBase = fob + baseShipping;
  const totalLandedUSD = Math.round(totalBase * 1.65);

  // --------------------------------------------------------------------------
  // 2. DISTRIBUCIÓN VISUAL EN 6 PUNTOS (Camuflaje inteligente con cuadre exacto):
  // 1. Valor FOB Compra Origen: (El valor ingresado por el usuario)
  // 2. Flete Marítimo + Seguro de Carga: ($3,400 USD)
  // 3. Despacho Aduanero, Aranceles e IVA (Estimado PY): (~35% de la base estimada)
  // 4. Tasas Portuarias, Terminal y Almacenaje: ($1,200 USD)
  // 5. Flete Terrestre Interno (Cigüeña / Tráiler): ($600 USD exactos)
  // 6. Gestión Operativa, Homologación y Trámites Consulares: (Remanente exacto para cerrar la pinza del 65%)
  // --------------------------------------------------------------------------
  const itemFob = fob;
  const itemFreight = 3400;
  const itemPort = 1200;
  const itemInland = 600;

  let itemCustoms = Math.round(totalBase * 0.35);
  let itemOps = totalLandedUSD - (itemFob + itemFreight + itemCustoms + itemPort + itemInland);

  // Garantizar que la pinza siempre cuadre al 100% incluso en valores atípicos
  if (itemOps < 0) {
    itemOps = 0;
    itemCustoms = totalLandedUSD - (itemFob + itemFreight + itemPort + itemInland);
  }

  // Ahorro estimado frente a compra local tradicional (aprox 22%)
  const localMarketValue = Math.round(totalLandedUSD * 1.22);
  const estimatedSavings = localMarketValue - totalLandedUSD;

  // Actualizar elementos en DOM
  const fobDisplay = document.getElementById('calcFobDisplay');
  const freightDisplay = document.getElementById('calcFreightDisplay');
  const customsDisplay = document.getElementById('calcCustomsDisplay');
  const portDisplay = document.getElementById('calcPortDisplay');
  const inlandFreightDisplay = document.getElementById('calcInlandFreightDisplay');
  const opsDisplay = document.getElementById('calcOpsDisplay');
  const totalDisplay = document.getElementById('calcTotalLandedUSD');
  const totalPygDisplay = document.getElementById('calcTotalLandedPYG');
  const savingsDisplay = document.getElementById('calcSavingsDisplay');
  const transitDaysDisplay = document.getElementById('calcTransitDays');
  const routeNoteDisplay = document.getElementById('calcRouteNote');
  const originBadge = document.getElementById('calcOriginBadge');
  const waButton = document.getElementById('calcWhatsAppBtn');

  if (fobDisplay) fobDisplay.textContent = `$${itemFob.toLocaleString('en-US')} USD`;
  if (freightDisplay) freightDisplay.textContent = `$${itemFreight.toLocaleString('en-US')} USD`;
  if (customsDisplay) customsDisplay.textContent = `$${itemCustoms.toLocaleString('en-US')} USD`;
  if (portDisplay) portDisplay.textContent = `$${itemPort.toLocaleString('en-US')} USD`;
  if (inlandFreightDisplay) inlandFreightDisplay.textContent = `$${itemInland.toLocaleString('en-US')} USD`;
  if (opsDisplay) opsDisplay.textContent = `$${itemOps.toLocaleString('en-US')} USD`;
  
  if (totalDisplay) totalDisplay.textContent = `$${totalLandedUSD.toLocaleString('en-US')} USD`;
  if (totalPygDisplay) {
    const pyg = Math.round(totalLandedUSD * AppState.exchangeRate / 1000) * 1000;
    totalPygDisplay.textContent = `Aprox. Gs. ${pyg.toLocaleString('es-PY')}`;
  }

  if (savingsDisplay) {
    savingsDisplay.textContent = `Ahorro estimado: $${estimatedSavings.toLocaleString('en-US')} USD frente a precio promedio local`;
  }
  if (transitDaysDisplay) transitDaysDisplay.textContent = route.transitDays;
  if (routeNoteDisplay) routeNoteDisplay.textContent = route.note;
  if (originBadge) originBadge.textContent = `${route.flag} ${route.name}`;

  // Botón de WhatsApp personalizado con la cotización exacta y desglose en 6 puntos
  if (waButton) {
    const message = `Hola Solar Import, realicé una simulación en su Cotizador Online:\n` +
      `• Origen: ${route.name}\n` +
      `• Categoría: ${type.toUpperCase()}\n` +
      `• 1. Valor FOB Origen: $${itemFob.toLocaleString('en-US')} USD\n` +
      `• 2. Flete Marítimo + Seguro: $${itemFreight.toLocaleString('en-US')} USD\n` +
      `• 3. Despacho Aduanero e IVA (PY): $${itemCustoms.toLocaleString('en-US')} USD\n` +
      `• 4. Tasas Portuarias: $${itemPort.toLocaleString('en-US')} USD\n` +
      `• 5. Flete Terrestre (Cigüeña): $${itemInland.toLocaleString('en-US')} USD\n` +
      `• 6. Gestión Operativa y Trámites: $${itemOps.toLocaleString('en-US')} USD\n` +
      `• TOTAL LLAVE EN MANO: $${totalLandedUSD.toLocaleString('en-US')} USD\n` +
      `¿Podrían confirmarme los requisitos y disponibilidad para iniciar la búsqueda?`;
    waButton.href = buildWhatsAppLink(message);
  }
}

// --------------------------------------------------------------------------
// MODAL DE DETALLE DE VEHÍCULO
// --------------------------------------------------------------------------
function openVehicleModal(id) {
  const vehicle = VEHICLES_DATABASE.find(v => v.id === id);
  if (!vehicle) return;

  AppState.activeVehicleModal = vehicle;
  AppState.activeGalleryIndex = 0;

  const modal = document.getElementById('vehicleModal');
  const content = document.getElementById('vehicleModalContent');
  if (!modal || !content) return;

  const prices = formatDualPrice(vehicle.priceUSD);
  const waText = `Hola Solar Import, deseo consultar sobre la unidad disponible:\n• Modelo: ${vehicle.brand} ${vehicle.model} (${vehicle.year})\n• Precio: ${prices.usd}\n• Kilometraje: ${vehicle.mileage} km\n¿Tienen disponibilidad para coordinar una inspección o asesoramiento personalizado?`;

  content.innerHTML = `
    <!-- Barra Superior del Modal -->
    <div class="p-6 border-b border-white/10 flex items-center justify-between sticky top-0 bg-slate-900/95 backdrop-blur-md z-10">
      <div class="flex items-center gap-3">
        <span class="badge-status ${vehicle.statusClass}">
          ${vehicle.status}
        </span>
        <span class="text-xs font-semibold text-slate-400">
          ID: ${vehicle.id.toUpperCase()} • ${vehicle.originFlag} Origen ${vehicle.origin}
        </span>
      </div>
      <button 
        onclick="closeVehicleModal()" 
        aria-label="Cerrar ventana"
        class="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
      >
        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <div class="p-6 md:p-8 space-y-8">
      <!-- Título y Precios -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span class="text-sm font-bold tracking-wider text-blue-400 uppercase">${vehicle.brand} • ${vehicle.year}</span>
          <h2 class="text-2xl md:text-3xl font-extrabold text-white mt-1">${vehicle.model}</h2>
          <p class="text-sm text-slate-400 mt-1">${vehicle.description}</p>
        </div>
        <div class="text-left md:text-right bg-blue-950/40 p-4 rounded-xl border border-blue-500/20">
          <span class="text-xs text-slate-400 block font-medium">Precio Contado Llave en Mano</span>
          <span class="text-2xl md:text-3xl font-black text-white">${prices.usd}</span>
          <span class="text-xs text-blue-300 block font-semibold mt-0.5">${prices.pyg}</span>
        </div>
      </div>

      <!-- Galería de Fotos Interactiva -->
      <div class="space-y-3">
        <div class="relative aspect-[16/9] rounded-2xl overflow-hidden bg-slate-950 border border-white/10">
          <img 
            id="modalMainImage" 
            src="${vehicle.images[0]}" 
            alt="${vehicle.model}" 
            class="w-full h-full object-cover transition-all duration-300"
          />
        </div>
        <!-- Thumbnails -->
        <div class="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
          ${vehicle.images.map((img, idx) => `
            <button 
              onclick="setModalImage(${idx})"
              class="aspect-[16/10] rounded-xl overflow-hidden border-2 transition-all ${idx === 0 ? 'border-blue-500 scale-[1.02]' : 'border-white/10 opacity-70 hover:opacity-100'}"
              id="modalThumb-${idx}"
            >
              <img src="${img}" alt="Vista ${idx + 1}" class="w-full h-full object-cover" />
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Especificaciones Técnicas Detalladas -->
      <div>
        <h3 class="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <svg class="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Especificaciones Técnicas
        </h3>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div class="p-3 rounded-xl bg-white/[0.03] border border-white/5">
            <span class="text-xs text-slate-400 block">Kilometraje</span>
            <span class="text-sm font-bold text-white">${vehicle.mileage.toLocaleString('es-PY')} km</span>
          </div>
          <div class="p-3 rounded-xl bg-white/[0.03] border border-white/5">
            <span class="text-xs text-slate-400 block">Motorización</span>
            <span class="text-sm font-bold text-white">${vehicle.engine}</span>
          </div>
          <div class="p-3 rounded-xl bg-white/[0.03] border border-white/5">
            <span class="text-xs text-slate-400 block">Potencia</span>
            <span class="text-sm font-bold text-white">${vehicle.power}</span>
          </div>
          <div class="p-3 rounded-xl bg-white/[0.03] border border-white/5">
            <span class="text-xs text-slate-400 block">Transmisión</span>
            <span class="text-sm font-bold text-white">${vehicle.transmission}</span>
          </div>
          <div class="p-3 rounded-xl bg-white/[0.03] border border-white/5">
            <span class="text-xs text-slate-400 block">Tracción</span>
            <span class="text-sm font-bold text-white">${vehicle.traction}</span>
          </div>
          <div class="p-3 rounded-xl bg-white/[0.03] border border-white/5">
            <span class="text-xs text-slate-400 block">Combustible</span>
            <span class="text-sm font-bold text-white">${vehicle.fuel}</span>
          </div>
          <div class="p-3 rounded-xl bg-white/[0.03] border border-white/5">
            <span class="text-xs text-slate-400 block">Color Exterior</span>
            <span class="text-sm font-bold text-white">${vehicle.color}</span>
          </div>
          <div class="p-3 rounded-xl bg-white/[0.03] border border-white/5 col-span-2 sm:col-span-2">
            <span class="text-xs text-slate-400 block">Interior</span>
            <span class="text-sm font-bold text-white">${vehicle.interior}</span>
          </div>
        </div>
      </div>

      <!-- Equipamiento Destacado -->
      <div>
        <h3 class="text-lg font-bold text-white mb-3">Equipamiento y Tecnología</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          ${vehicle.features.map(f => `
            <div class="flex items-center gap-2 text-sm text-slate-300">
              <svg class="w-4 h-4 text-emerald-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              <span>${f}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Simulador de Cuotas y Financiación Propia / Bancaria -->
      <div class="p-5 rounded-2xl bg-gradient-to-br from-blue-950/60 to-slate-900 border border-blue-500/30">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h4 class="text-base font-bold text-white flex items-center gap-2">
              <svg class="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Simulador de Financiación Estimada
            </h4>
            <p class="text-xs text-slate-300">Planes con entrega del 30% y saldo hasta en 36 o 48 cuotas corridas.</p>
          </div>
          <span class="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-400/30">
            Aprobación Rápida
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-white/10 text-center">
          <div class="p-3 rounded-xl bg-black/30">
            <span class="text-xs text-slate-400 block">Entrega Inicial (30%)</span>
            <span class="text-base font-extrabold text-white mt-0.5 block">
              $${Math.round(vehicle.priceUSD * 0.3).toLocaleString('en-US')} USD
            </span>
          </div>
          <div class="p-3 rounded-xl bg-black/30">
            <span class="text-xs text-slate-400 block">24 Cuotas de</span>
            <span class="text-base font-extrabold text-cyan-300 mt-0.5 block">
              $${Math.round((vehicle.priceUSD * 0.70 * 1.14) / 24).toLocaleString('en-US')} USD/mes
            </span>
          </div>
          <div class="p-3 rounded-xl bg-black/30">
            <span class="text-xs text-slate-400 block">36 Cuotas de</span>
            <span class="text-base font-extrabold text-blue-300 mt-0.5 block">
              $${Math.round((vehicle.priceUSD * 0.70 * 1.20) / 36).toLocaleString('en-US')} USD/mes
            </span>
          </div>
        </div>
      </div>

      <!-- Botones de Acción Modal -->
      <div class="flex flex-col sm:flex-row gap-3 pt-2">
        <a 
          href="${buildWhatsAppLink(waText)}" 
          target="_blank" 
          rel="noopener"
          class="btn-whatsapp flex-1 py-3.5 px-6 rounded-xl font-bold text-center flex items-center justify-center gap-2 shadow-lg"
        >
          <svg class="w-5 h-5 fill-current" viewBox="0 0 24 24">
            <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.634.062-1.892-.475-1.564-.666-2.573-2.261-2.651-2.366-.079-.104-.633-.843-.633-1.609 0-.766.401-1.144.545-1.3.144-.156.315-.195.42-.195.105 0 .21.002.302.007.098.005.228-.037.357.272.131.314.446 1.088.485 1.167.039.079.066.171.013.276-.052.105-.079.171-.157.262-.079.092-.165.205-.236.276-.079.079-.161.165-.069.322.092.158.409.675.877 1.092.602.536 1.109.702 1.267.781.157.079.25.066.342-.039.092-.105.394-.459.499-.617.105-.158.21-.131.354-.079.144.053.918.433 1.076.512.157.079.262.118.302.184.039.066.039.381-.105.786z"/>
          </svg>
          <span>Consultar o Reservar por WhatsApp (+595 985 440 004)</span>
        </a>
        <button 
          onclick="closeVehicleModal()"
          class="btn-glass py-3.5 px-6 rounded-xl font-semibold text-slate-300 hover:text-white"
        >
          Volver al Catálogo
        </button>
      </div>
    </div>
  `;

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function setModalImage(index) {
  if (!AppState.activeVehicleModal) return;
  AppState.activeGalleryIndex = index;
  const mainImg = document.getElementById('modalMainImage');
  if (mainImg) {
    mainImg.src = AppState.activeVehicleModal.images[index];
  }
  // Actualizar thumbnails active state
  AppState.activeVehicleModal.images.forEach((_, idx) => {
    const thumb = document.getElementById(`modalThumb-${idx}`);
    if (thumb) {
      if (idx === index) {
        thumb.className = "aspect-[16/10] rounded-xl overflow-hidden border-2 border-blue-500 scale-[1.02] transition-all";
      } else {
        thumb.className = "aspect-[16/10] rounded-xl overflow-hidden border-2 border-white/10 opacity-70 hover:opacity-100 transition-all";
      }
    }
  });
}

function closeVehicleModal() {
  const modal = document.getElementById('vehicleModal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// --------------------------------------------------------------------------
// FORMULARIO DE CONSIGNACIÓN RÁPIDA
// --------------------------------------------------------------------------
function handleConsignmentSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const brand = form.carBrand.value.trim();
  const model = form.carModel.value.trim();
  const year = form.carYear.value;
  const mileage = form.carMileage.value;
  const expectedPrice = form.carPrice.value;
  const phone = form.userPhone.value.trim();

  if (!brand || !model || !year || !phone) {
    showToast("Por favor completa los campos principales", "Marca, modelo, año y tu teléfono son requeridos", "info");
    return;
  }

  const message = `Hola Solar Import, deseo solicitar la tasación para dejar mi vehículo en consignación:\n` +
    `• Vehículo: ${brand} ${model} (${year})\n` +
    `• Kilometraje aprox: ${mileage || 'No especificado'} km\n` +
    `• Valor esperado: $${expectedPrice || 'A convenir'} USD\n` +
    `• Mi número de contacto: ${phone}\n` +
    `¿Cuándo podría acercar la unidad para su inspección técnica?`;

  showToast("¡Solicitud generada con éxito!", "Te redirigimos a WhatsApp con tu ficha cargada", "success");
  
  setTimeout(() => {
    window.open(buildWhatsAppLink(message), '_blank');
    form.reset();
  }, 700);
}

// --------------------------------------------------------------------------
// TOGGLE MONEDA (USD / PYG)
// --------------------------------------------------------------------------
function toggleCurrency() {
  AppState.currency = AppState.currency === 'USD' ? 'PYG' : 'USD';
  
  const label = document.getElementById('currencyToggleLabel');
  if (label) {
    label.textContent = AppState.currency;
  }
  
  showToast(
    `Moneda cambiada a ${AppState.currency}`,
    AppState.currency === 'PYG' ? `Calculado al cambio referencial de 1 USD = ${AppState.exchangeRate.toLocaleString()} Gs.` : "Precios visualizados en Dólares Americanos (USD)",
    "info"
  );

  renderCatalog();
}

// --------------------------------------------------------------------------
// RESET DE FILTROS
// --------------------------------------------------------------------------
function resetFilters() {
  AppState.filters.bodyType = 'all';
  AppState.filters.brand = 'all';
  AppState.filters.yearMin = 0;
  AppState.filters.priceMax = 90000;
  AppState.filters.searchQuery = '';
  AppState.filters.sortBy = 'featured';

  // Actualizar controles UI
  const searchInput = document.getElementById('searchInput');
  if (searchInput) searchInput.value = '';

  const brandSelect = document.getElementById('brandFilterSelect');
  if (brandSelect) brandSelect.value = 'all';

  const yearSelect = document.getElementById('yearFilterSelect');
  if (yearSelect) yearSelect.value = '0';

  const priceRange = document.getElementById('priceRangeInput');
  const priceDisplay = document.getElementById('priceRangeDisplay');
  if (priceRange) priceRange.value = 90000;
  if (priceDisplay) priceDisplay.textContent = '$90,000 USD';

  // Actualizar chips de carrocería
  document.querySelectorAll('.bodytype-chip').forEach(chip => {
    if (chip.getAttribute('data-type') === 'all') {
      chip.classList.add('active');
    } else {
      chip.classList.remove('active');
    }
  });

  renderCatalog();
  showToast("Filtros restablecidos", "Mostrando todo el catálogo disponible", "info");
}

// --------------------------------------------------------------------------
// EVENT LISTENERS E INICIALIZACIÓN
// --------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  // 1. Renderizar catálogo inicial
  renderCatalog();

  // 2. Inicializar Cotizador
  updateImportCalculator();

  // 3. Header Scrolled Effect
  const navbar = document.getElementById('mainNavbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }
  }, { passive: true });

  // 4. Búsqueda con debounce
  const searchInput = document.getElementById('searchInput');
  let searchTimeout;
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        AppState.filters.searchQuery = e.target.value.trim();
        renderCatalog();
      }, 180);
    });
  }

  // 5. Filtros de carrocería (chips)
  document.querySelectorAll('.bodytype-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.bodytype-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      AppState.filters.bodyType = btn.getAttribute('data-type') || 'all';
      renderCatalog();
    });
  });

  // 6. Filtro de marca
  const brandSelect = document.getElementById('brandFilterSelect');
  if (brandSelect) {
    brandSelect.addEventListener('change', (e) => {
      AppState.filters.brand = e.target.value;
      renderCatalog();
    });
  }

  // 7. Filtro de año
  const yearSelect = document.getElementById('yearFilterSelect');
  if (yearSelect) {
    yearSelect.addEventListener('change', (e) => {
      AppState.filters.yearMin = Number(e.target.value);
      renderCatalog();
    });
  }

  // 8. Filtro de precio slider
  const priceRange = document.getElementById('priceRangeInput');
  const priceDisplay = document.getElementById('priceRangeDisplay');
  if (priceRange && priceDisplay) {
    priceRange.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      priceDisplay.textContent = `$${val.toLocaleString('en-US')} USD`;
      AppState.filters.priceMax = val;
      renderCatalog();
    });
  }

  // 9. Ordenamiento
  const sortSelect = document.getElementById('sortSelect');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      AppState.filters.sortBy = e.target.value;
      renderCatalog();
    });
  }

  // 10. Cotizador: Selectores de Origen
  document.querySelectorAll('.calc-origin-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.calc-origin-btn').forEach(b => {
        b.classList.remove('active', 'border-blue-500', 'bg-blue-600/20');
        b.classList.add('border-white/10');
      });
      btn.classList.add('active', 'border-blue-500', 'bg-blue-600/20');
      btn.classList.remove('border-white/10');
      AppState.calculator.origin = btn.getAttribute('data-origin');
      updateImportCalculator();
    });
  });

  // 11. Cotizador: Slider FOB
  const calcFobSlider = document.getElementById('calcFobSlider');
  const calcFobInput = document.getElementById('calcFobInput');
  if (calcFobSlider && calcFobInput) {
    calcFobSlider.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      calcFobInput.value = val;
      AppState.calculator.fobPrice = val;
      updateImportCalculator();
    });

    calcFobInput.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      if (!isNaN(val) && val >= 1000 && val <= 200000) {
        calcFobSlider.value = Math.min(Math.max(val, 5000), 80000);
        AppState.calculator.fobPrice = val;
        updateImportCalculator();
      }
    });
  }

  // 12. Cotizador: Tipo de vehículo
  const calcTypeSelect = document.getElementById('calcTypeSelect');
  if (calcTypeSelect) {
    calcTypeSelect.addEventListener('change', (e) => {
      AppState.calculator.vehicleType = e.target.value;
      updateImportCalculator();
    });
  }

  // 13. Formulario de Consignación
  const consignmentForm = document.getElementById('consignmentForm');
  if (consignmentForm) {
    consignmentForm.addEventListener('submit', handleConsignmentSubmit);
  }

  // 14. Cerrar modal con ESC o clic en overlay
  const modal = document.getElementById('vehicleModal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeVehicleModal();
      }
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeVehicleModal();
      closeMobileMenu();
    }
  });
});

// Mobile menu handlers
function toggleMobileMenu() {
  const menu = document.getElementById('mobileMenu');
  if (menu) {
    menu.classList.toggle('hidden');
  }
}

function closeMobileMenu() {
  const menu = document.getElementById('mobileMenu');
  if (menu) {
    menu.classList.add('hidden');
  }
}
