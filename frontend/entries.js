// entries.js - полностью самостоятельный файл
console.log('🚀 entries.js загружен');

// Создаем простой API клиент прямо здесь
const API_BASE = 'http://localhost:3000/api';

class EntriesAPI {
    static async getEntries() {
        try {
            const response = await fetch(`${API_BASE}/entries`);
            if (!response.ok) throw new Error('HTTP error: ' + response.status);
            return await response.json();
        } catch (error) {
            console.error('Ошибка получения записей:', error);
            return [];
        }
    }

    static async deleteEntry(id) {
        try {
            const response = await fetch(`${API_BASE}/entries/${id}`, {
                method: 'DELETE'
            });
            return await response.json();
        } catch (error) {
            console.error('Ошибка удаления:', error);
            throw error;
        }
    }
}

// Основная функция загрузки записей
async function loadAllEntries() {
    console.log('🔄 Загружаем записи...');
    
    try {
        const entries = await EntriesAPI.getEntries();
        console.log('📝 Получено записей:', entries.length);
        
        const container = document.getElementById('allEntriesList');
        if (!container) {
            console.error('❌ Контейнер allEntriesList не найден!');
            return;
        }

        if (entries.length === 0) {
            container.innerHTML = '<p>Записей пока нет.</p>';
            return;
        }

        // Сортируем по дате (новые сверху)
        entries.sort((a, b) => new Date(b.date) - new Date(a.date));

        let html = '';
        entries.forEach(entry => {
            html += `
                <div class="entry" style="border: 1px solid #ddd; padding: 20px; margin: 15px 0; border-radius: 8px;">
                    <h3 style="margin: 0 0 10px 0; color: #333;">${escapeHtml(entry.title)}</h3>
                    <p style="color: #666; font-size: 0.9em; margin: 0 0 10px 0;">
                        ${new Date(entry.date).toLocaleDateString('ru-RU', { 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                        })}
                    </p>
                    <p style="line-height: 1.6; color: #444;">${escapeHtml(entry.content)}</p>
                    <button onclick="deleteEntry(${entry.id})" 
                            style="background: #444; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer;">
                        Delete
                    </button>
                    <hr style="margin-top: 20px;">
                </div>
            `;
        });

        container.innerHTML = html;
        console.log('✅ Записи отображены!');
        
    } catch (error) {
        console.error('❌ Ошибка загрузки:', error);
        const container = document.getElementById('allEntriesList');
        if (container) {
            container.innerHTML = '<p style="color: red;">Ошибка загрузки записей</p>';
        }
    }
}

window.deleteEntry = async function(entryId) {
    if (confirm('Удалить эту запись?')) {
        try {
            await EntriesAPI.deleteEntry(entryId);
            await loadAllEntries(); // Перезагружаем список
        } catch (error) {
            alert('Ошибка при удалении записи');
        }
    }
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

document.addEventListener('DOMContentLoaded', function() {
    console.log('📄 Страница entries.html загружена');
    loadAllEntries();
});