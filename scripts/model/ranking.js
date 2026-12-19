export const MAX_RANKING_ENTRIES = 10;

// Wandelt den Spielstand (Format wie vom Server: { Name: { user, win, lost }, ... })
// in eine Rangliste um: [{ rank: 1, wins: 10, players: ['Michael', 'Lisa'] }, { rank: 2, wins: 5, players: ['Max'] }]
// Spieler mit gleich vielen Siegen teilen sich einen Rang.
export function createRankings(playerState, maxEntries = MAX_RANKING_ENTRIES) {
    // 1. Spieler nach Anzahl Siege gruppieren: { 4: ['Michael', 'Lisa'], 3: ['Markus'] }
    const playersByWins = {};
    Object.values(playerState).forEach((player) => {
        playersByWins[player.win] ??= []; // Wenns noch nicht existiert -> leeres Array
        playersByWins[player.win].push(player.user);
    });

    // 2. Siegzahlen absteigend sortieren und Ränge vergeben
    return Object.keys(playersByWins)
        .map(Number) // keys in Zahlen umwandeln
        .sort((a, b) => b - a) // => Vergleichsfunktion
        .slice(0, maxEntries)
        .map((wins, index) => ({
            rank: index + 1,
            wins,
            players: playersByWins[wins],
        }));
}
