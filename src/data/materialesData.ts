export type CategoriaMaterial = 'marco' | 'relleno' | 'chapa' | 'herraje';

export interface MaterialItem {
  id: string;
  nombre: string;
  categoria: CategoriaMaterial;
  unidad: string; // ej: "Barra 6 m", "Chapa 2.44×1.22", "Kit"
  largoM?: number; // 6 para barras, área m2 para chapas
  precio: number;
}

export type TipoTrabajo =
  | 'corredizo'
  | 'dos-hojas'
  | 'reja-frente'
  | 'reja-ventana'
  | 'puerta-reja';

export type EstiloDiseno = 'barrotes' | 'listones' | 'mixto' | 'ciego';

export interface ConfigCotizacion {
  cliente: string;
  tipo: TipoTrabajo;
  estilo: EstiloDiseno;
  anchoM: number;
  altoM: number;
  separacionCm: number;
  puertaPeatonal: boolean;
  conMotor: boolean;
  perfilMarcoId: string;
  perfilRellenoId: string;
  chapaId: string;
  diasTrabajo: number;
  valorDia: number;
  consumiblesFijos: number;
  gananciaExtraPct: number;
}

export interface LineaMaterialCalculada {
  materialId: string;
  nombre: string;
  detalle: string;
  cantidadCompra: number;
  unidad: string;
  precioUnitario: number;
  subtotal: number;
  sobranteM?: number;
}

export interface ResultadoPresupuesto {
  lineas: LineaMaterialCalculada[];
  costoMateriales: number;
  costoConsumibles: number;
  manoDeObra: number;
  costoTaller: number;
  gananciaExtra: number;
  precioCliente: number;
  gananciaNetaTotal: number;
  cantidadBarrotesOListones: number;
}

export interface PresupuestoGuardado {
  id: string;
  fecha: string;
  config: ConfigCotizacion;
  resultado: ResultadoPresupuesto;
}

export const MATERIALES_DEFAULT: MaterialItem[] = [
  {
    id: 'cano-50x30',
    nombre: 'Caño estructural 50×30×1.6',
    categoria: 'marco',
    unidad: 'Barra 6 m',
    largoM: 6,
    precio: 34500,
  },
  {
    id: 'cano-60x40',
    nombre: 'Caño estructural 60×40×2.0',
    categoria: 'marco',
    unidad: 'Barra 6 m',
    largoM: 6,
    precio: 49800,
  },
  {
    id: 'cano-40x20',
    nombre: 'Caño estructural 40×20×1.6',
    categoria: 'marco',
    unidad: 'Barra 6 m',
    largoM: 6,
    precio: 24900,
  },
  {
    id: 'hierro-12',
    nombre: 'Hierro redondo macizo 12 mm',
    categoria: 'relleno',
    unidad: 'Barra 6 m',
    largoM: 6,
    precio: 15800,
  },
  {
    id: 'cano-20x20',
    nombre: 'Caño estructural 20×20×1.2',
    categoria: 'relleno',
    unidad: 'Barra 6 m',
    largoM: 6,
    precio: 14200,
  },
  {
    id: 'cano-30x20',
    nombre: 'Caño estructural 30×20×1.2 (Listón)',
    categoria: 'relleno',
    unidad: 'Barra 6 m',
    largoM: 6,
    precio: 18600,
  },
  {
    id: 'chapa-18',
    nombre: 'Chapa negra / plegada Cal. 18 (2.44×1.22)',
    categoria: 'chapa',
    unidad: 'Hoja 2.98 m²',
    largoM: 2.98,
    precio: 58000,
  },
  {
    id: 'chapa-20',
    nombre: 'Chapa lisa Cal. 20 (2.44×1.22)',
    categoria: 'chapa',
    unidad: 'Hoja 2.98 m²',
    largoM: 2.98,
    precio: 46500,
  },
  {
    id: 'kit-corredizo',
    nombre: 'Kit ruedas rulemán + guía + tope',
    categoria: 'herraje',
    unidad: 'Kit',
    precio: 42000,
  },
  {
    id: 'kit-cerradura',
    nombre: 'Cerradura doble paleta + bisagras/manija',
    categoria: 'herraje',
    unidad: 'Kit',
    precio: 36000,
  },
  {
    id: 'kit-motor',
    nombre: 'Motor corredizo 1/2 HP + cremallera 3m + 2 controles',
    categoria: 'herraje',
    unidad: 'Kit',
    precio: 245000,
  },
];

