import React, { useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Calculator,
  Check,
  History,
  MessageCircle,
  Package,
  Plus,
  RotateCcw,
  Shield,
  Trash2,
} from 'lucide-react';
import { PlanoPortonSVG } from './components/PlanoPortonSVG';
import {
  calcularPresupuesto,
  COTIZACION_DEFAULT,
  formatARS,
  MATERIALES_DEFAULT,
  type CategoriaMaterial,
  type ConfigCotizacion,
  type EstiloDiseno,
  type MaterialItem,
  type PresupuestoGuardado,
  type TipoTrabajo,
} from './data/materialesData';

const LS_MATS = 'herreria.pwa.materiales.v1';
const LS_HIST = 'herreria.pwa.historial.v1';

const TIPOS: Array<{ id: TipoTrabajo; label: string }> = [
  { id: 'corredizo', label: 'Portón Corredizo' },
  { id: 'dos-hojas', label: 'Portón 2 Hojas' },
  { id: 'reja-frente', label: 'Reja de Frente' },
  { id: 'reja-ventana', label: 'Reja Ventana' },
  { id: 'puerta-reja', label: 'Puerta Reja' },
];

const ESTILOS: Array<{ id: EstiloDiseno; label: string }> = [
  { id: 'barrotes', label: 'Barrotes Verticales' },
  { id: 'listones', label: 'Listones Horizontales' },
  { id: 'mixto', label: 'Mixto (Chapa + Reja)' },
  { id: 'ciego', label: 'Chapa Ciega' },
];

