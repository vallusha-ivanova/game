/**
 * Класс, содержащий данные всех уровней игры
 * Создан с использованием DeepSeek AI
 */
class Levels {
    /**
     * Возвращает данные указанного уровня
     */
    static getLevel(levelNumber) {
        switch(levelNumber) {
            case 1: return Levels.getLevel1();
            case 2: return Levels.getLevel2();
            case 3: return Levels.getLevel3();
            default: return Levels.getLevel1();
        }
    }

    /**
     * Возвращает общее количество уровней
     */
    static getTotalLevels() {
        return 3;
    }

    static getLevel1() {
        return {
            platforms: [
                { x: 0, y: 450, width: 800, height: 50, type: 'normal' },
                { x: 100, y: 350, width: 150, height: 20, type: 'normal' },
                { x: 300, y: 250, width: 150, height: 20, type: 'normal' },
                { x: 550, y: 350, width: 150, height: 20, type: 'normal' }
            ],
            coins: [
                { x: 150, y: 310 },
                { x: 350, y: 210 },
                { x: 600, y: 310 }
            ],
            enemies: [
                { x: 400, y: 400 }
            ],
            playerStart: { x: 50, y: 400 }
        };
    }

    static getLevel2() {
        return {
            platforms: [
                { x: 0, y: 450, width: 800, height: 50, type: 'normal' },
                { x: 50, y: 380, width: 120, height: 20, type: 'normal' },
                { x: 220, y: 320, width: 120, height: 20, type: 'normal' },
                { x: 400, y: 260, width: 120, height: 20, type: 'normal' },
                { x: 580, y: 320, width: 120, height: 20, type: 'normal' },
                { x: 730, y: 380, width: 120, height: 20, type: 'normal' },
                { x: 350, y: 400, width: 100, height: 20, type: 'moving' }
            ],
            coins: [
                { x: 100, y: 340 },
                { x: 280, y: 280 },
                { x: 460, y: 220 },
                { x: 640, y: 280 },
                { x: 780, y: 340 }
            ],
            enemies: [
                { x: 200, y: 400 },
                { x: 600, y: 400 }
            ],
            playerStart: { x: 50, y: 400 }
        };
    }

    static getLevel3() {
        return {
            platforms: [
                { x: 0, y: 450, width: 800, height: 50, type: 'normal' },
                { x: 50, y: 350, width: 100, height: 20, type: 'normal' },
                { x: 200, y: 280, width: 100, height: 20, type: 'normal' },
                { x: 350, y: 220, width: 100, height: 20, type: 'normal' },
                { x: 500, y: 280, width: 100, height: 20, type: 'normal' },
                { x: 650, y: 350, width: 100, height: 20, type: 'normal' },
                { x: 250, y: 400, width: 80, height: 20, type: 'moving' },
                { x: 470, y: 400, width: 80, height: 20, type: 'moving' }
            ],
            coins: [
                { x: 100, y: 310 },
                { x: 250, y: 240 },
                { x: 400, y: 180 },
                { x: 550, y: 240 },
                { x: 700, y: 310 }
            ],
            enemies: [
                { x: 150, y: 420 },
                { x: 400, y: 350 },
                { x: 650, y: 420 }
            ],
            playerStart: { x: 50, y: 400 }
        };
    }
}