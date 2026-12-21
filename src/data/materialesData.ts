export type CategoriaMaterial = 'marco' | 'relleno' | 'chapa' | 'herraje';

export interface MaterialItem {
  id: string;
  nombre: string;
  categoria: CategoriaMaterial;
  unidad: string; // ej: "Barra 6 m", "Chapa 2.44×1.22", "Kit"
  precio: number;
}

export interface ItemMaterialElegido {
  materialId: string;
  cantidad: number;
}

export interface ConfigCotizacion {
  cliente: string;
  trabajo: string;
  medidas: string;
  items: ItemMaterialElegido[];
  diasTrabajo: number;
  valorDia: number;
  consumiblesFijos: number;
  gananciaExtraPct: number;
}

export interface LineaMaterialCalculada {
  materialId: string;
  nombre: string;
  unidad: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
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
    precio: 34500,
  },
  {
    id: 'cano-60x40',
    nombre: 'Caño estructural 60×40×2.0',
    categoria: 'marco',
    unidad: 'Barra 6 m',
    precio: 49800,
  },
  {
    id: 'cano-40x20',
    nombre: 'Caño estructural 40×20×1.6',
    categoria: 'marco',
    unidad: 'Barra 6 m',
    precio: 24900,
  },
  {
    id: 'hierro-12',
    nombre: 'Hierro redondo macizo 12 mm',
    categoria: 'relleno',
    unidad: 'Barra 6 m',
    precio: 15800,
  },
  {
    id: 'cano-20x20',
    nombre: 'Caño estructural 20×20×1.2',
    categoria: 'relleno',
    unidad: 'Barra 6 m',
    precio: 14200,
  },
  {
    id: 'cano-30x20',
    nombre: 'Caño estructural 30×20×1.2',
    categoria: 'relleno',
    unidad: 'Barra 6 m',
    precio: 18600,
  },
  {
    id: 'chapa-18',
    nombre: 'Chapa negra / plegada Cal. 18 (2.44×1.22)',
    categoria: 'chapa',
    unidad: 'Hoja',
    precio: 58000,
  },
  {
    id: 'chapa-20',
    nombre: 'Chapa lisa Cal. 20 (2.44×1.22)',
    categoria: 'chapa',
    unidad: 'Hoja',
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
    nombre: 'Motor corredizo 1/2 HP + cremallera 3m + controles',
    categoria: 'herraje',
    unidad: 'Kit',
    precio: 245000,
  },
];

export const COTIZACION_DEFAULT: ConfigCotizacion = {
  cliente: '',
  trabajo: '',
  medidas: '',
  items: [
    { materialId: 'cano-50x30', cantidad: 3 },
    { materialId: 'chapa-18', cantidad: 2 },
  ],
  diasTrabajo: 3,
  valorDia: 45000,
  consumiblesFijos: 25000,
  gananciaExtraPct: 10,
};

export function formatARS(amount: number): string {
  return `$${Math.round(amount).toLocaleString('es-AR')}`;
}

export function calcularPresupuesto(
  cfg: ConfigCotizacion,
  materiales: MaterialItem[],
): ResultadoPresupuesto {
  const lineas: LineaMaterialCalculada[] = cfg.items
    .map((item) => {
      const mat = materiales.find((m) => m.id === item.materialId);
      if (!mat || item.cantidad <= 0) return null;
      return {
        materialId: mat.id,
        nombre: mat.nombre,
        unidad: mat.unidad,
        cantidad: item.cantidad,
        precioUnitario: mat.precio,
        subtotal: item.cantidad * mat.precio,
      };
    })
    .filter((x): x is LineaMaterialCalculada => x !== null);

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
  };
}
