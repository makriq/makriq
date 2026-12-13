// Everything the images say lives here. Live numbers come from data.mjs.

export const USER = 'makriq';

export const PROFILE = {
  name: 'makriq',
  kicker: 'Москва · независимый разработчик',
  tagline: 'Делаю так, чтобы вещи слушались.',
  sub: 'Android-клиенты для свободного интернета, прошивки для чужого железа и NixOS, собранная из одного flake.',
  stack: ['Kotlin', 'Rust', 'Dart', 'Go', 'Nix'],
};

export const ORGS = {
  'makriq-org': {
    accent: 'sea',
    kicker: 'Сеть',
    tagline: 'Клиенты, которые находят дорогу.',
    sub: 'Android-приложения для свободного интернета и сервисы, на которых они держатся.',
    projects: ['FlClashM', 'qwdtt', 'FlClash'],
  },
  'makriq-fun': {
    accent: 'vermilion',
    kicker: 'Мастерская',
    tagline: 'Железо, которое научилось новому.',
    sub: 'Прошивки, патчи и клиенты для устройств, у которых не было планов на вторую жизнь: колонки, принтеры, камеры.',
    projects: ['petrovich-assistant', 'kobra-os', 'iris', 'vimium-c-screenshots'],
  },
  'makriq-nix': {
    accent: 'ice',
    kicker: 'Система',
    tagline: 'Компьютер, описанный целиком.',
    sub: 'Флейки, модули и оболочка рабочего стола для двух машин на NixOS. Каждая настройка лежит в Git и собирается заново.',
    projects: [],
    foot: 'pc · laptop · один flake',
  },
  'makriq-archive': {
    accent: 'sepia',
    kicker: 'Архив',
    tagline: 'Отработали своё.',
    sub: 'Завершённые и замороженные проекты. Они больше не развиваются, но и не теряются.',
    projects: [],
    foot: 'только для чтения',
  },
};

// Order here is the order on the personal profile.
export const PROJECTS = {
  FlClashM: {
    repo: 'makriq-org/FlClashM',
    title: 'FlClashM',
    kind: 'Android · Flutter',
    art: 'toggle',
    accent: 'sea',
    line: 'Обход блокировок за одной кнопкой. Внутри mihomo, NaiveProxy, ByeDPI, OlcRTC и StormDNS.',
    featured: true,
  },
  qwdtt: {
    repo: 'makriq-org/qwdtt',
    title: 'qWDTT',
    kind: 'Android · Kotlin',
    art: 'call',
    accent: 'cobalt',
    line: 'WireGuard через TURN-серверы VK. Для провайдера туннель выглядит как обычный звонок.',
    featured: true,
  },
  'petrovich-assistant': {
    repo: 'makriq-fun/petrovich-assistant',
    title: 'Петрович',
    kind: 'Rust · Яндекс Станция',
    art: 'voice',
    accent: 'vermilion',
    line: 'Голосовой помощник вместо Алисы. Живёт прямо на Станции Мини 2: таймеры, свет, Spotify, YouTube.',
    featured: true,
  },
  'kobra-os': {
    repo: 'makriq-fun/kobra-os',
    title: 'Kobra OS',
    kind: 'Rust · Klipper',
    art: 'print',
    accent: 'ochre',
    line: 'Открытая прошивка для Anycubic Kobra 2 Pro: Klipper, Moonraker, Mainsail и свой сенсорный экран.',
    featured: true,
  },
  iris: {
    repo: 'makriq-fun/iris',
    title: 'Iris',
    kind: 'Android · Compose',
    art: 'iris',
    accent: 'ice',
    line: 'Клиент для камер iCSee без облачного приложения: эфир в HEVC, архив, события и свой сервер записей.',
    featured: true,
  },
  'vimium-c-screenshots': {
    repo: 'makriq-fun/vimium-c-screenshots',
    title: 'Vimium C',
    kind: 'Firefox · Zen',
    art: 'keys',
    accent: 'rose',
    line: 'Скриншот элемента, страницы или экрана одной клавиатурой. PNG сразу попадает в буфер обмена.',
    featured: true,
  },
  FlClash: {
    repo: 'makriq-org/FlClash',
    title: 'FlClash',
    kind: 'Android · форк',
    art: 'split',
    accent: 'sea',
    line: 'Независимый форк FlClash: приватный VPN-режим и раздельное туннелирование по профилю.',
    featured: false,
  },
};

// The spec sheet on the makriq-nix page. Public facts only.
export const NIX_SPEC = [
  ['канал', 'nixos-unstable'],
  ['машины', 'pc · Intel + NVIDIA', 'laptop · Intel'],
  ['рабочий стол', 'Hyprland', 'caelestia-shell, свой форк'],
  ['пользователь', 'home-manager'],
  ['секреты', 'sops-nix · age'],
  ['диски', 'disko'],
  ['проверка', 'nix flake check перед каждым switch'],
];
