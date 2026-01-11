/**
 * Класс врага для игры
 * Создан с использованием DeepSeek AI
 */
class Enemy {
    constructor(x, y, options = {}) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 40;
        
        // Настройки из параметров или значения по умолчанию
        this.speed = options.speed || 2;
        this.direction = Math.random() > 0.5 ? 1 : -1;
        this.isAlive = true;
        
        // Разные цвета для разных типов врагов
        if (this.speed >= 4) {
            this.color = '#ff0000'; // Быстрый враг - красный
        } else if (this.speed >= 3) {
            this.color = '#ff6b6b'; // Средний враг - светло-красный
        } else {
            this.color = '#e74c3c'; // Обычный враг - темно-красный
        }
        
        this.animationFrame = 0;
        this.patrolDistance = options.patrolDistance || 150;
        this.startX = x;
        
        // Для сложных врагов
        this.type = this.speed >= 4 ? 'fast' : (this.speed >= 3 ? 'medium' : 'normal');
    }
    
    update() {
        if (!this.isAlive) return;
        
        this.animationFrame++;
        
        // Движение врага
        this.x += this.speed * this.direction;
        
        // Меняем направление при достижении границ патрулирования
        if (Math.abs(this.x - this.startX) > this.patrolDistance) {
            this.direction *= -1;
        }
        
        // Быстрые враги иногда меняют направление случайно (10% шанс)
        if (this.type === 'fast' && Math.random() < 0.01) {
            this.direction *= -1;
        }
    }
    
    draw(ctx) {
        if (!this.isAlive) return;
        
        // Тело врага с разными стилями в зависимости от типа
        ctx.fillStyle = this.color;
        
        if (this.type === 'fast') {
            // Быстрый враг - угловатая форма
            ctx.beginPath();
            ctx.moveTo(this.x + this.width/2, this.y);
            ctx.lineTo(this.x + this.width, this.y + this.height/3);
            ctx.lineTo(this.x + this.width, this.y + 2*this.height/3);
            ctx.lineTo(this.x + this.width/2, this.y + this.height);
            ctx.lineTo(this.x, this.y + 2*this.height/3);
            ctx.lineTo(this.x, this.y + this.height/3);
            ctx.closePath();
            ctx.fill();
        } else if (this.type === 'medium') {
            // Средний враг - скругленные углы
            ctx.beginPath();
            ctx.roundRect(this.x, this.y, this.width, this.height, 10);
            ctx.fill();
        } else {
            // Обычный враг - прямоугольник
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
        
        // Глаза
        ctx.fillStyle = '#ffffff';
        const eyeOffset = this.direction > 0 ? 10 : -10;
        ctx.beginPath();
        ctx.arc(this.x + this.width/2 + eyeOffset/2, this.y + 15, 6, 0, Math.PI * 2);
        ctx.arc(this.x + this.width/2 - eyeOffset/2, this.y + 15, 6, 0, Math.PI * 2);
        ctx.fill();
        
        // Зрачки
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(this.x + this.width/2 + eyeOffset/2, this.y + 15, 3, 0, Math.PI * 2);
        ctx.arc(this.x + this.width/2 - eyeOffset/2, this.y + 15, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Рот (разные выражения в зависимости от типа)
        ctx.fillStyle = '#000000';
        if (this.type === 'fast') {
            // Злой рот у быстрых врагов
            ctx.beginPath();
            ctx.arc(this.x + this.width/2, this.y + 30, 10, 0.2, Math.PI - 0.2);
            ctx.stroke();
        } else {
            // Обычный рот
            ctx.fillRect(this.x + this.width/2 - 10, this.y + 30, 20, 5);
        }
        
        // Ноги (простая анимация ходьбы) с разной скоростью
        const legSpeed = this.type === 'fast' ? 0.3 : 0.2;
        ctx.fillStyle = this.type === 'fast' ? '#990000' : '#c0392b';
        const legOffset = Math.sin(this.animationFrame * legSpeed) * 3;
        ctx.fillRect(this.x + 5, this.y + this.height, 8, 10 + legOffset);
        ctx.fillRect(this.x + this.width - 13, this.y + this.height, 8, 10 - legOffset);
        
        // Для быстрых врагов добавляем эффект скорости
        if (this.type === 'fast') {
            ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
            for (let i = 0; i < 3; i++) {
                const trailX = this.x - (i * 10) - 5;
                const trailWidth = 10 - i * 2;
                ctx.fillRect(trailX, this.y + 10, trailWidth, this.height - 20);
            }
        }
    }
}