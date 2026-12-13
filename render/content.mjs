// Everything the images say lives here. Live numbers come from data.mjs.

export const USER = 'makriq';

export const PROFILE = {
  name: 'makriq',
  kicker: 'Москва · независимый разработчик',
  sub: 'Android-клиенты для обхода блокировок, прошивки для умной колонки и 3D-принтера, конфигурация NixOS.',
  stack: ['Kotlin', 'Rust', 'Dart', 'Go', 'Nix'],
  inks: ['blue', 'pink', 'yellow'],
};

export const ORGS = {
  'makriq-org': {
    inks: ['blue', 'yellow'],
    motif: 'net',
    word: 'Сеть',
    short: 'Android-клиенты и сервисы',
    sub: 'Android-клиенты для обхода блокировок и серверная часть к ним.',
    projects: ['FlClashM', 'qwdtt', 'FlClash'],
  },
  'makriq-fun': {
    inks: ['red', 'yellow'],
    motif: 'burst',
    word: 'Мастерская',
    short: 'Прошивки и клиенты для устройств',
    sub: 'Прошивки и клиенты для готовых устройств: умная колонка, 3D-принтер, IP-камеры, браузер.',
    projects: ['petrovich-assistant', 'kobra-os', 'iris', 'vimium-c-screenshots'],
  },
  'makriq-nix': {
    inks: ['teal', 'sunflower'],
    motif: 'hex',
    word: 'Система',
    short: 'Конфигурация NixOS',
    sub: 'Конфигурация NixOS для двух машин: флейк, модули и оболочка рабочего стола.',
    projects: [],
  },
  'makriq-archive': {
    inks: ['black', 'grey'],
    motif: 'boxes',
    word: 'Архив',
    short: 'Завершённые проекты',
    sub: 'Завершённые и замороженные проекты. Только для чтения.',
    projects: [],
  },
};

// Order here is the order on the personal profile.
export const PROJECTS = {
  FlClashM: {
    repo: 'makriq-org/FlClashM',
    title: 'FlClashM',
    kind: 'Android · Flutter',
    art: 'toggle',
    inks: ['green', 'blue'],
    line: 'Обход блокировок за одной кнопкой. Внутри mihomo, NaiveProxy, ByeDPI, OlcRTC и StormDNS.',
    featured: true,
  },
  qwdtt: {
    repo: 'makriq-org/qwdtt',
    title: 'qWDTT',
    kind: 'Android · Kotlin',
    art: 'call',
    inks: ['blue', 'pink'],
    line: 'WireGuard через TURN-серверы VK. Для провайдера туннель выглядит как обычный звонок.',
    featured: true,
  },
  'petrovich-assistant': {
    repo: 'makriq-fun/petrovich-assistant',
    title: 'Петрович',
    kind: 'Rust · Яндекс Станция',
    art: 'voice',
    inks: ['violet', 'red'],
    line: 'Голосовой помощник вместо Алисы. Живёт прямо на Станции Мини 2: таймеры, свет, Spotify, YouTube.',
    featured: true,
  },
  'kobra-os': {
    repo: 'makriq-fun/kobra-os',
    title: 'Kobra OS',
    kind: 'Rust · Klipper',
    art: 'print',
    inks: ['teal', 'sunflower'],
    line: 'Открытая прошивка для Anycubic Kobra 2 Pro: Klipper, Moonraker, Mainsail и свой сенсорный экран.',
    featured: true,
  },
  iris: {
    repo: 'makriq-fun/iris',
    title: 'Iris',
    kind: 'Android · Compose',
    art: 'iris',
    inks: ['violet', 'aqua'],
    line: 'Клиент для камер iCSee без облачного приложения: эфир в HEVC, архив, события и свой сервер записей.',
    featured: true,
  },
  'vimium-c-screenshots': {
    repo: 'makriq-fun/vimium-c-screenshots',
    title: 'Vimium C',
    kind: 'Firefox · Zen',
    art: 'keys',
    inks: ['pink', 'violet'],
    line: 'Скриншот элемента, страницы или экрана одной клавиатурой. PNG сразу попадает в буфер обмена.',
    featured: true,
  },
  FlClash: {
    repo: 'makriq-org/FlClash',
    title: 'FlClash',
    kind: 'Android · форк',
    art: 'split',
    inks: ['teal', 'green'],
    line: 'Независимый форк FlClash: приватный VPN-режим и раздельное туннелирование по профилю.',
    featured: false,
  },
};

