# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Compradores de vehículos en Paraguay (con foco en Asunción y entregas en el país) que buscan importar una unidad directamente sobre pedido desde Corea del Sur o Estados Unidos, o elegir dentro de un catálogo curado que abarca desde autos y camionetas económicas hasta SUVs medianas/alta gama y deportivos, resolviendo dudas y cerrando la operación por atención directa en WhatsApp.

## Product Purpose

Solar Import permite comprar e importar vehículos desde Corea del Sur y Estados Unidos hacia Paraguay con entrega llave en mano y verificación previa real. El sitio web funciona como vitrina de unidades disponibles y sobre pedido en distintos segmentos de presupuesto, explica el respaldo de selección e importación y convierte el interés del comprador en una conversación calificada por WhatsApp con un asesor. El éxito se mide en consultas concretas por unidades del catálogo o pedidos de búsqueda personalizada en origen.

## Positioning

Importación directa desde Corea del Sur y Estados Unidos combinada con catálogo multimarca y multisegmento (económicos, medianos, camionetas/SUVs y deportivos), respaldada por inspección previa e historial verificado en origen (Carfax / Encar), gestión aduanera llave en mano en Paraguay y trato directo por WhatsApp sin intermediarios opacos.

## Operating Context

- **Mercado y moneda:** Operación comercial desde Asunción, Paraguay (`es-PY`), donde los compradores evalúan precios de vehículos principalmente en dólares estadounidenses (`USD`) con referencia habitual en guaraníes (`PYG`).
- **Rutas de origen:** Importación marítima desde Corea del Sur (Incheon / Busan) y Estados Unidos (subastas y concesionarios en Miami / Houston / NJ) hasta nacionalización y entrega en Paraguay.
- **Ritual de venta:** Exploración y filtrado en la web; envío de consultas, enlaces de subastas/unidades en origen, revisión de detalles y cierre comercial vía WhatsApp (`+595 985 440 004`).

## Capabilities and Constraints

- **Capacidades confirmadas:**
  - Catálogo web de vehículos en stock y *Sobre Pedido* organizado para cubrir la mezcla objetivo del negocio: autos económicos, camionetas económicas, autos medianos, camionetas medianas, camionetas de gama alta y deportivos.
  - Servicio de importación directa sobre pedido desde Corea del Sur y EE.UU. con inspección previa, verificación de historial (Carfax / Encar) y despacho llave en mano en Paraguay.
  - Derivación directa a WhatsApp (`+595 985 440 004`) con mensajes prearmados según el vehículo o consulta del usuario.
- **Restricciones técnicas:**
  - Aplicación web estática del lado del cliente (`index.html`, `css/styles.css`, `js/vehicles-data.js`, `js/app.js`, Tailwind CSS por CDN), sin backend propio ni base de datos remota; el inventario se gestiona en `js/vehicles-data.js` y carpetas locales de imágenes.
- **Terminología del dominio:**
  - *Sobre Pedido*: vehículo localizado en Corea del Sur o EE.UU. que se importa específicamente para el comprador.
  - *Llave en Mano*: precio final puesto en Paraguay con logística e importación incluidas.
  - *FOB*: valor de compra del vehículo en país de origen antes de flete internacional y costos de nacionalización.
- **Decisiones abiertas / no confirmadas en el código actual (confirmar antes de preservar como regla dura o expandir):**
  - Continuidad y fórmula exacta del cotizador interactivo (`#cotizador`, actualmente `(FOB + $3,400) × 1.65` y tasa fija `7.850 Gs/USD`).
  - Servicio de captación de vehículos locales en consignación (`#consignacion` y formulario de tasación).
  - Simulador de financiación en cuotas (`30%` de entrega y `24`/`36` meses) en la ficha modal y modalidad de salón físico abierto al público frente a atención digital / con cita.

## Brand Commitments

- **Nombre:** Solar Import.
- **Activos de marca:** Logotipo oficial en `assets/logo.jpg` (y copia en `solarimportlogo.jpg`).
- **Canales oficiales:** WhatsApp `+595 985 440 004` como canal principal de asesoramiento y cierre; correo `tiagosolis00@gmail.com` presente en el pie de página actual.
- **Voz:** Asesoramiento automotriz directo, claro y confiable en español paraguayo; enfocado en datos reales de cada unidad y transparencia en la importación, evitando promesas infladas.

## Evidence on Hand

- **Unidades reales documentadas con fotografía y ficha técnica:**
  - Chevrolet Camaro SS 6.2 V8 2017 (*Sobre Pedido*, Corea del Sur, `$36,500 USD`, `89.686 km`) — 10 fotografías reales y ficha en `camaro negro/` y `camaro negro/info.txt`.
  - Ford Mustang GT Coupe 5.0 V8 2019 (*Sobre Pedido*, Corea del Sur, `$38,800 USD` / `Gs. 304.580.000`, `109.316 km`) — 11 fotografías reales y ficha en `mustang negro/` y `mustang negro/info.txt`.
- **Plan de inventario (`autos poner.txt`):** Estructura prevista de 12 unidades (2 autos económicos, 2 camionetas económicas, 2 autos medianos, 2 camionetas medianas, 1 camioneta cara/alta gama, 3 deportivos). Faltan cargar las fotos y fichas reales de las 10 unidades restantes; el trabajo futuro no debe inventar stock ficticio como si fuera real sin indicación explícita.
- **Respaldo operativo real:** Revisión previa e historial verificado (Carfax / Encar, descarte de siniestros) en origen y gestión de importación desde Corea del Sur y EE.UU.
- **Ausencias confirmadas (no fabricar ni tratar como hechos):** Las métricas y promesas numéricas presentes hoy en `index.html` —específicamente `+850 vehículos entregados`, conteo exacto de `120 puntos`, `venta promedio en 21 días`, `garantía escrita de 6 meses o 10.000 km` y porcentajes fijos de ahorro local— fueron confirmadas como texto de relleno. No existen testimonios reales de clientes, casos de estudio ni menciones de prensa cargados actualmente.

## Product Principles

1. **Evidencia real antes que promesas de plantilla:** Mostrar fotos auténticas, kilometraje real, origen e historial verificado (Carfax / Encar); nunca sostener la confianza con cifras de entregas, plazos o garantías no verificadas.
2. **Un catálogo claro para todos los segmentos:** Dar el mismo orden y legibilidad tanto a autos y camionetas económicas/medianas como a deportivos V8, distinguiendo siempre entre stock inmediato y unidades *Sobre Pedido*.
3. **Importación comprensible de punta a punta:** Explicar con claridad qué incluye la compra desde Corea del Sur o EE.UU. y el alcance *Llave en Mano* en Paraguay para reducir la incertidumbre antes del contacto comercial.
4. **Paso directo y contextual a WhatsApp:** Cada acción de consulta debe llevar al asesor en `+595 985 440 004` el contexto concreto del vehículo o búsqueda, evitando que el comprador tenga que repetir información.
