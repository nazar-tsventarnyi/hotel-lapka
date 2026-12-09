# Готель для котів і собак «Лапка»

Навчальний MVP вебсервісу для власників тварин у Львові: готель-перетримка для котів і собак з калькулятором вартості, підбором послуг, каталогом ветклінік і зоосервісів поруч та відгуками. Проєкт розвивався в ЛР № 3–13 і завершений як самостійна робота (варіант № 8 «Лапки поруч», адаптований під готель для тварин).

- **Сайт (Vercel):** <https://hotel-lapka-rust.vercel.app/>
- **Дзеркало (Netlify):** <https://hotel-lapka.netlify.app/>
- **Репозиторій:** <https://github.com/nazar-tsventarnyi/hotel-lapka>

## Можливості

- 12 сторінок: головна, умови, послуги (загальна, для котів, для собак), калькулятор, «Лапки поруч», галерея, відгуки, контакти, заявка, політика конфіденційності.
- **Підбір послуг** (`nearby.html`): вид і розмір тварини, особливості (активний, тривожний, літній, ліки, фото, грумінг) → рекомендований тариф, орієнтовна вартість і послуги; кнопка відкриває калькулятор із тими самими параметрами.
- **Каталог партнерів**: 12 ветклінік, грумерів, зоомагазинів і кінологів з фільтрами (тип, район, вид тварини, цілодобово), пошуком, сортуванням і фільтрами в адресі сторінки.
- **Дані з JSON**: тарифи, послуги й партнери в `assets/data/data.json`, завантаження через `fetch` + `async/await` зі станами «завантаження», «помилка + повтор», «нічого не знайдено» і тайм-аутом 8 с.
- **Світла й чорна теми**: перемикач у шапці (`assets/js/theme.js`), вибір у `localStorage`, без вибору — тема системи, синхронізація між вкладками; варіант Tailwind `dark:` прив’язано до `data-theme="dark"`.
- **Відгуки**: карусель на головній (автопрокрутка з паузою, стрілки, клавіатура) і форма на сторінці «Відгуки» з валідацією RegEx; власні відгуки зберігаються в браузері.
- **Анімований ролик** «Один день у Лапці» (`assets/video`), Google Maps, погода Open-Meteo.
- Калькулятор вартості, калькулятор корму (Edge Cases), форми заявки та зворотного зв’язку з валідацією RegEx; інтерактивні картки з hover-ефектом.
- Галерея Swiper + Fancybox, Typed.js (CDN jsDelivr).
- SEO: canonical, Open Graph і Twitter Card на кожній сторінці, `robots.txt`, `sitemap.xml`. Аналітика — Vercel Web Analytics. Політика конфіденційності в підвалі всіх сторінок.
- CI/CD: GitHub Actions перевіряє код і після успіху публікує сайт на Vercel.

Форми навчальні: дані перевіряються лише у браузері й нікуди не надсилаються. Дані партнерів у каталозі демонстраційні (назви, адреси й ціни вигадані).

## Технології

HTML5, Tailwind CSS v4, Vanilla JavaScript, Fetch API, JSON, Swiper 11, Fancybox 5, Typed.js, локальні шрифти Roboto і PT Serif, Git, GitHub Actions, Vercel, Netlify.

Зображення: фото інтер’єру, логотип, іконки створено генеративним ШІ в ЛР № 3; 10 фотореалістичних зображень `assets/images/gallery/*.webp` згенеровано в Gemini у фірмовій палітрі; ролик створено кодом. Стокових фото немає.

## Запуск

Сайт статичний — для перегляду збірка не потрібна. Через `fetch` сторінку треба відкривати з локального сервера, а не як файл:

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

`scripts/tw-candidates.mjs` збирає класи з HTML і JS, яких ще немає в стилях попередніх робіт, тож Tailwind генерує лише нові утиліти. `scripts/build-css.mjs` об’єднує всі CSS в один `site.css`.

## Структура

- `index.html`, `nearby.html`, `calculator.html`, `services.html`, `service-cats.html`, `service-dogs.html`, `conditions.html`, `gallery.html`, `reviews.html`, `contacts.html`, `application.html`, `privacy.html` — сторінки.
- `assets/data/data.json` — тарифи, розміри, послуги, партнери.
- `assets/js/theme.js` — тема (у `<head>` без `defer`, щоб не було спалаху світлої теми).
- `assets/js/nearby.js` — підбір послуг і каталог.
- `assets/js/lab13.js` — відгуки, карусель, поява блоків, ролик.
- `assets/js/analytics.js` — Vercel Web Analytics лише на домені `*.vercel.app`.
- `assets/js/app.js`, `validation.js`, `lab7.js`, `lab10.js`, `widget.js` — меню, калькулятор, форми, медіа, віджет корму.
- `tailwind/selfwork.css` — джерело стилів самостійної (`@custom-variant dark`, токени теми).
- `assets/css/lab13.css` — чорна тема, карусель, hover карток; `assets/css/site.css` — єдиний зібраний файл стилів.
- `scripts/check-site.mjs` — перевірка HTML, посилань, `alt`, синтаксису JS, `data.json`, Open Graph і теми.
- `.github/workflows/deploy.yml` — CI/CD; `vercel.json` — заголовки безпеки (CSP та ін.) і кешування.
- `docs/PromptLog-selfwork.md` — промпт-паспорт самостійної роботи.

## Публікація

Push у `main` → GitHub Actions: «Перевірка коду» → «Деплой на Vercel» (секрет `VERCEL_TOKEN`). Netlify публікує кореневу папку без збірки (`netlify.toml`). Аналітику один раз вмикають у Vercel: проєкт → Analytics → Enable.

## Автор

Цвентарний Назар, ПП-26. Дисципліна «Технології веброзробки та дизайну», Національний університет «Львівська політехніка».
