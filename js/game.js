import { Character } from './character.js';
import { SoundFX } from './SoundFX.js';
import { FeedbackManager } from './FeedbackManager.js';
import { BattleEngine } from './BattleEngine.js';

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

const soundFX = new SoundFX();
const feedback = new FeedbackManager(ctx, canvas);
const battle = new BattleEngine();

let lastTime = 0;
let attackTimer = 0;

// Activar audio mediante interacción del usuario
let audioReady = false;

function unlockAudio() {
    if (!audioReady) {
        soundFX.init();
        audioReady = true;
    }
}

window.addEventListener('keydown', unlockAudio);
canvas.addEventListener('pointerdown', unlockAudio);

function update(dt) {
    player.update(dt);
    feedback.update(dt);

    const previousState = battle.state;

    battle.update(dt);

    // Comienza el ataque
    if (battle.state === 'PLAYER_TURN') {
        attackTimer += dt;

        if (attackTimer >= 3) {
            battle.attack();
            player.startAttackAnimation();

            if (audioReady) soundFX.playAttack();

            attackTimer = 0;
        }
    }

    // Respuesta del enemigo
    if (
        previousState !== 'ENEMY_TURN' &&
        battle.state === 'ENEMY_TURN'
    ) {
        player.takeDamage(10);

        if (audioReady) soundFX.playHit();

        feedback.startScreenShake(12, 0.25);
        feedback.startScreenFlash('255, 255, 255', 0.08);
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();

    feedback.applyCameraShake();

    // Suelo
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(0, 500, 800, 100);

    player.draw(ctx);

    ctx.restore();

    feedback.drawScreenFlash();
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