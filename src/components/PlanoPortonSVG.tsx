import React from 'react';
import type { ConfigCotizacion } from '../data/materialesData';

export function PlanoPortonSVG({
  config,
  cantidadPiezas,
}: {
  config: ConfigCotizacion;
  cantidadPiezas: number;
}) {
  const ancho = Math.max(0.4, config.anchoM);
  const alto = Math.max(0.4, config.altoM);

  // Escalamos el dibujo dentro de un lienzo fijo 360x220 manteniendo proporción real
  const maxW = 240;
  const maxH = 136;
  const scale = Math.min(maxW / ancho, maxH / alto);
  const drawW = ancho * scale;
  const drawH = alto * scale;
  const x0 = (360 - drawW) / 2;
  const y0 = (200 - drawH) / 2 - 4;

  const isMixto = config.estilo === 'mixto';
  const isCiego = config.estilo === 'ciego';
  const isListones = config.estilo === 'listones';

  const zocaloH = isCiego ? drawH : isMixto ? drawH * 0.48 : 0;
  const rejaH = drawH - zocaloH;

  // Líneas de relleno limitadas visualmente para no saturar si ponen separación mínima
  const visualCount = Math.min(48, Math.max(2, cantidadPiezas));
  const piezas = Array.from({ length: visualCount }, (_, i) => i + 1);

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-700/80 bg-[#0F172A] p-3 shadow-inner">
      <div className="mb-1.5 flex items-center justify-between px-1 text-[11px]">
        <span className="font-extrabold tracking-wider text-[#FACC15] uppercase">
          Plano en vivo · Escala real
        </span>
        <span className="font-semibold text-slate-300">
          {ancho.toFixed(2)} m × {alto.toFixed(2)} m
          {!isCiego ? ` · ${cantidadPiezas} ${isListones ? 'listones' : 'barrotes'}` : ''}
        </span>
      </div>

      <svg
        viewBox="0 0 360 220"
        className="w-full rounded-2xl border border-slate-800 bg-[#090F1D]"
        role="img"
        aria-label={`Plano de ${config.tipo} de ${ancho} por ${alto} metros`}
      >
        {/* Grilla técnica de fondo */}
        <defs>
          <pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse">
            <path
              d="M 18 0 L 0 0 0 18"
              fill="none"
              stroke="rgba(148, 163, 184, 0.1)"
              strokeWidth="0.7"
            />
          </pattern>
        </defs>
        <rect width="360" height="220" fill="url(#grid)" />

        {/* Guía inferior si es portón corredizo */}
        {config.tipo === 'corredizo' && (
          <>
            <line
              x1={x0 - 16}
              y1={y0 + drawH + 5}
              x2={x0 + drawW + Math.min(48, drawW * 0.25)}
              y2={y0 + drawH + 5}
              stroke="#64748B"
              strokeWidth="2.5"
              strokeDasharray="4 3"
            />
            <circle cx={x0 + 14} cy={y0 + drawH + 2} r="3" fill="#FACC15" />
            <circle cx={x0 + drawW - 14} cy={y0 + drawH + 2} r="3" fill="#FACC15" />
          </>
        )}

        {/* Fondo interior del portón */}
        <rect
          x={x0}
          y={y0}
          width={drawW}
          height={drawH}
          fill="rgba(30, 58, 138, 0.18)"
        />

        {/* Zócalo o panel completo de chapa */}
        {zocaloH > 0 && (
          <g>
            <rect
              x={x0}
              y={y0 + rejaH}
              width={drawW}
              height={zocaloH}
              fill="rgba(51, 65, 85, 0.72)"
              stroke="#94A3B8"
              strokeWidth="1.2"
            />
            {/* Líneas sutiles de chapa plegada */}
            <line
              x1={x0 + 8}
              y1={y0 + rejaH + zocaloH - 8}
              x2={x0 + 24}
              y2={y0 + rejaH + 8}
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1.5"
            />
            <line
              x1={x0 + 18}
              y1={y0 + rejaH + zocaloH - 8}
              x2={x0 + 34}
              y2={y0 + rejaH + 8}
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1.5"
            />
          </g>
        )}

        {/* Barrotes verticales o Listones horizontales */}
        {!isCiego &&
          rejaH > 4 &&
          piezas.map((idx) => {
            if (isListones) {
              const ly = y0 + (rejaH / (visualCount + 1)) * idx;
              return (
                <line
                  key={idx}
                  x1={x0 + 2}
                  y1={ly}
                  x2={x0 + drawW - 2}
                  y2={ly}
                  stroke="#93C5FD"
                  strokeWidth="2"
                />
              );
            }
            const bx = x0 + (drawW / (visualCount + 1)) * idx;
            return (
              <line
                key={idx}
                x1={bx}
                y1={y0 + 2}
                x2={bx}
                y2={y0 + rejaH}
                stroke="#93C5FD"
                strokeWidth="2"
              />
            );
          })}

        {/* División central si es 2 hojas */}
        {config.tipo === 'dos-hojas' && (
          <line
            x1={x0 + drawW / 2}
            y1={y0}
            x2={x0 + drawW / 2}
            y2={y0 + drawH}
            stroke="#FACC15"
            strokeWidth="2.4"
          />
        )}

        {/* Puerta peatonal integrada */}
        {config.puertaPeatonal &&
          (config.tipo === 'corredizo' || config.tipo === 'dos-hojas') && (
            <g>
              <rect
                x={x0 + drawW - Math.min(drawW * 0.34, 62)}
                y={y0 + 3}
                width={Math.min(drawW * 0.34, 62) - 3}
                height={drawH - 6}
                fill="none"
                stroke="#FACC15"
                strokeWidth="1.8"
                strokeDasharray="3 2"
              />
              {/* Manija */}
              <circle
                cx={x0 + drawW - Math.min(drawW * 0.34, 62) + 8}
                cy={y0 + drawH * 0.52}
                r="2.6"
                fill="#FACC15"
              />
            </g>
          )}

        {/* Marco estructural exterior */}
        <rect
          x={x0}
          y={y0}
          width={drawW}
          height={drawH}
          fill="none"
          stroke="#60A5FA"
          strokeWidth="3.2"
          rx="1.5"
        />

        {/* Cota Ancho (abajo) */}
        <g stroke="#FACC15" strokeWidth="1">
          <line x1={x0} y1={y0 + drawH + 17} x2={x0 + drawW} y2={y0 + drawH + 17} />
          <line x1={x0} y1={y0 + drawH + 13} x2={x0} y2={y0 + drawH + 21} />
          <line x1={x0 + drawW} y1={y0 + drawH + 13} x2={x0 + drawW} y2={y0 + drawH + 21} />
        </g>
        <text
          x={x0 + drawW / 2}
          y={y0 + drawH + 30}
          textAnchor="middle"
          fill="#FACC15"
          fontSize="11"
          fontWeight="bold"
        >
          Ancho: {ancho.toFixed(2)} m
        </text>

        {/* Cota Alto (izquierda) */}
        <g stroke="#FACC15" strokeWidth="1">
          <line x1={x0 - 15} y1={y0} x2={x0 - 15} y2={y0 + drawH} />
          <line x1={x0 - 19} y1={y0} x2={x0 - 11} y2={y0} />
          <line x1={x0 - 19} y1={y0 + drawH} x2={x0 - 11} y2={y0 + drawH} />
        </g>
        <text
          x={x0 - 22}
          y={y0 + drawH / 2}
          textAnchor="middle"
          fill="#FACC15"
          fontSize="11"
          fontWeight="bold"
          transform={`rotate(-90, ${x0 - 22}, ${y0 + drawH / 2})`}
        >
          {alto.toFixed(2)} m
        </text>
      </svg>
    </div>
  );
}
