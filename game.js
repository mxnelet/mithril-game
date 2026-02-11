// ==================== CONFIGURACIÓN DEL JUEGO ====================

const ENEMIES = {
    1: [
        { name: "goblin", vida: 30, atac: 10, armadura: 0, precisió: 75, exp: 20 },
        { name: "esquelet", vida: 20, atac: 25, armadura: 0, precisió: 50, exp: 20 }
    ],
    2: [
        { name: "troll", vida: 50, atac: 30, armadura: 0, precisió: 50, exp: 35 },
        { name: "fangus mutant", vida: 60, atac: 10, armadura: 15, precisió: 70, exp: 30 },
        { name: "llop", vida: 30, atac: 35, armadura: 0, precisió: 60, exp: 45 }
    ],
    3: [
        { name: "drac jove", vida: 85, atac: 45, armadura: 5, precisió: 35, exp: 70 }
    ]
};

const RACES = {
    1: { name: "Elf", vida: 80, atac: 25, armadura: 5, agilitat: 85, monedes: 10 },
    2: { name: "Humà", vida: 100, atac: 25, armadura: 5, agilitat: 70, monedes: 10 },
    3: { name: "Nan", vida: 120, atac: 20, armadura: 10, agilitat: 50, monedes: 10 }
};

const ITEMS = [
    { name: "Poció de vida", effect: "heal", value: 30 },
    { name: "Poció de força", effect: "attack", value: 5 },
    { name: "Escut de ferro", effect: "armor", value: 3 }
];

// ==================== ESTADO DEL JUEGO ====================

let gameState = {
    player: {
        name: "",
        race: "",
        vida: 100,
        vidaMax: 100,
        atac: 25,
        armadura: 5,
        agilitat: 70,
        level: 1,
        exp: 0,
        expNext: 100,
        monedes: 10,
        inventory: []
    },
    route: 1,
    km: 0,
    currentEnemy: null,
    inBattle: false,
    defending: false
};

let selectedRace = 0;

// ==================== NAVEGACIÓN DE PANTALLAS ====================

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

function backToMainMenu() {
    showScreen('main-menu');
}

function backToGame() {
    showScreen('game-screen');
}

// ==================== MENÚ PRINCIPAL ====================

function startNewGame() {
    showScreen('character-creation');
}

function showCredits() {
    showScreen('credits-screen');
}

// ==================== CREACIÓN DE PERSONAJE ====================

function selectRace(raceId) {
    selectedRace = raceId;
    document.querySelectorAll('.race-option').forEach(opt => opt.classList.remove('selected'));
    document.querySelectorAll('.race-option')[raceId - 1].classList.add('selected');
}

function createCharacter() {
    const name = document.getElementById('player-name').value.trim();
    
    if (!name) {
        alert("Si us plau, introdueix un nom per al teu personatge!");
        return;
    }
    
    if (selectedRace === 0) {
        alert("Si us plau, selecciona una raça!");
        return;
    }
    
    const race = RACES[selectedRace];
    
    gameState.player.name = name;
    gameState.player.race = race.name;
    gameState.player.vida = race.vida;
    gameState.player.vidaMax = race.vida;
    gameState.player.atac = race.atac;
    gameState.player.armadura = race.armadura;
    gameState.player.agilitat = race.agilitat;
    gameState.player.monedes = race.monedes;
    
    // Dar una poción inicial
    gameState.player.inventory.push({...ITEMS[0], quantity: 2});
    
    updateGameUI();
    addLog(`Personatge creat: ${name} (${race.name}), nivell: 1`);
    showScreen('game-screen');
}

// ==================== ACTUALIZACIÓN DE UI ====================

function updateGameUI() {
    document.getElementById('player-name-display').textContent = gameState.player.name;
    document.getElementById('player-hp').textContent = gameState.player.vida;
    document.getElementById('player-level').textContent = gameState.player.level;
    document.getElementById('player-exp').textContent = gameState.player.exp;
    document.getElementById('player-coins').textContent = gameState.player.monedes;
    document.getElementById('current-route').textContent = gameState.route;
    document.getElementById('current-km').textContent = gameState.km;
}

