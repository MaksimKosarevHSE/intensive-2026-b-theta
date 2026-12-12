# Решения: как прийти от стартера

Два репозитория:

| Репозиторий | Что внутри |
|---|---|
| `github.com/pet4ru/starter` | `main`/`final` — готовый проект, `develop` — стартер с заданиями |
| `github.com/pet4ru/solutions` | `main` — готовый проект, 14 веток `intensive-2026-*` — база + уникальная фича |

Каждая ветка решений — это **final плюс одна фича**. База в обоих репозиториях одинаковая.

---

## 1. От стартера к базе

```bash
git clone git@github.com:pet4ru/starter.git
cd starter
git checkout develop
git checkout -b intensive-2026-a-alpha
```

Дальше — три задачи из `ПУТЬ.md` (тесты красные → зелёные):

| # | Файл | Функция | Тесты |
|---|---|---|---|
| 1 | `lib/post-input.ts` | `parsePost` | 4 |
| 2 | `lib/message-input.ts` | `parseMessage` | 3 |
| 3 | `lib/sse.ts` | `formatSse` | 2 |

```bash
npm test          # 9/9
npm run typecheck
npm run build
```

Альтернатива: сразу взять готовую базу из `final`.

```bash
git checkout final -- .
git add -A && git commit -m "feat: base from final"
```

---

## 2. Добавить уникальную фичу

### Вариант А — посмотреть/запустить готовую ветку

```bash
git clone git@github.com:pet4ru/solutions.git
cd solutions
git checkout intensive-2026-a-alpha
npm i && npm run dev
```

### Вариант Б — перенести только фичу в свой проект

```bash
# в своём проекте (ветка команды, база уже готова)
git remote add solutions git@github.com:pet4ru/solutions.git
git fetch solutions
git diff solutions/main..solutions/intensive-2026-a-alpha \
  -- . ':(exclude)SOLUTIONS.md' > feature.patch
git apply feature.patch
npm test && npm run typecheck && npm run build
```

`SOLUTIONS.md` исключён: это документация репозитория, в проекте она не нужна.

### Вариант В — вручную по `SOLUTION.md`

В папке каждой команды (локально у преподавателя) есть `SOLUTION.md` с полным кодом изменений. Переносите файлы по путям, затем проверки.

---

## 3. Что меняется по командам

| Ветка | Фича | Файлов | Ключевые файлы |
|---|---|---|---|
| `intensive-2026-a-alpha` | Поиск | 8 | `lib/search.ts`, `lib/store.ts`, `app/api/posts/route.ts`, `components/PostSearch.tsx` |
| `intensive-2026-a-beta` | Пагинация | 9 | `lib/pagination.ts`, `lib/store.ts`, `app/page.tsx`, `components/Pagination.tsx` |
| `intensive-2026-a-gamma` | Редактирование | 6 | `app/api/posts/[id]/route.ts` (PUT), `components/PostEditor.tsx`, `app/posts/[id]/edit/page.tsx` |
| `intensive-2026-a-delta` | Теги | 13 | `lib/db.ts`, `lib/tags.ts`, `lib/store.ts`, `components/TagList.tsx`, `PostForm.tsx` |
| `intensive-2026-a-epsilon` | Сортировка | 7 | `lib/sort.ts`, `lib/store.ts`, `components/SortSelect.tsx` |
| `intensive-2026-a-zeta` | Черновики | 8 | `lib/db.ts`, `lib/store.ts`, `PostForm.tsx`, `posts/[id]/page.tsx` |
| `intensive-2026-a-eta` | Просмотры | 6 | `lib/db.ts`, `lib/store.ts`, `api/posts/[id]/view/route.ts`, `ViewCounter.tsx` |
| `intensive-2026-b-theta` | Лайки | 6 | `lib/db.ts`, `lib/store.ts`, `api/posts/[id]/like/route.ts`, `LikeButton.tsx` |
| `intensive-2026-b-iota` | Экспорт | 3 | `api/posts/export/route.ts`, `ExportPostsButton.tsx` |
| `intensive-2026-b-kappa` | Импорт | 7 | `lib/post-import.ts`, `api/posts/import/route.ts`, `ImportPostsForm.tsx` |
| `intensive-2026-b-lambda` | Онлайн-счётчик | 6 | `lib/presence.ts`, `api/chat/stream/route.ts`, `Chat.tsx` |
| `intensive-2026-b-mu` | «Печатает…» | 8 | `lib/typing-input.ts`, `api/chat/typing/route.ts`, `Chat.tsx` |
| `intensive-2026-b-nu` | Удаление сообщений | 11 | `lib/db.ts`, `lib/store.ts`, `api/chat/[id]/route.ts`, `Chat.tsx` |
| `intensive-2026-b-xi` | Тёмная тема | 3 | `theme`-скрипт в `layout.tsx`, `components/ThemeToggle.tsx`, `globals.css` |

