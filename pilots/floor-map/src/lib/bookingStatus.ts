import type { Booking } from '@/data/floorData';

export interface TableStatus {
  status: 'free' | 'occupied' | 'upcoming';
  borderColor: string;
  label: string;
  remainingMin: number;
  ratioRemaining: number;
  endingSoon: boolean;
  needsNotify: boolean;
  booking?: Booking;
}

export function formatMinutes(totalMin: number): string {
  const normalized = ((totalMin % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function parseTimeInput(str: string, referenceStart: number | null = null): number {
  const [h, m] = str.split(':').map(Number);
  let total = h * 60 + m;
  if (referenceStart !== null && total <= referenceStart) {
    total += 1440;
  } else if (referenceStart === null && total < 6 * 60) {
    total += 1440;
  }
  return total;
}

export function formatDuration(mins: number): string {
  if (mins <= 0) return '0 мин';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} мин`;
  if (m === 0) return `${h} ч`;
  return `${h} ч ${m} мин`;
}

export function statusTextColor(status: TableStatus): string {
  return `color-mix(in srgb, ${status.borderColor} 45%, var(--text-strong))`;
}

// Table borders indicate booking status.
// Free -> crisp green (#16a34a)
// Occupied -> smooth HSL border gradient from red (hue 0) -> orange -> yellow -> green (hue 120)
export function getTableStatus(
  booking: Booking | undefined,
  nowMin: number,
  notifyBeforeMin = 15
): TableStatus {
  if (!booking || nowMin >= booking.endMin) {
    return {
      status: 'free',
      borderColor: '#16a34a',
      label: 'Свободно',
      remainingMin: 0,
      ratioRemaining: 0,
      endingSoon: false,
      needsNotify: false
    };
  }

  if (nowMin < booking.startMin) {
    return {
      status: 'upcoming',
      borderColor: 'var(--text-muted)',
      label: `Бронь с ${formatMinutes(booking.startMin)}`,
      remainingMin: booking.startMin - nowMin,
      ratioRemaining: 1,
      endingSoon: false,
      needsNotify: false,
      booking
    };
  }

  const totalDur = Math.max(1, booking.endMin - booking.startMin);
  const remainingMin = booking.endMin - nowMin;
  const ratioRemaining = Math.max(0, Math.min(1, remainingMin / totalDur));
  const hue = Math.round((1 - ratioRemaining) * 120);
  const borderColor = `hsl(${hue}, 82%, 44%)`;
  const needsNotify = remainingMin > 0 && remainingMin <= notifyBeforeMin;
  const endingSoon = remainingMin <= Math.max(30, notifyBeforeMin);

  return {
    status: 'occupied',
    borderColor,
    label: needsNotify ? 'Уточнить продление' : endingSoon ? 'Скоро свободно' : 'Занято',
    remainingMin,
    ratioRemaining,
    endingSoon,
    needsNotify,
    booking
  };
}
