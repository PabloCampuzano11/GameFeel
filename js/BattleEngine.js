// js/BattleEngine.js
export class BattleEngine {
    constructor() {
        this.state = 'PLAYER_TURN';
        this.turnTimer = 0;
        this.turnDelay = 0.7;
    }

    attack() {
        if (this.state !== 'PLAYER_TURN') return;

        this.state = 'ATTACKING';
        this.turnTimer = this.turnDelay;
    }

    update(dt) {
        if (this.state === 'ATTACKING') {
            this.turnTimer -= dt;

            if (this.turnTimer <= 0) {
                this.state = 'ENEMY_TURN';
                this.turnTimer = this.turnDelay;
            }
        }

        else if (this.state === 'ENEMY_TURN') {
            this.turnTimer -= dt;

            if (this.turnTimer <= 0) {
                this.state = 'PLAYER_TURN';
            }
        }
    }

    finishBattle() {
        this.state = 'FINISHED';
    }
}