/**
 * Класс монеты для сбора
 * Создан с использованием DeepSeek AI
 */
class Coin {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 20;
        this.color = '#FFD700';
        this.animationFrame = 0;
        this.collected = false;
    }
    
    update() {
        if (!this.collected) {
            this.animationFrame++;
        }
    }
    
    draw(ctx) {
        if (this.collected) return;
        
        // Анимация вращения
        const scale = 0.8 + Math.sin(this.animationFrame * 0.1) * 0.2;
        
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.scale(scale, scale);
        
        // Внешний круг монеты
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        
        // Внутренний круг
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 3, 0, Math.PI * 2);
        ctx.fillStyle = '#FFA500';
        ctx.fill();
        
        // Блик
        ctx.beginPath();
        ctx.arc(-this.width / 6, -this.height / 6, this.width / 8, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        
        // Буква "C" на монете (как на реальных монетах)
        ctx.fillStyle = '#8B7500';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('C', 0, 0);
        
        ctx.restore();
    }
}