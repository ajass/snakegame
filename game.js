/**
 * Snake Game - Pure Functional Implementation
 * Following essential patterns: modular, functional, maintainable
 */

// Game Configuration
const CONFIG = {
    GRID_SIZE: 20,
    CELL_SIZE: 20,
    INITIAL_SPEED: 150,
    SPEED_INCREMENT: 5,
    POINTS_PER_FOOD: 10,
    COLORS: {
        SNAKE: '#48bb78',
        SNAKE_HEAD: '#38a169',
        FOOD: '#fc5c7d',
        GRID: '#2d3748',
        BACKGROUND: '#1a202c'
    }
};

// Game State Management
class GameState {
    constructor() {
        this.reset();
    }
    
    reset() {
        this.snake = [{x: 10, y: 10}];
        this.direction = {x: 1, y: 0};
        this.food = this.generateFood();
        this.score = 0;
        this.gameOver = false;
        this.paused = false;
        this.speed = CONFIG.INITIAL_SPEED;
    }
    
    generateFood() {
        let food;
        do {
            food = {
                x: Math.floor(Math.random() * CONFIG.GRID_SIZE),
                y: Math.floor(Math.random() * CONFIG.GRID_SIZE)
            };
        } while (this.snake.some(segment => segment.x === food.x && segment.y === food.y));
        return food;
    }
    
    moveSnake() {
        if (this.gameOver || this.paused) return this;
        
        const head = this.snake[0];
        const newHead = {
            x: head.x + this.direction.x,
            y: head.y + this.direction.y
        };
        
        // Check wall collision
        if (newHead.x < 0 || newHead.x >= CONFIG.GRID_SIZE || 
            newHead.y < 0 || newHead.y >= CONFIG.GRID_SIZE) {
            return this.setGameOver();
        }
        
        // Check self collision
        if (this.snake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
            return this.setGameOver();
        }
        
        const newSnake = [newHead, ...this.snake];
        let newScore = this.score;
        let newFood = this.food;
        let newSpeed = this.speed;
        
        // Check food collision
        if (newHead.x === this.food.x && newHead.y === this.food.y) {
            newScore += CONFIG.POINTS_PER_FOOD;
            newFood = this.generateFood.call({...this, snake: newSnake});
            newSpeed = Math.max(50, newSpeed - CONFIG.SPEED_INCREMENT);
        } else {
            newSnake.pop();
        }
        
        return {
            ...this,
            snake: newSnake,
            score: newScore,
            food: newFood,
            speed: newSpeed
        };
    }
    
    setGameOver() {
        return {...this, gameOver: true};
    }
    
    setDirection(newDirection) {
        // Prevent reverse direction
        if (this.direction.x === -newDirection.x && this.direction.y === -newDirection.y) {
            return this;
        }
        return {...this, direction: newDirection};
    }
    
    togglePause() {
        if (this.gameOver) return this;
        return {...this, paused: !this.paused};
    }
}

// Pure Rendering Functions
const Renderer = {
    clearCanvas: (ctx) => {
        ctx.fillStyle = CONFIG.COLORS.BACKGROUND;
        ctx.fillRect(0, 0, CONFIG.GRID_SIZE * CONFIG.CELL_SIZE, CONFIG.GRID_SIZE * CONFIG.CELL_SIZE);
    },
    
    drawGrid: (ctx) => {
        ctx.strokeStyle = CONFIG.COLORS.GRID;
        ctx.lineWidth = 0.5;
        
        for (let i = 0; i <= CONFIG.GRID_SIZE; i++) {
            ctx.beginPath();
            ctx.moveTo(i * CONFIG.CELL_SIZE, 0);
            ctx.lineTo(i * CONFIG.CELL_SIZE, CONFIG.GRID_SIZE * CONFIG.CELL_SIZE);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(0, i * CONFIG.CELL_SIZE);
            ctx.lineTo(CONFIG.GRID_SIZE * CONFIG.CELL_SIZE, i * CONFIG.CELL_SIZE);
            ctx.stroke();
        }
    },
    
    drawSnake: (ctx, snake) => {
        snake.forEach((segment, index) => {
            ctx.fillStyle = index === 0 ? CONFIG.COLORS.SNAKE_HEAD : CONFIG.COLORS.SNAKE;
            ctx.fillRect(
                segment.x * CONFIG.CELL_SIZE + 1,
                segment.y * CONFIG.CELL_SIZE + 1,
                CONFIG.CELL_SIZE - 2,
                CONFIG.CELL_SIZE - 2
            );
        });
    },
    
    drawFood: (ctx, food) => {
        ctx.fillStyle = CONFIG.COLORS.FOOD;
        ctx.beginPath();
        ctx.arc(
            food.x * CONFIG.CELL_SIZE + CONFIG.CELL_SIZE / 2,
            food.y * CONFIG.CELL_SIZE + CONFIG.CELL_SIZE / 2,
            CONFIG.CELL_SIZE / 2 - 2,
            0,
            Math.PI * 2
        );
        ctx.fill();
    },
    
    render: (ctx, gameState) => {
        Renderer.clearCanvas(ctx);
        Renderer.drawGrid(ctx);
        Renderer.drawSnake(ctx, gameState.snake);
        Renderer.drawFood(ctx, gameState.food);
    }
};

