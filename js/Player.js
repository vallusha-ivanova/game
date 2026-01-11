/**
 * Класс игрока с плавной физикой движения
 * Создан с использованием DeepSeek AI
 */
class Player {
    constructor(x, y) {
        // Позиция и размеры
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 50;
        
        // Физические свойства
        this.velocityX = 0;
        this.velocityY = 0;
        
        // Параметры движения
        this.maxSpeed = 5;           // Максимальная скорость
        this.acceleration = 0.3;     // Ускорение при движении
        this.deceleration = 0.2;     // Замедление при отпускании
        this.airControl = 0.15;      // Контроль в воздухе (меньше чем на земле)
        this.jumpForce = -12;        // Сила прыжка
        this.gravity = 0.5;          // Гравитация
        
        // Состояние
        this.canJump = true;         // ВАЖНО: изначально может прыгать если стоит на земле
        this.isAlive = true;
        this.color = '#3498db';
        this.invincible = false;
        this.invincibleTimer = 0;
        this.facingRight = true;     // Направление взгляда
        
        // Анимация
        this.animationState = 'idle';
        this.walkCycle = 0;
        
        // Для плавного движения
        this.targetVelocityX = 0;
        
        // Для телепортации через края
        this.gameWidth = 800; // Ширина canvas из index.html
        
        console.log('Игрок создан в позиции:', x, y, 'canJump:', this.canJump);
    }
    
    update(inputHandler, deltaTime = 1) {
        // Получаем ввод
        const direction = inputHandler.getHorizontalDirection();
        const isJumpPressed = inputHandler.isJumpPressed();
        
        // ВАЖНО: Отладочный вывод при попытке прыжка
        if (isJumpPressed) {
            console.log('Прыжок нажат! canJump:', this.canJump, 'На земле:', this.isOnGround());
        }
        
        // ОБНОВЛЕНИЕ ГОРИЗОНТАЛЬНОГО ДВИЖЕНИЯ (ПЛАВНОЕ)
        if (direction !== 0) {
            // Плавное ускорение
            this.targetVelocityX = direction * this.maxSpeed;
            
            // Меньший контроль в воздухе
            const controlFactor = this.canJump ? 1 : this.airControl;
            this.velocityX += (this.targetVelocityX - this.velocityX) * this.acceleration * controlFactor;
            
            // Обновляем направление взгляда
            if (direction > 0) this.facingRight = true;
            if (direction < 0) this.facingRight = false;
            
            this.animationState = 'running';
            this.walkCycle += Math.abs(this.velocityX) * 0.1;
        } else {
            // Плавное торможение
            this.targetVelocityX = 0;
            this.velocityX *= (1 - this.deceleration);
            
            // Если скорость очень маленькая, обнуляем
            if (Math.abs(this.velocityX) < 0.1) {
                this.velocityX = 0;
                this.animationState = 'idle';
            }
        }
        
        // ПРЫЖОК - ИСПРАВЛЕННАЯ ВЕРСИЯ
        if (isJumpPressed && this.canJump) {
            console.log('СОВЕРШАЕМ ПРЫЖОК! Сила:', this.jumpForce);
            this.velocityY = this.jumpForce;
            this.canJump = false; // Не может прыгать снова, пока не приземлится
            this.animationState = 'jumping';
        }
        
        // ПРИМЕНЕНИЕ ГРАВИТАЦИИ
        this.velocityY += this.gravity;
        
        // ОБНОВЛЕНИЕ ПОЗИЦИИ
        this.x += this.velocityX;
        this.y += this.velocityY;
        
        // ТЕЛЕПОРАЦИЯ ЧЕРЕЗ КРАЯ ЭКРАНА
        if (this.x + this.width < 0) {
            // Вышел за левую границу - появляется справа
            this.x = this.gameWidth;
            if (window.DEBUG_MODE) {
                console.log('Телепортация: левый край → правый край');
            }
        } else if (this.x > this.gameWidth) {
            // Вышел за правую границу - появляется слева
            this.x = -this.width;
            if (window.DEBUG_MODE) {
                console.log('Телепортация: правый край → левый край');
            }
        }
        
        // ОГРАНИЧЕНИЕ СКОРОСТИ
        this.velocityX = Math.max(-this.maxSpeed * 1.5, Math.min(this.maxSpeed * 1.5, this.velocityX));
        this.velocityY = Math.max(-20, Math.min(20, this.velocityY));
        
        // ОБНОВЛЕНИЕ АНИМАЦИЙ
        if (!this.canJump && this.velocityY > 0) {
            this.animationState = 'falling';
        }
        
        // НЕВИДИМОСТЬ ПОСЛЕ ПОЛУЧЕНИЯ УРОНА
        if (this.invincible) {
            this.invincibleTimer -= 1;
            if (this.invincibleTimer <= 0) {
                this.invincible = false;
            }
        }
        
        // Отладочная информация
        if (window.DEBUG_MODE) {
            console.log('Player:', {
                x: Math.floor(this.x), 
                y: Math.floor(this.y),
                vx: this.velocityX.toFixed(2),
                vy: this.velocityY.toFixed(2),
                canJump: this.canJump,
                state: this.animationState
            });
        }
    }
    
