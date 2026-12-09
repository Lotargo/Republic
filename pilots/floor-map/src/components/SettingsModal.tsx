'use client';

import React, { useEffect } from 'react';
import { playNotifyChime } from '@/lib/sound';

export type NotifyLeadTime = 30 | 15 | 5;

export interface OperatorSettings {
  notifyBeforeMin: NotifyLeadTime;
  soundEnabled: boolean;
  toastEnabled: boolean;
}

export const DEFAULT_SETTINGS: OperatorSettings = {
  notifyBeforeMin: 15,
  soundEnabled: true,
  toastEnabled: true
};

interface SettingsModalProps {
  open: boolean;
  settings: OperatorSettings;
  onChange: (next: OperatorSettings) => void;
  onClose: () => void;
}

const LEAD_OPTIONS: Array<{ value: NotifyLeadTime; label: string; hint: string }> = [
  { value: 30, label: 'За 30 мин', hint: 'Заранее' },
  { value: 15, label: 'За 15 мин', hint: 'Стандарт' },
  { value: 5, label: 'За 5 мин', hint: 'Вплотную' }
];

export function SettingsModal({ open, settings, onChange, onClose }: SettingsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal panel">
        <div className="modal-head">
          <div>
            <div className="detail-zone">Параметры оператора</div>
            <h2 id="settings-modal-title">Настройки уведомлений</h2>
          </div>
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

        <div className="modal-body">
          <div className="block-stack">
            <div className="setting-card">
              <div className="setting-title">Напоминание о продлении брони</div>
              <p className="setting-desc">
                За сколько минут до окончания брони подсвечивать контур стола и уведомлять оператора, чтобы уточнить продление у гостя.
              </p>
              <div className="segment-group" role="radiogroup" aria-label="Диапазон уведомления">
                {LEAD_OPTIONS.map((opt) => {
                  const active = settings.notifyBeforeMin === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`segment-btn${active ? ' active' : ''}`}
                      onClick={() => onChange({ ...settings, notifyBeforeMin: opt.value })}
                    >
                      <strong>{opt.label}</strong>
                      <span>{opt.hint}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="setting-card setting-row">
              <div>
                <div className="setting-title">Звуковое сопровождение</div>
                <p className="setting-desc">Мягкий сигнал при входе стола в зону уведомления.</p>
              </div>
              <div className="setting-controls">
                <button
                  type="button"
                  className="btn btn-xs"
                  onClick={() => playNotifyChime(true)}
                  title="Прослушать сигнал"
                >
                  Тест
                </button>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.soundEnabled}
                  className={`toggle${settings.soundEnabled ? ' on' : ''}`}
                  onClick={() => onChange({ ...settings, soundEnabled: !settings.soundEnabled })}
                >
                  <span className="toggle-knob" />
                </button>
              </div>
            </div>

            <div className="setting-card setting-row">
              <div>
                <div className="setting-title">Всплывающие уведомления</div>
                <p className="setting-desc">Карточка-напоминание с быстрым продлением поверх схемы.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.toastEnabled}
                className={`toggle${settings.toastEnabled ? ' on' : ''}`}
                onClick={() => onChange({ ...settings, toastEnabled: !settings.toastEnabled })}
              >
                <span className="toggle-knob" />
              </button>
            </div>

            <button type="button" className="btn pill" onClick={onClose}>
              Готово
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
