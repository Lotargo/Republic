'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  createDemoBookings,
  DEFAULT_DEMO_TIME_MINUTES,
  FLOORS,
  type Booking,
  type FloorDef,
  type TableDef
} from '@/data/floorData';
import { formatDuration, formatMinutes, getTableStatus, statusTextColor, type TableStatus } from '@/lib/bookingStatus';
import { playNotifyChime } from '@/lib/sound';
import { FloorSvg } from '@/components/FloorSvg';
import { BookingModal } from '@/components/BookingModal';
import { BookingsSidebar, type ActiveBookingItem } from '@/components/BookingsSidebar';
import { AdminCrmView } from '@/components/AdminCrmView';
import {
  DEFAULT_SETTINGS,
  SettingsModal,
  type OperatorSettings
} from '@/components/SettingsModal';

const STORAGE_KEY = 'imperia_republic_bookings_next_v1';
const SETTINGS_KEY = 'imperia_republic_settings_v1';

// Playback speeds: step is always 1 minute, interval scales cleanly
const SPEED_PRESETS = [
  { label: '0.5×', ms: 2000 },
  { label: '1×', ms: 1000 },
  { label: '2×', ms: 500 },
  { label: '5×', ms: 200 }
] as const;

type ViewMode = 'map' | 'crm';

interface OperatorAlert {
  alertKey: string;
  floor: FloorDef;
  table: TableDef;
  status: TableStatus;
}

