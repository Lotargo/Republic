export type TableType = 'table' | 'booth' | 'billiard' | 'round' | 'vip' | 'vip-room' | 'u-booth';

export type FurnitureLayout =
  | 'sofa-lr'
  | 'sofa-tb'
  | 'sofa-top-2b'
  | 'sofa-bot-2t'
  | 'chairs-3r'
  | 'chairs-6'
  | 'chairs-4lr'
  | 'chairs-5bar';

export interface TableDef {
  id: string;
  code: string;
  name: string;
  zone: string;
  type: TableType;
  seats: number;
  x: number;
  y: number;
  w?: number;
  h?: number;
  r?: number;
  rotate?: number;
  layout?: FurnitureLayout;
  chairSide?: 'left' | 'bottom';
}

export interface FloorDef {
  id: string;
  shortName: string;
  name: string;
  subtitle: string;
  viewBox: string;
  architecture: {
    entrance: { x: number; y: number; w: number; h: number; label: string };
    walls: string[];
    staticFurniture: Array<{ x: number; y: number; w: number; h: number; rx?: number }>;
    labels: Array<{ x: number; y: number; text: string; size: number; letterSpacing?: number }>;
  };
  tables: TableDef[];
}

export interface Booking {
  guestName: string;
  phone: string;
  guests: number;
  startMin: number;
  endMin: number;
  deposit: number;
  comment: string;
}

