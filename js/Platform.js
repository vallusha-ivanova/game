/**
 * Класс платформы
 * Создан с использованием DeepSeek AI
 */
class Platform {
    constructor(x, y, width, height, type = 'normal') {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type;
        this.color = this.getColorByType();
        this.originalX = x;
        this.direction = 1;
        this.speed = type === 'moving' ? 2 : 0;
        this.moveDistance = 100;
    }
    
    getColorByType() {
        switch(this.type) {
            case 'normal': return '#8B4513'; // Коричневый
            case 'moving': return '#2E8B57'; // Зеленый
            case 'bouncy': return '#FFD700'; // Желтый
            default: return '#8B4513';
        }
    }
    
    update() {
        if (this.type === 'moving') {
            this.x += this.speed * this.direction;
            
            // Меняем направление при достижении границ
            if (this.x > this.originalX + this.moveDistance || 
                this.x < this.originalX - this.moveDistance) {
                this.direction *= -1;
            }
        }
    }
    
    draw(ctx) {
        // Основная платформа
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Текстура для платформы
        ctx.fillStyle = this.type === 'moving' ? '#228B22' : '#A0522D';
        for (let i = 0; i < this.width; i += 20) {
            ctx.fillRect(this.x + i, this.y, 10, 5);
        }
        
        // Для прыгучих платформ добавляем специальный эффект
        if (this.type === 'bouncy') {
            ctx.fillStyle = '#C0C0C0';
            // Рисуем пружины
            for (let i = 0; i < 3; i++) {
                const springX = this.x + (i + 1) * (this.width / 4);
                ctx.fillRect(springX - 3, this.y - 5, 6, 5);
            }
        }
    }
}