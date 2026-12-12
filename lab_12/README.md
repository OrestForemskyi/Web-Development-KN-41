# Звіт до лабораторної роботи №12

## Тема

Операції CRUD та пошук даних з використанням агрегацій у MongoDB.

## Мета роботи

Метою роботи було підключити Express-сервер до MongoDB Atlas через Mongoose, замінити тимчасове зберігання масивом у пам’яті на постійну базу даних, реалізувати CRUD-операції, фільтрацію, сортування та пагінацію, а також побудувати аналітичні запити агрегаційними pipeline.

## Виконання роботи

Я скопіював лабораторну №12 в окрему папку `lab_12` проєкту. У проєкті я зберіг структуру Node.js/Express і не змішував ESM із CommonJS.

У папці `src/config` я створив підключення до MongoDB. Сервер запускає Express лише після успішного виконання `mongoose.connect()`, тому запити не приймаються до встановлення з’єднання з базою.

У моделі `src/models/sensor.model.js` я описав поля датчика: назву, населений пункт, район, статус, заряд акумулятора, рівень шуму та стан мережевого з’єднання. Для обов’язкових текстових і числових полів я налаштував перевірки, обмежив статус можливими значеннями `active`, `inactive`, `maintenance`, а для заряду та шуму — допустимі числові діапазони. Також я увімкнув автоматичне створення `createdAt` і `updatedAt` та індекси за містом, статусом і зарядом.

Через скрипт `scripts/seed.js` я підключився до бази і завантажив 30 навчальних документів із `data/sensors.json`. У MongoDB Atlas я перевірив, що назва бази — `acoustic_guard`, а назва колекції — `sensors`. Дані містять п’ять міст і відповідають назві проєкту «Акустична варта».

Я реалізував маршрути CRUD:

| Метод | Маршрут | Результат |
|---|---|---|
| GET | `/api/sensors` | Список датчиків |
| GET | `/api/sensors/:id` | Пошук датчика за ObjectId |
| POST | `/api/sensors` | Створення датчика |
| PUT/PATCH | `/api/sensors/:id` | Часткове оновлення датчика |
| DELETE | `/api/sensors/:id` | Видалення датчика |

Перед запитом я перевіряв типи JSON-полів, забороняв невідомі поля й перевіряв коректність ObjectId. Схема Mongoose перевіряє enum і числові діапазони.

Для `GET /api/sensors` я додав фільтрацію за статусом, містом, зарядом, шумом, станом `isOnline` та пошуком за назвою і містом. Сортування обмежено дозволеним списком полів. Параметри `page` і `limit` реалізують пагінацію та повертають загальну кількість записів. Для числового діапазону я використовував `$gte` і `$lte`, а пошуковий текст екранував перед `$regex`.

Для аналітики я реалізував агрегаційні pipeline:

- загальна статистика `/api/sensors/statistics/summary`;
- статистика за містами `/api/sensors/statistics/by-location`;
- статистика за статусами `/api/sensors/statistics/by-status`;
- датчики з критично низьким зарядом `/api/sensors/statistics/low-battery`;
- датчики з найбільшим рівнем шуму `/api/sensors/statistics/top-noise`;
- розширений пошук з `$facet` `/api/sensors/search`.

У pipeline я використав `$match`, `$group`, `$project`, `$sort`, `$limit`, `$set`, `$skip`, `$count` та `$facet`. Для підрахунку активних, неактивних і мало заряжених датчиків я застосував `$cond`.

## Структура проєкту

```text
lab_12/
├── src/
│   ├── config/database.js
│   ├── models/sensor.model.js
│   ├── controllers/sensor.controller.js
│   ├── controllers/query.js
│   ├── controllers/statistics.controller.js
│   ├── routes/sensor.routes.js
│   ├── services/seed.js
│   ├── app.js
│   └── server.js
├── scripts/seed.js
├── data/sensors.json
├── examples/aggregation.mongodb.js
├── test/
├── requests.http
├── screenshots/
├── .env.example
├── package.json
├── render.yaml
├── README.md
└── report.md
```

## Запуск і перевірка

Я перейшов до папки `lab_12` і встановив залежності:

```bash
npm install
npm run seed
npm start
```

Для локального запуску я скопіював `.env.example` у `.env` і вказав власний рядок підключення MongoDB Atlas. Змінна `MONGODB_URI` містить пароль і тому не публікується в репозиторії. Файл `.env` додано до `.gitignore`.

Основні перевірені запити:

