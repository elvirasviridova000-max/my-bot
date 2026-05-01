#!/bin/bash
# Перезапуск бота с включенной обратной связью

echo "🔄 Перезапуск Telegram бота с Windsurf Bridge..."

# 1. Убиваем старый процесс
pkill -f "node index.js" 2>/dev/null
sleep 2

# 2. Проверяем что убит
if pgrep -f "node index.js" > /dev/null; then
    echo "⚠️  Старый процесс всё ещё работает, принудительно убиваем..."
    pkill -9 -f "node index.js" 2>/dev/null
fi

# 3. Очищаем логи
> /tmp/bot.log

# 4. Запускаем бота
cd /home/elvira/issledovanie/nexusdash/telegram-bot-enhanced
nohup node index.js > /tmp/bot.log 2>&1 &
sleep 3

# 5. Проверяем запуск
PID=$(pgrep -f "node index.js" | head -1)
if [ -n "$PID" ]; then
    echo "✅ Бот запущен, PID: $PID"
    
    # 6. Проверяем лог
    echo "📋 Последние строки лога:"
    tail -5 /tmp/bot.log
    
    # 7. Отправляем тестовое сообщение
    echo "📤 Отправка тестового сообщения..."
    curl -s -X POST "https://api.telegram.org/bot8340541830:AAFkrUVRaut8bREhcTbrAYPR9urFX9wd_Qk/sendMessage" \
        -H "Content-Type: application/json" \
        -d '{"chat_id":"330885372","text":"🔄 Бот перезапущен с обратной связью!\n\n✅ Система готова к работе\n📩 Теперь все сообщения будут создавать задачи","parse_mode":"Markdown"}' \
        > /tmp/test_send.log 2>&1
    
    # 8. Показываем результат
    echo "📊 Результат отправки:"
    cat /tmp/test_send.log
    
    echo ""
    echo "🎉 Готово! Проверь Telegram."
else
    echo "❌ Ошибка: бот не запустился"
    echo "📋 Лог ошибок:"
    cat /tmp/bot.log
fi
