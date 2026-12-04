/**
 * Solar Import - Base de Datos de Vehículos
 * Catálogo de importación directa y stock disponible en Paraguay
 */

const VEHICLES_DATABASE = [
  {
    id: "sol-001",
    brand: "Chevrolet",
    model: "Camaro SS 6.2 V8",
    year: 2017,
    bodyType: "Deportivo",
    origin: "Corea del Sur",
    originFlag: "🇰🇷",
    status: "Sobre Pedido",
    statusClass: "status-order",
    priceUSD: 36500,
    mileage: 89686,
    fuel: "Nafta / Gasolina",
    transmission: "Automática 8 velocidades c/ Paddle Shift",
    traction: "RWD (Tracción Trasera)",
    engine: "6.2L V8 LT1 Small Block",
    power: "455 HP",
    color: "Negro / Black Metallic",
    interior: "Cuero Negro c/ Detalles Carbono",
    featured: true,
    badges: ["Muscle Car V8", "455 HP", "Edición SS"],
    images: [
      "camaro negro/42347222_001.jpg",
      "camaro negro/42347222_002.jpg",
      "camaro negro/42347222_007.jpg",
      "camaro negro/42347222_017.jpg",
      "camaro negro/42347222_009.jpg",
      "camaro negro/42347222_006.jpg",
      "camaro negro/42347222_023.jpg",
      "camaro negro/42347222_031.webp",
      "camaro negro/42347222_032.jpg",
      "camaro negro/42347222_033.jpg"
    ],
    features: [
      "Motor 6.2L V8 LT1 atmosférico con 455 HP y 617 Nm de torque",
      "Transmisión automática de 8 velocidades con levas de cambio al volante",
      "Techo corredizo eléctrico panorámico (Sunroof)",
      "Faros delanteros de xenón HID con luces diurnas LED signature",
      "Asientos deportivos en cuero negro calefaccionados y ventilados con regulación eléctrica",
      "Volante deportivo forrado en alcántara con mandos multifunción e insignia FIFTY",
      "Consola central con molduras en fibra de carbono y selector de modos de conducción",
      "Sistema de infoentretenimiento con pantalla táctil, navegación GPS y audio Bose",
      "Cámara de retroceso y sensores de proximidad para estacionamiento",
      "Llantas de aleación SS de 20 pulgadas con frenos de alto desempeño Brembo"
    ],
    description: "Auténtico muscle car americano V8 en impecable estado de conservación, importado directamente desde Corea del Sur. Su motor LT1 6.2L atmosférico entrega 455 caballos de potencia pura con tracción trasera. Cuenta con 89.686 km reales, butacas climatizadas en cuero, techo corredizo, audio Bose y levas al volante. Disponible bajo pedido con gestión de importación y despacho llave en mano en Paraguay."
  },
  {
    id: "sol-002",
    brand: "Ford",
    model: "Mustang GT Coupe",
    year: 2019,
    bodyType: "Deportivo",
    origin: "Corea del Sur",
    originFlag: "🇰🇷",
    status: "Sobre Pedido",
    statusClass: "status-order",
    priceUSD: 38800,
    mileage: 109316,
    fuel: "Nafta / Gasolina",
    transmission: "Automática SelectShift 10 vel c/ Paddle Shift",
    traction: "RWD (Tracción Trasera)",
    engine: "5.0L Ti-VCT V8 Coyote",
    power: "460 CV",
    color: "Negro / Shadow Black",
    interior: "Cuero Rojo Deportivo Showstopper Red",
    featured: true,
    badges: ["Mustang GT 5.0", "460 CV", "V8 Coyote", "Sobre Pedido"],
    images: [
      "mustang negro/42332219_005.jpg",
      "mustang negro/42332219_002.jpg",
      "mustang negro/42332219_004.jpg",
      "mustang negro/42332219_007.jpg",
      "mustang negro/42332219_017.jpg",
      "mustang negro/42332219_009.jpg",
      "mustang negro/42332219_015.jpg",
      "mustang negro/42332219_006.jpg",
      "mustang negro/42332219_031.jpg",
      "mustang negro/42332219_032.jpg",
      "mustang negro/42332219_033.jpg"
    ],
    features: [
      "Motor 5.0L Ti-VCT V8 Coyote con 460 CV y 569 Nm de torque",
      "Transmisión automática SelectShift de 10 velocidades con levas al volante (Paddle Shift)",
      "Tapizado exclusivo en cuero deportivo rojo Showstopper Red",
      "Asientos delanteros deportivos con ajuste eléctrico, calefacción y ventilación",
      "Faros delanteros full LED signature y luces diurnas tri-bar",
      "Ópticas traseras LED tri-bar 3D secuenciales clásicas de Mustang",
      "Sistema de infoentretenimiento SYNC 3 con pantalla táctil de 8\", navegación GPS y conectividad smartphone",
      "Cámara de retroceso y sensores de proximidad para estacionamiento",
      "Consola central con interruptores tipo aviación y botón de arranque iluminado",
      "Barra estabilizadora GT de torretas en el vano motor para mayor rigidez",
      "Llantas de aleación GT de 19 pulgadas en negro brillante con neumáticos Continental",
      "Historial verificado con certificado de inspección y ausencia de accidentes"
    ],
    description: "Icónico muscle car americano Ford Mustang GT Coupe 2019, importado directamente desde Corea del Sur en impecable estado de conservación estética y mecánica. Equipado con el legendario motor V8 Coyote 5.0L atmosférico de 460 CV y caja automática de 10 velocidades con levas al volante. Destaca por su exclusivo interior tapizado en cuero rojo deportivo Showstopper Red con butacas climatizadas (calefacción y ventilación), sistema multimedia SYNC 3 con navegación, barra estructural de torretas y llantas GT de 19\" en negro brillante. Unidad verificada libre de accidentes, disponible bajo pedido con servicio de importación y despacho aduanero llave en mano en Paraguay."
  }
];

// Rutas de importación soportadas por Solar Import
const IMPORT_ROUTES = {
  korea: {
    name: "Corea del Sur (Incheon / Busan)",
    flag: "🇰🇷",
    baseFreight: 2450,
    transitDays: "35 a 45 días",
    customsFactor: 0.18, // 18% estimado de despacho e IVA aduana en PY
    portHandling: 450,
    inspectionFee: 350,
    note: "Especialidad en SUVs Diésel (Santa Fe, Sorento, Tucson) y vehículos con volante original de fábrica en perfecto estado."
  },
  usa: {
    name: "Estados Unidos (Miami / Houston / NJ)",
    flag: "🇺🇸",
    baseFreight: 2750,
    transitDays: "30 a 40 días",
    customsFactor: 0.20,
    portHandling: 500,
    inspectionFee: 400,
    note: "Acceso directo a subastas Manheim, Copart, IAAI y concesionarios certificados. Historial Carfax verificado."
  }
};
