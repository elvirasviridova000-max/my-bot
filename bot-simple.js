#!/usr/bin/env node
/**
 * Простой Telegram бот для Render
 * Без Windsurf-зависимостей
 */

const TelegramBot = require('node-telegram-bot-api');
const fs = require('fs');
const path = require('path');

// Токены из env
const TOKEN = process.env.TELEGRAM_TOKEN || process.env.TELEGRAM_BOT_TOKEN;
const ADMIN_ID = process.env.ADMIN_ID || '330885372';

if (!TOKEN) {
    console.error('❌ Нет TELEGRAM_TOKEN!');
    process.exit(1);
}

// Создаем бота
const bot = new TelegramBot(TOKEN, { polling: true });

console.log('🤖 Бот запущен!');

// Команда /start
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, 'Привет! Я бот NexusDash.\n\nКоманды:\n/tasks - мои задачи\n/add - добавить задачу\n/help - помощь');
});

// Команда /help
bot.onText(/\/help/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, '📋 Команды:\n\n/tasks - список задач\n/add <текст> - добавить задачу\n/done <id> - отметить выполненной');
});

// Команда /tasks
bot.onText(/\/tasks/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, '📋 Ваши задачи будут здесь...');
});

// Все сообщения
bot.on('message', (msg) => {
    console.log('📩 Сообщение от', msg.from.username, ':', msg.text);
    
    // Если это не команда - создаем задачу
    if (!msg.text?.startsWith('/')) {
        bot.sendMessage(msg.chat.id, `✅ Задача создана: "${msg.text}"`);
    }
});

// Обработка ошибок
bot.on('polling_error', (error) => {
    console.error('❌ Ошибка polling:', error.message);
});

console.log('✅ Бот готов к работе!');
