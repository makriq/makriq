# render

Рисует все картинки профиля `makriq` и профилей организаций `makriq-org`, `makriq-fun`, `makriq-nix`, `makriq-archive`.

```sh
cd render
npm ci
GITHUB_TOKEN=$(gh auth token) node render.mjs   # свежие данные из GitHub API
node render.mjs --offline                       # без сети, из snapshot.json
node render.mjs --offline --only=card-iris      # одна картинка
node readme.mjs --orgs=/tmp/orgs                # README профиля и организаций
```

Workflow `.github/workflows/render.yml` запускает рендер каждое утро и после правок в `render/`.

Как устроено:

- `content.mjs` — все тексты, список проектов и организаций. Обычно править нужно только его.
- `data.mjs` — звёзды, релизы, загрузки и календарь вкладов. Без токена или при ошибке API берутся данные из `snapshot.json`.
- `scenes/` — сцены: шапки, карточки, кольцо года, вкладки, подписи.
- `lib/text.mjs` — текст переводится в контуры через opentype.js, поэтому SVG не зависят от загрузки шрифтов.
- Каждая картинка рисуется в двух вариантах, `-light` и `-dark`, и README переключает их через `<picture>`.
- Анимации сделаны на CSS (и SMIL для диафрагмы Iris). Без анимации картинка показывает законченный кадр, `prefers-reduced-motion` тоже учтён.

Страницы организаций (`<org>/.github/profile/README.md`) ссылаются на картинки этого репозитория по абсолютному URL, поэтому одного workflow хватает на все пять страниц. После правок `content.mjs` в части организаций перегенерируйте их README командой `node readme.mjs --orgs=…` и закоммитьте в соответствующие репозитории `.github`.

Шрифты: Cormorant Garamond, Manrope, JetBrains Mono. Все под SIL Open Font License, тексты лицензий лежат в `fonts/`.
