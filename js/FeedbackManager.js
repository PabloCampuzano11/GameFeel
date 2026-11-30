
export class FeedbackManager {
    constructor(ctx, canvas) {
        this.ctx = ctx;
        this.canvas = canvas;

        this.layers = {
            layer3_screenEffects: true,
            layer5_particles: true
        };

        // Screen Shake
        this.screenShakeTimer = 0;
        this.screenShakeDuration = 0;
        this.screenShakeMagnitude = 0;

        // Screen Flash
        this.screenFlashTimer = 0;
        this.screenFlashDuration = 0;
        this.screenFlashColor = '255, 255, 255';

        // Partículas
        this.particles = [];
        this.shockwaves = [];
        this.hitStars = [];

        // Números de daño
        this.damageNumbers = [];
    }

    // -------------------------
    // SCREEN SHAKE
    // -------------------------

    startScreenShake(magnitude = 10, duration = 0.25) {
        this.screenShakeMagnitude = magnitude;
        this.screenShakeDuration = duration;
        this.screenShakeTimer = duration;
    }

    applyCameraShake() {
        if (
            this.layers.layer3_screenEffects &&
            this.screenShakeTimer > 0
        ) {
            const factor =
                this.screenShakeTimer / this.screenShakeDuration;

            const mag = this.screenShakeMagnitude * factor;

            this.ctx.translate(
                (Math.random() * 2 - 1) * mag,
                (Math.random() * 2 - 1) * mag
            );
        }
    }

    // -------------------------
    // SCREEN FLASH
    // -------------------------

    startScreenFlash(
        color = '255, 255, 255',
        duration = 0.08
    ) {
        this.screenFlashColor = color;
        this.screenFlashDuration = duration;
        this.screenFlashTimer = duration;
    }

    drawScreenFlash() {
        if (
            this.layers.layer3_screenEffects &&
            this.screenFlashTimer > 0
        ) {
            const alpha =
                (this.screenFlashTimer /
                    this.screenFlashDuration) * 0.65;

            this.ctx.save();

            this.ctx.fillStyle =
                `rgba(${this.screenFlashColor}, ${alpha})`;

            this.ctx.fillRect(
                0,
                0,
                this.canvas.width,
                this.canvas.height
            );

            this.ctx.restore();
        }
    }

    // -------------------------
    // PARTICULAS DE IMPACTO
    // -------------------------

    spawnImpactSparks(
        originX,
        originY,
        baseColor,
        isEmpowered = false
    ) {
        // Onda de choque
        this.shockwaves.push({
            x: originX,
            y: originY,
            radius: 8,
            maxRadius: isEmpowered ? 95 : 65,
            thickness: isEmpowered ? 8 : 5,
            color: baseColor,
            life: 0,
            maxLife: 0.28
        });

        // Estrella central
        this.hitStars.push({
            x: originX,
            y: originY,
            size: isEmpowered ? 55 : 38,
            rotation: Math.random() * Math.PI,
            rotationSpeed: (Math.random() - 0.5) * 8,
            color: '#ffffff',
            glowColor: baseColor,
            life: 0,
            maxLife: 0.22
        });

        // Chispas direccionales
        const count = isEmpowered ? 28 : 18;

        for (let i = 0; i < count; i++) {
            const angle =
                (Math.PI * 2 * i) / count +
                (Math.random() * 0.4 - 0.2);

            const speed = isEmpowered
                ? 220 + Math.random() * 260
                : 160 + Math.random() * 200;

            this.particles.push({
                x: originX,
                y: originY,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 50,
                gravity: 420,
                drag: 0.93,
                thickness: 3 + Math.random() * 3.5,
                color: Math.random() > 0.4
                    ? baseColor
                    : '#ffffff',
                life: 0,
                maxLife: 0.45 + Math.random() * 0.3
            });
        }
    }

    // -------------------------
    // NUMEROS DE DAÑO
    // -------------------------

    
spawnDamageNumber(x, y, amount, color = '#ffffff') {
    this.damageNumbers.push({
        x,
        startY: y,
        amount,
        text: `-${amount}`,
        color,
        fontSize: 30,
        life: 0,
        maxLife: 1
    });
}

updateDamageNumbers(dt) {
    for (const number of this.damageNumbers) {
        number.life += dt;
    }

    this.damageNumbers = this.damageNumbers.filter(
        number => number.life < number.maxLife
    );
}

drawDamageNumbers(ctx) {
    for (const number of this.damageNumbers) {
        const progress = Math.min(
            1,
            number.life / number.maxLife
        );

        // Movimiento ease-out en arco
        const y = number.startY -
            Math.sin(progress * Math.PI * 0.5) * 45;

        // Desvanecimiento durante el último 40%
        const alpha = progress > 0.6
            ? 1 - (progress - 0.6) / 0.4
            : 1;

        ctx.save();

        ctx.globalAlpha = Math.max(0, alpha);
        ctx.font = `900 ${number.fontSize}px 'Segoe UI', Impact, sans-serif`;
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 4;

        ctx.strokeText(
            number.text,
            number.x,
            y
        );

        ctx.fillStyle = number.color;

        ctx.fillText(
            number.text,
            number.x,
            y
        );

        ctx.restore();
    }
}


