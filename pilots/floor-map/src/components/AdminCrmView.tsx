'use client';

import React, { useMemo, useState } from 'react';
import { FLOORS, type Booking, type FloorDef, type TableDef } from '@/data/floorData';
import { formatDuration, formatMinutes, getTableStatus, statusTextColor, type TableStatus } from '@/lib/bookingStatus';

interface AdminCrmViewProps {
  bookings: Record<string, Booking>;
  simTimeMin: number;
  notifyBeforeMin: number;
  onOpenTable: (floorId: string, tableId: string) => void;
  onExtendBooking: (tableId: string, deltaMin: number) => void;
  onReleaseTable: (tableId: string) => void;
}

interface CrmRow {
  floor: FloorDef;
  table: TableDef;
  status: TableStatus;
}

export function AdminCrmView({
  bookings,
  simTimeMin,
  notifyBeforeMin,
  onOpenTable,
  onExtendBooking,
  onReleaseTable
}: AdminCrmViewProps) {
  const [search, setSearch] = useState('');
  const [floorFilter, setFloorFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'active' | 'notify' | 'free' | 'all'>('active');

  const allRows = useMemo<CrmRow[]>(() => {
    const rows: CrmRow[] = [];
    for (const floor of FLOORS) {
      for (const table of floor.tables) {
        const status = getTableStatus(bookings[table.id], simTimeMin, notifyBeforeMin);
        rows.push({ floor, table, status });
      }
    }
    return rows;
  }, [bookings, simTimeMin, notifyBeforeMin]);

  const kpis = useMemo(() => {
    let activeCount = 0;
    let totalGuests = 0;
    let totalDeposits = 0;
    let notifyCount = 0;

    for (const row of allRows) {
      if (row.status.status === 'occupied' || row.status.status === 'upcoming') {
        activeCount++;
        totalGuests += row.status.booking?.guests ?? 0;
        totalDeposits += row.status.booking?.deposit ?? 0;
        if (row.status.needsNotify) notifyCount++;
      }
    }

    return { activeCount, totalGuests, totalDeposits, notifyCount, totalTables: allRows.length };
  }, [allRows]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRows
      .filter((row) => {
        if (floorFilter !== 'all' && row.floor.id !== floorFilter) return false;
        if (statusFilter === 'active') {
          if (row.status.status !== 'occupied' && row.status.status !== 'upcoming') return false;
        } else if (statusFilter === 'notify') {
          if (!row.status.needsNotify) return false;
        } else if (statusFilter === 'free') {
          if (row.status.status !== 'free') return false;
        }
        if (!q) return true;
        const b = row.status.booking;
        const haystack = [
          row.table.name,
          row.table.code,
          row.table.zone,
          row.floor.shortName,
          b?.guestName ?? '',
          b?.phone ?? '',
          b?.comment ?? ''
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => {
        const aBusy = a.status.status !== 'free' ? 0 : 1;
        const bBusy = b.status.status !== 'free' ? 0 : 1;
        if (aBusy !== bBusy) return aBusy - bBusy;
        if (aBusy === 0) return a.status.remainingMin - b.status.remainingMin;
        return a.table.code.localeCompare(b.table.code, 'ru', { numeric: true });
      });
  }, [allRows, floorFilter, statusFilter, search]);

  return (
    <section className="crm-shell panel">
      {/* KPI Cards */}
      <div className="crm-kpis">
        <div className="crm-kpi">
          <span className="crm-kpi-label">Активных броней</span>
          <strong className="crm-kpi-val">
            {kpis.activeCount} <span>/ {kpis.totalTables}</span>
          </strong>
        </div>
        <div className="crm-kpi">
          <span className="crm-kpi-label">Гостей в залах</span>
          <strong className="crm-kpi-val">{kpis.totalGuests}</strong>
        </div>
        <div className="crm-kpi">
          <span className="crm-kpi-label">Депозиты (активные)</span>
          <strong className="crm-kpi-val">{kpis.totalDeposits.toLocaleString('ru-RU')} ₽</strong>
        </div>
        <div className="crm-kpi">
          <span className="crm-kpi-label">Уточнить продление (&le;{notifyBeforeMin}м)</span>
          <strong className="crm-kpi-val" data-attention={kpis.notifyCount > 0 || undefined}>
            {kpis.notifyCount}
          </strong>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="crm-toolbar">
        <input
          type="text"
          className="crm-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск: гость, телефон, стол, карта депозита..."
        />

        <div className="crm-filters">
          <div className="floor-tabs">
            <button
              type="button"
              className={`floor-tab${floorFilter === 'all' ? ' active' : ''}`}
              onClick={() => setFloorFilter('all')}
            >
              Оба этажа
            </button>
            {FLOORS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`floor-tab${floorFilter === f.id ? ' active' : ''}`}
                onClick={() => setFloorFilter(f.id)}
              >
                {f.shortName}
              </button>
            ))}
          </div>

          <div className="floor-tabs">
            {(
              [
                ['active', 'Занятые'],
                ['notify', 'Скоро конец'],
                ['free', 'Свободные'],
                ['all', 'Все']
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`floor-tab${statusFilter === key ? ' active' : ''}`}
                onClick={() => setStatusFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bookings & Tables Registry */}
      <div className="crm-table-wrap">
        <table className="crm-table">
          <thead>
            <tr>
              <th>Этаж / Стол</th>
              <th>Статус</th>
              <th>Гость / Контакт</th>
              <th>Время</th>
              <th>Осталось</th>
              <th>Депозит</th>
              <th>Комментарий</th>
              <th style={{ textAlign: 'right' }}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={8} className="crm-empty">
                  По выбранным фильтрам записей нет.
                </td>
              </tr>
            ) : (
              filteredRows.map(({ floor, table, status }) => {
                const b = status.booking;
                const isBusy = status.status === 'occupied' || status.status === 'upcoming';
                return (
                  <tr key={table.id}>
                    <td>
                      <div className="crm-cell-main">{table.name}</div>
                      <div className="crm-cell-sub">
                        {floor.shortName} · {table.zone} ({table.seats} мест)
                      </div>
                    </td>
                    <td>
                      <span
                        className="crm-badge"
                        style={{ borderColor: status.borderColor, color: statusTextColor(status) }}
                      >
                        {status.label}
                      </span>
                    </td>
                    <td>
                      {isBusy && b ? (
                        <>
                          <div className="crm-cell-main">
                            {b.guestName} ({b.guests} чел.)
                          </div>
                          <div className="crm-cell-sub">{b.phone || '-'}</div>
                        </>
                      ) : (
                        <span className="crm-muted">-</span>
                      )}
                    </td>
                    <td className="crm-mono">
                      {isBusy && b ? `${formatMinutes(b.startMin)} - ${formatMinutes(b.endMin)}` : '-'}
                    </td>
                    <td className="crm-mono" style={{ color: isBusy ? statusTextColor(status) : undefined }}>
                      {status.status === 'occupied'
                        ? formatDuration(status.remainingMin)
                        : status.status === 'upcoming'
                          ? `через ${formatDuration(status.remainingMin)}`
                          : '-'}
                    </td>
                    <td className="crm-mono">
                      {isBusy && b && b.deposit ? `${b.deposit.toLocaleString('ru-RU')} ₽` : '-'}
                    </td>
                    <td className="crm-comment">{isBusy && b && b.comment ? b.comment : '-'}</td>
                    <td>
                      <div className="crm-row-actions">
                        {isBusy ? (
                          <>
                            <button
                              type="button"
                              className="btn btn-xs"
                              onClick={() => onExtendBooking(table.id, 30)}
                            >
                              +30м
                            </button>
                            <button
                              type="button"
                              className="btn btn-xs"
                              onClick={() => onOpenTable(floor.id, table.id)}
                            >
                              Карточка
                            </button>
                            <button
                              type="button"
                              className="btn btn-xs"
                              onClick={() => onReleaseTable(table.id)}
                            >
                              Снять
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-xs pill"
                            onClick={() => onOpenTable(floor.id, table.id)}
                          >
                            Забронировать
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
