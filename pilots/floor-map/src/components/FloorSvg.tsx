'use client';

import React, { useState } from 'react';
import type { Booking, FloorDef, TableDef } from '@/data/floorData';
import { formatDuration, formatMinutes, getTableStatus, type TableStatus } from '@/lib/bookingStatus';

interface FloorSvgProps {
  floor: FloorDef;
  bookings: Record<string, Booking>;
  simTimeMin: number;
  notifyBeforeMin: number;
  selectedTableId: string | null;
  hoveredTableId: string | null;
  onSelectTable: (tableId: string) => void;
  onHoverTable: (tableId: string | null) => void;
}

function Furniture({ table }: { table: TableDef }) {
  const { x, y, w = 0, h = 0, r = 0, layout, type, chairSide } = table;

  if (type === 'round') {
    if (table.seats === 4) {
      const pts: Array<[number, number]> = [
        [-r - 7, -r - 4],
        [r + 7, -r - 4],
        [-r - 7, r + 4],
        [r + 7, r + 4]
      ];
      return (
        <>
          {pts.map(([dx, dy], idx) => (
            <circle key={idx} cx={x + dx} cy={y + dy} r={6.5} className="svg-furniture" />
          ))}
        </>
      );
    }
    if (chairSide === 'left') {
      return (
        <>
          <circle cx={x - r - 9} cy={y - 11} r={6} className="svg-furniture" />
          <circle cx={x - r - 9} cy={y + 11} r={6} className="svg-furniture" />
        </>
      );
    }
    return (
      <>
        <circle cx={x - 13} cy={y + r + 9} r={6} className="svg-furniture" />
        <circle cx={x + 13} cy={y + r + 9} r={6} className="svg-furniture" />
      </>
    );
  }

  if (type === 'u-booth') {
    const pad = 8;
    const d = `M ${x + w - 2} ${y - pad} H ${x - pad} V ${y + h + pad} H ${x + w - 2}`;
    return (
      <path
        d={d}
        fill="none"
        stroke="#1f2937"
        strokeWidth={7}
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    );
  }

  if (layout === 'sofa-lr') {
    return (
      <>
        <rect x={x - 14} y={y + 2} width={10} height={h - 4} rx={4} className="svg-furniture" />
        <rect x={x + w + 4} y={y + 2} width={10} height={h - 4} rx={4} className="svg-furniture" />
      </>
    );
  }

  if (layout === 'sofa-tb') {
    return (
      <>
        <rect x={x + 2} y={y - 14} width={w - 4} height={10} rx={4} className="svg-furniture" />
        <rect x={x + 2} y={y + h + 4} width={w - 4} height={10} rx={4} className="svg-furniture" />
      </>
    );
  }

  if (layout === 'sofa-top-2b') {
    return (
      <>
        <rect x={x - 4} y={y - 15} width={w + 8} height={10} rx={4} className="svg-furniture" />
        <circle cx={x + w * 0.28} cy={y + h + 11} r={6.5} className="svg-furniture" />
        <circle cx={x + w * 0.72} cy={y + h + 11} r={6.5} className="svg-furniture" />
      </>
    );
  }

  if (layout === 'sofa-bot-2t') {
    return (
      <>
        <rect x={x - 4} y={y + h + 5} width={w + 8} height={10} rx={4} className="svg-furniture" />
        <circle cx={x + w * 0.28} cy={y - 11} r={6.5} className="svg-furniture" />
        <circle cx={x + w * 0.72} cy={y - 11} r={6.5} className="svg-furniture" />
      </>
    );
  }

  if (layout === 'chairs-3r') {
    return (
      <>
        <circle cx={x + w / 2} cy={y - 11} r={6.5} className="svg-furniture" />
        <circle cx={x + w / 2} cy={y + h + 11} r={6.5} className="svg-furniture" />
        <circle cx={x + w + 11} cy={y + h / 2} r={6.5} className="svg-furniture" />
      </>
    );
  }

  if (layout === 'chairs-6') {
    return (
      <>
        <circle cx={x + w * 0.3} cy={y - 11} r={6.5} className="svg-furniture" />
        <circle cx={x + w * 0.7} cy={y - 11} r={6.5} className="svg-furniture" />
        <circle cx={x + w * 0.3} cy={y + h + 11} r={6.5} className="svg-furniture" />
        <circle cx={x + w * 0.7} cy={y + h + 11} r={6.5} className="svg-furniture" />
        <circle cx={x - 11} cy={y + h / 2} r={6.5} className="svg-furniture" />
        <circle cx={x + w + 11} cy={y + h / 2} r={6.5} className="svg-furniture" />
      </>
    );
  }

  if (layout === 'chairs-4lr') {
    return (
      <>
        <circle cx={x - 11} cy={y + h * 0.28} r={6.5} className="svg-furniture" />
        <circle cx={x - 11} cy={y + h * 0.72} r={6.5} className="svg-furniture" />
        <circle cx={x + w + 11} cy={y + h * 0.28} r={6.5} className="svg-furniture" />
        <circle cx={x + w + 11} cy={y + h * 0.72} r={6.5} className="svg-furniture" />
      </>
    );
  }

  if (layout === 'chairs-5bar') {
    return (
      <>
        <circle cx={x + w * 0.3} cy={y - 11} r={6.5} className="svg-furniture" />
        <circle cx={x + w * 0.7} cy={y - 11} r={6.5} className="svg-furniture" />
        <circle cx={x + w * 0.3} cy={y + h + 11} r={6.5} className="svg-furniture" />
        <circle cx={x + w * 0.7} cy={y + h + 11} r={6.5} className="svg-furniture" />
        <circle cx={x - 11} cy={y + h / 2} r={6.5} className="svg-furniture" />
      </>
    );
  }

  return null;
}