export default function App() {
  const [tab, setTab] = useState<'cotizar' | 'materiales' | 'historial'>('cotizar');

  const [materiales, setMateriales] = useState<MaterialItem[]>(() => {
    try {
      const raw = localStorage.getItem(LS_MATS);
      if (raw) {
        const parsed = JSON.parse(raw) as MaterialItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return MATERIALES_DEFAULT;
  });

  const [historial, setHistorial] = useState<PresupuestoGuardado[]>(() => {
    try {
      const raw = localStorage.getItem(LS_HIST);
      if (raw) {
        const parsed = JSON.parse(raw) as PresupuestoGuardado[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  const [config, setConfig] = useState<ConfigCotizacion>(COTIZACION_DEFAULT);
  const [guardadoOk, setGuardadoOk] = useState(false);

  // Nuevo material en pestaña Materiales
  const [nuevoMatNombre, setNuevoMatNombre] = useState('');
  const [nuevoMatCat, setNuevoMatCat] = useState<CategoriaMaterial>('relleno');
  const [nuevoMatPrecio, setNuevoMatPrecio] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(LS_MATS, JSON.stringify(materiales));
    } catch {}
  }, [materiales]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_HIST, JSON.stringify(historial));
    } catch {}
  }, [historial]);

  const resultado = useMemo(
    () => calcularPresupuesto(config, materiales),
    [config, materiales],
  );

  const marcos = materiales.filter((m) => m.categoria === 'marco');
  const rellenos = materiales.filter((m) => m.categoria === 'relleno');
  const chapas = materiales.filter((m) => m.categoria === 'chapa');

  const guardarEnHistorial = () => {
    const item: PresupuestoGuardado = {
      id: `pres-${Date.now()}`,
      fecha: new Date().toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      config: { ...config },
      resultado,
    };
    setHistorial((prev) => [item, ...prev]);
    setGuardadoOk(true);
    setTimeout(() => setGuardadoOk(false), 2000);
  };

  const armarLinkWhatsApp = (cfg: ConfigCotizacion, res: typeof resultado) => {
    const tipoLabel = TIPOS.find((t) => t.id === cfg.tipo)?.label ?? cfg.tipo;
    const estiloLabel = ESTILOS.find((e) => e.id === cfg.estilo)?.label ?? cfg.estilo;

    const mensaje = [
      `Hola${cfg.cliente.trim() ? ` ${cfg.cliente.trim()}` : ''}! Te paso el presupuesto de *Herrería Lázaro*:`,
      '',
      `• Trabajo: *${tipoLabel}* (${estiloLabel})`,
      `• Medidas: *${cfg.anchoM.toFixed(2)} m × ${cfg.altoM.toFixed(2)} m*`,
      cfg.puertaPeatonal && (cfg.tipo === 'corredizo' || cfg.tipo === 'dos-hojas')
        ? '• Incluye puerta peatonal integrada'
        : '',
      cfg.conMotor && cfg.tipo === 'corredizo' ? '• Incluye motor automático + 2 controles' : '',
      `• Tiempo estimado: ${cfg.diasTrabajo} ${cfg.diasTrabajo === 1 ? 'día' : 'días'}`,
      '',
      `Total presupuestado: *${formatARS(res.precioCliente)}*`,
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/?text=${encodeURIComponent(mensaje)}`;
  };

  const agregarMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    const precioNum = Number(nuevoMatPrecio);
    if (!nuevoMatNombre.trim() || !precioNum || precioNum <= 0) return;
    const nuevo: MaterialItem = {
      id: `mat-${Date.now()}`,
      nombre: nuevoMatNombre.trim(),
      categoria: nuevoMatCat,
      unidad: nuevoMatCat === 'chapa' ? 'Hoja 2.98 m²' : nuevoMatCat === 'herraje' ? 'Kit' : 'Barra 6 m',
      largoM: nuevoMatCat === 'chapa' ? 2.98 : nuevoMatCat === 'herraje' ? undefined : 6,
      precio: precioNum,
    };
    setMateriales((prev) => [nuevo, ...prev]);
    setNuevoMatNombre('');
    setNuevoMatPrecio('');
  };

  return (
    <div className="min-h-screen bg-[#0B1120] pb-24 text-[#F8FAFC]">
      {/* Header estilo app */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#0F172A]/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1E3A8A] text-[#FACC15]">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight uppercase">
                Taller Lázaro · Calculadora
              </h1>
              <p className="text-[11px] text-slate-400">
                App PWA · Presupuestos y plano en vivo
              </p>
            </div>
          </div>

          <span className="rounded-lg bg-[#FACC15]/15 px-2.5 py-1 text-[11px] font-bold text-[#FACC15]">
            {formatARS(resultado.precioCliente)}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl p-4">
        {tab === 'cotizar' && (
          <div className="grid gap-5 lg:grid-cols-12">
            {/* COLUMNA IZQUIERDA: Plano en vivo + Resumen financiero */}
            <div className="space-y-4 lg:col-span-5">
              <PlanoPortonSVG
                config={config}
                cantidadPiezas={resultado.cantidadBarrotesOListones}
              />

              {/* Tarjeta resumen de costos vs precio cliente */}
              <div className="rounded-3xl border border-slate-800 bg-[#111827] p-4 shadow-xl">
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-2xl bg-[#0B1120] p-3">
                    <p className="text-[11px] text-slate-400">Costo Materiales</p>
                    <p className="mt-0.5 text-base font-extrabold text-white">
                      {formatARS(resultado.costoMateriales)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#0B1120] p-3">
                    <p className="text-[11px] text-slate-400">
                      Mano de Obra ({config.diasTrabajo}d)
                    </p>
                    <p className="mt-0.5 text-base font-extrabold text-emerald-400">
                      {formatARS(resultado.manoDeObra)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#0B1120] p-3">
                    <p className="text-[11px] text-slate-400">Costo Taller (+consum.)</p>
                    <p className="mt-0.5 text-sm font-bold text-slate-200">
                      {formatARS(resultado.costoTaller)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#0B1120] p-3">
                    <p className="text-[11px] text-slate-400">Tu Ganancia Neta</p>
                    <p className="mt-0.5 text-sm font-bold text-[#FACC15]">
                      {formatARS(resultado.gananciaNetaTotal)}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-baseline justify-between rounded-2xl bg-[#1E3A8A] px-4 py-3">
                  <span className="text-xs font-extrabold tracking-wider text-slate-200 uppercase">
                    Precio Final Cliente
                  </span>
                  <span className="text-2xl font-black text-[#FACC15]">
                    {formatARS(resultado.precioCliente)}
                  </span>
                </div>

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={guardarEnHistorial}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-[#0B1120] py-2.5 text-xs font-bold text-white hover:border-[#FACC15]"
                  >
                    {guardadoOk ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-400" />
                        ¡Guardado!
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-4 w-4 text-[#FACC15]" />
                        Guardar
                      </>
                    )}
                  </button>

                  <a
                    href={armarLinkWhatsApp(config, resultado)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] py-2.5 text-xs font-extrabold text-white shadow"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Pasar por WhatsApp
                  </a>
                </div>
              </div>

              {/* Desglose de barras / materiales a comprar */}
              <div className="rounded-3xl border border-slate-800 bg-[#111827] p-4">
                <h2 className="mb-2.5 text-xs font-extrabold tracking-wider text-[#FACC15] uppercase">
                  Lista de compras (barras enteras de 6 m)
                </h2>
                <div className="divide-y divide-slate-800 text-xs">
                  {resultado.lineas.map((l) => (
                    <div key={l.materialId} className="flex items-center justify-between py-2.5">
                      <div className="pr-2">
                        <p className="font-bold text-white">
                          {l.cantidadCompra} {l.unidad} · {l.nombre}
                        </p>
                        <p className="text-[11px] text-slate-400">{l.detalle}</p>
                      </div>
                      <span className="shrink-0 font-extrabold text-[#FACC15]">
                        {formatARS(l.subtotal)}
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between py-2.5 text-slate-300">
                    <span>Consumibles (discos, electrodos, antióxido)</span>
                    <span className="font-bold">{formatARS(resultado.costoConsumibles)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* COLUMNA DERECHA: Controles del proyecto */}
            <div className="space-y-4 lg:col-span-7">
              <div className="space-y-4 rounded-3xl border border-slate-800 bg-[#111827] p-4 sm:p-5">
                <div>
                  <label className="block text-xs font-bold text-slate-300">
                    Nombre del cliente / obra (opcional)
                  </label>
                  <input
                    type="text"
                    value={config.cliente}
                    onChange={(e) => setConfig({ ...config, cliente: e.target.value })}
                    placeholder="Ej: Casa Carlos - Morón"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FACC15]"
                  />
                </div>

                {/* Tipo de trabajo */}
                <div>
                  <p className="mb-1.5 text-xs font-bold text-slate-300">Tipo de trabajo</p>
                  <div className="flex flex-wrap gap-1.5">
                    {TIPOS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setConfig({ ...config, tipo: t.id })}
                        className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                          config.tipo === t.id
                            ? 'bg-[#1E3A8A] text-[#FACC15] ring-1 ring-[#FACC15]'
                            : 'border border-slate-700 bg-[#0B1120] text-slate-300'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Estilo de diseño */}
                <div>
                  <p className="mb-1.5 text-xs font-bold text-slate-300">Diseño / Relleno</p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {ESTILOS.map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => setConfig({ ...config, estilo: e.id })}
                        className={`rounded-xl px-2.5 py-2 text-xs font-bold transition ${
                          config.estilo === e.id
                            ? 'bg-[#FACC15] text-[#0F172A]'
                            : 'border border-slate-700 bg-[#0B1120] text-slate-300'
                        }`}
                      >
                        {e.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Medidas exactas */}
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300">
                      Ancho (metros)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.4"
                      max="12"
                      value={config.anchoM}
                      onChange={(e) =>
                        setConfig({ ...config, anchoM: parseFloat(e.target.value) || 0.4 })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-2 text-sm font-bold text-white outline-none focus:border-[#FACC15]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300">
                      Alto (metros)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.4"
                      max="5"
                      value={config.altoM}
                      onChange={(e) =>
                        setConfig({ ...config, altoM: parseFloat(e.target.value) || 0.4 })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-2 text-sm font-bold text-white outline-none focus:border-[#FACC15]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300">
                      Separación (cm)
                    </label>
                    <input
                      type="number"
                      step="1"
                      min="6"
                      max="30"
                      disabled={config.estilo === 'ciego'}
                      value={config.separacionCm}
                      onChange={(e) =>
                        setConfig({ ...config, separacionCm: parseInt(e.target.value, 10) || 12 })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-2 text-sm font-bold text-white outline-none focus:border-[#FACC15] disabled:opacity-40"
                    />
                  </div>
                </div>

                {/* Opciones de portón */}
                {(config.tipo === 'corredizo' || config.tipo === 'dos-hojas') && (
                  <div className="flex flex-wrap gap-3 pt-1">
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={config.puertaPeatonal}
                        onChange={(e) =>
                          setConfig({ ...config, puertaPeatonal: e.target.checked })
                        }
                        className="accent-[#FACC15]"
                      />
                      Puerta peatonal integrada
                    </label>

                    {config.tipo === 'corredizo' && (
                      <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs font-bold">
                        <input
                          type="checkbox"
                          checked={config.conMotor}
                          onChange={(e) => setConfig({ ...config, conMotor: e.target.checked })}
                          className="accent-[#FACC15]"
                        />
                        Incluir motor automático
                      </label>
                    )}
                  </div>
                )}

                {/* Selección de materiales */}
                <div className="grid gap-3 border-t border-slate-800 pt-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300">
                      Caño del Marco
                    </label>
                    <select
                      value={config.perfilMarcoId}
                      onChange={(e) => setConfig({ ...config, perfilMarcoId: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-xs font-semibold text-white outline-none"
                    >
                      {marcos.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.nombre} ({formatARS(m.precio)})
                        </option>
                      ))}
                    </select>
                  </div>

                  {config.estilo !== 'ciego' && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300">
                        Hierro / Caño de Relleno
                      </label>
                      <select
                        value={config.perfilRellenoId}
                        onChange={(e) => setConfig({ ...config, perfilRellenoId: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-xs font-semibold text-white outline-none"
                      >
                        {rellenos.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.nombre} ({formatARS(m.precio)})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {(config.estilo === 'mixto' || config.estilo === 'ciego') && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300">Chapa</label>
                      <select
                        value={config.chapaId}
                        onChange={(e) => setConfig({ ...config, chapaId: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-xs font-semibold text-white outline-none"
                      >
                        {chapas.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.nombre} ({formatARS(m.precio)})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Mano de obra y días */}
                <div className="grid grid-cols-2 gap-3 border-t border-slate-800 pt-4 sm:grid-cols-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300">
                      Días de trabajo
                    </label>
                    <input
                      type="number"
                      min="0.5"
                      step="0.5"
                      value={config.diasTrabajo}
                      onChange={(e) =>
                        setConfig({ ...config, diasTrabajo: parseFloat(e.target.value) || 0 })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-2 text-sm font-bold text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300">
                      Valor día (ARS)
                    </label>
                    <input
                      type="number"
                      step="1000"
                      min="0"
                      value={config.valorDia}
                      onChange={(e) =>
                        setConfig({ ...config, valorDia: parseInt(e.target.value, 10) || 0 })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-2 text-sm font-bold text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300">
                      Consumibles (ARS)
                    </label>
                    <input
                      type="number"
                      step="1000"
                      min="0"
                      value={config.consumiblesFijos}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          consumiblesFijos: parseInt(e.target.value, 10) || 0,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-2 text-sm font-bold text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300">
                      Margen extra (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={config.gananciaExtraPct}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          gananciaExtraPct: parseInt(e.target.value, 10) || 0,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-2 text-sm font-bold text-white outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'materiales' && (
          <div className="mx-auto max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold">Precios de Materiales (Ejemplo)</h2>
                <p className="text-xs text-slate-400">
                  Editá los precios según tu proveedor; la calculadora se actualiza sola.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMateriales(MATERIALES_DEFAULT)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#111827] px-3 py-2 text-xs font-bold text-slate-300 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restaurar ejemplos
              </button>
            </div>

            {/* Agregar material */}
            <form
              onSubmit={agregarMaterial}
              className="grid gap-2 rounded-3xl border border-slate-800 bg-[#111827] p-4 sm:grid-cols-12"
            >
              <input
                type="text"
                value={nuevoMatNombre}
                onChange={(e) => setNuevoMatNombre(e.target.value)}
                placeholder="Nombre (ej: Caño 40×40×1.6)"
                className="rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs text-white outline-none sm:col-span-5"
              />
              <select
                value={nuevoMatCat}
                onChange={(e) => setNuevoMatCat(e.target.value as CategoriaMaterial)}
                className="rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs text-white outline-none sm:col-span-3"
              >
                <option value="marco">Marco</option>
                <option value="relleno">Relleno / Barrote</option>
                <option value="chapa">Chapa</option>
                <option value="herraje">Herraje</option>
              </select>
              <input
                type="number"
                value={nuevoMatPrecio}
                onChange={(e) => setNuevoMatPrecio(e.target.value)}
                placeholder="Precio ARS"
                className="rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs text-white outline-none sm:col-span-2"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#1E3A8A] py-2 text-xs font-extrabold text-[#FACC15] sm:col-span-2"
              >
                <Plus className="h-3.5 w-3.5" />
                Sumar
              </button>
            </form>

            {/* Lista editable */}
            <div className="divide-y divide-slate-800 overflow-hidden rounded-3xl border border-slate-800 bg-[#111827]">
              {materiales.map((mat) => (
                <div
                  key={mat.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-3.5"
                >
                  <div>
                    <p className="text-xs font-extrabold text-white sm:text-sm">{mat.nombre}</p>
                    <p className="text-[11px] text-slate-400">
                      {mat.unidad} · {mat.categoria.toUpperCase()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">$</span>
                    <input
                      type="number"
                      step="500"
                      value={mat.precio}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10) || 0;
                        setMateriales((prev) =>
                          prev.map((m) => (m.id === mat.id ? { ...m, precio: val } : m)),
                        );
                      }}
                      className="w-28 rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-right text-sm font-bold text-[#FACC15] outline-none focus:border-[#FACC15]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'historial' && (
          <div className="mx-auto max-w-3xl space-y-3">
            <h2 className="text-lg font-extrabold">Presupuestos Guardados</h2>
            {historial.length === 0 ? (
              <div className="rounded-3xl border border-slate-800 bg-[#111827] p-10 text-center text-xs text-slate-400">
                Todavía no guardaste ningún presupuesto. Calculá uno y tocá{' '}
                <strong className="text-white">Guardar</strong>.
              </div>
            ) : (
              historial.map((h) => (
                <div
                  key={h.id}
                  className="flex flex-col justify-between gap-3 rounded-3xl border border-slate-800 bg-[#111827] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-extrabold text-white">
                      {h.config.cliente || 'Sin nombre'} ·{' '}
                      {TIPOS.find((t) => t.id === h.config.tipo)?.label}
                    </p>
                    <p className="text-xs text-slate-400">
                      {h.config.anchoM.toFixed(2)} m × {h.config.altoM.toFixed(2)} m · {h.fecha}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="mr-2 text-base font-black text-[#FACC15]">
                      {formatARS(h.resultado.precioCliente)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setConfig(h.config);
                        setTab('cotizar');
                      }}
                      className="rounded-xl bg-[#1E3A8A] px-3 py-1.5 text-xs font-bold text-[#FACC15]"
                    >
                      Abrir
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setHistorial((prev) => prev.filter((item) => item.id !== h.id))
                      }
                      aria-label="Eliminar presupuesto"
                      className="rounded-xl border border-slate-700 p-1.5 text-slate-400 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* Navegación inferior fija tipo App */}
      <nav
        aria-label="Menú principal"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-800 bg-[#0F172A]/95 px-2 py-1.5 backdrop-blur-md"
      >
        <div className="mx-auto grid max-w-md grid-cols-3 gap-1">
          <button
            type="button"
            onClick={() => setTab('cotizar')}
            className={`flex flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-bold ${
              tab === 'cotizar' ? 'text-[#FACC15]' : 'text-slate-400'
            }`}
          >
            <Calculator className="h-5 w-5" />
            <span className="mt-0.5">Cotizar</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('materiales')}
            className={`flex flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-bold ${
              tab === 'materiales' ? 'text-[#FACC15]' : 'text-slate-400'
            }`}
          >
            <Package className="h-5 w-5" />
            <span className="mt-0.5">Materiales</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('historial')}
            className={`flex flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-bold ${
              tab === 'historial' ? 'text-[#FACC15]' : 'text-slate-400'
            }`}
          >
            <History className="h-5 w-5" />
            <span className="mt-0.5">Historial ({historial.length})</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
