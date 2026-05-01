/**
 * Windsurf ↔ Telegram Bridge Module
 * Двусторонняя связь для получения задач из Telegram
 */

const fs = require('fs');
const path = require('path');

// Путь к файлу с задачами
const TASKS_FILE = path.join(__dirname, '../data/telegram-tasks.json');
const MESSAGES_FILE = path.join(__dirname, '../data/telegram-messages.json');

// Убедимся что директория существует
const dataDir = path.dirname(TASKS_FILE);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Хранилище задач
class WindsurfBridge {
  constructor(bot, adminId) {
    this.bot = bot;
    this.adminId = adminId;
    this.tasks = this.loadTasks();
    this.messages = this.loadMessages();
    this.setupHandlers();
  }

  // Загрузка задач из файла
  loadTasks() {
    try {
      if (fs.existsSync(TASKS_FILE)) {
        return JSON.parse(fs.readFileSync(TASKS_FILE, 'utf8'));
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
    return { tasks: [], lastId: 0 };
  }

  // Загрузка сообщений
  loadMessages() {
    try {
      if (fs.existsSync(MESSAGES_FILE)) {
        return JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf8'));
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    }
    return { messages: [] };
  }

  // Сохранение задач
  saveTasks() {
    try {
      fs.writeFileSync(TASKS_FILE, JSON.stringify(this.tasks, null, 2));
    } catch (error) {
      console.error('Error saving tasks:', error);
    }
  }

  // Сохранение сообщений
  saveMessages() {
    try {
      // Храним только последние 100 сообщений
      if (this.messages.messages.length > 100) {
        this.messages.messages = this.messages.messages.slice(-100);
      }
      fs.writeFileSync(MESSAGES_FILE, JSON.stringify(this.messages, null, 2));
    } catch (error) {
      console.error('Error saving messages:', error);
    }
  }

  // Настройка обработчиков
  setupHandlers() {
    // Обработка текстовых сообщений
    this.bot.on('text', (msg) => {
      const chatId = msg.chat.id;
      const text = msg.text;
      const from = msg.from;

      // Игнорируем команды (начинаются с /)
      if (text.startsWith('/')) return;

      // Игнорируем сообщения не от админа
      if (chatId.toString() !== this.adminId.toString()) {
        console.log(`Ignored message from non-admin: ${from.username || from.id}`);
        return;
      }

      // Сохраняем сообщение
      const messageData = {
        id: msg.message_id,
        text: text,
        from: {
          id: from.id,
          username: from.username,
          firstName: from.first_name
        },
        chatId: chatId,
        timestamp: new Date().toISOString(),
        status: 'pending'
      };

      this.messages.messages.push(messageData);
      this.saveMessages();

      // Создаем задачу
      const task = {
        id: ++this.tasks.lastId,
        messageId: msg.message_id,
        text: text,
        status: 'pending',
        priority: this.detectPriority(text),
        category: this.detectCategory(text),
        createdAt: new Date().toISOString(),
        completedAt: null
      };

      this.tasks.tasks.push(task);
      this.saveTasks();

      // Отправляем подтверждение
      this.bot.sendMessage(
        chatId,
        `✅ *ЗАДАЧА ПРИНЯТА*\n\n📝 ${text.substring(0, 100)}${text.length > 100 ? '...' : ''}\n\n🆔 ID: \`${task.id}\`\n📊 Приоритет: ${task.priority}\n📁 Категория: ${task.category}\n\n_Задача сохранена и передана в Windsurf_`,
        { parse_mode: 'Markdown' }
      );

      console.log(`[BRIDGE] Task #${task.id} created from Telegram: ${text.substring(0, 50)}...`);
    });

    // Обработка редактирования сообщений
    this.bot.on('edited_message', (msg) => {
      if (!msg.text) return;
      
      const existingTask = this.tasks.tasks.find(t => t.messageId === msg.message_id);
      if (existingTask) {
        existingTask.text = msg.text;
        existingTask.updatedAt = new Date().toISOString();
        this.saveTasks();
        
        this.bot.sendMessage(
          msg.chat.id,
          `📝 Задача #${existingTask.id} обновлена`,
          { parse_mode: 'Markdown' }
        );
      }
    });

    console.log('[BRIDGE] Windsurf Bridge initialized');
    console.log('[BRIDGE] Listening for messages from Telegram...');
  }

  // Определение приоритета по ключевым словам
  detectPriority(text) {
    const lower = text.toLowerCase();
    if (lower.includes('срочно') || lower.includes('urgent') || lower.includes('асап') || lower.includes(' asap')) return 'high';
    if (lower.includes('важно') || lower.includes('important')) return 'medium';
    return 'low';
  }

  // Определение категории
  detectCategory(text) {
    const lower = text.toLowerCase();
    if (lower.includes('статья') || lower.includes('article') || lower.includes('content')) return 'content';
    if (lower.includes('код') || lower.includes('code') || lower.includes('bug') || lower.includes('fix')) return 'development';
    if (lower.includes('дизайн') || lower.includes('design') || lower.includes('ui') || lower.includes('ux')) return 'design';
    if (lower.includes('аналитика') || lower.includes('analytics') || lower.includes('метрики')) return 'analytics';
    if (lower.includes('реферал') || lower.includes('affiliate') || lower.includes('монетизация')) return 'affiliate';
    return 'general';
  }

  // Получение всех задач (для Windsurf)
  getAllTasks() {
    return this.tasks.tasks;
  }

  // Получение pending задач
  getPendingTasks() {
    return this.tasks.tasks.filter(t => t.status === 'pending');
  }

  // Отметить задачу как выполненную
  completeTask(taskId) {
    const task = this.tasks.tasks.find(t => t.id === taskId);
    if (task) {
      task.status = 'completed';
      task.completedAt = new Date().toISOString();
      this.saveTasks();
      
      // Уведомление в Telegram
      this.bot.sendMessage(
        this.adminId,
        `✅ *ЗАДАЧА ВЫПОЛНЕНА*\n\n🆔 ID: \`${taskId}\`\n📝 ${task.text.substring(0, 100)}${task.text.length > 100 ? '...' : ''}\n\n_Задача отмечена как выполненная в Windsurf_`,
        { parse_mode: 'Markdown' }
      );
      
      return true;
    }
    return false;
  }

  // Удалить задачу
  deleteTask(taskId) {
    const index = this.tasks.tasks.findIndex(t => t.id === taskId);
    if (index !== -1) {
      const task = this.tasks.tasks[index];
      this.tasks.tasks.splice(index, 1);
      this.saveTasks();
      
      this.bot.sendMessage(
        this.adminId,
        `🗑️ Задача #${taskId} удалена`,
        { parse_mode: 'Markdown' }
      );
      
      return true;
    }
    return false;
  }
}

module.exports = WindsurfBridge;