function updateBattleUI() {
    const player = gameState.player;
    const enemy = gameState.currentEnemy;
    
    document.getElementById('battle-player-name').textContent = player.name;
    document.getElementById('battle-player-hp').textContent = player.vida;
    document.getElementById('enemy-name').textContent = enemy.name;
    document.getElementById('enemy-hp').textContent = enemy.vida;
    
    const playerHpPercent = (player.vida / player.vidaMax) * 100;
    const enemyHpPercent = (enemy.vida / enemy.vidaMax) * 100;
    
    document.getElementById('player-hp-bar').style.width = playerHpPercent + '%';
    document.getElementById('player-hp-bar').textContent = Math.round(playerHpPercent) + '%';
    
    document.getElementById('enemy-hp-bar').style.width = enemyHpPercent + '%';
    document.getElementById('enemy-hp-bar').textContent = Math.round(enemyHpPercent) + '%';
}

function addLog(message) {
    const log = document.getElementById('game-log');
    log.innerHTML = message + '<br>' + log.innerHTML;
    // Limitar el log a las últimas 10 líneas
    const lines = log.innerHTML.split('<br>');
    if (lines.length > 10) {
        log.innerHTML = lines.slice(0, 10).join('<br>');
    }
}

function addBattleLog(message) {
    const log = document.getElementById('battle-log');
    log.innerHTML = message + '<br>' + log.innerHTML;
    const lines = log.innerHTML.split('<br>');
    if (lines.length > 8) {
        log.innerHTML = lines.slice(0, 8).join('<br>');
    }
}

// ==================== MECÁNICAS DE JUEGO ====================

function walk() {
    gameState.km++;
    updateGameUI();
    
    // Probabilidad de encuentro
    const encounterChance = Math.random();
    
    if (encounterChance < 0.4) { // 40% de encontrar enemigo
        startBattle();
    } else if (encounterChance < 0.6) { // 20% de encontrar objeto
        findItem();
    } else if (encounterChance < 0.75) { // 15% de encontrar monedas
        const coins = Math.floor(Math.random() * 10) + 5;
        gameState.player.monedes += coins;
        addLog(`Has trobat ${coins} monedes d'or! ✨`);
        updateGameUI();
    } else {
        addLog(`Continues caminant... (KM: ${gameState.km})`);
        
        // Cambiar de ruta cada 20 km
        if (gameState.km % 20 === 0 && gameState.route < 3) {
            gameState.route++;
            addLog(`<span class="color-cyan">Has arribat a la RUTA ${gameState.route}!</span>`);
        }
    }
}

function findItem() {
    const item = ITEMS[Math.floor(Math.random() * ITEMS.length)];
    const existingItem = gameState.player.inventory.find(i => i.name === item.name);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        gameState.player.inventory.push({...item, quantity: 1});
    }
    
    addLog(`<span class="color-magenta">Has trobat: ${item.name}!</span>`);
}

function rest() {
    const healAmount = Math.floor(gameState.player.vidaMax * 0.3);
    gameState.player.vida = Math.min(gameState.player.vida + healAmount, gameState.player.vidaMax);
    addLog(`<span class="color-green">Descanses una estona i recuperes ${healAmount} punts de vida.</span>`);
    updateGameUI();
}

// ==================== SISTEMA DE BATALLA ====================

function startBattle() {
    const enemyList = ENEMIES[gameState.route];
    const enemy = {...enemyList[Math.floor(Math.random() * enemyList.length)]};
    enemy.vidaMax = enemy.vida;
    
    gameState.currentEnemy = enemy;
    gameState.inBattle = true;
    gameState.defending = false;
    
    document.getElementById('battle-log').innerHTML = '';
    addBattleLog(`Ha aparegut un <span class="color-red">${enemy.name}</span>!`);
    
    updateBattleUI();
    showScreen('battle-screen');
}

function attack() {
    if (!gameState.currentEnemy) return;
    
    const player = gameState.player;
    const enemy = gameState.currentEnemy;
    
    // Turno del jugador
    const playerHitChance = Math.random() * 100;
    if (playerHitChance < player.agilitat) {
        const damage = Math.max(1, player.atac - enemy.armadura);
        enemy.vida -= damage;
        addBattleLog(`⚔️ Ataces i causes <span class="color-green">${damage}</span> punts de dany!`);
    } else {
        addBattleLog(`❌ Has fallat l'atac!`);
    }
    
    if (enemy.vida <= 0) {
        winBattle();
        return;
    }
    
    // Turno del enemigo
    enemyTurn();
}

function defend() {
    gameState.defending = true;
    addBattleLog(`🛡️ T'has posat en guàrdia!`);
    
    // Turno del enemigo
    enemyTurn();
}