| Метод і URL | Очікуваний результат |
|---|---|
| `GET /` | HTTP 200 і список доступних маршрутів |
| `GET /health` | HTTP 200 і стан `database: connected` |
| `GET /api/sensors` | HTTP 200 і масив датчиків |
| `GET /api/sensors?page=2&limit=10` | HTTP 200 і об’єкт із `data` та `pagination` |
| `GET /api/sensors?status=active&location=Львів` | HTTP 200 і три активні датчики Львова |
| `GET /api/sensors/statistics/summary` | HTTP 200 і загальна аналітика |
| `GET /api/sensors/statistics/by-location` | HTTP 200 і п’ять рядків за містами |
| `GET /api/sensors/statistics/by-status` | HTTP 200 і кількість записів за трьома статусами |
| `GET /api/sensors/statistics/low-battery` | Датчики, у яких заряд менший за 20% |
| `GET /api/sensors/statistics/top-noise?limit=5` | П’ять датчиків із найбільшим рівнем шуму |
| `GET /api/sensors/search?location=Львів&minNoise=40&page=1&limit=5` | Розширений пошук із пагінацією |

Після seed у чистій колекції очікуються 30 документів: 15 активних, 10 неактивних і 5 датчиків у режимі технічного обслуговування.

### Скріншоти для додавання


1. MongoDB Atlas: кластер і Database `acoustic_guard`.

   ![alt text](/lab_12/screenshots/1.png)

2. Data Explorer із 30 документами колекції `sensors`.

   ![alt text](/lab_12/screenshots/2.png)

3. Успішний запуск сервера або виконання `npm run seed`.

   ![alt text](/lab_12/screenshots/3.png)

4. `GET /api/sensors?page=1&limit=10` із пагінацією.

   ![alt text](/lab_12/screenshots/4.png)

5. Одне CRUD-перевірення: `POST`.

   ![alt text](/lab_12/screenshots/5.png)

6. Загальна аналітика `/api/sensors/statistics/summary`.

   ![alt text](/lab_12/screenshots/6.png)

7. Render: успішний deployment і перевірка `/health`.

   ![alt text](/lab_12/screenshots/7.png)
   ![alt text](/lab_12/screenshots/7.1.png)
## Публікація на Render

Для публічного сервера я налаштував Render Web Service із Root Directory `lab_12`, Build Command `npm install --omit=dev`, Start Command `npm start` і Health Check Path `/health`.

У розділі Environment я додавав змінні `MONGODB_URI`, `MONGODB_DB=acoustic_guard`, `SEED_ON_START=true` і `CORS_ORIGIN=http://localhost:4200`. Секрети я передавав тільки через змінні Render і не записував їх у код чи звіт.

Після deployment я перевіряв `/health`, `/api/sensors` та ендпойнти статистики за адресою публічного сервера.

## Контрольні запитання

1. Записи залишаються після перезапуску Node.js, бо вони зберігаються у MongoDB Atlas поза процесом сервера.
2. Якщо Express почне приймати запити до підключення до Mongoose, запити до моделей можуть не виконатися коректно. Тому в `server.js` запуск HTTP-сервера виконується після успішного `mongoose.connect()`.
3. `Schema` описує структуру й правила документів, `Model` є інтерфейсом для CRUD і агрегацій над колекцією, а `Document` — окремим екземпляром запису моделі.
4. Старий числовий `id` не підходить до `findById()`, бо в Mongoose він очікує `_id` типу MongoDB ObjectId.
5. Формат ObjectId перевіряється функцією `mongoose.isObjectIdOrHexString()`. Якщо формат коректний, але документів немає, `findById()` повертає `null`, а сервер відповідає HTTP 404.
6. `$match` відбирає документи за умовою, а `$group` об’єднує відібрані документи й обчислює для них агреговані значення.
7. `$cond` перевіряє значення поля й повертає 1 для відповідного запису або 0 для іншого. `$sum` підсумовує ці значення.
8. `$project` вибирає або приховує поля та може перейменовувати ключі, змінюючи форму документа у відповіді.
9. `$sort` встановлює порядок записів, тому `$limit` має залишити саме найбільші або найменші значення залежно від напрямку сортування.
10. `$facet` створює кілька паралельних гілок. Одна гілка повертає сторінку через `$skip` і `$limit`, друга рахує загальну кількість через `$count`.
11. `COLLSCAN` означає повне сканування колекції, а `IXSCAN` — читання через індекс. У `explain('executionStats')` це видно за полями `stage`, `totalDocsExamined` і `nReturned`.
12. `MONGODB_URI` містить логін і пароль, тому не може публікуватися в Git. На Render його передають через Environment Variables.

## Висновок

Під час лабораторної роботи я переніс сховище датчиків із масиву JavaScript до MongoDB Atlas. Я підключив сервер через Mongoose, описав схему та індекси, реалізував CRUD, фільтрацію, сортування і пагінацію, а також агрегаційну аналітику для підсумків, міст, статусів, критичного заряду та рівня шуму. Робота показала, що базу даних можна перевикористовувати у REST API та розгорнути разом із сервером на Render.