// Input Handler
const InputHandler = {
    setupEventListeners: (gameState, setGameState) => {
        const handleKeyPress = (event) => {
            if (gameState.gameOver) return;
            
            const keyMap = {
                'ArrowUp': {x: 0, y: -1},
                'ArrowDown': {x: 0, y: 1},
                'ArrowLeft': {x: -1, y: 0},
                'ArrowRight': {x: 1, y: 0},
                'w': {x: 0, y: -1},
                'W': {x: 0, y: -1},
                's': {x: 0, y: 1},
                'S': {x: 0, y: 1},
                'a': {x: -1, y: 0},
                'A': {x: -1, y: 0},
                'd': {x: 1, y: 0},
                'D': {x: 1, y: 0},
                ' ': () => setGameState(gameState.togglePause())
            };
            
            const direction = keyMap[event.key];
            if (direction) {
                event.preventDefault();
                if (typeof direction === 'function') {
                    direction();
                } else {
                    setGameState(gameState.setDirection(direction));
                }
            }
        };
        
        document.addEventListener('keydown', handleKeyPress);
        return () => document.removeEventListener('keydown', handleKeyPress);
    }
};

// UI Controller
const UIController = {
    updateScore: (score) => {
        document.getElementById('score').textContent = score;
    },
    
    updateHighScore: (highScore) => {
        document.getElementById('high-score').textContent = highScore;
    },
    
    updateStatus: (status, className = '') => {
        const statusElement = document.getElementById('game-status');
        statusElement.textContent = status;
        statusElement.className = 'game-status ' + className;
    },
    
    updateButtonStates: (gameState) => {
        const startBtn = document.getElementById('start-btn');
        const pauseBtn = document.getElementById('pause-btn');
        const resetBtn = document.getElementById('reset-btn');
        
        startBtn.disabled = !gameState.gameOver && !gameState.paused;
        pauseBtn.disabled = gameState.gameOver;
        resetBtn.disabled = false;
        
        pauseBtn.textContent = gameState.paused ? 'Resume' : 'Pause';
    },
    
    getHighScore: () => {
        return parseInt(localStorage.getItem('snake-high-score') || '0');
    },
    
    setHighScore: (score) => {
        localStorage.setItem('snake-high-score', score.toString());
    }
};

// Main Game Controller
class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        if (!this.canvas) {
            throw new Error('Game canvas not found');
        }
        
        this.ctx = this.canvas.getContext('2d');
        if (!this.ctx) {
            throw new Error('Could not get canvas context');
        }
        
        this.gameState = new GameState();
        this.gameLoop = null;
        this.cleanup = null;
        
        this.initializeGame();
    }
    
    initializeGame() {
        // Load high score
        const highScore = UIController.getHighScore();
        UIController.updateHighScore(highScore);
        
        // Setup input handlers
        this.cleanup = InputHandler.setupEventListeners(
            this.gameState,
            (newState) => this.setGameState(newState)
        );
        
        // Setup button handlers
        this.setupButtonHandlers();
        
        // Initial render
        Renderer.render(this.ctx, this.gameState);
        UIController.updateStatus('Press "Start Game" to begin');
        UIController.updateButtonStates(this.gameState);
    }
    
    setupButtonHandlers() {
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('pause-btn').addEventListener('click', () => this.togglePause());
        document.getElementById('reset-btn').addEventListener('click', () => this.resetGame());
    }
    
    setGameState(newState) {
        this.gameState = newState;
        this.updateUI();
    }
    
    updateUI() {
        UIController.updateScore(this.gameState.score);
        UIController.updateButtonStates(this.gameState);
        
        if (this.gameState.gameOver) {
            UIController.updateStatus(`Game Over! Final Score: ${this.gameState.score}`, 'game-over');
            this.updateHighScore();
        } else if (this.gameState.paused) {
            UIController.updateStatus('Game Paused - Press Space or Resume to continue', 'game-paused');
        } else {
            UIController.updateStatus('Playing - Use arrow keys or WASD to move', 'game-playing');
        }
    }
    
    updateHighScore() {
        const currentHigh = UIController.getHighScore();
        if (this.gameState.score > currentHigh) {
            UIController.setHighScore(this.gameState.score);
            UIController.updateHighScore(this.gameState.score);
        }
    }
    
    startGame() {
        if (this.gameState.gameOver) {
            this.resetGame();
        }
        
        this.setGameState({...this.gameState, paused: false});
        this.runGameLoop();
    }
    
    togglePause() {
        this.setGameState(this.gameState.togglePause());
        if (!this.gameState.paused && !this.gameState.gameOver) {
            this.runGameLoop();
        }
    }
    
    resetGame() {
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
            this.gameLoop = null;
        }
        
        const newState = new GameState();
        this.setGameState(newState);
        Renderer.render(this.ctx, this.gameState);
        UIController.updateStatus('Press "Start Game" to begin');
    }
    
    runGameLoop() {
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
        }
        
        const gameStep = () => {
            if (this.gameState.gameOver || this.gameState.paused) {
                clearInterval(this.gameLoop);
                this.gameLoop = null;
                return;
            }
            
            const newState = this.gameState.moveSnake();
            this.setGameState(newState);
            Renderer.render(this.ctx, this.gameState);
            
            // Update interval if speed changed
            if (newState.speed !== this.gameState.speed) {
                clearInterval(this.gameLoop);
                this.gameLoop = setInterval(gameStep, newState.speed);
            }
        };
        
        this.gameLoop = setInterval(gameStep, this.gameState.speed);
    }
    
    destroy() {
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
        }
        if (this.cleanup) {
            this.cleanup();
        }
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const game = new SnakeGame();
    
    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        game.destroy();
    });
});