'use client';

import React, { useEffect, useState } from 'react';
import type { Booking, TableDef } from '@/data/floorData';
import {
  formatDuration,
  formatMinutes,
  getTableStatus,
  parseTimeInput,
  statusTextColor
} from '@/lib/bookingStatus';

interface BookingModalProps {
  table: TableDef | null;
  booking: Booking | undefined;
  simTimeMin: number;
  notifyBeforeMin: number;
  onClose: () => void;
  onSave: (tableId: string, booking: Booking) => void;
  onExtend: (tableId: string, deltaMin: number) => void;
  onRelease: (tableId: string) => void;
}

export function BookingModal({
  table,
  booking,
  simTimeMin,
  notifyBeforeMin,
  onClose,
  onSave,
  onExtend,
  onRelease
}: BookingModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [guests, setGuests] = useState(2);
  const [startStr, setStartStr] = useState('21:00');
  const [endStr, setEndStr] = useState('23:00');
  const [deposit, setDeposit] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!table) return;
    setIsEditing(false);
    const st = getTableStatus(booking, simTimeMin, notifyBeforeMin);
    const active = st.status === 'occupied' || st.status === 'upcoming' ? st.booking : undefined;
    if (active) {
      setGuestName(active.guestName);
      setPhone(active.phone);
      setGuests(active.guests);
      setStartStr(formatMinutes(active.startMin));
      setEndStr(formatMinutes(active.endMin));
      setDeposit(active.deposit ? String(active.deposit) : '');
      setComment(active.comment);
    } else {
      setGuestName('');
      setPhone('');
      setGuests(table.seats);
      setStartStr(formatMinutes(simTimeMin));
      setEndStr(formatMinutes(simTimeMin + 120));
      setDeposit('');
      setComment('');
    }
  }, [table, booking, simTimeMin]);

  if (!table) return null;

  const st = getTableStatus(booking, simTimeMin, notifyBeforeMin);
  const hasActive = st.status === 'occupied' || st.status === 'upcoming';

  const applyDuration = (mins: number) => {
    const start = parseTimeInput(startStr || formatMinutes(simTimeMin));
    setEndStr(formatMinutes(start + mins));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const startMin = parseTimeInput(startStr);
    const endMin = parseTimeInput(endStr, startMin);
    onSave(table.id, {
      guestName: guestName.trim() || 'Гость',
      phone: phone.trim(),
      guests: Number(guests) || table.seats,
      startMin,
      endMin,
      deposit: Number(deposit) || 0,
      comment: comment.trim()
    });
    setIsEditing(false);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-table-name"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal panel">
        <div className="modal-head">
          <div>
            <div className="detail-zone">{table.zone}</div>
            <h2 id="modal-table-name">{table.name}</h2>
          </div>
          <div className="modal-head-right">
            <span
              className="status-tag"
              style={{ borderColor: st.borderColor, color: statusTextColor(st) }}
            >
              {st.label}
            </span>
            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              title="Закрыть (Esc)"
              aria-label="Закрыть"
            >
              &times;
            </button>
          </div>
        </div>

        <div className="modal-body">
          <div className="kv-grid">
            <div className="kv">
              <span>Номер / код</span>
              <strong>{table.code}</strong>
            </div>
            <div className="kv">
              <span>Посадочных мест</span>
              <strong>{table.seats}</strong>
            </div>
          </div>

          {hasActive && st.booking && !isEditing ? (
            <div className="block-stack">
              <div className="progress-box">
                <div className="progress-head">
                  <span>
                    {formatMinutes(st.booking.startMin)} - {formatMinutes(st.booking.endMin)}
                  </span>
                  <strong style={{ color: statusTextColor(st) }}>
                    {st.status === 'occupied'
                      ? `Ост. ${formatDuration(st.remainingMin)}`
                      : `Через ${formatDuration(st.remainingMin)}`}
                  </strong>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.round(st.ratioRemaining * 100)}%`,
                      backgroundColor: st.borderColor
                    }}
                  />
                </div>
              </div>

              <dl className="info-list">
                <div>
                  <dt>Гость</dt>
                  <dd>{st.booking.guestName || '-'}</dd>
                </div>
                <div>
                  <dt>Телефон</dt>
                  <dd>{st.booking.phone || '-'}</dd>
                </div>
                <div>
                  <dt>Гостей</dt>
                  <dd>{st.booking.guests} чел.</dd>
                </div>
                <div>
                  <dt>Депозит</dt>
                  <dd>
                    {st.booking.deposit
                      ? `${Number(st.booking.deposit).toLocaleString('ru-RU')} ₽`
                      : '-'}
                  </dd>
                </div>
                <div>
                  <dt>Комментарий</dt>
                  <dd>{st.booking.comment || '-'}</dd>
                </div>
              </dl>

              <div className="btn-grid">
                <button type="button" className="btn" onClick={() => onExtend(table.id, 30)}>
                  +30 мин
                </button>
                <button type="button" className="btn" onClick={() => onExtend(table.id, 60)}>
                  +1 час
                </button>
              </div>
              <div className="btn-grid">
                <button type="button" className="btn" onClick={() => setIsEditing(true)}>
                  Изменить
                </button>
                <button
                  type="button"
                  className="btn pill"
                  onClick={() => onRelease(table.id)}
                >
                  Освободить стол
                </button>
              </div>
            </div>
          ) : (
            <form className="block-stack" onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="input-guest">Имя гостя *</label>
                <input
                  id="input-guest"
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Имя или компания"
                />
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="input-phone">Телефон</label>
                  <input
                    id="input-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+7 (914) ..."
                  />
                </div>
                <div className="field">
                  <label htmlFor="input-guests">Гостей</label>
                  <input
                    id="input-guests"
                    type="number"
                    min={1}
                    max={20}
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="input-start">Начало</label>
                  <input
                    id="input-start"
                    type="time"
                    required
                    value={startStr}
                    onChange={(e) => setStartStr(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="input-end">Окончание</label>
                  <input
                    id="input-end"
                    type="time"
                    required
                    value={endStr}
                    onChange={(e) => setEndStr(e.target.value)}
                  />
                </div>
              </div>

              <div className="quick-row">
                <span>Длительность:</span>
                {[60, 120, 180, 240].map((d) => (
                  <button
                    key={d}
                    type="button"
                    className="btn btn-xs"
                    onClick={() => applyDuration(d)}
                  >
                    {d / 60}ч
                  </button>
                ))}
              </div>

              <div className="field">
                <label htmlFor="input-deposit">Депозит (₽)</label>
                <input
                  id="input-deposit"
                  type="number"
                  min={0}
                  step={500}
                  value={deposit}
                  onChange={(e) => setDeposit(e.target.value)}
                  placeholder="0"
                />
              </div>

              <div className="field">
                <label htmlFor="input-comment">Комментарий / карта депозита</label>
                <textarea
                  id="input-comment"
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Пожелания, номер карты..."
                />
              </div>

              <div className="btn-grid">
                <button type="submit" className="btn pill">
                  {isEditing ? 'Сохранить' : 'Забронировать'}
                </button>
                {isEditing ? (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setIsEditing(false)}
                  >
                    Отмена
                  </button>
                ) : (
                  <button type="button" className="btn" onClick={onClose}>
                    Закрыть
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
