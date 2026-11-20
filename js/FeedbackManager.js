export class FeedbackManager {

    // Propiedades necesarias
    constructor(ctx, canvas) {
        this.ctx = ctx;
        this.canvas = canvas;

        this.layers = {
            layer3_screenEffects: true
        };

        this.screenShakeTimer = 0;
        this.screenShakeDuration = 0;
        this.screenShakeMagnitude = 0;

        this.screenFlashTimer = 0;
        this.screenFlashDuration = 0;
        this.screenFlashColor = '255, 255, 255';
    }

    // Activar sacudida
    startScreenShake(magnitude = 10, duration = 0.25) {
        this.screenShakeMagnitude = magnitude;
        this.screenShakeDuration = duration;
        this.screenShakeTimer = duration;
    }

    // Activar destello
    startScreenFlash(color = '255, 255, 255', duration = 0.08) {
        this.screenFlashColor = color;
        this.screenFlashDuration = duration;
        this.screenFlashTimer = duration;
    }

    // Actualizar temporizadores
    update(dt) {
        this.screenShakeTimer = Math.max(0, this.screenShakeTimer - dt);
        this.screenFlashTimer = Math.max(0, this.screenFlashTimer - dt);
    }

    // Código original del profesor
    applyCameraShake() {
      if (this.layers.layer3_screenEffects && this.screenShakeTimer > 0) {
        const factor = this.screenShakeTimer / this.screenShakeDuration;
        const mag = this.screenShakeMagnitude * factor;
        this.ctx.translate((Math.random() * 2 - 1) * mag, (Math.random() * 2 - 1) * mag);
      }
    }

    drawScreenFlash() {
      if (this.layers.layer3_screenEffects && this.screenFlashTimer > 0) {
        const alpha = (this.screenFlashTimer / this.screenFlashDuration) * 0.65;
        this.ctx.save();
        this.ctx.fillStyle = `rgba(${this.screenFlashColor}, ${alpha})`;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.restore();
      }
    }
}