export const FLOORS: FloorDef[] = [
  {
    id: 'floor-1',
    shortName: '1 этаж',
    name: 'РАЗВЛЕКАТЕЛЬНЫЙ ЦЕНТР «ИМПЕРИЯ»',
    subtitle: 'Общий зал, бильярд, VIP-бильярд и лаунж-зоны',
    viewBox: '0 0 1100 720',
    architecture: {
      entrance: { x: 465, y: 428, w: 170, h: 30, label: 'ВХОД' },
      walls: [
        'M 30 24 H 1070 V 668 H 810 V 444 H 635',
        'M 465 444 H 30 V 24',
        'M 30 444 V 668 H 400 V 444',
        'M 380 24 V 414',
        'M 165 444 V 668',
        'M 52 130 H 64 V 250 H 52'
      ],
      staticFurniture: [
        { x: 136, y: 486, w: 12, h: 162, rx: 5 },
        { x: 842, y: 464, w: 196, h: 12, rx: 5 }
      ],
      labels: [
        { x: 755, y: 214, text: 'ОБЩИЙ ЗАЛ', size: 15, letterSpacing: 5 },
        { x: 256, y: 476, text: 'VIP - БИЛЬЯРД', size: 13, letterSpacing: 2 }
      ]
    },
    tables: [
      // Billiard area (left top)
      { id: 'f1-b1', code: 'Б-1', name: 'Диванная зона (верх)', zone: 'Бильярдная', type: 'booth', seats: 4, x: 265, y: 46, w: 72, h: 50, layout: 'sofa-lr' },
      { id: 'f1-111', code: '111', name: 'Бильярдный стол 111', zone: 'Бильярдная', type: 'billiard', seats: 4, x: 150, y: 120, w: 122, h: 60, rotate: 32 },
      { id: 'f1-333', code: '333', name: 'Бильярдный стол 333', zone: 'Бильярдная', type: 'billiard', seats: 4, x: 148, y: 252, w: 122, h: 60, rotate: -38 },
      { id: 'f1-b2', code: 'Б-2', name: 'Диванная зона (низ)', zone: 'Бильярдная', type: 'booth', seats: 4, x: 52, y: 338, w: 76, h: 48, layout: 'sofa-tb' },

      // Left column of Main Hall (15, 14, 13)
      { id: 'f1-15', code: '15', name: 'Столик 15', zone: 'Общий зал', type: 'table', seats: 3, x: 405, y: 90, w: 48, h: 48, layout: 'chairs-3r' },
      { id: 'f1-14', code: '14', name: 'Столик 14', zone: 'Общий зал', type: 'table', seats: 3, x: 405, y: 210, w: 48, h: 48, layout: 'chairs-3r' },
      { id: 'f1-13', code: '13', name: 'Столик 13', zone: 'Общий зал', type: 'table', seats: 3, x: 405, y: 328, w: 48, h: 48, layout: 'chairs-3r' },

      // Top row of Main Hall (3, 2, 1) - 2 seats
      { id: 'f1-3', code: '3', name: 'Столик 3', zone: 'Общий зал', type: 'booth', seats: 2, x: 565, y: 54, w: 74, h: 38, layout: 'sofa-top-2b' },
      { id: 'f1-2', code: '2', name: 'Столик 2', zone: 'Общий зал', type: 'booth', seats: 2, x: 705, y: 54, w: 74, h: 38, layout: 'sofa-top-2b' },
      { id: 'f1-1', code: '1', name: 'Столик 1', zone: 'Общий зал', type: 'booth', seats: 2, x: 845, y: 54, w: 74, h: 38, layout: 'sofa-top-2b' },

      // Upper-center of Main Hall (5, 4) - 6 seats
      { id: 'f1-5', code: '5', name: 'Столик 5', zone: 'Общий зал', type: 'table', seats: 6, x: 635, y: 128, w: 72, h: 46, layout: 'chairs-6' },
      { id: 'f1-4', code: '4', name: 'Столик 4', zone: 'Общий зал', type: 'table', seats: 6, x: 810, y: 128, w: 72, h: 46, layout: 'chairs-6' },

      // Lower-center of Main Hall (8, 7, 6) - 4 seats
      { id: 'f1-8', code: '8', name: 'Столик 8', zone: 'Общий зал', type: 'table', seats: 4, x: 605, y: 244, w: 50, h: 58, layout: 'chairs-4lr' },
      { id: 'f1-7', code: '7', name: 'Столик 7', zone: 'Общий зал', type: 'table', seats: 4, x: 745, y: 244, w: 50, h: 58, layout: 'chairs-4lr' },
      { id: 'f1-6', code: '6', name: 'Столик 6', zone: 'Общий зал', type: 'table', seats: 4, x: 885, y: 244, w: 50, h: 58, layout: 'chairs-4lr' },

      // Bottom row of Main Hall (12, 11, 10, 9) - 2 seats
      { id: 'f1-12', code: '12', name: 'Столик 12', zone: 'Общий зал', type: 'booth', seats: 2, x: 655, y: 364, w: 68, h: 38, layout: 'sofa-bot-2t' },
      { id: 'f1-11', code: '11', name: 'Столик 11', zone: 'Общий зал', type: 'booth', seats: 2, x: 765, y: 364, w: 68, h: 38, layout: 'sofa-bot-2t' },
      { id: 'f1-10', code: '10', name: 'Столик 10', zone: 'Общий зал', type: 'booth', seats: 2, x: 875, y: 364, w: 68, h: 38, layout: 'sofa-bot-2t' },
      { id: 'f1-9', code: '9', name: 'Столик 9', zone: 'Общий зал', type: 'booth', seats: 2, x: 980, y: 364, w: 68, h: 38, layout: 'sofa-bot-2t' },

      // Bottom-left Lounge Bar (3 round tables, 2 seats each)
      { id: 'f1-l1', code: 'Л-1', name: 'Лаунж-стол 1', zone: 'Лаунж-бар', type: 'round', seats: 2, x: 98, y: 514, r: 20, chairSide: 'left' },
      { id: 'f1-l2', code: 'Л-2', name: 'Лаунж-стол 2', zone: 'Лаунж-бар', type: 'round', seats: 2, x: 98, y: 568, r: 20, chairSide: 'left' },
      { id: 'f1-l3', code: 'Л-3', name: 'Лаунж-стол 3', zone: 'Лаунж-бар', type: 'round', seats: 2, x: 98, y: 622, r: 20, chairSide: 'left' },

      // VIP-Billiard room
      { id: 'f1-777', code: '777', name: 'VIP-бильярд 777', zone: 'VIP - Бильярд', type: 'billiard', seats: 6, x: 192, y: 506, w: 66, h: 122 },
      { id: 'f1-vip-t', code: 'VIP-Б', name: 'VIP-зона отдыха', zone: 'VIP - Бильярд', type: 'vip', seats: 6, x: 298, y: 580, w: 64, h: 64, layout: 'sofa-lr' },

      // Bottom-right Lounge Room (36, 35, 34 - 2 seats each; 37 - booth)
      { id: 'f1-36', code: '36', name: 'Столик 36', zone: 'Зал 34-37', type: 'round', seats: 2, x: 866, y: 514, r: 22, chairSide: 'bottom' },
      { id: 'f1-35', code: '35', name: 'Столик 35', zone: 'Зал 34-37', type: 'round', seats: 2, x: 938, y: 514, r: 22, chairSide: 'bottom' },
      { id: 'f1-34', code: '34', name: 'Столик 34', zone: 'Зал 34-37', type: 'round', seats: 2, x: 1010, y: 514, r: 22, chairSide: 'bottom' },
      { id: 'f1-37', code: '37', name: 'Диванная зона 37', zone: 'Зал 34-37', type: 'booth', seats: 6, x: 952, y: 590, w: 72, h: 58, layout: 'sofa-lr' }
    ]
  },
  {
    id: 'floor-2',
    shortName: '2 этаж',
    name: 'НОЧНОЙ КЛУБ «REPUBLIC»',
    subtitle: 'Сцена, танцпол, бар, лаунж-ложи и VIP-комнаты 1 и 2',
    viewBox: '0 0 1100 720',
    architecture: {
      entrance: { x: 465, y: 648, w: 170, h: 30, label: 'ВХОД' },
      walls: [
        'M 30 24 H 865 V 220 H 1070 V 550 H 865 V 664 H 635',
        'M 465 664 H 30 V 24',
        'M 310 24 V 188 H 665 V 24',
        'M 865 385 H 1070',
        'M 30 326 A 90 90 0 0 1 30 506',
        'M 30 338 A 78 78 0 0 1 30 494'
      ],
      staticFurniture: [],
      labels: [
        { x: 488, y: 112, text: 'БАР', size: 17, letterSpacing: 6 },
        { x: 488, y: 416, text: 'ТАНЦПОЛ', size: 19, letterSpacing: 8 },
        { x: 64, y: 420, text: 'СЦЕНА', size: 12, letterSpacing: 2 },
        { x: 838, y: 389, text: 'VIP', size: 12, letterSpacing: 2 }
      ]
    },
    tables: [
      { id: 'f2-l1', code: 'L1', name: 'Ложа L1 (U-диван)', zone: 'Лаунж-ложи', type: 'u-booth', seats: 8, x: 58, y: 48, w: 96, h: 38 },
      { id: 'f2-l2', code: 'L2', name: 'Ложа L2 (U-диван)', zone: 'Лаунж-ложи', type: 'u-booth', seats: 8, x: 58, y: 120, w: 96, h: 38 },
      { id: 'f2-l3', code: 'L3', name: 'Ложа L3 (U-диван)', zone: 'Лаунж-ложи', type: 'u-booth', seats: 8, x: 58, y: 192, w: 96, h: 38 },
      { id: 'f2-l4', code: 'L4', name: 'Ложа L4 (U-диван)', zone: 'Лаунж-ложи', type: 'u-booth', seats: 8, x: 58, y: 264, w: 96, h: 38 },
      { id: 'f2-s1', code: 'C1', name: 'Стол у сцены C1', zone: 'У сцены', type: 'booth', seats: 4, x: 186, y: 274, w: 62, h: 48, layout: 'sofa-tb' },

      { id: 'f2-bar1', code: 'Б1', name: 'Стол у бара Б1', zone: 'У бара', type: 'table', seats: 5, x: 352, y: 222, w: 72, h: 46, layout: 'chairs-5bar' },
      { id: 'f2-bar2', code: 'Б2', name: 'Стол у бара Б2', zone: 'У бара', type: 'table', seats: 5, x: 540, y: 222, w: 72, h: 46, layout: 'chairs-5bar' },

      { id: 'f2-t1', code: 'R1', name: 'Диванная зона R1', zone: 'Правый лаунж', type: 'booth', seats: 6, x: 706, y: 62, w: 66, h: 48, layout: 'sofa-tb' },
      { id: 'f2-t2', code: 'R2', name: 'Диванная зона R2', zone: 'Правый лаунж', type: 'booth', seats: 6, x: 706, y: 148, w: 66, h: 48, layout: 'sofa-tb' },
      { id: 'f2-r3', code: 'R3', name: 'Круглый стол R3', zone: 'Правый лаунж', type: 'round', seats: 4, x: 739, y: 260, r: 26 },

      { id: 'f2-vip1', code: 'VIP 1', name: 'VIP-комната 1', zone: 'VIP-зона', type: 'vip-room', seats: 10, x: 882, y: 236, w: 170, h: 132 },
      { id: 'f2-vip2', code: 'VIP 2', name: 'VIP-комната 2', zone: 'VIP-зона', type: 'vip-room', seats: 10, x: 882, y: 400, w: 170, h: 132 },

      { id: 'f2-b1', code: 'D1', name: 'Диванная зона D1', zone: 'Зал у танцпола', type: 'booth', seats: 6, x: 678, y: 546, w: 66, h: 48, layout: 'sofa-tb' },
      { id: 'f2-b2', code: 'D2', name: 'Диванная зона D2', zone: 'Зал у танцпола', type: 'booth', seats: 6, x: 678, y: 462, w: 66, h: 48, layout: 'sofa-tb' },
      { id: 'f2-b3', code: 'D3', name: 'Диванная зона D3', zone: 'Зал у танцпола', type: 'booth', seats: 6, x: 678, y: 378, w: 66, h: 48, layout: 'sofa-tb' },

      { id: 'f2-s2', code: 'C2', name: 'Стол у сцены C2', zone: 'У сцены', type: 'booth', seats: 4, x: 186, y: 514, w: 64, h: 48, layout: 'sofa-tb' },
      { id: 'f2-s3', code: 'C3', name: 'Стол у входа C3', zone: 'У входа', type: 'booth', seats: 4, x: 295, y: 576, w: 72, h: 48, layout: 'sofa-lr' }
    ]
  }
];

