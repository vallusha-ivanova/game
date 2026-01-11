/**
 * Обработчик ввода с клавиатуры
 * Создан с использованием DeepSeek AI
 */
class InputHandler {
    constructor() {
        this.keys = {};
        
        // Клавиши, которые отслеживаем
        this.trackedKeys = [
            'ArrowLeft', 'ArrowRight', 'ArrowUp',
            'KeyA', 'KeyD', 'KeyW', 'Space'
        ];
        
        this.init();
    }
    
    init() {
        // Инициализация всех клавиш как не нажатых
        this.trackedKeys.forEach(key => {
            this.keys[key] = false;
        });
        
        // Навешиваем обработчики
        window.addEventListener('keydown', (e) => this.handleKeyDown(e));
        window.addEventListener('keyup', (e) => this.handleKeyUp(e));
        
        // Сброс клавиш при потере фокуса окном
        window.addEventListener('blur', () => {
            this.trackedKeys.forEach(key => {
                this.keys[key] = false;
            });
        });
    }
    
    handleKeyDown(event) {
        if (this.trackedKeys.includes(event.code)) {
            this.keys[event.code] = true;
            
            // Предотвращаем стандартное поведение для игровых клавиш
            if (['Space', 'ArrowUp', 'KeyW'].includes(event.code)) {
                event.preventDefault();
            }
        }
    }
    
    handleKeyUp(event) {
        if (this.trackedKeys.includes(event.code)) {
            this.keys[event.code] = false;
        }
    }
    
    // Получить направление движения (-1, 0, 1)
    getHorizontalDirection() {
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) {
            return -1;
        }
        if (this.keys['ArrowRight'] || this.keys['KeyD']) {
            return 1;
        }
        return 0;
    }
    
    // Получить плавное значение направления (-1..1)
    getHorizontalSmooth() {
        return this.getHorizontalDirection(); // Для совместимости
    }
    
    // Проверка прыжка - ПРОСТАЯ И РАБОЧАЯ ВЕРСИЯ
    isJumpPressed() {
        // Просто проверяем нажатие любой из клавиш прыжка
        return this.keys['Space'] || 
               this.keys['ArrowUp'] || 
               this.keys['KeyW'];
    }
    
    // Для отладки
    getPressedKeys() {
        return Object.keys(this.keys).filter(key => this.keys[key]);
    }
}