    // -------------------------
    // UPDATE
    // -------------------------

    update(dt) {
        this.screenShakeTimer = Math.max(
            0,
            this.screenShakeTimer - dt
        );

        this.screenFlashTimer = Math.max(
            0,
            this.screenFlashTimer - dt
        );

        // Chispas
        for (const p of this.particles) {
            p.life += dt;

            p.x += p.vx * dt;
            p.y += p.vy * dt;

            p.vy += p.gravity * dt;

            const dragFactor =
                Math.pow(p.drag, dt * 60);

            p.vx *= dragFactor;
            p.vy *= dragFactor;
        }

        // Ondas
        for (const wave of this.shockwaves) {
            wave.life += dt;

            const progress = Math.min(
                1,
                wave.life / wave.maxLife
            );

            wave.radius =
                8 + (wave.maxRadius - 8) * progress;
        }

        // Estrellas
        for (const star of this.hitStars) {
            star.life += dt;
            star.rotation += star.rotationSpeed * dt;
        }

        // Eliminar efectos terminados
        this.particles = this.particles.filter(
            p => p.life < p.maxLife
        );

        this.shockwaves = this.shockwaves.filter(
            wave => wave.life < wave.maxLife
        );

        this.hitStars = this.hitStars.filter(
            star => star.life < star.maxLife
        );

        // Actualizar números de daño
        this.updateDamageNumbers(dt);
    }

    // -------------------------
    // DIBUJAR PARTICULAS
    // -------------------------

    drawParticles(ctx) {
        if (!this.layers.layer5_particles) return;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Ondas de choque
        for (const wave of this.shockwaves) {
            const progress =
                wave.life / wave.maxLife;

            const alpha = 1 - progress;

            ctx.globalAlpha = alpha;
            ctx.beginPath();

            ctx.arc(
                wave.x,
                wave.y,
                wave.radius,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle = wave.color;

            ctx.lineWidth =
                wave.thickness * (1 - progress);

            ctx.stroke();
        }

        // Estrellas de impacto
        for (const star of this.hitStars) {
            const progress =
                star.life / star.maxLife;

            const alpha = 1 - progress;

            const size =
                star.size * (1 - progress * 0.4);

            ctx.save();

            ctx.globalAlpha = alpha;
            ctx.translate(star.x, star.y);
            ctx.rotate(star.rotation);

            ctx.shadowBlur = 20;
            ctx.shadowColor = star.glowColor;
            ctx.fillStyle = star.color;

            this.drawStar(ctx, size);

            ctx.restore();
        }

        // Chispas con estela
        for (const p of this.particles) {
            const progress = p.life / p.maxLife;
            const alpha = Math.max(0, 1 - progress);

            const tailX = p.x - p.vx * 0.038;
            const tailY = p.y - p.vy * 0.038;

            ctx.globalAlpha = alpha;
            ctx.beginPath();

            ctx.moveTo(p.x, p.y);
            ctx.lineTo(tailX, tailY);

            ctx.strokeStyle = p.color;

            ctx.lineWidth = Math.max(
                1,
                p.thickness * (1 - progress * 0.6)
            );

            ctx.lineCap = 'round';
            ctx.stroke();

            // Cabeza blanca
            ctx.beginPath();

            ctx.arc(
                p.x,
                p.y,
                Math.max(1, p.thickness * 0.5),
                0,
                Math.PI * 2
            );

            ctx.fillStyle = '#ffffff';
            ctx.fill();
        }

        ctx.restore();
    }

    // -------------------------
    // DIBUJAR ESTRELLA
    // -------------------------

    drawStar(ctx, size) {
        const spikes = 8;
        const outerRadius = size / 2;
        const innerRadius = size / 5;

        ctx.beginPath();

        for (let i = 0; i < spikes * 2; i++) {
            const radius = i % 2 === 0
                ? outerRadius
                : innerRadius;

            const angle =
                (Math.PI * i) / spikes - Math.PI / 2;

            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }

        ctx.closePath();
        ctx.fill();
    }
}
