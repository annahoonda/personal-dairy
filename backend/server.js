const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.post('/api/test', (req, res) => {
    console.log('=== ТЕСТОВЫЙ ЗАПРОС ===');
    console.log('Полученные данные:', req.body);
    console.log('Тип данных:', typeof req.body);
    console.log('Есть ли title?:', req.body.title);
    console.log('Есть ли content?:', req.body.content);
    console.log('======================');
    
    res.json({ 
        message: 'Тест успешен!', 
        received: req.body,
        timestamp: new Date().toISOString()
    });
});
function readData() {
    try {
        // Проверяем, существует ли файл
        if (!fs.existsSync(path.join(__dirname, 'database.json'))) {
            // Если файла нет, создаем базовую структуру
            const initialData = { entries: [] };
            fs.writeFileSync(path.join(__dirname, 'database.json'), JSON.stringify(initialData, null, 2));
            return initialData;
        }
        
        const data = fs.readFileSync(path.join(__dirname, 'database.json'), 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Ошибка чтения файла:', error);
        return { entries: [] };
    }
}

function writeData(data) {
    try {
        fs.writeFileSync(path.join(__dirname, 'database.json'), JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Ошибка записи файла:', error);
        return false;
    }
}

// GET /api/entries - получить все записи
app.get('/api/entries', (req, res) => {
    try {
        console.log('Получен запрос на получение всех записей');
        const data = readData();
        res.json(data.entries);
    } catch (error) {
        console.error('Ошибка при получении записей:', error);
        res.status(500).json({ error: 'Не удалось загрузить записи' });
    }
});

// POST /api/entries - создать новую запись
app.post('/api/entries', (req, res) => {
    try {
        console.log('Получен запрос на создание записи:', req.body);
        
        const { title, content } = req.body;
        
        // Проверяем, что все поля есть
        if (!title || !content) {
            return res.status(400).json({ 
                error: 'Заголовок и текст записи обязательны' 
            });
        }

        const data = readData();
        
        // Создаем новую запись
        const newEntry = {
            id: Date.now(), // Уникальный ID на основе времени
            title: title,
            content: content,
            date: new Date().toISOString()
        };

        // Добавляем запись в массив
        data.entries.push(newEntry);
        
        // Сохраняем в файл
        const success = writeData(data);
        
        if (!success) {
            return res.status(500).json({ error: 'Не удалось сохранить запись' });
        }

        console.log('Запись успешно создана:', newEntry.id);
        res.status(201).json(newEntry);
        
    } catch (error) {
        console.error('Ошибка при создании записи:', error);
        res.status(500).json({ error: 'Не удалось создать запись' });
    }
});

// DELETE /api/entries/:id - удалить запись по ID (опционально)
app.delete('/api/entries/:id', (req, res) => {
    try {
        const entryId = parseInt(req.params.id);
        console.log('Получен запрос на удаление записи:', entryId);
        
        const data = readData();
        const initialLength = data.entries.length;
        
        // Фильтруем массив, удаляя запись с указанным ID
        data.entries = data.entries.filter(entry => entry.id !== entryId);
        
        if (data.entries.length === initialLength) {
            // Если длина не изменилась, значит запись не найдена
            return res.status(404).json({ error: 'Запись не найдена' });
        }
        
        writeData(data);
        console.log('Запись успешно удалена:', entryId);
        res.json({ message: 'Запись удалена' });
        
    } catch (error) {
        console.error('Ошибка при удалении записи:', error);
        res.status(500).json({ error: 'Не удалось удалить запись' });
    }
});

app.listen(PORT, () => {
    console.log(`✅ Сервер запущен на http://localhost:${PORT}`);
    console.log(`📝 API доступно по адресу http://localhost:${PORT}/api/entries`);
    console.log(`🧪 Тестовый маршрут: http://localhost:${PORT}/api/test`);
});
