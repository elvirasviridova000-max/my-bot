# Windsurf ↔ Telegram Bridge

## Двусторонняя связь настроена! 🎉

### Что реализовано:

✅ **Автоматическое создание задач** из Telegram-сообщений  
✅ **Категоризация** (content, development, design, analytics, affiliate)  
✅ **Приоритизация** (high/medium/low по ключевым словам)  
✅ **Сохранение в JSON** для доступа из Windsurf  
✅ **Команды управления** (/tasks, /done, /delete)  
✅ **CLI для Windsurf** (read-telegram-tasks.js)  

---

### Как использовать:

#### 1. Создать задачу из Telegram
Просто напиши любое сообщение в чат боту (не команда).

Бот автоматически:
- Создаст задачу с уникальным ID
- Определит категорию (по ключевым словам)
- Установит приоритет (срочно/важно)
- Сохранит в `data/telegram-tasks.json`
- Отправит подтверждение

#### 2. Просмотреть задачи в Windsurf
```bash
cd /home/elvira/issledovanie/nexusdash

# Показать активные задачи
node scripts/read-telegram-tasks.js

# Показать все задачи в JSON
node scripts/read-telegram-tasks.js --json

# Мониторинг
./scripts/telegram-task-monitor.sh
```

#### 3. Отметить выполненной
```bash
# Из Windsurf
node scripts/read-telegram-tasks.js --mark-done [ID]

# Из Telegram
/done [ID]
```

---

### Ключевые слова для авто-категоризации:

| Категория | Ключевые слова |
|-----------|----------------|
| content | статья, article, content |
| development | код, code, bug, fix |
| design | дизайн, design, ui, ux |
| analytics | аналитика, analytics, метрики |
| affiliate | реферал, affiliate, монетизация |
| general | всё остальное |

### Приоритет:
- **high**: срочно, urgent, asap
- **medium**: важно, important
- **low**: всё остальное

---

### Структура данных:

```json
{
  "tasks": [
    {
      "id": 1,
      "messageId": 123,
      "text": "Создать статью про sleep",
      "status": "pending",
      "priority": "medium",
      "category": "content",
      "createdAt": "2026-04-30T20:00:00Z"
    }
  ],
  "lastId": 1
}
```

---

### Перезапуск бота:

```bash
cd /home/elvira/issledovanie/nexusdash/telegram-bot-enhanced

# Остановить текущий
pkill -f "node index.js"

# Запустить с Windsurf Bridge
node index.js
```

---

### Проверка работы:

1. Напиши в Telegram: `Тестовое задание создать дизайн`
2. Бот ответит с ID задачи
3. В Windsurf выполни: `node scripts/read-telegram-tasks.js`
4. Увидишь задачу с категорией `design`
5. Выполни: `/done [ID]` в Telegram или `--mark-done [ID]` в Windsurf

---

**Готово!** 🚀
