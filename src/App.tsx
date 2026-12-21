import React, { useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Calculator,
  Check,
  FileText,
  History,
  Minus,
  Package,
  Plus,
  RotateCcw,
  Shield,
  Trash2,
} from 'lucide-react';
import { TicketPDFModal } from './components/TicketPDFModal';
import {
  calcularPresupuesto,
  COTIZACION_DEFAULT,
  formatARS,
  MATERIALES_DEFAULT,
  type CategoriaMaterial,
  type ConfigCotizacion,
  type MaterialItem,
  type PresupuestoGuardado,
} from './data/materialesData';

const LS_MATS = 'herreria.pwa.materiales.v2';
const LS_HIST = 'herreria.pwa.historial.v2';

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
  const [matSeleccionadoId, setMatSeleccionadoId] = useState<string>(
    MATERIALES_DEFAULT[0]?.id ?? '',
  );
  const [matCantidad, setMatCantidad] = useState<number>(1);
  const [guardadoOk, setGuardadoOk] = useState(false);
  const [pdfOpen, setPdfOpen] = useState(false);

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

  const agregarItemMaterial = () => {
    if (!matSeleccionadoId || matCantidad <= 0) return;
    setConfig((prev) => {
      const existe = prev.items.find((i) => i.materialId === matSeleccionadoId);
      if (existe) {
        return {
          ...prev,
          items: prev.items.map((i) =>
            i.materialId === matSeleccionadoId
              ? { ...i, cantidad: i.cantidad + matCantidad }
              : i,
          ),
        };
      }
      return {
        ...prev,
        items: [...prev.items, { materialId: matSeleccionadoId, cantidad: matCantidad }],
      };
    });
    setMatCantidad(1);
  };

  const cambiarCantidadItem = (materialId: string, delta: number) => {
    setConfig((prev) => ({
      ...prev,
      items: prev.items
        .map((i) =>
          i.materialId === materialId ? { ...i, cantidad: i.cantidad + delta } : i,
        )
        .filter((i) => i.cantidad > 0),
    }));
  };

  const guardarEnHistorial = () => {
    const item: PresupuestoGuardado = {
      id: `pres-${Date.now()}`,
      fecha: new Date().toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      config: { ...config, items: [...config.items] },
      resultado,
    };
    setHistorial((prev) => [item, ...prev]);
    setGuardadoOk(true);
    setTimeout(() => setGuardadoOk(false), 2000);
  };

  const agregarMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    const precioNum = Number(nuevoMatPrecio);
    if (!nuevoMatNombre.trim() || !precioNum || precioNum <= 0) return;
    const nuevo: MaterialItem = {
      id: `mat-${Date.now()}`,
      nombre: nuevoMatNombre.trim(),
      categoria: nuevoMatCat,
      unidad: nuevoMatCat === 'chapa' ? 'Hoja' : nuevoMatCat === 'herraje' ? 'Kit' : 'Barra 6 m',
      precio: precioNum,
    };
    setMateriales((prev) => [nuevo, ...prev]);
    setMatSeleccionadoId(nuevo.id);
    setNuevoMatNombre('');
    setNuevoMatPrecio('');
  };

  return (
    <>
      <div className="no-print min-h-screen bg-[#0B1120] pb-24 text-[#F8FAFC]">
      {/* Header estilo app */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#0F172A]/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1E3A8A] text-[#FACC15]">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight uppercase">
                Herrería Lázaro · Taller
              </h1>
              <p className="text-[11px] text-slate-400">
                App interna de costos y presupuestos
              </p>
            </div>
          </div>

          <span className="rounded-lg bg-[#FACC15]/15 px-2.5 py-1 text-xs font-extrabold text-[#FACC15]">
            {formatARS(resultado.precioCliente)}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl p-4">
        {tab === 'cotizar' && (
          <div className="grid gap-5 lg:grid-cols-12">
            {/* COLUMNA IZQUIERDA: Carga de datos y materiales comprados */}
            <div className="space-y-4 lg:col-span-7">
              <div className="space-y-4 rounded-3xl border border-slate-800 bg-[#111827] p-4 sm:p-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-300">
                      Cliente / Obra
                    </label>
                    <input
                      type="text"
                      value={config.cliente}
                      onChange={(e) => setConfig({ ...config, cliente: e.target.value })}
                      placeholder="Ej: Casa Carlos - Morón"
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FACC15]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300">
                      Tipo de trabajo (para registro)
                    </label>
                    <input
                      type="text"
                      value={config.trabajo}
                      onChange={(e) => setConfig({ ...config, trabajo: e.target.value })}
                      placeholder="Ej: Parrilla con campana / Portón"
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FACC15]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300">
                    Medidas o notas (opcional, para historial y PDF)
                  </label>
                  <input
                    type="text"
                    value={config.medidas}
                    onChange={(e) => setConfig({ ...config, medidas: e.target.value })}
                    placeholder="Ej: 3.00 m ancho × 2.10 m alto"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FACC15]"
                  />
                </div>

                {/* Selector para agregar materiales de fábrica */}
                <div className="border-t border-slate-800 pt-4">
                  <p className="mb-2 text-xs font-extrabold tracking-wider text-[#FACC15] uppercase">
                    Materiales a comprar de fábrica
                  </p>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <select
                      value={matSeleccionadoId}
                      onChange={(e) => setMatSeleccionadoId(e.target.value)}
                      className="flex-1 rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-xs font-semibold text-white outline-none focus:border-[#FACC15]"
                    >
                      {materiales.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.nombre} — {formatARS(m.precio)} ({m.unidad})
                        </option>
                      ))}
                    </select>

                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="1"
                        max="999"
                        value={matCantidad}
                        onChange={(e) => setMatCantidad(parseInt(e.target.value, 10) || 1)}
                        aria-label="Cantidad"
                        className="w-20 rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-center text-sm font-bold text-white outline-none"
                      />
                      <button
                        type="button"
                        onClick={agregarItemMaterial}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1E3A8A] px-4 py-2.5 text-xs font-extrabold text-[#FACC15] shadow hover:bg-[#172554]"
                      >
                        <Plus className="h-4 w-4" />
                        Agregar material
                      </button>
                    </div>
                  </div>

                  {/* Lista de materiales agregados */}
                  {resultado.lineas.length === 0 ? (
                    <p className="mt-3 rounded-xl border border-dashed border-slate-700 p-4 text-center text-xs text-slate-400">
                      Todavía no agregaste materiales. Elegí uno arriba y tocá Agregar.
                    </p>
                  ) : (
                    <div className="mt-3 divide-y divide-slate-800 rounded-2xl border border-slate-800 bg-[#0B1120]">
                      {resultado.lineas.map((l) => (
                        <div
                          key={l.materialId}
                          className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-bold text-white">{l.nombre}</p>
                            <p className="text-[11px] text-slate-400">
                              {formatARS(l.precioUnitario)} c/u ({l.unidad})
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <div className="inline-flex items-center rounded-lg border border-slate-700 bg-[#111827]">
                              <button
                                type="button"
                                onClick={() => cambiarCantidadItem(l.materialId, -1)}
                                aria-label="Restar"
                                className="p-1.5 text-slate-300 hover:text-white"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center font-extrabold">{l.cantidad}</span>
                              <button
                                type="button"
                                onClick={() => cambiarCantidadItem(l.materialId, 1)}
                                aria-label="Sumar"
                                className="p-1.5 text-slate-300 hover:text-white"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <span className="w-20 text-right font-extrabold text-[#FACC15]">
                              {formatARS(l.subtotal)}
                            </span>

                            <button
                              type="button"
                              onClick={() => cambiarCantidadItem(l.materialId, -l.cantidad)}
                              aria-label="Quitar"
                              className="p-1 text-slate-500 hover:text-red-500"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Mano de obra, días, consumibles y margen */}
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

            {/* COLUMNA DERECHA: Resumen de costos y botones Guardar / PDF */}
            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-3xl border border-slate-800 bg-[#111827] p-4 shadow-xl sm:p-5">
                <h2 className="mb-3 text-xs font-extrabold tracking-wider text-[#FACC15] uppercase">
                  Resumen interno del taller
                </h2>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-2xl bg-[#0B1120] p-3">
                    <p className="text-[11px] text-slate-400">Total Materiales</p>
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

                <div className="mt-3 flex items-baseline justify-between rounded-2xl bg-[#1E3A8A] px-4 py-3.5">
                  <span className="text-xs font-extrabold tracking-wider text-slate-200 uppercase">
                    Presupuesto Final
                  </span>
                  <span className="text-2xl font-black text-[#FACC15]">
                    {formatARS(resultado.precioCliente)}
                  </span>
                </div>

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={guardarEnHistorial}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-[#0B1120] py-3 text-xs font-bold text-white hover:border-[#FACC15]"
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

                  <button
                    type="button"
                    onClick={() => setPdfOpen(true)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#FACC15] py-3 text-xs font-black text-[#0F172A] shadow hover:bg-[#EAB308]"
                  >
                    <FileText className="h-4 w-4" />
                    Generar PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'materiales' && (
          <div className="mx-auto max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold">Precios de Materiales (Fábrica)</h2>
                <p className="text-xs text-slate-400">
                  Cargá y actualizá los precios de tu proveedor; la calculadora se actualiza sola.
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
                <option value="marco">Caño / Perfil</option>
                <option value="relleno">Hierro / Relleno</option>
                <option value="chapa">Chapa</option>
                <option value="herraje">Herraje / Motor</option>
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
                    <p className="text-[11px] text-slate-400">{mat.unidad}</p>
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
                      {h.config.cliente || 'Sin cliente'} ·{' '}
                      {h.config.trabajo || 'Trabajo a medida'}
                    </p>
                    <p className="text-xs text-slate-400">
                      {h.config.medidas ? `${h.config.medidas} · ` : ''}
                      {h.config.items.length} materiales · {h.fecha}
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
                      onClick={() => {
                        setConfig(h.config);
                        setPdfOpen(true);
                      }}
                      className="rounded-xl bg-[#FACC15] px-3 py-1.5 text-xs font-extrabold text-[#0F172A]"
                    >
                      PDF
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

      <TicketPDFModal
        open={pdfOpen}
        onClose={() => setPdfOpen(false)}
        config={config}
        resultado={resultado}
      />
    </>
  );
}
