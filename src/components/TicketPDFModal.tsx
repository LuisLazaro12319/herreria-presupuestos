import React, { useState } from 'react';
import { Printer, Shield, X } from 'lucide-react';
import {
  formatARS,
  type ConfigCotizacion,
  type ResultadoPresupuesto,
} from '../data/materialesData';

export function TicketPDFModal({
  open,
  onClose,
  config,
  resultado,
}: {
  open: boolean;
  onClose: () => void;
  config: ConfigCotizacion;
  resultado: ResultadoPresupuesto;
}) {
  const [soloCliente, setSoloCliente] = useState(false);

  if (!open) return null;

  const fechaHoy = new Date().toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <>
      {/* Modal vista previa en pantalla */}
      <div
        className="no-print fixed inset-0 z-[70] flex items-end justify-center bg-black/80 p-3 backdrop-blur-xs sm:items-center sm:p-4"
        onClick={onClose}
      >
        <div
          className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-700 bg-[#111827] p-4 text-white shadow-2xl sm:p-5"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#FACC15]">
              Comprobante / PDF
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-800 text-slate-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <label className="mb-3 flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={soloCliente}
              onChange={(e) => setSoloCliente(e.target.checked)}
              className="accent-[#FACC15]"
            />
            Ocultar costos internos (solo trabajo y presupuesto final para cliente)
          </label>

          {/* Vista previa del ticket blanco listo para PDF */}
          <div className="rounded-2xl bg-white p-5 text-[#0F172A] shadow-lg">
            <TicketContenido
              config={config}
              resultado={resultado}
              fechaHoy={fechaHoy}
              soloCliente={soloCliente}
            />
          </div>

          <div className="mt-4 flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-700 bg-[#0B1120] py-2.5 text-xs font-bold text-slate-200"
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#FACC15] py-2.5 text-xs font-black text-[#0F172A] shadow"
            >
              <Printer className="h-4 w-4" />
              Guardar PDF / Imprimir
            </button>
          </div>
        </div>
      </div>

      {/* Versión limpia exclusiva para impresión / Guardar como PDF */}
      <div className="print-only hidden bg-white p-8 text-[#0F172A]">
        <TicketContenido
          config={config}
          resultado={resultado}
          fechaHoy={fechaHoy}
          soloCliente={soloCliente}
        />
      </div>
    </>
  );
}

function TicketContenido({
  config,
  resultado,
  fechaHoy,
  soloCliente,
}: {
  config: ConfigCotizacion;
  resultado: ResultadoPresupuesto;
  fechaHoy: string;
  soloCliente: boolean;
}) {
  return (
    <div className="space-y-4">
      {/* Cabecera Herrería Lázaro */}
      <div className="flex items-center justify-between border-b-2 border-[#1E3A8A] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E3A8A] text-[#FACC15]">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-black tracking-tight text-[#0F172A] uppercase">
              Herrería Lázaro
            </p>
            <p className="text-[11px] font-semibold text-slate-500">
              Portones, Rejas &amp; Trabajos a Medida
            </p>
          </div>
        </div>
        <div className="text-right text-[11px] text-slate-500">
          <p className="font-bold text-[#0F172A]">PRESUPUESTO</p>
          <p>{fechaHoy}</p>
        </div>
      </div>

      {/* Datos de la obra */}
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-3 text-xs">
        <div>
          <span className="text-[10px] font-bold text-slate-500 uppercase">Cliente / Obra</span>
          <p className="font-bold text-[#0F172A]">{config.cliente.trim() || 'Consumidor Final'}</p>
        </div>
        <div>
          <span className="text-[10px] font-bold text-slate-500 uppercase">Tipo de trabajo</span>
          <p className="font-bold text-[#0F172A]">{config.trabajo.trim() || 'Trabajo a medida'}</p>
        </div>
        {config.medidas.trim() && (
          <div className="col-span-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase">
              Medidas / Notas
            </span>
            <p className="font-semibold text-[#0F172A]">{config.medidas.trim()}</p>
          </div>
        )}
      </div>

      {/* Detalle interno de materiales (si no está en modo solo cliente) */}
      {!soloCliente && (
        <div>
          <p className="mb-1.5 text-[11px] font-extrabold tracking-wider text-[#1E3A8A] uppercase">
            Materiales calculados
          </p>
          <div className="divide-y divide-slate-200 border-y border-slate-200 text-xs">
            {resultado.lineas.map((l) => (
              <div key={l.materialId} className="flex items-center justify-between py-2">
                <div>
                  <p className="font-bold text-[#0F172A]">
                    {l.cantidad}× {l.nombre}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {formatARS(l.precioUnitario)} c/u ({l.unidad})
                  </p>
                </div>
                <span className="font-bold text-[#0F172A]">{formatARS(l.subtotal)}</span>
              </div>
            ))}
          </div>

          <div className="mt-3 space-y-1 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Total materiales</span>
              <span className="font-bold text-[#0F172A]">
                {formatARS(resultado.costoMateriales)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Consumibles (discos, electrodos, pintura)</span>
              <span className="font-bold text-[#0F172A]">
                {formatARS(resultado.costoConsumibles)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Mano de obra ({config.diasTrabajo} días)</span>
              <span className="font-bold text-[#0F172A]">{formatARS(resultado.manoDeObra)}</span>
            </div>
            {resultado.gananciaExtra > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Margen adicional ({config.gananciaExtraPct}%)</span>
                <span className="font-bold text-[#0F172A]">
                  {formatARS(resultado.gananciaExtra)}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Total final */}
      <div className="flex items-center justify-between rounded-xl bg-[#1E3A8A] px-4 py-3 text-white">
        <div>
          <p className="text-[10px] font-bold tracking-wider text-[#FACC15] uppercase">
            Presupuesto Total
          </p>
          <p className="text-[11px] text-slate-200">
            Demora estimada: {config.diasTrabajo} {config.diasTrabajo === 1 ? 'día' : 'días'}
          </p>
        </div>
        <p className="text-xl font-black text-[#FACC15]">{formatARS(resultado.precioCliente)}</p>
      </div>
    </div>
  );
}