---

## 4. Проверка каждой фичи

### Α Альфа — поиск
```bash
curl -s 'localhost:3000/api/posts?q=react'
```
В UI — поле поиска; пустой запрос возвращает всё. `%` и `_` экранируются.

### Β Бета — пагинация
```bash
curl -s -D- 'localhost:3000/api/posts?limit=2&offset=0'
```
`limit>100 → 100`, есть `X-Total-Count`; кнопки не выходят за границы.

### Γ Гамма — редактирование
```bash
curl -s -X PUT localhost:3000/api/posts/<id> -H 'Content-Type: application/json' \
  -d '{"title":"T2","body":"B2","author":"A"}'
```
Страница `/posts/<id>/edit`, пустые поля → 400, несуществующий id → 404.

### Δ Дельта — теги
```bash
curl -s 'localhost:3000/api/posts?tag=react'
```
Теги вводятся в форме, пустой тег игнорируется; бейджи на посте.

### Ε Эпсилон — сортировка
```bash
curl -s 'localhost:3000/api/posts?sort=title'
```
Неизвестный `sort` → по дате; whitelist.

### Ζ Дзета — черновики
```bash
curl -s 'localhost:3000/api/posts'            # без черновиков
curl -s 'localhost:3000/api/posts?drafts=1'   # служебный режим
```
Чекбокс в форме, бейдж на посте.

### Η Эта — просмотры
```bash
curl -s -X POST localhost:3000/api/posts/<id>/view
```
Счётчик растёт; в UI защита от двойного вызова в StrictMode.

### Θ Тета — лайки
```bash
curl -s -X POST localhost:3000/api/posts/<id>/like
```
Повторный лайк не увеличивает (cookie/localStorage).

### Ι Йота — экспорт
```bash
curl -s -OJ localhost:3000/api/posts/export
```
Файл JSON с `Content-Disposition`; пустой список → `[]`.

### Κ Каппа — импорт
```bash
curl -s -X POST localhost:3000/api/posts/import \
  -H 'Content-Type: application/json' --data-binary @posts.json
```
Массив валидируется поэлементно; битый JSON → 400.

### Λ Лямбда — онлайн
```bash
curl -s localhost:3000/api/presence   # {"online":N}
```
Открыть/закрыть вкладку — счётчик меняется у всех.

### Μ Мю — «печатает…»
Ввести текст в чат — у других индикатор на 3 секунды; своё «печатает» не показывается.

### Ν Ню — удаление сообщений
Кнопка у своего сообщения; у чужого её нет (и DELETE вернёт 403).

### Ξ Кси — тёмная тема
Переключатель в шапке; выбор сохраняется после перезагрузки.

---

## 5. Подводные камни

- **Схема БД.** Для `tags`, `is_draft`, `views`, `likes`, `deleted` в `lib/db.ts` добавлены колонки и `ALTER TABLE ... IF NOT EXISTS` для старых баз. Без этого запросы упадут.
- **Бета меняет контракт** `GET /api/posts`: массив → `{ items, total, limit, offset }`. Клиенты, ждавшие массив, нужно обновить; счётчик дублируется в `X-Total-Count`.
- **Дельта не расширяет `PostInput`** тегами: иначе падают существующие тесты `parsePost` (deepEqual). Теги идут отдельной схемой `TagsInput`.
- **Гамма:** «чужой id» = несуществующий — авторизации в базе нет; 404 через `UPDATE ... RETURNING`.
- **Лямбда/Мю/Ню** сохраняют контракт `{type:'message'}` и добавляют свои типы событий (`presence`, `typing`, `deleted`) — старый чат не ломается.
- **Кси** — только клиент: `data-theme` на `<html>` + inline-скрипт до гидрации, чтобы не было вспышки.
- **Тесты новых фич** добавлены в `npm test` (изменён `package.json`); запускайте `npm test` после наложения.

---

## 6. Definition of Done

- [ ] 3 базовые задачи закрыты: `npm test` 9/9
- [ ] фича работает по сценарию из таблицы
- [ ] `npm test`, `npm run typecheck`, `npm run build` зелёные
- [ ] acceptance: `bash scripts/acceptance.sh`
- [ ] PR в свою ветку, ревью, merge
- [ ] тег `v1.0.0-<команда>`, деплой с ветки

## 7. Полезные команды

```bash
# какие файлы меняет фича
git diff --stat solutions/main..solutions/intensive-2026-a-alpha

# только патч фичи
git diff solutions/main..solutions/intensive-2026-a-alpha -- . ':(exclude)SOLUTIONS.md'

# вернуться к базе
git checkout -- .
```
