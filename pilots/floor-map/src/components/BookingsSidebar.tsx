'use client';

import React from 'react';
import type { TableDef } from '@/data/floorData';
import { formatDuration, formatMinutes, statusTextColor, type TableStatus } from '@/lib/bookingStatus';

export interface ActiveBookingItem {
  table: TableDef;
  status: TableStatus;
}

interface BookingsSidebarProps {
  open: boolean;
  items: ActiveBookingItem[];
  hoveredTableId: string | null;
  onClose: () => void;
  onSelectTable: (tableId: string) => void;
  onHoverTable: (tableId: string | null) => void;
}

export function BookingsSidebar({
  open,
  items,
  hoveredTableId,
  onClose,
  onSelectTable,
  onHoverTable
}: BookingsSidebarProps) {
  return (
    <aside className={`sidebar panel${open ? '' : ' collapsed'}`} aria-hidden={!open}>
      <div className="sidebar-inner">
        <div className="sidebar-header">
          <div className="sidebar-title-wrap">
            <span>Занятые столы</span>
            <span className="mono-muted">{items.length}</span>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            title="Скрыть панель"
            aria-label="Скрыть панель"
          >
            &times;
          </button>
        </div>

        <div className="bookings-list">
          {items.length === 0 ? (
            <div className="empty-state">Активных броней на этом этаже нет.</div>
          ) : (
            items.map(({ table, status }) => {
              const b = status.booking;
              if (!b) return null;
              const isHighlighted = hoveredTableId === table.id;
              const rightLabel =
                status.status === 'occupied'
                  ? `ост. ${formatDuration(status.remainingMin)}`
                  : `через ${formatDuration(status.remainingMin)}`;

              return (
                <div
                  key={table.id}
                  className={`booking-item${isHighlighted ? ' highlighted' : ''}`}
                  style={{ borderLeftColor: status.borderColor }}
                  onClick={() => onSelectTable(table.id)}
                  onMouseEnter={() => onHoverTable(table.id)}
                  onMouseLeave={() => onHoverTable(null)}
                >
                  <div className="bi-top">
                    <span>{table.name}</span>
                    <span className="bi-time">
                      {formatMinutes(b.startMin)} - {formatMinutes(b.endMin)}
                    </span>
                  </div>
                  <div className="bi-sub">
                    <span>
                      {b.guestName} ({b.guests} чел.)
                    </span>
                    <strong style={{ color: statusTextColor(status) }}>{rightLabel}</strong>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
}
