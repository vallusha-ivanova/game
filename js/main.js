/**
 * Главный файл для инициализации игры
 * Создан с использованием DeepSeek AI
 */

// Дожидаемся полной загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM загружен, инициализация игры...');
    
    // Получаем canvas элемент
    const canvas = document.getElementById('gameCanvas');
    
    if (!canvas) {
        console.error('Canvas элемент не найден!');
        alert('Ошибка: Canvas не найден на странице!');
        return;
    }
    
    if (!canvas.getContext) {
        console.error('Canvas не поддерживается в этом браузере!');
        alert('Ваш браузер не поддерживает Canvas! Попробуйте Chrome или Firefox.');
        return;
    }
    
    try {
        console.log('Создаем экземпляр игры...');
        
        // Создаем экземпляр игры
        window.game = new Game(canvas);
        
        console.log('=== Игра "Прыгун" успешно загружена! ===');
        console.log('=== Управление ===');
        console.log('← → или A D - движение влево/вправо');
        console.log('SPACE, W или ↑ - прыжок');
        console.log('P - пауза/продолжить');
        console.log('R - рестарт игры');
        console.log('D - переключение режима отладки');
        console.log('==================');
        
        // Отладочная информация о создании
        console.log('\nИгра создана с использованием DeepSeek AI');
        console.log('Время разработки: ~4 часа');
        console.log('Использованные промпты:');
        console.log('1. Создание структуры проекта');
        console.log('2. Реализация классов с плавной физикой');
        console.log('3. Система коллизий и прыжков');
        console.log('4. Отладка и исправление ошибок');
        
        // Для быстрой отладки: глобальный доступ к игровым объектам
        console.log('\nДля отладки в консоли доступны:');
        console.log('game - основной объект игры');
        console.log('game.player - объект игрока');
        console.log('game.inputHandler - обработчик ввода');
        console.log('DEBUG_MODE = true - включить отладку');
        
    } catch (error) {
        console.error('Критическая ошибка при инициализации игры:', error);
        console.error('Стек вызовов:', error.stack);
        
        alert('Произошла критическая ошибка при загрузке игры:\n' + 
              error.message + '\n\nПроверьте консоль для подробностей.');
    }
});