export const COTIZACION_DEFAULT: ConfigCotizacion = {
  cliente: '',
  tipo: 'corredizo',
  estilo: 'mixto',
  anchoM: 3.2,
  altoM: 2.1,
  separacionCm: 12,
  puertaPeatonal: true,
  conMotor: false,
  perfilMarcoId: 'cano-50x30',
  perfilRellenoId: 'cano-30x20',
  chapaId: 'chapa-18',
  diasTrabajo: 3,
  valorDia: 45000,
  consumiblesFijos: 28000,
  gananciaExtraPct: 10,
};

export function formatARS(amount: number): string {
  return `$${Math.round(amount).toLocaleString('es-AR')}`;
}

export function calcularPresupuesto(
  cfg: ConfigCotizacion,
  materiales: MaterialItem[],
): ResultadoPresupuesto {
  const byId = (id: string) => materiales.find((m) => m.id === id);
  const marco = byId(cfg.perfilMarcoId) ?? materiales.find((m) => m.categoria === 'marco')!;
  const relleno =
    byId(cfg.perfilRellenoId) ?? materiales.find((m) => m.categoria === 'relleno')!;
  const chapa = byId(cfg.chapaId) ?? materiales.find((m) => m.categoria === 'chapa')!;

  const ancho = Math.max(0.4, cfg.anchoM);
  const alto = Math.max(0.4, cfg.altoM);
  const sepM = Math.max(0.06, cfg.separacionCm / 100);

  // 1. Metros de marco: perímetro + travesaño medio + refuerzos según tipo
  let metrosMarco = 2 * ancho + 2 * alto + ancho; // perímetro + 1 travesaño horizontal
  if (cfg.tipo === 'corredizo') {
    metrosMarco += ancho * 0.35 + alto; // cola de contrapeso/guía + poste guía
  } else if (cfg.tipo === 'dos-hojas') {
    metrosMarco += alto * 2; // parante central doble
  }
  if (cfg.puertaPeatonal && (cfg.tipo === 'corredizo' || cfg.tipo === 'dos-hojas')) {
    metrosMarco += 2 * alto + 1.0; // marco interno de puerta peatonal
  }

  const largoBarraMarco = marco.largoM ?? 6;
  const barrasMarco = Math.ceil(metrosMarco / largoBarraMarco);
  const sobranteMarco = Math.max(0, barrasMarco * largoBarraMarco - metrosMarco);

  const lineas: LineaMaterialCalculada[] = [
    {
      materialId: marco.id,
      nombre: marco.nombre,
      detalle: `${metrosMarco.toFixed(1)} m necesarios · sobran ${sobranteMarco.toFixed(1)} m`,
      cantidadCompra: barrasMarco,
      unidad: barrasMarco === 1 ? 'barra' : 'barras',
      precioUnitario: marco.precio,
      subtotal: barrasMarco * marco.precio,
      sobranteM: sobranteMarco,
    },
  ];

  // 2. Relleno (barrotes verticales o listones horizontales)
  let cantidadPiezas = 0;
  let metrosRelleno = 0;
  if (cfg.estilo !== 'ciego') {
    const altoRelleno = cfg.estilo === 'mixto' ? alto * 0.52 : alto;
    if (cfg.estilo === 'listones') {
      cantidadPiezas = Math.max(2, Math.floor(altoRelleno / sepM) - 1);
      metrosRelleno = cantidadPiezas * ancho;
    } else {
      cantidadPiezas = Math.max(2, Math.floor(ancho / sepM) - 1);
      metrosRelleno = cantidadPiezas * altoRelleno;
    }

    const largoBarraRelleno = relleno.largoM ?? 6;
    const barrasRelleno = Math.ceil(metrosRelleno / largoBarraRelleno);
    const sobranteRelleno = Math.max(0, barrasRelleno * largoBarraRelleno - metrosRelleno);

    lineas.push({
      materialId: relleno.id,
      nombre: relleno.nombre,
      detalle: `${cantidadPiezas} piezas (${metrosRelleno.toFixed(1)} m) · sobran ${sobranteRelleno.toFixed(1)} m`,
      cantidadCompra: barrasRelleno,
      unidad: barrasRelleno === 1 ? 'barra' : 'barras',
      precioUnitario: relleno.precio,
      subtotal: barrasRelleno * relleno.precio,
      sobranteM: sobranteRelleno,
    });
  }

  // 3. Chapa (si es mixto o ciego)
  if (cfg.estilo === 'mixto' || cfg.estilo === 'ciego') {
    const areaChapa = cfg.estilo === 'ciego' ? ancho * alto : ancho * (alto * 0.48);
    const areaHoja = chapa.largoM ?? 2.98;
    const hojasChapa = Math.ceil((areaChapa * 1.08) / areaHoja); // +8% por cortes
    lineas.push({
      materialId: chapa.id,
      nombre: chapa.nombre,
      detalle: `${areaChapa.toFixed(2)} m² a cubrir`,
      cantidadCompra: hojasChapa,
      unidad: hojasChapa === 1 ? 'hoja' : 'hojas',
      precioUnitario: chapa.precio,
      subtotal: hojasChapa * chapa.precio,
    });
  }

  // 4. Herrajes según tipo
  if (cfg.tipo === 'corredizo') {
    const kit = byId('kit-corredizo');
    if (kit) {
      lineas.push({
        materialId: kit.id,
        nombre: kit.nombre,
        detalle: '2 ruedas + perfil guía + tope',
        cantidadCompra: 1,
        unidad: 'kit',
        precioUnitario: kit.precio,
        subtotal: kit.precio,
      });
    }
  }

  if (
    cfg.tipo === 'puerta-reja' ||
    cfg.tipo === 'dos-hojas' ||
    (cfg.tipo === 'corredizo' && cfg.puertaPeatonal)
  ) {
    const cerr = byId('kit-cerradura');
    if (cerr) {
      lineas.push({
        materialId: cerr.id,
        nombre: cerr.nombre,
        detalle: 'Cerradura + bisagras/manija',
        cantidadCompra: 1,
        unidad: 'kit',
        precioUnitario: cerr.precio,
        subtotal: cerr.precio,
      });
    }
  }

  if (cfg.conMotor && cfg.tipo === 'corredizo') {
    const motor = byId('kit-motor');
    if (motor) {
      lineas.push({
        materialId: motor.id,
        nombre: motor.nombre,
        detalle: 'Automatización completa',
        cantidadCompra: 1,
        unidad: 'kit',
        precioUnitario: motor.precio,
        subtotal: motor.precio,
      });
    }
  }

  const costoMateriales = lineas.reduce((s, l) => s + l.subtotal, 0);
  const costoConsumibles = Math.max(0, cfg.consumiblesFijos);
  const manoDeObra = Math.max(0, cfg.diasTrabajo) * Math.max(0, cfg.valorDia);
  const costoTaller = costoMateriales + costoConsumibles;
  const baseConMano = costoTaller + manoDeObra;
  const gananciaExtra = Math.round((baseConMano * Math.max(0, cfg.gananciaExtraPct)) / 100);
  const precioCliente = baseConMano + gananciaExtra;
  const gananciaNetaTotal = manoDeObra + gananciaExtra;

  return {
    lineas,
    costoMateriales,
    costoConsumibles,
    manoDeObra,
    costoTaller,
    gananciaExtra,
    precioCliente,
    gananciaNetaTotal,
    cantidadBarrotesOListones: cantidadPiezas,
  };
}
