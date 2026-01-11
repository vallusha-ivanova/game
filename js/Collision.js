/**
 * Система обнаружения и обработки коллизий
 * Создана с использованием DeepSeek AI
 */
class Collision {
    /**
     * Проверка столкновения двух прямоугольников
     */
    static checkRectRect(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    /**
     * Определение стороны столкновения и разрешение коллизии
     */
    static resolvePlatformCollision(player, platform) {
        // Вычисляем глубину проникновения с каждой стороны
        const playerBottom = player.y + player.height;
        const playerRight = player.x + player.width;
        const platformBottom = platform.y + platform.height;
        const platformRight = platform.x + platform.width;
        
        const bottomCollision = platformBottom - player.y;
        const topCollision = playerBottom - platform.y;
        const leftCollision = playerRight - platform.x;
        const rightCollision = platformRight - player.x;
        
        // Находим минимальное проникновение
        const minCollision = Math.min(
            bottomCollision, topCollision, leftCollision, rightCollision
        );
        
        // Определяем сторону столкновения и корректируем позицию
        if (minCollision === topCollision) {
            // Столкновение сверху (игрок приземлился на платформу)
            player.y = platform.y - player.height;
            return 'top';
        } else if (minCollision === bottomCollision) {
            // Столкновение снизу (игрок ударился головой)
            player.y = platformBottom;
            return 'bottom';
        } else if (minCollision === leftCollision) {
            // Столкновение слева
            player.x = platform.x - player.width;
            return 'left';
        } else {
            // Столкновение справа
            player.x = platformRight;
            return 'right';
        }
    }
    
    /**
     * Проверка коллизии круга с прямоугольником (для монет)
     */
    static checkCircleRect(circle, rect) {
        // Находим ближайшую точку на прямоугольнике к центру круга
        const closestX = Math.max(rect.x, Math.min(circle.x + circle.width / 2, rect.x + rect.width));
        const closestY = Math.max(rect.y, Math.min(circle.y + circle.height / 2, rect.y + rect.height));
        
        // Вычисляем расстояние от центра круга до этой точки
        const distanceX = (circle.x + circle.width / 2) - closestX;
        const distanceY = (circle.y + circle.height / 2) - closestY;
        const distanceSquared = distanceX * distanceX + distanceY * distanceY;
        
        // Проверяем, меньше ли расстояние радиуса круга
        return distanceSquared < (circle.width / 2) * (circle.width / 2);
    }
}