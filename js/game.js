
import { Character } from './character.js';
import { SoundFX } from './SoundFX.js';
import { FeedbackManager } from './FeedbackManager.js';
import { BattleEngine } from './BattleEngine.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const attackButton = document.getElementById('attackButton');
const turnLabel = document.getElementById('turnLabel');

const player = new Character({
    name: 'Mimao',
    maxHp: 100,
    baseX: 250,
    baseY: 550,
    width: 180,
    height: 400,
    spriteSrc: './assets/mimao.png',
    isPlayer: true
});

const enemy = new Character({
    name: 'Enemy',
    maxHp: 100,
    baseX: 600,
    baseY: 550,
    width: 320,
    height: 400,
    spriteSrc: './assets/peibol.png',
    isPlayer: false
});

const soundFX = new SoundFX();
const feedback = new FeedbackManager(ctx, canvas);
const battle = new BattleEngine();

let lastTime = 0;
let audioReady = false;

// -------------------------
// AUDIO
// -------------------------

function unlockAudio() {
    if (!audioReady) {
        soundFX.init();
        audioReady = true;
    }
}

window.addEventListener('keydown', unlockAudio);
canvas.addEventListener('pointerdown', unlockAudio);

// -------------------------
// ATAQUE DE MIMAO
// -------------------------

attackButton.addEventListener('click', () => {
    if (battle.state !== 'PLAYER_TURN') return;
    if (player.currentHp <= 0 || enemy.currentHp <= 0) return;

    unlockAudio();

    battle.attack();
    player.startAttackAnimation();

    // Daño al enemigo
    enemy.takeDamage(10);

    // Número de daño flotante
    feedback.spawnDamageNumber(
        enemy.x,
        enemy.y - enemy.height * 0.6,
        10,
        '#ffff00'
    );

    // Efectos de impacto
    feedback.spawnImpactSparks(
        enemy.x,
        enemy.y - enemy.height * 0.6,
        '#00eaff'
    );

    soundFX.playAttack();

    feedback.startScreenShake(10, 0.2);
    feedback.startScreenFlash('255, 255, 255', 0.08);
});

// -------------------------
// UPDATE
// -------------------------

function update(dt) {
    player.update(dt);
    enemy.update(dt);

    // Actualizar partículas, flash, shake y números de daño
    feedback.update(dt);

    // Interpolación Lerp de las barras de vida
    player.displayedHp +=
        (player.currentHp - player.displayedHp) *
        Math.min(1, dt * 6);

    enemy.displayedHp +=
        (enemy.currentHp - enemy.displayedHp) *
        Math.min(1, dt * 6);

    const previousState = battle.state;

    battle.update(dt);

    // Cuando empieza el turno enemigo
    if (
        previousState !== 'ENEMY_TURN' &&
        battle.state === 'ENEMY_TURN'
    ) {
        enemy.startAttackAnimation();

        // Daño a Mimao
        player.takeDamage(10);

        // Número de daño flotante
        feedback.spawnDamageNumber(
            player.x,
            player.y - player.height * 0.6,
            10,
            '#ff5555'
        );

        // Efectos de impacto sobre Mimao
        feedback.spawnImpactSparks(
            player.x,
            player.y - player.height * 0.6,
            '#ff5555'
        );

        if (audioReady) {
            soundFX.playHit();
        }

        feedback.startScreenShake(12, 0.25);
        feedback.startScreenFlash('255, 255, 255', 0.08);
    }

    // Texto y botón según el estado del combate
    if (battle.state === 'PLAYER_TURN') {
        turnLabel.textContent = 'TURNO DE MIMAO';
        attackButton.disabled = false;
        attackButton.textContent = 'ATACAR';
    } else if (battle.state === 'ATTACKING') {
        turnLabel.textContent = 'MIMAO ATACANDO...';
        attackButton.disabled = true;
    } else if (battle.state === 'ENEMY_TURN') {
        turnLabel.textContent = 'TURNO ENEMIGO';
        attackButton.disabled = true;
    }

    // Victoria
    if (enemy.currentHp <= 0) {
        battle.finishBattle();
        turnLabel.textContent = '¡VICTORIA!';
        attackButton.disabled = true;
    }

    // Derrota
    if (player.currentHp <= 0) {
        battle.finishBattle();
        turnLabel.textContent = 'DERROTA';
        attackButton.disabled = true;
    }
}

// -------------------------
// BARRAS DE VIDA
// -------------------------

function drawHealthBar(
    x,
    y,
    name,
    currentHp,
    displayedHp
) {
    const width = 220;
    const height = 20;

    // Fondo
    ctx.fillStyle = '#222';
    ctx.fillRect(x, y, width, height);

    // Barra interpolada
    ctx.fillStyle = '#e74c3c';

    ctx.fillRect(
        x,
        y,
        width * Math.max(0, displayedHp / 100),
        height
    );

    // Borde
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, height);

    // Texto
    ctx.fillStyle = '#fff';
    ctx.font = '18px Arial';
    ctx.textAlign = 'left';

    ctx.fillText(
        `${name}: ${Math.ceil(currentHp)} HP`,
        x,
        y - 8
    );
}

// -------------------------
// DRAW
// -------------------------

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Cámara y efectos del escenario
    ctx.save();
    feedback.applyCameraShake();

    // Suelo
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(0, 500, 800, 100);

    // Mimao
    player.draw(ctx);

    // Voltear enemigo para que mire hacia Mimao
    ctx.save();

    ctx.translate(enemy.baseX * 2, 0);
    ctx.scale(-1, 1);

    enemy.draw(ctx);

    ctx.restore();

    // Partículas de impacto
    feedback.drawParticles(ctx);

    // Restaurar cámara antes del HUD
    ctx.restore();

    // Barras de vida
    drawHealthBar(
        30,
        55,
        'MIMAO',
        player.currentHp,
        player.displayedHp
    );

    drawHealthBar(
        550,
        55,
        'ENEMIGO',
        enemy.currentHp,
        enemy.displayedHp
    );

    // Números de daño flotantes
    feedback.drawDamageNumbers(ctx);

    // Flash encima de todo
    feedback.drawScreenFlash();
}

// -------------------------
// GAME LOOP
// -------------------------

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
