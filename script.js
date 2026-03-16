const gameArea = document.querySelector('.gameArea');
const scoreDisplay = document.querySelector('.score');
const gameOverScreen = document.getElementById('gameOverScreen');
const pauseMenuScreen = document.getElementById('pauseMenuScreen');
const finalScoreDisplay = document.getElementById('finalScore');
const btnRestart = document.getElementById('btn-restart');
const btnPause = document.getElementById('btn-pause');
const btnResume = document.getElementById('btn-resume');
const btnRestartPause = document.getElementById('btn-restart-pause');
const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');
let roadLines = document.querySelectorAll('.road-line');

let player = {
    x: 130, // center (300 area width / 2) - (40 car width / 2)
    speed: 5,
    score: 0,
    isPlaying: false,
    isPaused: false
};

let enemies = [];
let gameLoopInterval;
let enemyInterval;

// Move left logic
function moveLeft() {
    if (player.isPlaying && !player.isPaused && player.x > 5) {
        player.x -= 20;
        updateCarPosition();
    }
}

// Move right logic
function moveRight() {
    if (player.isPlaying && !player.isPaused && player.x < (gameArea.offsetWidth - 45)) { // 40px car + 5px margin
        player.x += 20;
        updateCarPosition();
    }
}

// Button Events
btnLeft.addEventListener('mousedown', moveLeft);
btnLeft.addEventListener('touchstart', (e) => { e.preventDefault(); moveLeft(); });

btnRight.addEventListener('mousedown', moveRight);
btnRight.addEventListener('touchstart', (e) => { e.preventDefault(); moveRight(); });

// Keyboard Events
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') moveLeft();
    if (e.key === 'ArrowRight') moveRight();
});

// Update DOM element position
function updateCarPosition() {
    const car = document.querySelector('.car');
    if (car) {
        car.style.left = player.x + 'px';
    }
}

// Spawn Enemy Cars
function createEnemy() {
    if (!player.isPlaying || player.isPaused) return;
    
    let enemy = document.createElement('div');
    enemy.classList.add('enemy-car');
    
    // Random position within game area (0 to width - car width)
    let randomPosition = Math.floor(Math.random() * (gameArea.offsetWidth - 40));
    enemy.style.left = randomPosition + 'px';
    enemy.style.top = '-100px'; 
    
    gameArea.appendChild(enemy);
    enemies.push({ element: enemy, y: -100, x: randomPosition });
}

// Animate Road
function animateRoad() {
    roadLines.forEach((line) => {
        let top = parseInt(window.getComputedStyle(line).getPropertyValue('top'));
        if (top >= gameArea.offsetHeight) {
            top = -150;
        }
        line.style.top = (top + player.speed) + 'px';
    });
}

// Animate Enemies
function animateEnemies() {
    for (let i = 0; i < enemies.length; i++) {
        let enemyInfo = enemies[i];
        
        enemyInfo.y += player.speed + 1; // Enemies move slightly faster or relative to speed
        enemyInfo.element.style.top = enemyInfo.y + 'px';
        
        // Remove enemy if it goes off screen and update score
        if (enemyInfo.y > gameArea.offsetHeight) {
            enemyInfo.element.remove();
            enemies.splice(i, 1);
            i--; // Adjust index after removal
            player.score += 10;
            scoreDisplay.textContent = 'Score: ' + player.score;
            
            // Increase speed occasionally
            if (player.score % 50 === 0) {
                player.speed += 0.5;
            }
        } else {
            // Check collision
            checkCollision(enemyInfo);
        }
    }
}

// Collision Logic
function checkCollision(enemyInfo) {
    const car = document.querySelector('.car');
    if (!car) return;
    
    let playerRect = car.getBoundingClientRect();
    let enemyRect = enemyInfo.element.getBoundingClientRect();
    
    // Simple AABB Collision Detection
    if (!(playerRect.bottom < enemyRect.top || 
          playerRect.top > enemyRect.bottom || 
          playerRect.right < enemyRect.left || 
          playerRect.left > enemyRect.right)) {
        gameOver();
    }
}

// End Game
function gameOver() {
    player.isPlaying = false;
    clearInterval(gameLoopInterval);
    clearInterval(enemyInterval);
    
    // Show game over screen with final score
    finalScoreDisplay.textContent = 'Score: ' + player.score;
    gameOverScreen.classList.remove('hide');
}

// Restart button logic
function restartGame() {
    // Hide screens
    gameOverScreen.classList.add('hide');
    pauseMenuScreen.classList.add('hide');
    btnPause.style.display = 'block';
    
    // Remove existing enemies from DOM
    enemies.forEach(enemyInfo => {
        enemyInfo.element.remove();
    });
    enemies = []; // Clear enemies array
    
    // Reset car position
    player.x = 130;
    
    // Clear old intervals if they exist before starting a new game string
    clearInterval(gameLoopInterval);
    clearInterval(enemyInterval);
    
    // Start game
    startGame();
}

// Button Events for Screens
btnRestart.addEventListener('click', restartGame);
btnRestartPause.addEventListener('click', restartGame);

// Pause Button Event
btnPause.addEventListener('click', () => {
    if (player.isPlaying && !player.isPaused) {
        player.isPaused = true;
        pauseMenuScreen.classList.remove('hide');
        btnPause.style.display = 'none'; // Hide pause button while in menu
    }
});

// Resume Button Event
btnResume.addEventListener('click', () => {
    if (player.isPlaying && player.isPaused) {
        player.isPaused = false;
        pauseMenuScreen.classList.add('hide');
        btnPause.style.display = 'block'; // Show pause button again
    }
});

// Initialization and Game Loop
function startGame() {
    player.isPlaying = true;
    player.isPaused = false;
    player.score = 0;
    player.speed = 5;
    scoreDisplay.textContent = 'Score: 0';
    btnPause.style.display = 'block';
    updateCarPosition();
    
    gameLoopInterval = setInterval(() => {
        if (player.isPlaying && !player.isPaused) {
            animateRoad();
            animateEnemies();
        }
    }, 20); // approximately 50fps
    
    enemyInterval = setInterval(createEnemy, 2000); // one new enemy every 2 seconds
}

// Start immediately on load
startGame();
