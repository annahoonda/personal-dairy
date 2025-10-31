
class DiaryAPI {
    static BASE_URL = 'http://localhost:3000/api';
    static async getEntries() {
        try {
            const response = await fetch('${this.BASE_URL}/entries');
            return await response.json();
        } catch (error) {
            console.error('Ошибка получения записей:', error);
            return [];
        }
    }
     static async createEntry(entryData) {
        try {
            const response = await fetch(`${this.BASE_URL}/entries`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(entryData)
            });
            return await response.json();
        } catch (error) {
            console.error('Ошибка создания записи:', error);
            throw error;
        }
    }

    static async deleteEntry(entryId) {
        try {
            const response = await fetch(`${this.BASE_URL}/entries/${entryId}`, {
                method: 'DELETE'
            });
            return await response.json();
        } catch (error) {
            console.error('Ошибка удаления записи:', error);
            throw error;
        }
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const entryForm = document.getElementById('entryForm');
    
    if (entryForm) {
        entryForm.addEventListener('submit', async function(event) {
            event.preventDefault();
            
            const title = document.getElementById('title').value;
            const content = document.getElementById('content').value;
            
            try {
                await DiaryAPI.createEntry({ title, content });
                entryForm.reset();
                
                // Загружаем записи сразу после добавления
                await loadEntries();
                alert('Запись успешно добавлена!');
            } catch (error) {
                alert('Ошибка при добавлении записи: ' + error.message);
            }
        });
    }
    
    // Загружаем записи при загрузке страницы
    loadEntries();
});

// Функция для загрузки записей на главной странице
async function loadEntries() {
    try {
        const entries = await DiaryAPI.getEntries();
        const entriesList = document.getElementById('entriesList');
        
        if (entriesList) {
            displayEntries(entries, entriesList);
        }
    } catch (error) {
        console.error('Ошибка загрузки записей:', error);
    }
}

// Функция для отображения записей на главной странице
function displayEntries(entries, container) {
    if (entries.length === 0) {
        container.innerHTML = '<p>Записей пока нет.</p>';
        return;
    }

    // Сортируем по дате (новые сверху) и берем последние 5
    const recentEntries = entries
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

    let html = '';
    recentEntries.forEach(entry => {
        html += `
            <div class="entry">
                <h3>${escapeHtml(entry.title)}</h3>
                <p class="entry-date">${formatDate(entry.date)}</p>
                <p>${escapeHtml(entry.content)}</p>
                <hr>
            </div>
        `;
    });

    container.innerHTML = html;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Функция для перехода на страницу всех записей
function viewAllEntries() {
    window.location.href = 'entries.html';
}