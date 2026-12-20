import { Utils } from '../utils/utils.js';
import { createRankings } from './ranking.js';
import { handsFor } from './hands.js';

export class OfflineGameService {
    static DELAY_MS = 1000;
    static STORAGE_KEY = 'ssp-player-state'; // Schlüssel im localStorage

    constructor() {
        // ?? bedeutet gespeicherten Spielstand laden; falls keiner da ist, bleiben die Startdaten unten
        this.#playerState = this.#loadPlayerState() ?? this.#playerState;
    }

    // same data structure as server
    // Startdaten, solange noch nichts im localStorage gespeichert ist
    #playerState = {
        Markus: {
            user: 'Markus',
            win: 3,
            lost: 6,
        },
        Michael: {
            user: 'Michael',
            win: 4,
            lost: 5,
        },
        Lisa: {
            user: 'Lisa',
            win: 4,
            lost: 5,
        },
    };

    // Ergebnis-Tabelle: #resultLookup[spielerHand][computerHand]
    //  -1 = Spieler gewinnt, 1 = Computer gewinnt, 0 = unentschieden
    // Jede Hand schlägt genau zwei andere und verliert gegen zwei.
    //anstatt if statements looking it up in results table
    // # macht das Feld privat
    #resultLookup = {
        scissors: {
            scissors: 0,
            rock: 1,
            paper: -1,
            well: 1,
            match: -1,
        },
        rock: {
            scissors: -1,
            rock: 0,
            paper: 1,
            well: 1,
            match: -1,
        },
        paper: {
            scissors: 1,
            rock: -1,
            paper: 0,
            well: -1,
            match: 1,
        },
        well: {
            scissors: -1,
            rock: -1,
            paper: 1,
            well: 0,
            match: 1,
        },
        match: {
            scissors: 1,
            rock: 1,
            paper: -1,
            well: -1,
            match: 0,
        },
    };

    // Rangliste aus playerState, z.B. [{rank: 1, wins: 10, players: ["Michael", "Lisa"]}, {rank: 2, wins: 5, players: ["Max"]}]
    async getRankings() {
        return createRankings(this.#playerState);
    }

    #randomHand(hands) {
        const index = Math.floor(Math.random() * hands.length);
        return hands[index];
    }

    // Liest den Spielstand aus dem localStorage, gibt null zurück, wenn nichts (Gültiges) gespeichert ist
    #loadPlayerState() {
        try {
            const json = localStorage.getItem(OfflineGameService.STORAGE_KEY);
            return json ? JSON.parse(json) : null; // falls etwas drin mit parse in string umwandeln
        } catch {
            return null; // ungültiges JSON oder localStorage nicht verfügbar -> Startdaten verwenden
        }
    }
    // nach jedem Spiel aufrufen
    #savePlayerState() {
        try {
            localStorage.setItem(OfflineGameService.STORAGE_KEY, JSON.stringify(this.#playerState));
        } catch {
            // z.B. privater Modus / Speicher voll: Spiel läuft trotzdem weiter, nur ohne Speichern
        }
    }

    #updatePlayerState(playerName, gameEval) {
        // neuen Spieler anlegen, falls noch nicht vorhanden
        // Object.hasOwn statt nur [playerName]: sonst wäre z.B. der Name "constructor" schon "vorhanden"
        if (!Object.hasOwn(this.#playerState, playerName)) {
            this.#playerState[playerName] = { user: playerName, win: 0, lost: 0 };
        }
        const player = this.#playerState[playerName];
        if (gameEval < 0) {
            player.win += 1;
        } else if (gameEval > 0) {
            player.lost += 1;
        }
        // unentschieden (0): weder Sieg noch Niederlage zählen

        this.#savePlayerState();
    }

    async evaluate(playerName, playerHand, isExtendedMode) {
        const hands = handsFor(isExtendedMode);
        if (!hands.includes(playerHand)) {
            throw new Error(`Unbekannte Hand: ${playerHand}`);
        }

        const systemHand = this.#randomHand(hands);
        const gameEval = this.#resultLookup[playerHand][systemHand];
        this.#updatePlayerState(playerName, gameEval);

        // simuliert 1 Sekunden Wartezeit bei Online damit UI beide gleich behandeln kann
        await Utils.wait(OfflineGameService.DELAY_MS); // emulate async

        return { gameEval, playerHand, systemHand };
    }
}