export function FloorSvg({
  floor,
  bookings,
  simTimeMin,
  notifyBeforeMin,
  selectedTableId,
  hoveredTableId,
  onSelectTable,
  onHoverTable
}: FloorSvgProps) {
  const [hoverInfo, setHoverInfo] = useState<{
    table: TableDef;
    status: TableStatus;
    x: number;
    y: number;
  } | null>(null);

  const handleMouseMove = (
    e: React.MouseEvent<SVGGElement>,
    table: TableDef,
    status: TableStatus
  ) => {
    const container = e.currentTarget.closest('.map-area');
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const x = Math.min(e.clientX - rect.left + 14, rect.width - 245);
    const y = Math.max(8, e.clientY - rect.top - 12);
    setHoverInfo({ table, status, x, y });
  };

  const ent = floor.architecture.entrance;

  return (
    <section className="map-area">
      <svg
        id="floor-svg"
        viewBox={floor.viewBox}
        preserveAspectRatio="xMidYMid meet"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={floor.name}
      >
        <defs>
          <pattern id="draft-grid" width={25} height={25} patternUnits="userSpaceOnUse">
            <path d="M 25 0 L 0 0 0 25" fill="none" stroke="#eceff3" strokeWidth={1} />
          </pattern>
        </defs>

        <rect x={0} y={0} width={1100} height={720} fill="url(#draft-grid)" />

        {/* Architectural Walls */}
        {floor.architecture.walls.map((d, i) => (
          <path key={i} d={d} className="svg-wall" />
        ))}

        {/* Static Architectural Sofas */}
        {floor.architecture.staticFurniture.map((sf, i) => (
          <rect
            key={i}
            x={sf.x}
            y={sf.y}
            width={sf.w}
            height={sf.h}
            rx={sf.rx ?? 4}
            className="svg-furniture"
          />
        ))}

        {/* Entrance */}
        <rect x={ent.x} y={ent.y} width={ent.w} height={ent.h} className="svg-entrance" />
        <text x={ent.x + ent.w / 2} y={ent.y + ent.h / 2} className="svg-entrance-text">
          {ent.label}
        </text>

        {/* Zone Labels */}
        {floor.architecture.labels.map((lbl, i) => (
          <text
            key={i}
            x={lbl.x}
            y={lbl.y}
            className="svg-arch-label"
            fontSize={lbl.size}
            letterSpacing={lbl.letterSpacing ?? 2}
          >
            {lbl.text}
          </text>
        ))}

        {/* Blueprint Caption */}
        <text x={550} y={702} className="svg-sheet-caption">
          {floor.name}
        </text>

        {/* Interactive Tables (Light fill #ffffff, status color ONLY in border) */}
        {floor.tables.map((t) => {
          const st = getTableStatus(bookings[t.id], simTimeMin, notifyBeforeMin);
          const cx = t.type === 'round' ? t.x : t.x + (t.w ?? 0) / 2;
          const cy = t.type === 'round' ? t.y : t.y + (t.h ?? 0) / 2;
          const transform = t.rotate ? `rotate(${t.rotate} ${cx} ${cy})` : undefined;
          const isSelected = selectedTableId === t.id;
          const isHovered = hoveredTableId === t.id;
          const showTime = st.status === 'occupied' || st.status === 'upcoming';
          const isCompact = t.type === 'round' || (t.w !== undefined && t.w < 54);
          const timeLabel = st.booking
            ? isCompact
              ? st.status === 'occupied'
                ? formatMinutes(st.booking.endMin)
                : formatMinutes(st.booking.startMin)
              : st.status === 'occupied'
                ? `до ${formatMinutes(st.booking.endMin)}`
                : `с ${formatMinutes(st.booking.startMin)}`
            : '';

          return (
            <g
              key={t.id}
              className={`table-node${isSelected ? ' selected' : ''}${isHovered ? ' hovered' : ''}${st.needsNotify ? ' notify-alert' : ''}`}
              transform={transform}
              onClick={() => onSelectTable(t.id)}
              onMouseEnter={(e) => {
                onHoverTable(t.id);
                handleMouseMove(e, t, st);
              }}
              onMouseMove={(e) => handleMouseMove(e, t, st)}
              onMouseLeave={() => {
                onHoverTable(null);
                setHoverInfo(null);
              }}
            >
              <Furniture table={t} />

              {t.type === 'round' ? (
                <>
                  <circle
                    cx={t.x}
                    cy={t.y}
                    r={t.r}
                    fill="#ffffff"
                    stroke={st.borderColor}
                    strokeWidth={isSelected || isHovered ? 4.2 : 3.2}
                    className="table-shape"
                  />
                  {st.needsNotify && (
                    <circle
                      cx={t.x}
                      cy={t.y}
                      r={(t.r ?? 20) + 4}
                      fill="none"
                      stroke={st.borderColor}
                      strokeWidth={2.4}
                      className="contour-runner"
                      pointerEvents="none"
                    />
                  )}
                </>
              ) : (
                <>
                  <rect
                    x={t.x}
                    y={t.y}
                    width={t.w}
                    height={t.h}
                    fill="#ffffff"
                    stroke={st.borderColor}
                    strokeWidth={isSelected || isHovered ? 4.2 : 3.2}
                    className="table-shape"
                  />
                  {st.needsNotify && (
                    <rect
                      x={t.x - 4}
                      y={t.y - 4}
                      width={(t.w ?? 0) + 8}
                      height={(t.h ?? 0) + 8}
                      rx={3}
                      fill="none"
                      stroke={st.borderColor}
                      strokeWidth={2.4}
                      className="contour-runner"
                      pointerEvents="none"
                    />
                  )}
                </>
              )}

              {t.type === 'billiard' && (
                <rect
                  x={t.x + 6}
                  y={t.y + 6}
                  width={(t.w ?? 0) - 12}
                  height={(t.h ?? 0) - 12}
                  fill="none"
                  stroke={st.borderColor}
                  strokeWidth={0.9}
                  strokeDasharray="4 3"
                  pointerEvents="none"
                />
              )}

              <text
                x={cx}
                y={showTime ? cy - (isCompact ? 5.5 : 7) : cy}
                className={`table-code${isCompact ? ' compact' : ''}`}
              >
                {t.code}
              </text>

              {showTime && st.booking && (
                <text
                  x={cx}
                  y={cy + (isCompact ? 6.5 : 8)}
                  className={`table-time-text${isCompact ? ' compact' : ''}`}
                  fill={st.borderColor}
                >
                  {timeLabel}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {hoverInfo && (
        <div className="tooltip" style={{ left: hoverInfo.x, top: hoverInfo.y }}>
          <strong>{hoverInfo.table.name}</strong> ({hoverInfo.table.seats} мест)
          <br />
          {hoverInfo.status.status === 'occupied' && hoverInfo.status.booking ? (
            <>
              <span style={{ color: hoverInfo.status.borderColor, fontWeight: 700 }}>
                {hoverInfo.status.label}
              </span>{' '}
              · {hoverInfo.status.booking.guestName}
              <br />
              {formatMinutes(hoverInfo.status.booking.startMin)} -{' '}
              {formatMinutes(hoverInfo.status.booking.endMin)} (ост.{' '}
              {formatDuration(hoverInfo.status.remainingMin)})
            </>
          ) : hoverInfo.status.status === 'upcoming' && hoverInfo.status.booking ? (
            <>
              <strong>{hoverInfo.status.label}</strong> · {hoverInfo.status.booking.guestName}
            </>
          ) : (
            <span style={{ color: '#22c55e', fontWeight: 700 }}>Свободно</span>
          )}
        </div>
      )}
    </section>
  );
}
