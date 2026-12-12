# Звіт до лабораторної роботи №13

## Тема

Розроблення Angular-додатка з серверною частиною для проєкту «Акустична варта».

## Мета роботи

Метою роботи було об’єднати клієнтський Angular-додаток із REST API Express та базою MongoDB Atlas. Я мав реалізувати завантаження даних із сервера, пошук, фільтрацію, сортування, створення, редагування й видалення датчиків, а також відображення аналітики.

## Виконання роботи

Я скопіював приклад лабораторної №13 до папки `lab_13`. Проєкт складається з двох частин:

- `frontend` — Angular 21.2 зі standalone-компонентами, signals, FormsModule і HttpClient;
- `backend` — Express 5, Mongoose 9.13.2 і MongoDB.

Frontend отримує адресу API із файлів environment:

- у development режимі — `http://localhost:3000/api/sensors`;
- у production режимі — HTTPS-адреса розгорнутого Web Service Render.

У моделі `frontend/src/app/models/sensor.ts` я описав структуру датчика, запиту пошуку, пагінації та статистики. Сервіс `frontend/src/app/services/sensor-api.service.ts` використовує HttpClient для HTTP-запитів і HttpParams для параметрів пошуку.

Компонент `frontend/src/app/sensors/sensors.component.ts` завантажує дані і статистику, відкриває форму редагування, перевіряє поля перед збереженням, обробляє помилки API та запит видалення через підтвердження браузера.

У `frontend/src/app/sensors/sensors.component.html` я використав FormsModule, біндинги `ngModel`, блоки `@if` і `@for`, статистичні картки, форму, фільтри, сортування й таблицю датчиків.

На backend я налаштував підключення до MongoDB Atlas через змінну `MONGODB_URI`, перевірку вхідних даних, CRUD-маршрути, пошук із пагінацією та MongoDB aggregation pipelines.

## Перевірені сценарії

| Крок | Дія | Очікуваний результат |
|---|---|---|
| 1 | Відкрити `/sensors` | Завантажуються пошук і загальна статистика |
| 2 | Створити тимчасовий датчик `Demo-13` | POST повертає 201 і документ з `_id` |
| 3 | Перезавантажити сторінку | Створений документ залишився в MongoDB |
| 4 | Редагувати заряд датчика до 15% | PATCH повертає 200 і оновлений документ |
| 5 | Пошук за назвою `Demo-13` | Таблиця показує відповідний запис |
| 6 | Сортування за зарядом або шумом | Дані сортуються сервером |
| 7 | Пошук неіснуючої назви | Повертається порожній список |
| 8 | Увести заряд 101 | Форма блокує запит через валідацію |
| 9 | Видалити тимчасовий датчик | DELETE повертає 204 |

Для перевірки я відкрив DevTools → Network і вибрав тип Fetch/XHR. Створення, редагування та видалення перевіряв у MongoDB Atlas у Data Explorer.

## Структура проєкту

```text
lab_13/
├── frontend/
│   ├── src/app/models/
│   ├── src/app/services/
│   ├── src/app/sensors/
│   ├── src/environments/
│   ├── angular.json
│   └── package.json
├── backend/
│   ├── src/config/
│   ├── src/models/
│   ├── src/controllers/
│   ├── src/routes/
│   ├── data/
│   ├── scripts/
│   └── package.json
├── screenshots/
├── README.md
└── report.md
```

## Локальний запуск

Backend я запускав у першому терміналі:

```powershell
cd backend
npm.cmd install
npm.cmd test
Copy-Item .env.example .env
npm.cmd start
```

До `.env` я вводив власний URI MongoDB Atlas, назву БД `acoustic_guard` і дозволений origin Angular.

Frontend я запускав у другому терміналі:

```powershell
cd frontend
npm.cmd install
npm.cmd start
```

Сторінка працювала за адресою `http://localhost:4200/sensors`, а backend — за адресою `http://localhost:3000`.

## Результати перевірки

| Перевірка | Результат |
|---|---|
| Backend unit-тести | 7 із 7 пройдено |
| Angular production build | Успішно зібрано |
| Angular output path | `frontend/dist/acoustic-watch/browser/index.html` |
| POST датчика | Очікується HTTP 201 |
| PATCH датчика | Очікується HTTP 200 |
| DELETE датчика | Очікується HTTP 204 |
| Пошук із фільтрами | HTTP 200 |
| Статистика | HTTP 200 |

## Розгортання

Backend розгортається як Render Web Service із Root Directory `lab_13/backend`. У змінних середовища задаються `MONGODB_URI`, `MONGODB_DB`, `SEED_ON_START`, `CORS_ORIGIN` і `NODE_VERSION`.

Angular розгортається як Render Static Site із Root Directory `lab_13/frontend`, production build і Publish Directory `dist/acoustic-watch/browser`. Для прямого переходу `/sensors` у Render налаштовано Rewrite `/*` → `/index.html`.

## Посилання

- GitHub: `https://github.com/OrestForemskyi/Web-Development-KN-41/tree/main/lab_13`
- Angular Static Site: `https://angular13lab.onrender.com/sensors`
- REST API Web Service: `https://web-development-kn-41.onrender.com`

## Скриншоти

1. Головна сторінка Angular із статистичними картками.

   ![alt text](/lab_13/screenshots/1.png)

2. Створення тимчасового датчика `Demo-13`.

   ![alt text](/lab_13/screenshots/2.png)

3. Редагування заряду датчика і оновлена статистика.

   ![alt text](/lab_13/screenshots/3.png)

4. Фільтрація або пошук у таблиці.

   ![alt text](/lab_13/screenshots/4.png)

5. MongoDB Atlas Data Explorer із документом датчика.

   ![alt text](/lab_13/screenshots/5.png)

6. Render: backend Logs або `/health`, Angular Static Site.

   ![alt text](/lab_13/screenshots/6.1.png)
   ![alt text](/lab_13/screenshots/6.2.png)

## Контрольні запитання

1. Standalone-компоненти дозволяють описувати Angular-компоненти без NgModule.
2. HttpClient виконує HTTP-запити до Express API та перетворює JSON-відповіді у типізовані об’єкти.
3. HttpParams формує параметри рядка запиту для пошуку, фільтрації та пагінації.
4. Signals зберігають реактивний стан компонента: дані таблиці, статистику, завантаження й помилки.
5. FormsModule із `ngModel` створює двосторонній зв’язок полів форми.
6. Express повертає MongoDB-документи через REST API, а Angular відображає їх у таблиці.
7. Помилка зі статусом 0 означає недоступність backend або проблему CORS.
8. POST створює документ, PATCH змінює дозволені поля, а DELETE видаляє документ.
9. Агрегація виконана в MongoDB, тому підрахунок статистики не переноситься повністю на JavaScript-клієнт.
10. CORS дозволяє Angular origin звертатися до API, але не є способом авторизації.
11. Production-збірка Angular використовує `environment.ts`, а development-збірка замінює його на `environment.development.ts`.
12. Rewrite `/*` → `/index.html` дозволяє Angular Router обробляти пряме відкриття `/sensors`.

## Висновок

Під час лабораторної роботи я створив повний full-stack проєкт «Акустична варта». Angular-клієнт отримує дані через HttpClient, дозволяє пошук, фільтрацію, сортування, CRUD та перегляд статистики. Express і Mongoose об’єднали HTTP-маршрути з MongoDB Atlas. Backend-тести пройшли повністю, а Angular production-збірка зібрана успішно.
