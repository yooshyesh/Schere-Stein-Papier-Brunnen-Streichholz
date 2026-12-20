import { createRankings } from './ranking.js';

export class OnlineGameService {
    static BASE_URL = 'https://stone.sifs0005.infs.ch';

    // Keywords wie im GameService definiert
    static SERVER_HANDS = {
        scissors: 'Scissors',
        rock: 'Rock',
        paper: 'Paper',
        well: 'Well',
        match: 'Match',
    };
    static SERVER_MODE_EXTENDED = 'well';

    async getRankings() {
        const response = await fetch(`${OnlineGameService.BASE_URL}/statistics`, { cache: 'no-store' });
        if (!response.ok) {
            throw new Error(`Rangliste konnte nicht geladen werden (HTTP ${response.status})`);
        }
        const playerState = await response.json();
        return createRankings(playerState);
    }

    async evaluate(playerName, playerHand, isExtendedMode) {
        const serverHand = OnlineGameService.SERVER_HANDS[playerHand];
        if (!serverHand) {
            throw new Error(`Unbekannte Hand: ${playerHand}`);
        }

        const params = new URLSearchParams({ playerName, playerHand: serverHand });
        if (isExtendedMode) {
            params.set('mode', OnlineGameService.SERVER_MODE_EXTENDED);
        }
        const response = await fetch(`${OnlineGameService.BASE_URL}/play?${params}`, { cache: 'no-store' });
        if (!response.ok) {
            throw new Error(`Spiel konnte nicht ausgewertet werden (HTTP ${response.status})`);
        }
        const data = await response.json(); // zB { choice: 'Paper', win: false } wie vorhin via URL abgefragt

        return {
            gameEval: this.#toGameEval(data.win),
            playerHand,
            systemHand: data.choice.toLowerCase(),
        };
    }

    // Server: win true --> Spieler gewinnt, false verliert, fehlend unentschieden
    // Im gleichen Format wie oflline zurückgeben
    #toGameEval(win) {
        if (win === undefined) {
            return 0;
        }
        return win ? -1 : 1;
    }
}
