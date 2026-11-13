// js/Character.js
export class Character {
  constructor({ name, maxHp, baseX, baseY, width, height, spriteSrc, isPlayer }) {
    this.name = name;
    this.maxHp = maxHp;
    this.currentHp = maxHp;
    this.displayedHp = maxHp;

    this.baseX = baseX;
    this.baseY = baseY;
    this.x = baseX;
    this.y = baseY;
    this.width = width;
    this.height = height;
    this.isPlayer = isPlayer;

    this.image = new Image();
    this.image.src = spriteSrc;
    this.isLoaded = false;
    this.image.onload = () => { this.isLoaded = true; };

    // Capa 1: Parametros de deformacion y sacudida individual
    this.scaleX = 1.0;
    this.scaleY = 1.0;
    this.offsetX = 0;
    this.offsetY = 0;
    this.shakeTimer = 0;
    this.shakeDuration = 0;
    this.shakeMagnitude = 0;

    // Capa 2: Tinte cromatico de dano
    this.tintTimer = 0;

    // Estado cinematico
    this.attackProgress = -1; // -1 = Reposo, 0 a 1 = Embestida
    this.idleTimer = Math.random() * Math.PI * 2;
  }

  takeDamage(amount, flags = { squashShake: true, tint: true }) {
    this.currentHp = Math.max(0, this.currentHp - amount);

    if (flags.squashShake) {
      // Squash and Stretch por impacto
      this.scaleX = 1.35;
      this.scaleY = 0.75;
      this.shakeTimer = 0.35;
      this.shakeDuration = 0.35;
      this.shakeMagnitude = 14;
    }

    if (flags.tint) {
      this.tintTimer = 0.25; // 250ms de flash rojo
    }
  }

  startAttackAnimation() {
    this.attackProgress = 0;
  }

  update(dt, flags = { squashShake: true, tint: true }) {
    this.idleTimer += dt * 3.5;

    // 1. Respiracion procedural en reposo
    if (this.attackProgress === -1 && this.shakeTimer <= 0) {
      const breathe = Math.sin(this.idleTimer) * 0.035;
      this.scaleY = 1.0 + breathe;
      this.scaleX = 1.0 - breathe * 0.5;
    }

    // 2. Embestida cinematica (Anticipacion -> Golpe -> Retorno)
    if (this.attackProgress >= 0) {
      this.attackProgress += dt * 2.8;
      const p = this.attackProgress;
      const dir = this.isPlayer ? 1 : -1;

      if (p < 0.25) {
        // Anticipacion: retroceso hacia atras
        const subP = p / 0.25;
        this.offsetX = -dir * 18 * subP;
        if (flags.squashShake) {
          this.scaleX = 0.9;
          this.scaleY = 1.15;
        }
      } else if (p < 0.65) {
        // Embestida: proyeccion frontal veloz
        const subP = (p - 0.25) / 0.4;
        this.offsetX = (-dir * 18) + (dir * 70 * subP);
        if (flags.squashShake) {
          this.scaleX = 1.25;
          this.scaleY = 0.85;
        }
      } else if (p < 1.0) {
        // Retorno elastico a la posicion original
        const subP = (p - 0.65) / 0.35;
        this.offsetX = (dir * 52) * (1 - subP);
        if (flags.squashShake) {
          this.scaleX = 1.0 + (1 - subP) * 0.1;
          this.scaleY = 1.0;
        }
      } else {
        this.attackProgress = -1;
        this.offsetX = 0;
        this.offsetY = 0;
        this.scaleX = 1.0;
        this.scaleY = 1.0;
      }
    }

    // 3. Vibracion fisica individual (Shake)
    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      if (flags.squashShake) {
        const factor = this.shakeTimer / this.shakeDuration;
        this.offsetX = (Math.random() * 2 - 1) * (this.shakeMagnitude * factor);
        this.offsetY = (Math.random() * 2 - 1) * (this.shakeMagnitude * factor * 0.5);

        // Amortiguacion de regreso a escala normal
        this.scaleX += (1.0 - this.scaleX) * (dt * 12);
        this.scaleY += (1.0 - this.scaleY) * (dt * 12);
      }
    } else if (this.attackProgress === -1) {
      this.offsetX = 0;
      this.offsetY = 0;
    }

    if (this.tintTimer > 0) this.tintTimer -= dt;

    this.x = this.baseX + this.offsetX;
    this.y = this.baseY + this.offsetY;
  }

  draw(ctx, flags = { squashShake: true, tint: true }) {
    if (!this.isLoaded) return;
    ctx.save();

    // Trasladar al punto de anclaje (los pies)
    ctx.translate(this.x, this.y);

    if (flags.squashShake) {
      ctx.scale(this.scaleX, this.scaleY);
    }

    // Sombra eliptica de contacto
    ctx.beginPath();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.ellipse(0, 0, this.width * 0.35, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Capa 2: Filtro de dano cromatico nativo
    if (flags.tint && this.tintTimer > 0) {
      ctx.filter = 'brightness(1.8) sepia(1) saturate(6) hue-rotate(-50deg)';
    }

    // Dibujar centrado en X y anclado a los pies en Y
    ctx.drawImage(this.image, -this.width / 2, -this.height, this.width, this.height);
    ctx.restore();
  }
}