function enemyTurn() {
    const player = gameState.player;
    const enemy = gameState.currentEnemy;
    
    setTimeout(() => {
        const enemyHitChance = Math.random() * 100;
        
        if (enemyHitChance < enemy.precisió) {
            let damage = Math.max(1, enemy.atac - player.armadura);
            
            if (gameState.defending) {
                damage = Math.floor(damage * 0.5);
                addBattleLog(`🛡️ Has blocat l'atac! El ${enemy.name} només causa <span class="color-yellow">${damage}</span> punts de dany.`);
                gameState.defending = false;
            } else {
                addBattleLog(`💥 El ${enemy.name} t'ataca i causa <span class="color-red">${damage}</span> punts de dany!`);
            }
            
            player.vida -= damage;
            
            if (player.vida <= 0) {
                loseBattle();
                return;
            }
        } else {
            addBattleLog(`✨ El ${enemy.name} ha fallat l'atac!`);
            gameState.defending = false;
        }
        
        updateBattleUI();
    }, 500);
}

function usePotion() {
    const potion = gameState.player.inventory.find(item => item.name === "Poció de vida");
    
    if (!potion || potion.quantity <= 0) {
        addBattleLog(`❌ No tens pocions de vida!`);
        return;
    }
    
    const healAmount = potion.value;
    gameState.player.vida = Math.min(gameState.player.vida + healAmount, gameState.player.vidaMax);
    potion.quantity--;
    
    if (potion.quantity === 0) {
        gameState.player.inventory = gameState.player.inventory.filter(i => i.name !== "Poció de vida");
    }
    
    addBattleLog(`🧪 Has usat una poció i recuperes <span class="color-green">${healAmount}</span> punts de vida!`);
    updateBattleUI();
    
    // Turno del enemigo
    enemyTurn();
}

function flee() {
    const fleeChance = Math.random() * 100;
    
    if (fleeChance < gameState.player.agilitat) {
        addBattleLog(`🏃 Has fugit amb èxit!`);
        
        if (gameState.player.monedes >= 3) {
            gameState.player.monedes -= 3;
            addBattleLog(`💰 Has perdut 3 monedes en la fugida...`);
        }
        
        setTimeout(() => {
            endBattle();
        }, 1500);
    } else {
        addBattleLog(`❌ No has pogut fugir!`);
        enemyTurn();
    }
}

function winBattle() {
    const enemy = gameState.currentEnemy;
    const expGained = enemy.exp;
    const coinsGained = Math.floor(Math.random() * 15) + 5;
    
    gameState.player.exp += expGained;
    gameState.player.monedes += coinsGained;
    
    addBattleLog(`<span class="color-green">🎉 Has derrotat al ${enemy.name}!</span>`);
    addBattleLog(`+${expGained} EXP | +${coinsGained} monedes`);
    
    // Posibilidad de drop de item
    if (Math.random() < 0.3) {
        const item = ITEMS[Math.floor(Math.random() * ITEMS.length)];
        const existingItem = gameState.player.inventory.find(i => i.name === item.name);
        
        if (existingItem) {
            existingItem.quantity++;
        } else {
            gameState.player.inventory.push({...item, quantity: 1});
        }
        
        addBattleLog(`<span class="color-magenta">Has trobat: ${item.name}!</span>`);
    }
    
    // Subir de nivel
    if (gameState.player.exp >= gameState.player.expNext) {
        levelUp();
    }
    
    setTimeout(() => {
        endBattle();
    }, 2500);
}

function loseBattle() {
    addBattleLog(`<span class="color-red">💀 Has mort...</span>`);
    
    setTimeout(() => {
        alert("GAME OVER\n\nHas mort en combat. La partida s'ha acabat.");
        resetGame();
    }, 2000);
}

function endBattle() {
    gameState.currentEnemy = null;
    gameState.inBattle = false;
    updateGameUI();
    showScreen('game-screen');
}

function levelUp() {
    gameState.player.level++;
    gameState.player.exp = 0;
    gameState.player.expNext = Math.floor(gameState.player.expNext * 1.5);
    
    // Mejoras de stats
    gameState.player.vidaMax += 20;
    gameState.player.vida = gameState.player.vidaMax;
    gameState.player.atac += 5;
    gameState.player.armadura += 2;
    
    addLog(`<span class="color-yellow">⬆️ PUJA DE NIVELL! Ara ets nivell ${gameState.player.level}!</span>`);
    addLog(`+20 Vida Max | +5 Atac | +2 Armadura`);
}