export const DEFAULT_DEMO_TIME_MINUTES = 21 * 60; // 21:00

export function createDemoBookings(): Record<string, Booking> {
  return {
    'f1-111': {
      guestName: 'Дмитрий К.',
      phone: '+7 (914) 555-01-11',
      guests: 4,
      startMin: 20 * 60 + 30,
      endMin: 23 * 60 + 0,
      deposit: 5000,
      comment: 'Бильярд'
    },
    'f1-333': {
      guestName: 'Алексей В.',
      phone: '+7 (924) 412-33-00',
      guests: 3,
      startMin: 19 * 60 + 30,
      endMin: 21 * 60 + 20,
      deposit: 3000,
      comment: 'Скоро заканчивают'
    },
    'f1-4': {
      guestName: 'Анна (ДР)',
      phone: '+7 (914) 880-12-44',
      guests: 6,
      startMin: 20 * 60 + 45,
      endMin: 23 * 60 + 45,
      deposit: 12000,
      comment: 'Депозитная карта #0142'
    },
    'f1-7': {
      guestName: 'Сергей М.',
      phone: '+7 (924) 701-99-10',
      guests: 4,
      startMin: 19 * 60 + 0,
      endMin: 21 * 60 + 55,
      deposit: 4000,
      comment: ''
    },
    'f1-777': {
      guestName: 'VIP-гость Игорь',
      phone: '+7 (914) 200-07-77',
      guests: 5,
      startMin: 20 * 60 + 0,
      endMin: 23 * 60 + 30,
      deposit: 15000,
      comment: ''
    },
    'f1-35': {
      guestName: 'Марина',
      phone: '+7 (924) 300-45-35',
      guests: 2,
      startMin: 20 * 60 + 0,
      endMin: 21 * 60 + 15,
      deposit: 2000,
      comment: ''
    },
    'f2-vip1': {
      guestName: 'Артём + компания',
      phone: '+7 (914) 999-01-01',
      guests: 9,
      startMin: 20 * 60 + 45,
      endMin: 24 * 60 + 0,
      deposit: 30000,
      comment: 'Карта депозита #0007'
    },
    'f2-l1': {
      guestName: 'Екатерина',
      phone: '+7 (924) 510-22-11',
      guests: 7,
      startMin: 19 * 60 + 30,
      endMin: 22 * 60 + 15,
      deposit: 15000,
      comment: ''
    },
    'f2-l3': {
      guestName: 'Максим',
      phone: '+7 (914) 311-88-90',
      guests: 6,
      startMin: 19 * 60 + 0,
      endMin: 21 * 60 + 18,
      deposit: 10000,
      comment: ''
    },
    'f2-d1': {
      guestName: 'Ольга С.',
      phone: '+7 (924) 600-14-14',
      guests: 4,
      startMin: 20 * 60 + 30,
      endMin: 23 * 60 + 0,
      deposit: 8000,
      comment: ''
    },
    'f2-bar1': {
      guestName: 'Роман',
      phone: '+7 (914) 111-23-45',
      guests: 3,
      startMin: 19 * 60 + 45,
      endMin: 21 * 60 + 45,
      deposit: 4500,
      comment: ''
    }
  };
}
