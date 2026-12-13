# render

Рисует все картинки профиля `makriq` и профилей организаций `makriq-org`, `makriq-fun`, `makriq-nix`, `makriq-archive`.

```sh
cd render
npm ci
GITHUB_TOKEN=$(gh auth token) node render.mjs   # свежие данные из GitHub API
node render.mjs --offline                       # без сети, из snapshot.json
node render.mjs --offline --only=tile-iris      # одна картинка
node readme.mjs --orgs=/tmp/orgs                # README профиля и организаций
```

Workflow `.github/workflows/render.yml` запускает рендер каждое утро и после правок в `render/`.

Стиль: ризография. Плоские краски печатаются друг поверх друга (`multiply` на светлой бумаге, `screen` на тёмной), каждый прогон чуть сбит с приводки, у краски есть крап. Палитра — настоящие цвета барабанов риза: blue, pink, yellow, red, teal, violet и другие (`lib/svg.mjs`).

Как устроено:

- `content.mjs` — все тексты, пары красок проектов и организаций. Обычно править нужно только его.
- `data.mjs` — звёзды, релизы и загрузки. Без токена или при ошибке API берутся данные из `snapshot.json`.
- `scenes/hero.mjs` — шапки: одно большое слово и одна фигура.
- `scenes/tile.mjs` — карточки проектов и цветные плашки организаций.
- `scenes/art.mjs` — фигуры проектов и мотивы организаций, у каждой две краски.
- `lib/text.mjs` — текст переводится в контуры через opentype.js, поэтому SVG не зависят от загрузки шрифтов.
- Каждая картинка рисуется в двух вариантах, `-light` и `-dark`, и README переключает их через `<picture>`.
- Анимация одна: в шапке второй прогон краски медленно «гуляет» относительно первого. `prefers-reduced-motion` учтён.

Страницы организаций (`<org>/.github/profile/README.md`) ссылаются на картинки этого репозитория по абсолютному URL, поэтому одного workflow хватает на все пять страниц. После правок `content.mjs` в части организаций перегенерируйте их README командой `node readme.mjs --orgs=…` и закоммитьте в соответствующие репозитории `.github`.

Шрифты: Unbounded (заголовки) и Onest (текст). Оба под SIL Open Font License, тексты лицензий лежат в `fonts/`.
