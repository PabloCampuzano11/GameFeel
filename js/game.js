import { Character } from './character.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const player = new Character({
    name: 'Mimao',
    maxHp: 100,
    baseX: 400,
    baseY: 550,
    width: 180,
    height: 400,
    spriteSrc: './assets/mimao.png',
    isPlayer: true
});

let lastTime = 0;
let attackTimer = 0;
let damageTimer = 0;

function update(dt) {
    player.update(dt);

    attackTimer += dt;
    damageTimer += dt;

    // Ataque automático cada 5 segundos
    if (attackTimer >= 5) {
        player.startAttackAnimation();
        attackTimer = 0;
    }

    // Daño automático cada 10 segundos
    if (damageTimer >= 10) {
        player.takeDamage(10);
        damageTimer = 0;
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Suelo
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(0, 500, 800, 100);

    player.draw(ctx);
}

function gameLoop(timestamp) {
    const dt = lastTime === 0
        ? 0
        : Math.min((timestamp - lastTime) / 1000, 0.05);

    lastTime = timestamp;

    update(dt);
    draw();

    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);

