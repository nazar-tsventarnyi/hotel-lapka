# Готель для котів і собак «Лапка»

Навчальний MVP вебсервісу для власників тварин у Львові: готель-перетримка для котів і собак з калькулятором вартості, підбором послуг і каталогом ветклінік та зоосервісів поруч. Проєкт розвивався в ЛР № 3–12 і завершений як самостійна робота (варіант № 8 «Лапки поруч», адаптований під готель для тварин).

- **Сайт (Vercel):** <https://hotel-lapka-rust.vercel.app/>
- **Дзеркало (Netlify):** <https://hotel-lapka.netlify.app/>
- **Репозиторій:** <https://github.com/nazar-tsventarnyi/hotel-lapka>

## Можливості

- 11 сторінок: головна, умови, послуги (загальна, для котів, для собак), калькулятор, «Лапки поруч», галерея, відгуки, контакти, заявка.
- **Підбір послуг** (`nearby.html`): вид і розмір тварини, особливості (активний, тривожний, літній, ліки, фото, грумінг) → рекомендований тариф, орієнтовна вартість і перелік послуг; посилання відкриває калькулятор з тими самими параметрами.
- **Каталог партнерів**: 12 ветклінік, грумерів, зоомагазинів і кінологів з фільтрами (тип, район, вид тварини, цілодобово), пошуком, сортуванням і збереженням фільтрів в адресі сторінки.
- **Дані з JSON**: тарифи, послуги й партнери лежать в `assets/data/data.json` і завантажуються через `fetch` + `async/await` зі станами «завантаження», «помилка + повтор», «нічого не знайдено» і тайм-аутом 8 с.
- **Темна / світла тема**: перемикач у шапці всіх сторінок, вибір зберігається в `localStorage`, без вибору — тема системи; синхронізація між вкладками.
- Калькулятор вартості перебування, калькулятор корму (віджет з обробкою Edge Cases), форми заявки та зворотного зв’язку з валідацією RegEx.
- Галерея Swiper + Fancybox, Typed.js, YouTube-відео, Google Maps, погода Open-Meteo.
- SEO: canonical, Open Graph і Twitter Card на кожній сторінці, `robots.txt`, `sitemap.xml`. Аналітика — Vercel Web Analytics.
- CI/CD: GitHub Actions перевіряє код і після успіху публікує сайт на Vercel.

Форми навчальні: дані перевіряються лише у браузері й нікуди не надсилаються. Дані партнерів у каталозі демонстраційні (назви, адреси й ціни вигадані).

## Технології

HTML5, Tailwind CSS v4 (утиліти й варіант `dark:`), Vanilla JavaScript, Fetch API, JSON, Swiper 11, Fancybox 5, Typed.js (CDN jsDelivr), локальні шрифти Roboto і PT Serif, Git, GitHub Actions, Vercel, Netlify.

Зображення: фото інтер’єру, логотип, іконки й відео створено генеративним ШІ в ЛР № 3 (ChatGPT, Gemini); ілюстрації галереї `assets/images/gallery/*.svg` згенеровано ШІ (Claude) як SVG у фірмовій палітрі. Стокових фото немає.

## Запуск

Сайт статичний — збірка для перегляду не потрібна. Через `fetch` сторінку треба відкривати з локального сервера, а не як файл:

```sh
python -m http.server 5500
```

Адреса: `http://localhost:5500/`. Або **Open with Live Server** у VS Code.

### Збірка стилів (лише після зміни класів)

```sh
npm install        # Tailwind CLI v4
npm run css        # tailwind/selfwork.css → assets/css/selfwork.css → assets/css/site.css
npm run check      # ті самі перевірки, що в GitHub Actions
```

`scripts/tw-candidates.mjs` збирає класи з HTML і JS, яких ще немає в стилях попередніх робіт, тож Tailwind генерує лише нові утиліти. `scripts/build-css.mjs` об’єднує всі CSS у один `site.css`.

## Структура

- `index.html`, `nearby.html`, `calculator.html`, `services.html`, `service-cats.html`, `service-dogs.html`, `conditions.html`, `gallery.html`, `reviews.html`, `contacts.html`, `application.html` — сторінки.
- `assets/data/data.json` — тарифи, розміри, послуги, партнери.
- `assets/js/theme.js` — тема (підключено в `<head>` без `defer`, щоб не було спалаху світлої теми).
- `assets/js/nearby.js` — підбір послуг і каталог.
- `assets/js/analytics.js` — Vercel Web Analytics лише на домені `*.vercel.app`.
- `assets/js/app.js`, `validation.js`, `lab7.js`, `lab10.js`, `widget.js` — меню, калькулятор, форми, медіа, віджет корму.
- `tailwind/selfwork.css` — джерело стилів самостійної: токени теми, `@custom-variant dark`, темна палітра.
- `assets/css/site.css` — єдиний зібраний файл стилів.
- `scripts/check-site.mjs` — перевірка HTML, посилань, `alt`, синтаксису JS, `data.json`, Open Graph і теми.
- `.github/workflows/deploy.yml` — CI/CD.
- `vercel.json` — заголовки безпеки (CSP та ін.) і кешування.

## Публікація

Push у `main` → GitHub Actions: «Перевірка коду» → «Деплой на Vercel» (секрет `VERCEL_TOKEN`). Netlify публікує кореневу папку без збірки (`netlify.toml`).

## Автор

Цвентарний Назар, ПП-26. Дисципліна «Технології веброзробки та дизайну», Національний університет «Львівська політехніка».
