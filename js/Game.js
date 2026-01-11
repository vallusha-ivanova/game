/**
 * Основной класс игры - управляет игровым циклом, состоянием и всеми объектами
 * Создан с использованием DeepSeek AI
 */
class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        
        // Включаем отладку
        window.DEBUG_MODE = true; // ВАЖНО: для отладки прыжка
        
        // Игровые объекты
        this.player = null;
        this.platforms = [];
        this.coins = [];
        this.enemies = [];
        
        // Состояние игры
        this.state = 'menu'; // menu, playing, paused, gameover, win
        this.score = 0;
        this.lives = 3;
        this.currentLevel = 1;
        this.timeElapsed = 0;
        
        // Управление
        this.inputHandler = new InputHandler();
        
        // Физические константы
        this.gravity = 0.5;
        this.friction = 0.8;
        
        // Системные переменные
        this.lastTime = 0;
        this.deltaTime = 0;
        this.gameLoopId = null;
        
        // Инициализация
        this.init();
    }
    
    init() {
        console.log('Инициализация игры... Включен режим отладки:', window.DEBUG_MODE);
        
        // Загрузка первого уровня
        this.loadLevel(this.currentLevel);
        
        // Настройка обработчиков событий
        this.setupEventListeners();
        
        // Обновление UI
        this.updateUI();
        
        // Старт игры
        this.start();
    }
    
    loadLevel(levelNumber) {
        console.log(`Загрузка уровня ${levelNumber}...`);
        
        // Очистка предыдущих объектов
        this.platforms = [];
        this.coins = [];
        this.enemies = [];
        
        // Получение данных уровня
        const levelData = Levels.getLevel(levelNumber);
        
        // Создание платформ
        levelData.platforms.forEach(platformData => {
            this.platforms.push(new Platform(
                platformData.x,
                platformData.y,
                platformData.width,
                platformData.height,
                platformData.type || 'normal'
            ));
        });
        
        // Создание монет
        if (levelData.coins) {
            levelData.coins.forEach(coinData => {
                this.coins.push(new Coin(coinData.x, coinData.y));
            });
        }
        
        // Создание врагов
        if (levelData.enemies) {
            levelData.enemies.forEach(enemyData => {
                this.enemies.push(new Enemy(enemyData.x, enemyData.y));
            });
        }
        
        // Создание игрока
        this.player = new Player(
            levelData.playerStart.x,
            levelData.playerStart.y
        );
        
        console.log(`Уровень ${levelNumber} загружен:`, {
            platforms: this.platforms.length,
            coins: this.coins.length,
            enemies: this.enemies.length,
            player: this.player
        });
    }
    
    setupEventListeners() {
        // Кнопки управления
        document.getElementById('startBtn').addEventListener('click', () => {
            this.start();
        });
        
        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.togglePause();
        });
        
        document.getElementById('restartBtn').addEventListener('click', () => {
            this.restartGame();
        });
        
        // Быстрые клавиши
        window.addEventListener('keydown', (e) => {
            if (e.key === 'p' || e.key === 'P') {
                this.togglePause();
            }
            if (e.key === 'r' || e.key === 'R') {
                this.restartGame();
            }
            if (e.key === 'd' || e.key === 'D') {
                // Переключение режима отладки
                window.DEBUG_MODE = !window.DEBUG_MODE;
                console.log('Режим отладки:', window.DEBUG_MODE ? 'ВКЛ' : 'ВЫКЛ');
            }
        });
    }
    
    start() {
        if (this.state === 'menu' || this.state === 'gameover' || this.state === 'win') {
            this.state = 'playing';
            document.getElementById('startBtn').innerHTML = '<i class="fas fa-play"></i> Старт';
            this.startGameLoop();
        }
    }
    
    togglePause() {
        if (this.state === 'playing') {
            this.state = 'paused';
            document.getElementById('pauseBtn').innerHTML = '<i class="fas fa-play"></i> Продолжить';
            cancelAnimationFrame(this.gameLoopId);
        } else if (this.state === 'paused') {
            this.state = 'playing';
            document.getElementById('pauseBtn').innerHTML = '<i class="fas fa-pause"></i> Пауза';
            this.startGameLoop();
        }
    }
    
    restartGame() {
        this.score = 0;
        this.lives = 3;
        this.currentLevel = 1;
        this.timeElapsed = 0;
        this.loadLevel(this.currentLevel);
        this.updateUI();
        
        if (this.state === 'gameover' || this.state === 'win' || this.state === 'paused') {
            this.state = 'playing';
            this.startGameLoop();
        }
    }
    
    startGameLoop() {
        this.lastTime = performance.now();
        
        const gameLoop = (currentTime) => {
            // Вычисление deltaTime для плавной анимации
            this.deltaTime = (currentTime - this.lastTime) / 16.67; // Нормализация к 60 FPS
            this.lastTime = currentTime;
            
            if (this.state === 'playing') {
                this.update();
                this.render();
                
                // Обновление времени
                this.timeElapsed += this.deltaTime / 60;
                document.getElementById('timeCounter').textContent = Math.floor(this.timeElapsed);
            }
            
            this.gameLoopId = requestAnimationFrame(gameLoop);
        };
        
        this.gameLoopId = requestAnimationFrame(gameLoop);
    }
    
    update() {
        // Обновление игрока
        this.player.update(this.inputHandler, this.deltaTime);
        
        // Обновление врагов
        this.enemies.forEach(enemy => {
            enemy.update();
        });
        
        // Обновление движущихся платформ
        this.platforms.forEach(platform => {
            if (platform.type === 'moving') {
                platform.update(this.deltaTime);
            }
        });
        
        // Обновление монет
        this.coins.forEach(coin => {
            coin.update(this.deltaTime);
        });
        
        // Проверка коллизий - ВАЖНО ДЛЯ ПРЫЖКА!
        this.checkCollisions();
        
        // Проверка условий игры
        this.checkGameConditions();
    }
    
    checkCollisions() {
        // Коллизии игрока с платформами - ОЧЕНЬ ВАЖНО ДЛЯ ПРЫЖКА!
        let playerOnGround = false;
        
        this.platforms.forEach(platform => {
            if (Collision.checkRectRect(this.player, platform)) {
                // Вычисляем сторону столкновения
                const playerBottom = this.player.y + this.player.height;
                const playerRight = this.player.x + this.player.width;
                const platformBottom = platform.y + platform.height;
                const platformRight = platform.x + platform.width;
                
                // Вычисляем глубину проникновения с каждой стороны
                const bottomCollision = platformBottom - this.player.y;
                const topCollision = playerBottom - platform.y;
                const leftCollision = playerRight - platform.x;
                const rightCollision = platformRight - this.player.x;
                
                // Находим минимальное проникновение
                const minCollision = Math.min(
                    bottomCollision, topCollision, leftCollision, rightCollision
                );
                
                // Обрабатываем столкновение в зависимости от стороны
                if (minCollision === topCollision) {
                    // Игрок приземлился СВЕРХУ на платформу - МОЖЕТ ПРЫГАТЬ!
                    this.player.y = platform.y - this.player.height;
                    this.player.velocityY = 0;
                    this.player.canJump = true; // ВАЖНО: разрешаем прыжок
                    playerOnGround = true;
                    
                    if (window.DEBUG_MODE) {
                        console.log('Приземлился на платформу! canJump = true');
                    }
                } else if (minCollision === bottomCollision) {
                    // Ударился головой СНИЗУ
                    this.player.y = platformBottom;
                    this.player.velocityY = 0;
                } else if (minCollision === leftCollision) {
                    // Столкновение СЛЕВА
                    this.player.x = platform.x - this.player.width;
                    this.player.velocityX = 0;
                } else if (minCollision === rightCollision) {
                    // Столкновение СПРАВА
                    this.player.x = platformRight;
                    this.player.velocityX = 0;
                }
            }
        });
        
        // Если игрок стоит на "земле" (нижней границе экрана)
        if (this.player.y + this.player.height >= this.height - 1) {
            this.player.y = this.height - this.player.height;
            this.player.velocityY = 0;
            this.player.canJump = true; // ВАЖНО: может прыгать
            playerOnGround = true;
            
            if (window.DEBUG_MODE) {
                console.log('Стоит на земле! canJump = true');
            }
        }
        
        // Если игрок не на земле, он не может прыгать
        if (!playerOnGround && this.player.y + this.player.height < this.height) {
            // Только если действительно в воздухе
            if (this.player.velocityY !== 0) {
                this.player.canJump = false;
            }
        }
        
        // Коллизии с монетами
        for (let i = this.coins.length - 1; i >= 0; i--) {
            const coin = this.coins[i];
            if (!coin.collected && Collision.checkRectRect(this.player, coin)) {
                coin.collected = true;
                this.score += 10;
                this.updateUI();
                
                if (window.DEBUG_MODE) {
                    console.log('Монета собрана! Новый счет:', this.score);
                }
            }
        }
        
        // Коллизии с врагами
        this.enemies.forEach(enemy => {
            if (enemy.isAlive && Collision.checkRectRect(this.player, enemy)) {
                // Игрок получает урон
                this.lives--;
                this.updateUI();
                this.player.takeDamage();
                
                // Отбрасывание игрока
                const direction = this.player.x < enemy.x ? -1 : 1;
                this.player.velocityX = direction * 8;
                this.player.velocityY = -8;
                this.player.canJump = false; // Не может прыгать после удара
                
                if (this.lives <= 0) {
                    this.gameOver();
                }
                
                if (window.DEBUG_MODE) {
                    console.log('Получен урон! Жизней осталось:', this.lives);
                }
            }
        });
        
        // Проверка падения в пропасть
        if (this.player.y > this.height + 100) {
            this.lives--;
            this.updateUI();
            
            // Сброс позиции игрока
            const levelData = Levels.getLevel(this.currentLevel);
            this.player.reset(levelData.playerStart.x, levelData.playerStart.y);
            
            if (this.lives <= 0) {
                this.gameOver();
            }
            
            if (window.DEBUG_MODE) {
                console.log('Упал в пропасть! Жизней осталось:', this.lives);
            }
        }
    }
    
    checkGameConditions() {
        // Условие победы - все монеты собраны
        const remainingCoins = this.coins.filter(coin => !coin.collected).length;
        
        if (remainingCoins === 0 && this.coins.length > 0) {
            this.levelComplete();
        }
    }
    
    levelComplete() {
        // Бонусные очки за время
        const timeBonus = Math.max(100, 500 - Math.floor(this.timeElapsed) * 10);
        this.score += timeBonus;
        
        // Переход на следующий уровень
        this.currentLevel++;
        
        if (this.currentLevel > Levels.getTotalLevels()) {
            this.winGame();
        } else {
            // Задержка перед загрузкой следующего уровня
            setTimeout(() => {
                this.loadLevel(this.currentLevel);
                this.updateUI();
                this.timeElapsed = 0;
            }, 1000);
        }
    }
    
    gameOver() {
        this.state = 'gameover';
        cancelAnimationFrame(this.gameLoopId);
        
        // Сохранение рекорда
        this.saveHighScore();
        
        // Показать сообщение о Game Over
        setTimeout(() => {
            alert(`Игра окончена! Ваш счет: ${this.score}\nНажмите "Рестарт" для новой игры.`);
        }, 100);
    }
    
    winGame() {
        this.state = 'win';
        cancelAnimationFrame(this.gameLoopId);
        
        // Сохранение рекорда
        this.saveHighScore();
        
        // Показать сообщение о победе
        setTimeout(() => {
            alert(`Поздравляем! Вы прошли все уровни!\nИтоговый счет: ${this.score}`);
        }, 100);
    }
    
    saveHighScore() {
        const highScores = JSON.parse(localStorage.getItem('jumperHighScores') || '[]');
        highScores.push({
            score: this.score,
            level: this.currentLevel,
            time: Math.floor(this.timeElapsed),
            date: new Date().toLocaleDateString()
        });
        
        // Сортировка по очкам (топ-10)
        highScores.sort((a, b) => b.score - a.score);
        const topScores = highScores.slice(0, 10);
        
        localStorage.setItem('jumperHighScores', JSON.stringify(topScores));
    }
    
    updateUI() {
        document.getElementById('coinCounter').textContent = this.score;
        document.getElementById('livesCounter').textContent = this.lives;
        document.getElementById('levelCounter').textContent = this.currentLevel;
        
        // Обновление текста кнопки Старт
        if (this.state === 'gameover') {
            document.getElementById('startBtn').innerHTML = '<i class="fas fa-play"></i> Новая игра';
        }
    }
    
    render() {
        // Очистка canvas
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Отрисовка фона
        this.drawBackground();
        
        // Отрисовка платформ
        this.platforms.forEach(platform => {
            platform.draw(this.ctx);
        });
        
        // Отрисовка монет
        this.coins.forEach(coin => {
            coin.draw(this.ctx);
        });
        
        // Отрисовка врагов
        this.enemies.forEach(enemy => {
            if (enemy.isAlive) {
                enemy.draw(this.ctx);
            }
        });
        
        // Отрисовка игрока
        this.player.draw(this.ctx);
        
        // Отрисовка UI поверх игры
        this.drawUI();
        
        // Отрисовка состояния игры
        if (this.state === 'paused') {
            this.drawPauseScreen();
        } else if (this.state === 'gameover') {
            this.drawGameOverScreen();
        } else if (this.state === 'win') {
            this.drawWinScreen();
        }
    }
    
    drawBackground() {
        // Градиентный фон
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#0f0c29');
        gradient.addColorStop(0.5, '#302b63');
        gradient.addColorStop(1, '#24243e');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Звезды на фоне
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        for (let i = 0; i < 50; i++) {
            const x = (i * 17) % this.width;
            const y = (i * 23) % this.height;
            const size = Math.random() * 2 + 1;
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, size, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
    
    drawUI() {
        // Отображение очков в углу экрана
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(10, 10, 200, 80);
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '16px Arial';
        this.ctx.fillText(`Очки: ${this.score}`, 20, 30);
        
        // Оставшиеся монеты
        const remainingCoins = this.coins.filter(coin => !coin.collected).length;
        this.ctx.fillText(`Монеты: ${remainingCoins}`, 20, 50);
        this.ctx.fillText(`Жизни: ${this.lives}`, 20, 70);
        
        // Режим отладки (если включен)
        if (window.DEBUG_MODE) {
            this.ctx.fillStyle = '#ff0000';
            this.ctx.fillText('РЕЖИМ ОТЛАДКИ ВКЛ', this.width - 150, 30);
            this.ctx.fillStyle = '#00ff00';
            this.ctx.fillText(`canJump: ${this.player.canJump}`, this.width - 150, 50);
            this.ctx.fillText(`vy: ${this.player.velocityY.toFixed(1)}`, this.width - 150, 70);
        }
    }
    
    drawPauseScreen() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 40px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('ПАУЗА', this.width / 2, this.height / 2 - 30);
        
        this.ctx.font = '20px Arial';
        this.ctx.fillText('Нажмите P или кнопку "Продолжить"', this.width / 2, this.height / 2 + 30);
        this.ctx.textAlign = 'left';
    }
    
    drawGameOverScreen() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.ctx.fillStyle = '#ff0000';
        this.ctx.font = 'bold 40px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('ИГРА ОКОНЧЕНА', this.width / 2, this.height / 2 - 50);
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '30px Arial';
        this.ctx.fillText(`Счет: ${this.score}`, this.width / 2, this.height / 2);
        
        this.ctx.font = '20px Arial';
        this.ctx.fillText('Нажмите "Рестарт" для новой игры', this.width / 2, this.height / 2 + 50);
        this.ctx.textAlign = 'left';
    }
    
    drawWinScreen() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.ctx.fillStyle = '#00ff00';
        this.ctx.font = 'bold 40px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('ПОБЕДА!', this.width / 2, this.height / 2 - 50);
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '30px Arial';
        this.ctx.fillText(`Итоговый счет: ${this.score}`, this.width / 2, this.height / 2);
        
        this.ctx.font = '20px Arial';
        this.ctx.fillText('Вы прошли все уровни!', this.width / 2, this.height / 2 + 50);
        this.ctx.textAlign = 'left';
    }
}