    // Проверка, стоит ли игрок на земле (для отладки)
    isOnGround() {
        return this.canJump && this.velocityY === 0;
    }
    
    takeDamage() {
        if (!this.invincible) {
            this.invincible = true;
            this.invincibleTimer = 60; // 1 секунда при 60 FPS
            this.color = '#ff0000';
            
            // Отскок при получении урона
            this.velocityY = -8;
            
            // Возвращаем обычный цвет через 0.5 секунды
            setTimeout(() => {
                if (this.isAlive) this.color = '#3498db';
            }, 500);
        }
    }
    
    reset(x, y) {
        this.x = x;
        this.y = y;
        this.velocityX = 0;
        this.velocityY = 0;
        this.targetVelocityX = 0;
        this.canJump = true; // При сбросе может прыгать
        this.isAlive = true;
        this.color = '#3498db';
        this.invincible = false;
        this.invincibleTimer = 0;
        this.animationState = 'idle';
        this.facingRight = true;
        
        // Убедимся, что позиция в пределах экрана после сброса
        if (this.x < 0) {
            this.x = 0;
        } else if (this.x + this.width > this.gameWidth) {
            this.x = this.gameWidth - this.width;
        }
        
        console.log('Игрок сброшен в:', x, y);
    }
    
    draw(ctx) {
        ctx.save();
        
        // Мерцание при невидимости
        if (this.invincible && Math.floor(Date.now() / 100) % 2 === 0) {
            ctx.globalAlpha = 0.7;
        }
        
        // Анимация прыжка/падения
        let scaleY = 1;
        let offsetY = 0;
        
        if (this.animationState === 'jumping' && this.velocityY < -5) {
            scaleY = 0.9;
            offsetY = this.height * 0.05;
        } else if (this.animationState === 'falling' && this.velocityY > 5) {
            scaleY = 1.1;
            offsetY = -this.height * 0.05;
        }
        
        // Тело игрока
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y + offsetY, this.width, this.height * scaleY);
        
        // Глаза
        ctx.fillStyle = '#ffffff';
        const eyeOffset = this.animationState === 'running' ? Math.sin(this.walkCycle * 5) * 2 : 0;
        const leftEyeX = this.facingRight ? this.x + 5 : this.x + this.width - 13;
        const rightEyeX = this.facingRight ? this.x + 17 : this.x + this.width - 25;
        
        ctx.fillRect(leftEyeX + eyeOffset, this.y + 10 + offsetY, 8, 8);
        ctx.fillRect(rightEyeX + eyeOffset, this.y + 10 + offsetY, 8, 8);
        
        // Зрачки
        ctx.fillStyle = '#000000';
        const pupilOffset = this.facingRight ? 2 : -2;
        ctx.fillRect(leftEyeX + 2 + eyeOffset + pupilOffset, this.y + 12 + offsetY, 4, 4);
        ctx.fillRect(rightEyeX + 2 + eyeOffset + pupilOffset, this.y + 12 + offsetY, 4, 4);
        
        // Рот (улыбка или о ужас)
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        const mouthX = this.x + this.width / 2;
        const mouthY = this.y + 30 + offsetY;
        
        if (this.animationState === 'jumping') {
            // Широкая улыбка в прыжке
            ctx.arc(mouthX, mouthY, 10, 0.1, Math.PI - 0.1);
        } else if (this.animationState === 'falling') {
            // О ужас при падении
            ctx.arc(mouthX, mouthY, 10, Math.PI + 0.1, Math.PI * 2 - 0.1);
        } else {
            // Обычная улыбка
            ctx.arc(mouthX, mouthY, 8, 0.2, Math.PI - 0.2);
        }
        ctx.stroke();
        
        ctx.restore();
        
        // Отладочная информация
        if (window.DEBUG_MODE) {
            ctx.fillStyle = '#ffffff';
            ctx.font = '12px Arial';
            ctx.fillText(`canJump: ${this.canJump}`, this.x, this.y - 30);
            ctx.fillText(`state: ${this.animationState}`, this.x, this.y - 45);
            ctx.fillText(`vy: ${this.velocityY.toFixed(1)}`, this.x, this.y - 60);
            
            // Вектор скорости
            ctx.strokeStyle = '#00ff00';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(this.x + this.width / 2, this.y + this.height / 2);
            ctx.lineTo(
                this.x + this.width / 2 + this.velocityX * 3,
                this.y + this.height / 2 + this.velocityY
            );
            ctx.stroke();
        }
    }
}