// ==================== INVENTARIO ====================

function showInventory() {
    const inventoryContent = document.getElementById('inventory-content');
    
    if (gameState.player.inventory.length === 0) {
        inventoryContent.innerHTML = '<p style="text-align: center; padding: 20px;">El teu inventari està buit.</p>';
    } else {
        inventoryContent.innerHTML = '';
        
        gameState.player.inventory.forEach((item, index) => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'inventory-item';
            itemDiv.innerHTML = `
                <h4 class="color-magenta">${item.name}</h4>
                <p>Quantitat: ${item.quantity}</p>
                <p style="font-size: 12px; color: #aaa;">${getItemDescription(item)}</p>
                <button onclick="useItemFromInventory(${index})" style="margin-top: 10px; padding: 8px 15px;">Usar</button>
            `;
            inventoryContent.appendChild(itemDiv);
        });
    }
    
    showScreen('inventory-screen');
}

function getItemDescription(item) {
    if (item.effect === 'heal') return `Restaura ${item.value} punts de vida`;
    if (item.effect === 'attack') return `Augmenta l'atac en ${item.value}`;
    if (item.effect === 'armor') return `Augmenta l'armadura en ${item.value}`;
    return 'Ítem misteriós';
}

function useItemFromInventory(index) {
    const item = gameState.player.inventory[index];
    
    if (item.effect === 'heal') {
        const healAmount = item.value;
        const oldHp = gameState.player.vida;
        gameState.player.vida = Math.min(gameState.player.vida + healAmount, gameState.player.vidaMax);
        const actualHeal = gameState.player.vida - oldHp;
        
        if (actualHeal > 0) {
            alert(`Has usat ${item.name}!\n+${actualHeal} punts de vida`);
        } else {
            alert('La teva vida ja està al màxim!');
            return;
        }
    } else if (item.effect === 'attack') {
        gameState.player.atac += item.value;
        alert(`Has usat ${item.name}!\n+${item.value} punts d'atac permanent`);
    } else if (item.effect === 'armor') {
        gameState.player.armadura += item.value;
        alert(`Has usat ${item.name}!\n+${item.value} punts d'armadura permanent`);
    }
    
    item.quantity--;
    if (item.quantity === 0) {
        gameState.player.inventory.splice(index, 1);
    }
    
    updateGameUI();
    showInventory(); // Refresh inventory
}

// ==================== STATS ====================

function showStats() {
    const statsContent = document.getElementById('stats-content');
    const player = gameState.player;
    
    statsContent.innerHTML = `
        <h3 class="color-cyan">${player.name}</h3>
        <p><strong>Raça:</strong> ${player.race}</p>
        <p><strong>Nivell:</strong> ${player.level}</p>
        <p><strong>Experiència:</strong> ${player.exp} / ${player.expNext}</p>
        <hr style="margin: 15px 0; border-color: #4a90e2;">
        <p><strong class="color-green">Vida:</strong> ${player.vida} / ${player.vidaMax}</p>
        <p><strong class="color-red">Atac:</strong> ${player.atac}</p>
        <p><strong class="color-blue">Armadura:</strong> ${player.armadura}</p>
        <p><strong class="color-yellow">Agilitat:</strong> ${player.agilitat}%</p>
        <p><strong class="color-yellow">Monedes:</strong> ${player.monedes}</p>
        <hr style="margin: 15px 0; border-color: #4a90e2;">
        <p><strong>Ruta actual:</strong> ${gameState.route}</p>
        <p><strong>Kilòmetres recorreguts:</strong> ${gameState.km}</p>
    `;
    
    showScreen('stats-screen');
}

// ==================== GUARDAR/CARGAR ====================

function saveGame() {
    localStorage.setItem('mithril_save', JSON.stringify(gameState));
    alert('Partida guardada amb èxit! ✅');
}

function loadGame() {
    const savedGame = localStorage.getItem('mithril_save');
    if (savedGame) {
        gameState = JSON.parse(savedGame);
        updateGameUI();
        showScreen('game-screen');
        addLog('Partida carregada!');
        return true;
    }
    return false;
}

function resetGame() {
    localStorage.removeItem('mithril_save');
    location.reload();
}

// ==================== INICIALIZACIÓN ====================

window.addEventListener('load', () => {
    // Intentar cargar partida guardada
    if (localStorage.getItem('mithril_save')) {
        if (confirm('S\'ha detectat una partida guardada. Vols continuar?')) {
            loadGame();
        }
    }
});
