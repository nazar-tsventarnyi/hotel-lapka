# Готель для котів і собак «Лапка»

Навчальний сайт готелю для тварин у Львові. Проєкт продовжує ЛР № 7–8; у ЛР № 9 додано форму зворотного зв’язку з клієнтською валідацією та публікацію на Vercel.

## Можливості

- Адаптивна головна сторінка та мобільне меню.
- Сторінки послуг, умов проживання та відгуків.
- Калькулятор вартості з вибором тварини, тарифу й додаткових послуг.
- Навчальна форма заявки з перевіркою даних у браузері.
- Форма зворотного зв’язку (ЛР № 9): ім’я, email, телефон +380XXXXXXXXX, повідомлення, згода; перевірка під час введення, стани Normal/Focus/Error/Success та модальне вікно.
- YouTube-відео, Google Maps та погодний інформер Open-Meteo.

Обидві форми навчальні: дані перевіряються лише у браузері, не надсилаються на сервер і не створюють бронювання. У робочому проєкті ті самі правила потрібно повторити на сервері.

## Технології

HTML5, JavaScript, локальна збірка Tailwind CSS, додатковий CSS, локальні шрифти Roboto та PT Serif. npm і окрема команда збірки не потрібні. Для відео, карти та погоди потрібен Інтернет.

## Запуск

Відкрити папку у Visual Studio Code, потім `index.html` через **Open with Live Server**. Альтернатива з кореня проєкту:

```sh
python -m http.server 5500
```

Адреса: `http://localhost:5500/`.

## Структура

- `index.html` — головна сторінка.
- `services.html`, `service-cats.html`, `service-dogs.html` — послуги.
- `conditions.html`, `reviews.html` — умови й відгуки.
- `calculator.html`, `application.html` — калькулятор і форма.
- `assets/` — стилі, JavaScript, зображення, іконки, шрифти та ліцензії.
- `assets/css/lab9.css` — утиліти Tailwind CSS v4 для форми зворотного зв’язку (зібрані з токенами теми `style.css`).
- `assets/js/validation.js` — валідація форми зворотного зв’язку: RegEx, функції `validate*`, `showError`/`showSuccess`/`clearError`, модальне вікно.
- `netlify.toml` — публікація кореневої папки без збірки.
- `.nojekyll` — статичні файли без обробки Jekyll на GitHub Pages.
- `DEPLOYMENT.md` — покрокова публікація та перелік скріншотів.

## Публікація

Публічний репозиторій: <https://github.com/nazar-tsventarnyi/hotel-lapka>.

Наявна адреса Netlify з ЛР № 7: <https://hotel-lapka.netlify.app/>.

Адреса на Vercel (ЛР № 9): <https://hotel-lapka-rust.vercel.app/>.

**GitHub Pages:** Settings → Pages → Deploy from a branch → `main` → `/(root)` → Save.


**Vercel:** Add New → Project → Import `hotel-lapka` → Framework Preset **Other** → Root Directory `./` → Deploy. Збірка не потрібна; кожен push у `main` створює новий deploy.

**Netlify:** підключити GitHub-репозиторій, обрати `main`, залишити Build command порожнім; Publish directory — `.`. Це значення задано й у `netlify.toml`.

Після підключення платформ push у `main` запускає оновлення сайту. Локальні шляхи відносні, тому сайт працює і в підкаталозі GitHub Pages.

## Автор

Цвентарний Назар, ПП-26. Дисципліна «Технології веброзробки та дизайну», Національний університет «Львівська політехніка».