export function FloorMapApp({ pilotsHref }: { pilotsHref?: string }) {
  const [viewMode, setViewMode] = useState<ViewMode>('map');
  const [floorId, setFloorId] = useState<string>(FLOORS[0].id);
  const [bookings, setBookings] = useState<Record<string, Booking>>(() => createDemoBookings());
  const [settings, setSettings] = useState<OperatorSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);
  const [simTimeMin, setSimTimeMin] = useState<number>(DEFAULT_DEMO_TIME_MINUTES);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedIdx, setSpeedIdx] = useState<number>(1); // default 1x (1 min / sec)
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [hoveredTableId, setHoveredTableId] = useState<string | null>(null);
  const [dismissedAlerts, setDismissedAlerts] = useState<Record<string, boolean>>({});
  const chimedKeysRef = useRef<Set<string>>(new Set());

  // Load saved bookings & settings on mount
  useEffect(() => {
    try {
      const rawBookings = localStorage.getItem(STORAGE_KEY);
      if (rawBookings) setBookings(JSON.parse(rawBookings));
      const rawSettings = localStorage.getItem(SETTINGS_KEY);
      if (rawSettings) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) });
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // ignore storage errors
    }
  }, [bookings, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings, hydrated]);

  // Time simulator playback: 1-minute step at configurable speed
  useEffect(() => {
    if (!isPlaying) return;
    const ms = SPEED_PRESETS[speedIdx].ms;
    const timer = setInterval(() => {
      setSimTimeMin((prev) => (prev >= 1680 ? 1080 : prev + 1));
    }, ms);
    return () => clearInterval(timer);
  }, [isPlaying, speedIdx]);

  const currentFloor = useMemo(
    () => FLOORS.find((f) => f.id === floorId) ?? FLOORS[0],
    [floorId]
  );

  const selectedTable = useMemo(() => {
    if (!selectedTableId) return null;
    for (const floor of FLOORS) {
      const found = floor.tables.find((t) => t.id === selectedTableId);
      if (found) return found;
    }
    return null;
  }, [selectedTableId]);

  // Active alerts across BOTH floors
  const operatorAlerts = useMemo<OperatorAlert[]>(() => {
    const list: OperatorAlert[] = [];
    for (const floor of FLOORS) {
      for (const table of floor.tables) {
        const b = bookings[table.id];
        if (!b) continue;
        const st = getTableStatus(b, simTimeMin, settings.notifyBeforeMin);
        if (st.needsNotify) {
          const alertKey = `${table.id}:${b.endMin}:${settings.notifyBeforeMin}`;
          if (!dismissedAlerts[alertKey]) {
            list.push({ alertKey, floor, table, status: st });
          }
        }
      }
    }
    list.sort((a, b) => a.status.remainingMin - b.status.remainingMin);
    return list;
  }, [bookings, simTimeMin, settings.notifyBeforeMin, dismissedAlerts]);

  useEffect(() => {
    if (!hydrated || !settings.soundEnabled) return;
    let shouldChime = false;
    for (const alert of operatorAlerts) {
      if (!chimedKeysRef.current.has(alert.alertKey)) {
        chimedKeysRef.current.add(alert.alertKey);
        shouldChime = true;
      }
    }
    if (shouldChime) {
      playNotifyChime();
    }
  }, [operatorAlerts, settings.soundEnabled, hydrated]);

  const { stats, activeItems } = useMemo(() => {
    let free = 0;
    let busy = 0;
    let soon = 0;
    const items: ActiveBookingItem[] = [];

    for (const table of currentFloor.tables) {
      const st = getTableStatus(bookings[table.id], simTimeMin, settings.notifyBeforeMin);
      if (st.status === 'occupied') {
        busy++;
        if (st.needsNotify) soon++;
        items.push({ table, status: st });
      } else if (st.status === 'upcoming') {
        busy++;
        items.push({ table, status: st });
      } else {
        free++;
      }
    }

    items.sort((a, b) => a.status.remainingMin - b.status.remainingMin);
    return {
      stats: { total: currentFloor.tables.length, free, busy, soon },
      activeItems: items
    };
  }, [currentFloor, bookings, simTimeMin, settings.notifyBeforeMin]);

  const clampTime = (next: number) => setSimTimeMin(Math.max(1080, Math.min(1680, next)));

  const handleSaveBooking = (tableId: string, nextBooking: Booking) => {
    setBookings((prev) => ({ ...prev, [tableId]: nextBooking }));
  };

  const handleExtendBooking = (tableId: string, deltaMin: number) => {
    setBookings((prev) => {
      const cur = prev[tableId];
      if (!cur) return prev;
      return { ...prev, [tableId]: { ...cur, endMin: cur.endMin + deltaMin } };
    });
  };

  const handleReleaseTable = (tableId: string) => {
    setBookings((prev) => {
      const next = { ...prev };
      delete next[tableId];
      return next;
    });
    setSelectedTableId(null);
  };

  const handleResetDemo = () => {
    setBookings(createDemoBookings());
    setSimTimeMin(DEFAULT_DEMO_TIME_MINUTES);
    setIsPlaying(false);
    setSpeedIdx(1);
    setDismissedAlerts({});
    chimedKeysRef.current.clear();
  };

  const handleDismissAlert = (alertKey: string) => {
    setDismissedAlerts((prev) => ({ ...prev, [alertKey]: true }));
  };

  const handleOpenAlertTable = (alert: OperatorAlert) => {
    if (alert.floor.id !== floorId) setFloorId(alert.floor.id);
    setSelectedTableId(alert.table.id);
  };

  const handleCrmOpenTable = (targetFloorId: string, tableId: string) => {
    setFloorId(targetFloorId);
    setSelectedTableId(tableId);
  };

  return (
    <div className="app">
      <header className="site-header app-header">
        <div className="bar">
          <a className="brand" href={pilotsHref}>
            <span>Republic</span>
            <span className="brand-sub">Пилоты</span>
          </a>
          <h1>Схема залов и бронирование</h1>
          <button
            id="theme-toggle"
            className="header-icon"
            type="button"
            aria-label="Переключить тему"
            title="Переключить тему"
            suppressHydrationWarning
          >
            <svg className="icon-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
            <svg className="icon-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
          </button>
        </div>
      </header>

      <div className="topbar">
        <div className="topbar-left">
          <nav className="floor-tabs" role="tablist" aria-label="Навигация">
            {FLOORS.map((f) => {
              const active = viewMode === 'map' && f.id === floorId;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`floor-tab${active ? ' active' : ''}`}
                  onClick={() => {
                    setViewMode('map');
                    setFloorId(f.id);
                    setSelectedTableId(null);
                  }}
                >
                  {f.shortName} · {f.id === 'floor-1' ? 'Империя' : 'Republic'}
                </button>
              );
            })}
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'crm'}
              className={`floor-tab${viewMode === 'crm' ? ' active' : ''}`}
              onClick={() => {
                setViewMode('crm');
                setHoveredTableId(null);
              }}
            >
              CRM · Админ
            </button>
          </nav>

          {viewMode === 'map' && (
            <div className="topbar-stats">
              <span className="stat">
                Своб: <strong>{stats.free}</strong>/{stats.total}
              </span>
              <span className="stat">
                Занято: <strong>{stats.busy}</strong>
              </span>
              <span
                className="legend"
                title="Цвет рамки меняется от красного к зелёному по мере приближения конца брони"
              >
                <span className="legend-scale" />
              </span>
            </div>
          )}
        </div>

        {/* Time Chronology (1-minute step + speed control) */}
        <div className="header-chrono" aria-label="Хронология времени на схеме">
          <span className="clock-mini">{formatMinutes(simTimeMin)}</span>
          <button
            type="button"
            className="btn btn-xs"
            onClick={() => clampTime(simTimeMin - 1)}
            title="Назад на 1 минуту"
          >
            -1м
          </button>
          <input
            type="range"
            className="header-slider"
            min={1080}
            max={1680}
            step={1}
            value={simTimeMin}
            onChange={(e) => clampTime(Number(e.target.value))}
            aria-label="Время на схеме (шаг 1 минута)"
          />
          <button
            type="button"
            className="btn btn-xs"
            onClick={() => clampTime(simTimeMin + 1)}
            title="Вперёд на 1 минуту"
          >
            +1м
          </button>
          <button
            type="button"
            className={`btn btn-xs${isPlaying ? ' pill' : ''}`}
            onClick={() => setIsPlaying((p) => !p)}
            title={isPlaying ? 'Пауза' : 'Запустить симуляцию времени'}
          >
            {isPlaying ? '⏸' : '▶'}
          </button>
          <div className="speed-control" title="Скорость симуляции времени">
            <button
              type="button"
              className="btn btn-xs speed-btn"
              disabled={speedIdx === 0}
              onClick={() => setSpeedIdx((i) => Math.max(0, i - 1))}
              aria-label="Уменьшить скорость"
            >
              −
            </button>
            <span className="speed-val">{SPEED_PRESETS[speedIdx].label}</span>
            <button
              type="button"
              className="btn btn-xs speed-btn"
              disabled={speedIdx === SPEED_PRESETS.length - 1}
              onClick={() => setSpeedIdx((i) => Math.min(SPEED_PRESETS.length - 1, i + 1))}
              aria-label="Увеличить скорость"
            >
              +
            </button>
          </div>
          <button
            type="button"
            className="btn btn-xs"
            onClick={handleResetDemo}
            title="Сбросить демо-брони и время 21:00"
          >
            Сброс
          </button>
        </div>

        <div className="topbar-right">
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setSettingsOpen(true)}
            title="Настройки уведомлений оператора"
          >
            Настройки
          </button>
          {viewMode === 'map' && (
            <button
              type="button"
              className="btn btn-sm"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen((v) => !v)}
            >
              {sidebarOpen ? `Скрыть (${activeItems.length})` : `Брони (${activeItems.length})`}
            </button>
          )}
        </div>
      </div>

      {/* Main Workspace: Either Floor Blueprint + Sidebar OR Admin CRM Panel */}
      <main className="workspace">
        {viewMode === 'map' ? (
          <>
            <div className="blueprint-frame panel">
              <FloorSvg
                floor={currentFloor}
                bookings={bookings}
                simTimeMin={simTimeMin}
                notifyBeforeMin={settings.notifyBeforeMin}
                selectedTableId={selectedTableId}
                hoveredTableId={hoveredTableId}
                onSelectTable={(id) => setSelectedTableId(id)}
                onHoverTable={setHoveredTableId}
              />
            </div>

            <BookingsSidebar
              open={sidebarOpen}
              items={activeItems}
              hoveredTableId={hoveredTableId}
              onClose={() => setSidebarOpen(false)}
              onSelectTable={(id) => setSelectedTableId(id)}
              onHoverTable={setHoveredTableId}
            />
          </>
        ) : (
          <AdminCrmView
            bookings={bookings}
            simTimeMin={simTimeMin}
            notifyBeforeMin={settings.notifyBeforeMin}
            onOpenTable={handleCrmOpenTable}
            onExtendBooking={handleExtendBooking}
            onReleaseTable={handleReleaseTable}
          />
        )}

        {/* Operator Extension Alerts */}
        {settings.toastEnabled && operatorAlerts.length > 0 && (
          <div className="alert-stack" role="status" aria-live="polite">
            {operatorAlerts.slice(0, 3).map((alert) => {
              const b = alert.status.booking;
              if (!b) return null;
              return (
                <div
                  key={alert.alertKey}
                  className="alert-card panel"
                  style={{ borderLeftColor: alert.status.borderColor }}
                >
                  <div className="alert-top">
                    <span className="alert-title">
                      Уточнить продление · {alert.table.name}
                    </span>
                    <span className="alert-floor">{alert.floor.shortName}</span>
                  </div>
                  <p className="alert-text">
                    Гость: <strong>{b.guestName}</strong> · осталось{' '}
                    <strong style={{ color: statusTextColor(alert.status) }}>
                      {formatDuration(alert.status.remainingMin)}
                    </strong>{' '}
                    (до {formatMinutes(b.endMin)}). Спросите, будет ли продлевать бронь.
                  </p>
                  <div className="alert-actions">
                    <button
                      type="button"
                      className="btn btn-xs pill"
                      onClick={() => handleExtendBooking(alert.table.id, 30)}
                    >
                      +30 мин
                    </button>
                    <button
                      type="button"
                      className="btn btn-xs"
                      onClick={() => handleOpenAlertTable(alert)}
                    >
                      Открыть
                    </button>
                    <button
                      type="button"
                      className="btn btn-xs"
                      onClick={() => handleDismissAlert(alert.alertKey)}
                    >
                      Ок
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Booking Modal */}
      <BookingModal
        table={selectedTable}
        booking={selectedTable ? bookings[selectedTable.id] : undefined}
        simTimeMin={simTimeMin}
        notifyBeforeMin={settings.notifyBeforeMin}
        onClose={() => setSelectedTableId(null)}
        onSave={handleSaveBooking}
        onExtend={handleExtendBooking}
        onRelease={handleReleaseTable}
      />

      {/* Settings Modal */}
      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onChange={setSettings}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
