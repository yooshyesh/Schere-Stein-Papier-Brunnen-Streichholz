import { gameService } from './model/game-service.js';
import { Utils } from './utils/utils.js';

// ===== Konstanten =====
const WAIT_AFTER_GAME_MS = 3000; // Wartezeit nach jedem Spiel

// Anzeigenamen für die Hände (Schlüssel = Werte aus gameService.possibleHands)
const HAND_LABELS = {
    scissors: 'Schere',
    rock: 'Stein',
    paper: 'Papier',
    well: 'Brunnen',
    match: 'Streichholz',
};

// ===== DOM-Referenzen =====
const startPage = document.querySelector('#start-page');
const gamePage = document.querySelector('#game-page');
const startForm = document.querySelector('#start-form');
const playerNameInput = document.querySelector('#player-name');
const playerNameDisplay = document.querySelector('#player-name-display');
const handButtons = document.querySelector('#hand-buttons');
const resultDisplay = document.querySelector('#result');
const historyBody = document.querySelector('#history-body');
const backButton = document.querySelector('#back-button');
const rankingList = document.querySelector('#ranking-list');

// ===== App-Zustand =====
let playerName = '';
let history = []; // Spiele der aktuellen Session, neuestes zuerst

// ===== Hilfsfunktionen =====
function handLabel(hand) {
    return HAND_LABELS[hand] ?? hand;
}

// gameEval: -1 = Spieler gewinnt, 1 = Computer gewinnt, 0 = unentschieden
function resultText(gameEval) {
    if (gameEval < 0) {
        return 'Gewonnen';
    }
    if (gameEval > 0) {
        return 'Verloren';
    }
    return 'Unentschieden';
}

// Sperrt bzw. entsperrt alle Eingaben auf der Spielseite
function setGameInputEnabled(enabled) {
    handButtons.querySelectorAll('button').forEach((button) => {
        button.disabled = !enabled;
    });
    backButton.disabled = !enabled;
}

// ===== Seitenwechsel =====
function showPage(page) {
    startPage.hidden = page !== startPage;
    gamePage.hidden = page !== gamePage;
}

// ===== Rendern =====
async function renderRanking() {
    const rankings = await gameService.getRankings();

    if (rankings.length === 0) {
        const item = document.createElement('li');
        item.textContent = 'Noch keine Spiele gespielt.';
        rankingList.replaceChildren(item);
        return;
    }

    const items = rankings.map((entry) => {
        const item = document.createElement('li');
        const siege = entry.wins === 1 ? 'Sieg' : 'Siege';
        item.textContent = `${entry.rank}. Rang mit ${entry.wins} ${siege}: ${entry.players.join(', ')}`;
        return item;
    });
    rankingList.replaceChildren(...items);
}

function renderHandButtons() {
    handButtons.replaceChildren(); // alte Buttons entfernen
    gameService.possibleHands.forEach((hand) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.hand = hand; // -> Attribut data-hand="rock"
        button.textContent = handLabel(hand);
        handButtons.append(button);
    });
}

function renderResult(result) {
    const winner = result.gameEval < 0 ? playerName : 'Computer';
    const outcome = result.gameEval === 0 ? 'Unentschieden!' : `${winner} gewinnt!`;
    resultDisplay.textContent = `${playerName}: ${handLabel(result.playerHand)} – Computer: ${handLabel(result.systemHand)} → ${outcome}`;
}

function renderHistory() {
    const rows = history.map((entry) => {
        const row = document.createElement('tr');
        [resultText(entry.gameEval), handLabel(entry.playerHand), handLabel(entry.systemHand)].forEach((text) => {
            const cell = document.createElement('td');
            cell.textContent = text;
            row.append(cell);
        });
        return row;
    });
    historyBody.replaceChildren(...rows);
}

// ===== Event-Handler =====
function onStartGame(event) {
    event.preventDefault(); // Seite beim Absenden vom Formular nicht neu laden

    const name = playerNameInput.value.trim();
    if (name === '') {
        // Name aus Leerzeichen -> wie leeres Feld behandeln
        playerNameInput.value = '';
        playerNameInput.reportValidity();
        return;
    }

    playerName = name;
    playerNameDisplay.textContent = playerName; // textContent -> reiner Text
    history = [];
    resultDisplay.textContent = '';
    renderHandButtons();
    renderHistory();
    showPage(gamePage);
}

async function onHandClick(event) {
    // Event Bubbling > Listener am Container, wir prüfen, welcher Button geklickt wurde
    const button = event.target.closest('button[data-hand]');
    if (!button) {
        return; // Klick zwischen die Buttons
    }

    setGameInputEnabled(false); // ab jetzt keine Eingabe möglich
    try {
        const result = await gameService.evaluate(playerName, button.dataset.hand);

        history.unshift(result); // neuestes Spiel am Start vom array
        renderResult(result);
        renderHistory();

        await Utils.wait(WAIT_AFTER_GAME_MS); // Resultat bleibt sichtbar, Eingaben gesperrt
    } finally {
        setGameInputEnabled(true); // läuft immer, auch wenn evaluate einen Fehler wirft sonst für immer gesperrt
    }
}

async function onBackToStart() {
    showPage(startPage);
    playerNameInput.focus(); // Auf der Startseite direkt wieder ins Spiel mit gleichen Namen
    await renderRanking(); // Rangliste mit den neuen Spielen aktualisieren
}

startForm.addEventListener('submit', onStartGame); //Registrierung Handler, deklarierte Funktion
handButtons.addEventListener('click', onHandClick);
backButton.addEventListener('click', onBackToStart);

// ===== Initialisierung =====
await renderRanking();
