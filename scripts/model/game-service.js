import { OfflineGameService } from './offline-game-service.js';
import { OnlineGameService } from './online-game-service.js';
import { handsFor } from './hands.js';

class GameService {
    isOnline = false;
    isExtendedMode = true; // Spielvariante bestimmt wenn True dann mit Brunnen/Streichholz sonst normal

    constructor() {
        this.offlineService = new OfflineGameService();
        this.onlineGameService = new OnlineGameService();
    }

    get service() {
        return this.isOnline ? this.onlineGameService : this.offlineService;
    }

    async getRankings() {
        return this.service.getRankings();
    }

    async evaluate(playerName, playerHand) {
        return this.service.evaluate(playerName, playerHand, this.isExtendedMode);
    }

    get possibleHands() {
        return handsFor(this.isExtendedMode);
    }
}

export const gameService = new GameService();
