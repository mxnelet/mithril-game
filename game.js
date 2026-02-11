// ==================== DATOS Y CONFIGURACIÓN ====================

const ENEMIES = {
    "goblin": { vida: 30, vidaMax: 30, atac: 10, armadura: 0, precisió: 75, experiència: 20 },
    "esquelet": { vida: 20, vidaMax: 20, atac: 25, armadura: 0, precisió: 50, experiència: 20 },
    "troll": { vida: 50, vidaMax: 50, atac: 30, armadura: 0, precisió: 50, experiència: 35 },
    "fangus mutant": { vida: 60, vidaMax: 60, atac: 10, armadura: 15, precisió: 70, experiència: 30 },
    "llop": { vida: 30, vidaMax: 30, atac: 35, armadura: 0, precisió: 60, experiència: 45 },
    "drac jove": { vida: 85, vidaMax: 85, atac: 45, armadura: 5, precisió: 35, experiència: 70 },
    "Glaurung": { vida: 250, vidaMax: 250, atac: 75, armadura: 10, precisió: 90, experiència: 0 },
    "Rei de la Muntanya": { vida: 200, vidaMax: 200, atac: 75, armadura: 20, precisió: 90, experiència: 0 }
};

const OBJECTES = {
    "res": ["noEquipable", "Monedes", "res", 0, 50, 1],
    "pechera": ["Equipable", "Armadura", "armadura", 10, 3, 1],
    "espassa": ["Equipable", "Arma", "atac", 15, 3, 1],
    "pocio": ["noEquipable", "Consumible", "vida", 2, 22, 1],
    "bolet": ["noEquipable", "Consumible", "atac", 1, 22, 1],
    "anell": ["Equipable", "Accesori", "atac", 1, 0, 1],
    "capa": ["Equipable", "Accesori", "agilitat", 10, 0, 1],
    "sopa": ["noEquipable", "Consumible", "armadura", 2, 0, 1],
    "pocio gran": ["noEquipable", "Consumible", "vida", 3, 22, 2],
    "bolet gran": ["noEquipable", "Consumible", "atac", 2, 22, 2],
    "escut": ["Equipable", "Armadura", "armadura", 15, 3, 2],
    "destral": ["Equipable", "Arma", "atac", 20, 3, 2],
    "escata": ["Equipable", "Accesori", "atac", 10, 0, 2],
    "arc": ["Equipable", "Arma", "atac", 15, 0, 2],
    "puñal": ["Equipable", "Arma", "atac", 10, 0, 2]
};

const ASCII_LOGO = `
          ▄▄▄▄███▄▄▄▄    ▄█      ███        ▄█    █▄       ▄████████  ▄█   ▄█       
        ▄██▀▀▀███▀▀▀██▄ ███  ▀█████████▄   ███    ███     ███    ███ ███  ███       
        ███   ███   ███ ███▌    ▀███▀▀██   ███    ███     ███    ███ ███▌ ███       
        ███   ███   ███ ███▌     ███   ▀  ▄███▄▄▄▄███▄▄  ▄███▄▄▄▄██▀ ███▌ ███       
        ███   ███   ███ ███▌     ███     ▀▀███▀▀▀▀███▀  ▀▀███▀▀▀▀▀   ███▌ ███       
        ███   ███   ███ ███      ███       ███    ███   ▀███████████ ███  ███       
        ███   ███   ███ ███      ███       ███    ███     ███    ███ ███  ███▌    ▄ 
         ▀█   ███   █▀  █▀      ▄████▀     ███    █▀      ███    ███ █▀   █████▄▄██ 
                                                          ███    ███      ▀         

                                        ® Manel Roca                               
`;

// ==================== ESTADO DEL JUEGO ====================

let gameState = {
    partida: {
        nueva_partida: true,
        nom: "",
        lvl: 1,
        exp: 0,
        event_anell: false,
        event_plaça: false,
        event_castell: false,
        derrota_rei: false,
        missatge: false,
        events_ciutat: false
    },
    stats: {
        vida: 35,
        atac: 20,
        armadura: 0,
        agilitat: 75,
        monedes: 0,
        raça: "humà"
    },
    rutas: {
        km: 0,
        ruta: 1,
        evento: false,
        dins_event: false
    },
    inventari: {
        inventari_buit: true
    },
    currentEnemy: null,
    enemyName: "",
    waitingForInput: false,
    inputCallback: null
};

// ==================== SISTEMA TERMINAL ====================

const terminal = {
    output: document.getElementById('terminal-output'),
    input: document.getElementById('user-input'),
    
    print(text, className = '') {
        const line = document.createElement('div');
        if (className) line.className = className;
        line.innerHTML = text;
        this.output.appendChild(line);
        this.output.scrollTop = this.output.scrollHeight;
    },
    
    clear() {
        this.output.innerHTML = '';
    },
    
    async getInput(callback) {
        gameState.waitingForInput = true;
        gameState.inputCallback = callback;
        this.input.disabled = false;
        this.input.focus();
    },
    
    processInput(input) {
        this.print(`<span class="color-gold">▶ ${input}</span>`);
        this.input.value = '';
        
        if (gameState.waitingForInput && gameState.inputCallback) {
            gameState.waitingForInput = false;
            const callback = gameState.inputCallback;
            gameState.inputCallback = null;
            callback(input);
        }
    }
};

// ==================== UTILIDADES ====================

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function random(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min, max) {
    return Math.random() * (max - min) + min;
}

function checkLife(hp) {
    return hp > 0;
}

function canBuy(monedes, preu) {
    return monedes - preu;
}

function calcDany(stats_p, stats_e, atacant) {
    let dany_base, armadura_objectiu;
    
    if (atacant === "player") {
        dany_base = stats_p.atac * 0.5;
        armadura_objectiu = stats_e.armadura;
    } else {
        const probabilitat_encert = stats_e.precisió / 100.0;
        if (Math.random() >= probabilitat_encert) {
            terminal.print(`<span class="color-gray">L'enemic ha fallat!</span>`);
            return 0;
        }
        dany_base = stats_e.atac * 0.5;
        armadura_objectiu = stats_p.armadura;
    }
    
    const rng = randomFloat(0.9, 1.1);
    const dany_ajustat = dany_base * rng;
    const factor_resistencia = 1 - (armadura_objectiu / 200);
    let dany_despres_armadura = dany_ajustat * factor_resistencia;
    
    const es_critic = Math.random() < 0.1;
    if (es_critic) {
        dany_despres_armadura *= 2;
        terminal.print(`<span class="color-magenta">Cop Crític!</span>`);
    }
    
    return Math.max(1, Math.round(dany_despres_armadura));
}

function fugir(stats_p, stats_e) {
    const prob_base = stats_p.agilitat / 100;
    const penalitzacio_atac = stats_e.atac * 0.005;
    let prob_final = prob_base - penalitzacio_atac;
    prob_final = Math.max(0.01, Math.min(1.0, prob_final));
    return Math.random() < prob_final;
}

function objecteRandom(ruta) {
    let probabilitat_total = 0;
    const items_disponibles = {};
    
    for (const [item, propietats] of Object.entries(OBJECTES)) {
        if (propietats[5] === ruta || item === "res") {
            const probabilitat = propietats[4];
            probabilitat_total += probabilitat;
            items_disponibles[item] = propietats;
        }
    }
    
    const tirada = random(1, probabilitat_total);
    let probabilitat_acumulada = 0;
    
    for (const [item, propietats] of Object.entries(items_disponibles)) {
        probabilitat_acumulada += propietats[4];
        if (tirada <= probabilitat_acumulada) {
            return item;
        }
    }
    
    return "res";
}

function obtenirObjecte(ob) {
    const inventari = gameState.inventari;
    const objectes = OBJECTES;
    const estat_inicial = objectes[ob][0];
    
    if (ob in inventari) {
        inventari[ob][0] += 1;
    } else {
        inventari[ob] = [1, estat_inicial];
    }
    
    inventari.inventari_buit = false;
    return ob;
}

function gamble(aposta) {
    const rng = random(1, 101);
    return rng >= 1 && rng <= 45;
}

// ==================== MENÚ PRINCIPAL ====================

async function menuPrincipal() {
    terminal.clear();
    terminal.print(`<div class="ascii-art">${ASCII_LOGO}</div>`);
    terminal.print('');
    
    if (gameState.partida.nueva_partida) {
        terminal.print('Nova partida --- Sortir');
        terminal.print('     1              2  ');
    } else {
        terminal.print('Continuar --- Nova partida --- Sortir');
        terminal.print('    0              1              2  ');
    }
    
    terminal.print('');
    terminal.print(': ');
    
    await terminal.getInput(async (input) => {
        const op = parseInt(input);
        
        if (gameState.partida.nueva_partida && (op === 1 || op === 2)) {
            await menuInici(op);
        } else if (!gameState.partida.nueva_partida && (op === 0 || op === 1 || op === 2)) {
            await menuInici(op);
        } else {
            terminal.print('');
            await menuPrincipal();
        }
    });
}

async function menuInici(op) {
    terminal.print('');
    
    if (op === 0) {
        terminal.print("S'ha carregat la partida correctament.");
        await sleep(1000);
        await bucleJoc();
    } else if (op === 1) {
        gameState.partida = {
            nueva_partida: true,
            nom: "",
            lvl: 1,
            exp: 0,
            event_anell: false,
            event_plaça: false,
            event_castell: false,
            derrota_rei: false,
            missatge: false,
            events_ciutat: false
        };
        gameState.inventari = { inventari_buit: true };
        terminal.print("S'ha inicialitzat l'estat del joc. A punt per crear el nou personatge.");
        await sleep(1000);
        await crearPersonatge();
    } else if (op === 2) {
        terminal.print("Adéu.");
    }
}

// ==================== CREACIÓ DE PERSONATGE ====================

async function crearPersonatge() {
    terminal.print('');
    terminal.print("Quin és el teu nom? ");
    
    await terminal.getInput(async (nom) => {
        if (!nom.trim()) {
            terminal.print("El nom no pot estar buit.");
            await crearPersonatge();
            return;
        }
        
        gameState.partida.nom = nom.trim();
        await seleccionarRaca();
    });
}

async function seleccionarRaca() {
    terminal.print('');
    terminal.print('--- Selecció de Raça ---');
    terminal.print('');
    terminal.print('1. Elf (Àgil, menys vida)');
    terminal.print('2. Humà (Estàndard, equilibrat)');
    terminal.print('3. Nan (Resistent, menys atac i agilitat)');
    terminal.print('');
    terminal.print('Tria la teva raça (1, 2, 3): ');
    
    await terminal.getInput(async (input) => {
        const op_raca = parseInt(input);
        
        if (op_raca === 1 || op_raca === 2 || op_raca === 3) {
            restablirStats(op_raca);
            gameState.partida.nueva_partida = false;
            gameState.partida.lvl = 1;
            gameState.partida.exp = 0;
            
            terminal.print('');
            terminal.print(`<span class="color-green">Personatge creat: ${gameState.partida.nom} (${gameState.stats.raça}), nivell: ${gameState.partida.lvl}, vida: ${gameState.stats.vida}</span>`);
            await sleep(2000);
            await bucleJoc();
        } else {
            terminal.print("Opció no vàlida. Tria 1, 2 o 3.");
            await seleccionarRaca();
        }
    });
}

function restablirStats(race) {
    if (race === 1) {
        gameState.stats = { vida: 30, atac: 20, armadura: 0, agilitat: 100, monedes: 0, raça: "elf" };
    } else if (race === 2) {
        gameState.stats = { vida: 35, atac: 20, armadura: 0, agilitat: 75, monedes: 0, raça: "humà" };
    } else if (race === 3) {
        gameState.stats = { vida: 30, atac: 15, armadura: 20, agilitat: 20, monedes: 0, raça: "nan" };
    }
    
    gameState.rutas = { km: 0, ruta: 1, evento: false, dins_event: false };
}

// ==================== BUCLE PRINCIPAL ====================

async function bucleJoc() {
    while (true) {
        const ruta = gameState.rutas.ruta;
        const km = gameState.rutas.km;
        
        // Evento especial en km 10 de ruta 1
        if (ruta === 1 && km === 10 && !gameState.rutas.dins_event) {
            await eventoPueblo();
            continue;
        }
        
        // Evento especial en km 10 de ruta 2
        if (ruta === 2 && km === 10 && !gameState.rutas.dins_event) {
            await eventoCiutat();
            continue;
        }
        
        // Ruta 3 - Muntanya
        if (ruta === 3) {
            await rutaMuntanya();
            break;
        }
        
        terminal.print('');
        terminal.print('');
        terminal.print(`<span class="color-cyan">${gameState.partida.nom}</span> --- vida: ${gameState.stats.vida}, ruta: ${gameState.rutas.ruta}, km: ${gameState.rutas.km}`);
        terminal.print('');
        terminal.print('Caminar --- inventari --- Equipar --- Stats --- Sortir del Joc');
        terminal.print(`${gameState.partida.nom}, ets a la ruta ${gameState.rutas.ruta}, que vols fer? (1,2,3,4,5) `);
        
        await terminal.getInput(async (input) => {
            const op = parseInt(input);
            terminal.print('');
            
            if (op === 1) {
                await caminar();
            } else if (op === 2) {
                await seeInventary();
            } else if (op === 3) {
                terminal.print("Funció d'equipar encara no implementada en aquesta versió web.");
            } else if (op === 4) {
                veureStats();
            } else if (op === 5) {
                terminal.print("Partida guardada!");
                await sleep(1000);
                await menuPrincipal();
                return;
            }
        });
    }
}

// ==================== CAMINAR ====================

async function caminar() {
    gameState.rutas.km += 1;
    terminal.print("Has caminat 1km");
    
    const n = random(1, 11);
    
    if (gameState.rutas.ruta !== 3) {
        if (n >= 1 && n <= 8) {
            const resultat = await batalla(gameState.rutas.ruta);
            terminal.print('');
            
            if (resultat === "perd") {
                terminal.print('<span class="color-red">Has mort.</span>');
                terminal.print('');
                terminal.print(`${gameState.partida.nom} --- Ruta ${gameState.rutas.ruta}, km: ${gameState.rutas.km}`);
                await sleep(3000);
                gameState.partida = {
                    nueva_partida: true,
                    nom: "",
                    lvl: 1,
                    exp: 0,
                    event_anell: false,
                    event_plaça: false,
                    event_castell: false,
                    derrota_rei: false,
                    missatge: false,
                    events_ciutat: false
                };
                await menuPrincipal();
                return;
            } else if (resultat === "fugit") {
                if (gameState.stats.monedes >= 3) {
                    terminal.print(`Se t'han caigut 3 <span class="color-yellow">monedes</span> mentres fugies...`);
                    gameState.stats.monedes -= 3;
                }
            } else if (resultat === "guanya") {
                const objecte_rng = objecteRandom(gameState.rutas.ruta);
                if (objecte_rng !== "res") {
                    terminal.print(`<span class="color-magenta">Has trobat un objecte!</span>`);
                    terminal.print(`+1 <span class="color-magenta">${objecte_rng}</span>`);
                    obtenirObjecte(objecte_rng);
                } else {
                    terminal.print(`Has trobat 5 <span class="color-yellow">monedes!</span>`);
                    gameState.stats.monedes += 5;
                }
            }
        } else if (n >= 9 && n <= 10) {
            terminal.print("Has trobat un objecte!");
            const objecte_rng = objecteRandom(gameState.rutas.ruta);
            if (objecte_rng !== "res") {
                terminal.print(`+1 <span class="color-magenta">${objecte_rng}</span>`);
                obtenirObjecte(objecte_rng);
            }
        }
    }
}

// ==================== BATALLA ====================

async function batalla(ruta) {
    let enemic_nom;
    const rng = random(1, 101);
    
    if (ruta === 1) {
        if (rng >= 1 && rng <= 10) enemic_nom = "troll";
        else if (rng >= 11 && rng <= 55) enemic_nom = "goblin";
        else enemic_nom = "esquelet";
    } else if (ruta === 2) {
        if (rng >= 1 && rng <= 50) enemic_nom = "fangus mutant";
        else if (rng >= 51 && rng <= 85) enemic_nom = "llop";
        else enemic_nom = "drac jove";
    } else if (ruta === 3) {
        enemic_nom = "Glaurung";
    }
    
    // Evento especial del castillo
    if (gameState.partida.event_castell && !gameState.partida.events_ciutat) {
        enemic_nom = "Rei de la Muntanya";
        terminal.print(`El <span class="color-magenta">${enemic_nom}</span> et desafia!`);
    } else if (enemic_nom === "Glaurung") {
        terminal.print(`El Drac <span class="color-red">${enemic_nom}</span> et desafia!`);
        if (gameState.inventari["escata"]) {
            terminal.print(`<span class="color-green">Glaurung ha perdut 50 de vida per la batalla anterior!</span>`);
        }
    } else {
        terminal.print(`Te trobes contra un <span class="color-red">${enemic_nom}</span>!`);
    }
    
    // Evento especial del anillo con el drac jove
    if (enemic_nom === "drac jove" && gameState.inventari["anell"] && !gameState.partida.event_anell) {
        await sleep(1000);
        terminal.print('');
        terminal.print('...');
        await sleep(2000);
        terminal.print('');
        terminal.print("El drac està reaccionant al resplandor del teu anell!");
        await sleep(2000);
        terminal.print('');
        terminal.print('...');
        await sleep(2000);
        terminal.print('');
        terminal.print("Sembla que li has caigut bé al drac");
        await sleep(2000);
        terminal.print('');
        terminal.print("El drac s'ha anat volant.");
        await sleep(2000);
        terminal.print('');
        terminal.print(`Has trobat una <span class="color-magenta">escata de drac</span> al terra!`);
        await sleep(2000);
        obtenirObjecte("escata");
        gameState.partida.event_anell = true;
        return "drac";
    }
    
    const enemic_actual = { ...ENEMIES[enemic_nom] };
    
    if (enemic_nom === "Glaurung" && gameState.inventari["escata"]) {
        enemic_actual.vida -= 50;
    }
    
    gameState.currentEnemy = enemic_actual;
    gameState.enemyName = enemic_nom;
    
    while (true) {
        terminal.print('');
        
        const print_stats_e = `vida: ${enemic_actual.vida}, atac: ${enemic_actual.atac}, armadura: ${enemic_actual.armadura}, precisió: ${enemic_actual.precisió}`;
        terminal.print(`<span class="color-red">${print_stats_e}</span>`);
        terminal.print('');
        terminal.print(`<span class="color-blue">${gameState.partida.nom} --- vida: ${gameState.stats.vida}</span>`);
        
        if (enemic_nom === "Rei de la Muntanya" && gameState.partida.derrota_rei) {
            terminal.print(`Atacar --- Inventari --- <span class="color-magenta">Python</span>`);
        } else {
            terminal.print('Atacar --- Inventari --- Fugir');
        }
        
        terminal.print('Que vols fer? (1,2,3) ');
        
        const result = await new Promise((resolve) => {
            terminal.getInput(async (input) => {
                const op = parseInt(input);
                terminal.print('');
                
                if (op === 1) {
                    const dany_jugador = calcDany(gameState.stats, enemic_actual, 'player');
                    terminal.print(`Ataques al ${enemic_nom}.`);
                    terminal.print(`<span class="color-blue">L'has ferit i li has llevat ${dany_jugador} de vida.</span>`);
                    
                    enemic_actual.vida = Math.max(0, enemic_actual.vida - dany_jugador);
                    
                    if (!checkLife(enemic_actual.vida)) {
                        terminal.print('');
                        if (enemic_nom === "Glaurung") {
                            terminal.print('');
                            terminal.print(`<span class="color-red">Glaurung:</span> Vaja, realment ets més fort del que esperava.`);
                            await sleep(3000);
                        }
                        terminal.print(`<span class="color-green">Has derrotat al ${enemic_nom}!</span>`);
                        terminal.print(`+${enemic_actual.experiència} EXP`);
                        gameState.partida.exp += enemic_actual.experiència;
                        resolve("guanya");
                        return;
                    }
                    
                    const dany_enemic = calcDany(gameState.stats, enemic_actual, 'enemic');
                    if (dany_enemic > 0) {
                        terminal.print(`<span class="color-red">El ${enemic_nom} t'ha ferit i t'ha llevat ${dany_enemic} de vida</span>`);
                        gameState.stats.vida = Math.max(0, gameState.stats.vida - dany_enemic);
                    }
                    
                    if (!checkLife(gameState.stats.vida)) {
                        resolve("perd");
                        return;
                    }
                    
                    resolve("continua");
                } else if (op === 2) {
                    await seeInventary();
                    resolve("continua");
                } else if (op === 3) {
                    if (enemic_nom === "Glaurung") {
                        terminal.print("No pots fugir del drac.");
                        resolve("continua");
                    } else if (gameState.partida.derrota_rei && enemic_nom === "Rei de la Muntanya") {
                        // Evento especial Python
                        await sleep(1000);
                        terminal.print(`<span class="color-magenta">Rei:</span> ...`);
                        terminal.print('');
                        await sleep(1000);
                        terminal.print(`<span class="color-magenta">Rei:</span> A què estàs esperant?`);
                        terminal.print('');
                        await sleep(2000);
                        terminal.print(`<span class="color-magenta">Rei:</span> Que està passant?`);
                        terminal.print('');
                        await sleep(2000);
                        terminal.print(`<span class="color-magenta">Rei:</span> No és possible...`);
                        terminal.print('');
                        await sleep(5000);
                        terminal.print(`<span class="color-red">vida: 0, atac: 0, armadura: 0, precisió: 0,</span>`);
                        terminal.print('');
                        await sleep(3000);
                        terminal.print("Has derrotat al Rei de la Muntanya.");
                        terminal.print('');
                        gameState.rutas.km = 0;
                        gameState.rutas.ruta = 3;
                        resolve("guanya");
                    } else if (enemic_nom === "Rei de la Muntanya") {
                        terminal.print("No pots fugir del Rei.");
                        resolve("continua");
                    } else {
                        const intentar_fugir = fugir(gameState.stats, enemic_actual);
                        if (intentar_fugir) {
                            terminal.print("Has fugit exitosament.");
                            resolve("fugit");
                        } else {
                            terminal.print("No has aconseguit fugir.");
                            resolve("continua");
                        }
                    }
                } else {
                    resolve("continua");
                }
            });
        });
        
        if (result !== "continua") {
            return result;
        }
    }
}

// ==================== CONTINÚA EN EL SIGUIENTE COMENTARIO ====================
// Debido a limitaciones de longitud, continuaré en la siguiente parte...

// ==================== INVENTARI ====================

async function seeInventary() {
    terminal.print('');
    
    if (gameState.inventari.inventari_buit) {
        terminal.print("El teu inventari està buit.");
        return;
    }
    
    const items_consumibles = {};
    const items_equipables = {};
    
    for (const [item, dades] of Object.entries(gameState.inventari)) {
        if (item === "inventari_buit") continue;
        
        const quantitat = dades[0];
        const estat = dades[1];
        
        if (estat === "noEquipable") {
            items_consumibles[item] = quantitat;
        } else {
            items_equipables[item] = quantitat;
        }
    }
    
    if (Object.keys(items_consumibles).length > 0) {
        terminal.print('<span class="color-green">--- Consumibles ---</span>');
        for (const [item, quantitat] of Object.entries(items_consumibles)) {
            terminal.print(`${item}: ${quantitat}`);
        }
    }
    
    if (Object.keys(items_equipables).length > 0) {
        terminal.print('<span class="color-magenta">--- Equipables ---</span>');
        for (const [item, quantitat] of Object.entries(items_equipables)) {
            terminal.print(`${item}: ${quantitat}`);
        }
    }
    
    terminal.print('');
    terminal.print('Vols emprar un objecte? (nom de l\'objecte / no)');
    
    await terminal.getInput(async (input) => {
        const item = input.trim();
        
        if (item.toLowerCase() === 'no') {
            return;
        }
        
        if (item in gameState.inventari && item !== "inventari_buit") {
            emprar(item);
        } else {
            terminal.print("Objecte no trobat a l'inventari.");
        }
    });
}

function emprar(item) {
    const inventari = gameState.inventari;
    const objectes = OBJECTES;
    
    if (!(item in inventari) || !(item in objectes)) {
        terminal.print("Error: Ítem no vàlid o inexistent.");
        return;
    }
    
    const quantitat_actual = inventari[item][0];
    const estat_inventari = inventari[item][1];
    const propietats = objectes[item];
    const estatistica = propietats[2];
    const valor = propietats[3];
    
    if (quantitat_actual < 1) {
        terminal.print(`No et queden ${item} per emprar.`);
        return;
    }
    
    if (estat_inventari !== "noEquipable") {
        terminal.print(`L'objecte '${item}' és equipable, no consumible.`);
        return;
    }
    
    if (estatistica in gameState.stats) {
        gameState.stats[estatistica] += valor;
        inventari[item][0] -= 1;
        
        const color = estatistica === 'vida' ? 'color-green' : 'color-blue';
        terminal.print(`<span class="${color}">Has emprat ${item}. ${estatistica} ha pujat en ${valor}. Ara tens ${gameState.stats[estatistica]} de ${estatistica}.</span>`);
        
        if (inventari[item][0] === 0) {
            delete inventari[item];
            const remaining = Object.keys(inventari).filter(k => k !== 'inventari_buit');
            if (remaining.length === 0) {
                inventari.inventari_buit = true;
            }
        }
    } else {
        terminal.print(`Error: L'estadística '${estatistica}' no existeix.`);
    }
}

// ==================== STATS ====================

function veureStats() {
    let print_stats = "";
    for (const [item, valor] of Object.entries(gameState.stats)) {
        print_stats += `${item}: ${valor}, `;
    }
    terminal.print('');
    terminal.print(`<span class="color-yellow">${print_stats}</span>`);
}

// ==================== EVENTO DEL PUEBLO (KM 10, RUTA 1) ====================

async function eventoPueblo() {
    gameState.rutas.dins_event = true;
    terminal.print("¡Has trobat un poble!");
    terminal.print('');
    
    const mercat = { "anell": [1, 10], "capa": [1, 10], "sopa": [3, 5] };
    
    while (true) {
        terminal.print(`Al poble hi ha un <span class="color-magenta">mercat</span> i una <span class="color-magenta">taberna</span> / (sortir del poble)`);
        terminal.print('                     1            2               3        ');
        terminal.print('');
        terminal.print('On vols anar? (1,2,3): ');
        
        const opcio = await new Promise(resolve => {
            terminal.getInput(input => {
                const op = parseInt(input);
                terminal.print('');
                resolve(op);
            });
        });
        
        if (opcio === 3) {
            gameState.rutas.km = 0;
            gameState.rutas.ruta = 2;
            gameState.rutas.dins_event = false;
            break;
        } else if (opcio === 2) {
            // Taberna - Apostar
            while (true) {
                let m = gameState.stats.monedes;
                terminal.print(`En aquesta taberna pots apostar les teves <span class="color-yellow">monedes!</span>`);
                terminal.print(`<span class="color-yellow">Monedes:</span> ${m}`);
                terminal.print('');
                terminal.print('Vols apostar? (s,n): ');
                
                const resp = await new Promise(resolve => {
                    terminal.getInput(input => {
                        terminal.print('');
                        resolve(input.toLowerCase().replace(/\s/g, ''));
                    });
                });
                
                if (resp === 's') {
                    if (m <= 0) {
                        terminal.print("No tens cap moneda!");
                    } else {
                        terminal.print('Quantes monedes vols apostar jugant a les cartes? ');
                        const apostaInput = await new Promise(resolve => {
                            terminal.getInput(input => {
                                terminal.print('');
                                resolve(parseInt(input));
                            });
                        });
                        
                        if (apostaInput >= 1 && apostaInput <= m) {
                            const resultat = gamble(apostaInput);
                            if (resultat) {
                                terminal.print(`¡Has guanyat, <span class="color-yellow">+${apostaInput} Monedes</span>!`);
                                gameState.stats.monedes += apostaInput;
                            } else {
                                terminal.print(`Has perdut... <span class="color-red">-${apostaInput} Monedes.</span>`);
                                gameState.stats.monedes -= apostaInput;
                            }
                        } else {
                            terminal.print(`L'aposta ha d'estar entre 1 i ${m}`);
                        }
                    }
                } else if (resp === 'n') {
                    break;
                }
            }
        } else if (opcio === 1) {
            // Mercat
            while (true) {
                if (Object.keys(mercat).length === 0 || Object.values(mercat).every(v => v[0] <= 0)) {
                    terminal.print('');
                    terminal.print(`<span class="color-cyan">No hi ha res més per comprar</span>`);
                    terminal.print('');
                    break;
                }
                
                let print_mercat = "";
                for (const [item, dades] of Object.entries(mercat)) {
                    if (dades[0] > 0) {
                        print_mercat += `--- <span class="color-white">${item}(${dades[0]})</span>, <span class="color-yellow">preu:</span> ${dades[1]} `;
                    }
                }
                
                terminal.print(print_mercat);
                terminal.print('');
                terminal.print(`<span class="color-yellow">Monedes: ${gameState.stats.monedes}</span>`);
                terminal.print('');
                terminal.print("Que vols comprar? ('s' per sortir): ");
                
                const compra = await new Promise(resolve => {
                    terminal.getInput(input => {
                        terminal.print('');
                        resolve(input.trim());
                    });
                });
                
                if (compra === 's') {
                    break;
                }
                
                if (compra in mercat && mercat[compra][0] > 0) {
                    const preu = mercat[compra][1];
                    const r = canBuy(gameState.stats.monedes, preu);
                    if (r >= 0) {
                        terminal.print(`Has comprat (${compra}) per (${preu}) monedes.`);
                        obtenirObjecte(compra);
                        mercat[compra][0] -= 1;
                        gameState.stats.monedes = r;
                    } else {
                        terminal.print(`<span class="color-red">No tens monedes suficients.</span>`);
                    }
                    terminal.print('');
                }
            }
        }
    }
}

// ==================== EVENTO DE LA CIUTAT (KM 10, RUTA 2) ====================

async function eventoCiutat() {
    gameState.rutas.dins_event = true;
    const armeria = { "arc": [1, 15], "puñal": [1, 10] };
    const password = "drac";
    
    terminal.print('');
    await sleep(1000);
    terminal.print("Has arribat a una gran ciutat a vora d'una montanya!");
    terminal.print('');
    
    while (true) {
        if (gameState.partida.events_ciutat) {
            terminal.print('(sortir de la ciutat)');
            terminal.print('          1          ');
            terminal.print('');
            terminal.print('Què vols fer? (1): ');
            
            await terminal.getInput(input => {
                terminal.print('');
                if (parseInt(input) === 1) {
                    gameState.rutas.ruta = 3;
                    gameState.rutas.km = 1;
                    gameState.rutas.dins_event = false;
                    gameState.rutas.evento = false;
                }
            });
            break;
        }
        
        if (gameState.partida.missatge) {
            terminal.print(`<span class="color-red">Has mort.</span>`);
            terminal.print('');
            await sleep(1000);
            terminal.print('...');
            terminal.print('');
            await sleep(3000);
            terminal.print("Encara no has complert la teva missió.");
            terminal.print('');
            await sleep(3000);
            terminal.print(`<span class="color-cyan">${gameState.partida.nom}</span>: ???`);
            terminal.print('');
            await sleep(2000);
            terminal.print("Has arribat a una gran ciutat a vora d'una montanya!");
            terminal.print('');
            gameState.partida.missatge = false;
        }
        
        terminal.print(`A la ciutat hi ha una <span class="color-magenta">armeria</span>, una <span class="color-magenta">plaça</span> i un gran <span class="color-magenta">castell</span> / (sortir de la ciutat)`);
        terminal.print('                         1           2                3               4');
        terminal.print('');
        terminal.print('On vols anar? (1,2,3,4): ');
        
        const op = await new Promise(resolve => {
            terminal.getInput(input => {
                terminal.print('');
                resolve(parseInt(input));
            });
        });
        
        if (op === 2) {
            // Plaça
            terminal.print("Hi ha molta gent a la plaça.");
            await sleep(1000);
            
            if (!gameState.partida.event_plaça) {
                terminal.print(`<span class="color-blue">Un home vell amb barba et mira mentre canta una cançó molt antiga...</span>`);
                await sleep(2000);
                terminal.print(`<span class="color-green">'La muntanya ens dóna fred, i el castell un gran poder.`);
                await sleep(2000);
                terminal.print(`Però la bèstia més temuda, la que escup el foc i mai perduda,`);
                await sleep(2000);
                terminal.print(`És la resposta al que vols sentir. Per poder seguir...'</span>`);
                await sleep(3000);
                gameState.partida.event_plaça = true;
                terminal.print(`<span class="color-gray">La gent parla dels seus negocis, però no hi ha res més d'interès aquí.</span>`);
                terminal.print('');
                await sleep(1000);
            } else if (gameState.partida.derrota_rei) {
                terminal.print(`<span class="color-blue">Un home vell amb barba et mira i s'acosta a tu...</span>`);
                await sleep(2000);
                terminal.print(`<span class="color-blue">Vell:</span> Això no és coincidencia, has de seguir endavant.`);
                terminal.print('');
                await sleep(1000);
                terminal.print(`<span class="color-gray">La gent parla dels seus negocis, però no hi ha res més d'interès aquí.</span>`);
                terminal.print('');
                await sleep(1000);
            } else {
                terminal.print(`<span class="color-gray">La gent parla dels seus negocis, però no hi ha res més d'interès aquí.</span>`);
            }
            terminal.print('');
        } else if (op === 1) {
            // Armeria
            while (true) {
                if (Object.keys(armeria).length === 0 || Object.values(armeria).every(v => v[0] <= 0)) {
                    terminal.print('');
                    terminal.print(`<span class="color-cyan">No hi ha res més per comprar</span>`);
                    terminal.print('');
                    break;
                }
                
                let print_mercat = "";
                for (const [item, dades] of Object.entries(armeria)) {
                    if (dades[0] > 0) {
                        print_mercat += `--- <span class="color-white">${item}(${dades[0]})</span>, <span class="color-yellow">preu:</span> ${dades[1]} `;
                    }
                }
                
                terminal.print(print_mercat);
                terminal.print('');
                terminal.print(`<span class="color-yellow">Monedes: ${gameState.stats.monedes}</span>`);
                terminal.print('');
                terminal.print("Que vols comprar? ('s' per sortir): ");
                
                const compra = await new Promise(resolve => {
                    terminal.getInput(input => {
                        terminal.print('');
                        resolve(input.trim());
                    });
                });
                
                if (compra === 's') {
                    break;
                }
                
                if (compra in armeria && armeria[compra][0] > 0) {
                    const preu = armeria[compra][1];
                    const r = canBuy(gameState.stats.monedes, preu);
                    if (r >= 0) {
                        terminal.print(`Has comprat (${compra}) per (${preu}) monedes.`);
                        obtenirObjecte(compra);
                        armeria[compra][0] -= 1;
                        gameState.stats.monedes = r;
                    } else {
                        terminal.print(`<span class="color-red">No tens monedes suficients.</span>`);
                    }
                    terminal.print('');
                }
            }
        } else if (op === 4) {
            if (gameState.partida.events_ciutat) {
                gameState.rutas.km = 0;
                gameState.rutas.ruta = 3;
                gameState.rutas.dins_event = false;
                break;
            } else {
                terminal.print('...');
                terminal.print('');
                await sleep(1000);
                terminal.print("Sent que encara no hauría d'abandonar la ciutat.");
                terminal.print('');
            }
        } else if (op === 3) {
            // Castell
            await sleep(1000);
            terminal.print("Un guarda s'acosta a tu.");
            await sleep(1000);
            terminal.print("Contrasenya? ");
            
            const word = await new Promise(resolve => {
                terminal.getInput(input => {
                    resolve(input.toLowerCase().replace(/\s/g, ''));
                });
            });
            
            await sleep(2000);
            
            if (word === password) {
                terminal.print('');
                terminal.print('...');
                terminal.print('');
                await sleep(2000);
                terminal.print('Pots passar.');
                terminal.print('');
                await sleep(3000);
                terminal.print("Avançes pels passadísos del palau mentres observes les pintures i escultures");
                terminal.print('');
                await sleep(4000);
                terminal.print("Arribes a la sala del tró.");
                terminal.print('');
                await sleep(4000);
                terminal.print("Et trobes davant del rei, la seva presencia fa que et costi respirar");
                terminal.print('');
                await sleep(3000);
                terminal.print('...');
                terminal.print('');
                await sleep(3000);
                terminal.print(`<span class="color-magenta">Rei:</span> Qui ets tu? No sembles d'aquestes terres.`);
                terminal.print('');
                await sleep(3000);
                terminal.print(`<span class="color-magenta">Rei:</span> <span class="color-cyan">${gameState.partida.nom}</span>?`);
                terminal.print('');
                await sleep(2000);
                terminal.print(`<span class="color-magenta">Rei:</span> Si...`);
                terminal.print('');
                await sleep(3000);
                terminal.print(`<span class="color-magenta">Rei:</span> Ja he escoltat aquest nom abans...`);
                terminal.print('');
                await sleep(3000);
                terminal.print(`<span class="color-magenta">Rei:</span> Digue'm, <span class="color-cyan">${gameState.partida.nom}</span>, quines són les teves intencions presentant-te al meu palau?: `);
                
                await terminal.getInput(async (input) => {
                    terminal.print('');
                    terminal.print(`<span class="color-magenta">Rei:</span> En realitat no m'importa.`);
                    terminal.print('');
                    await sleep(3000);
                    terminal.print(`<span class="color-red">Sents com la mirada del rei et gela la sang.</span>`);
                    terminal.print('');
                    await sleep(2000);
                    
                    gameState.partida.event_castell = true;
                    const resultat = await batalla(2);
                    
                    if (resultat === "perd") {
                        await sleep(1000);
                        terminal.print('');
                        gameState.partida.derrota_rei = true;
                        gameState.partida.missatge = true;
                    } else if (resultat === "guanya") {
                        await sleep(5000);
                        terminal.print("Tothom t'està mirant");
                        terminal.print('');
                        await sleep(4000);
                        terminal.print("El silenci és tan gran que pots sentir el teu propi batec");
                        terminal.print('');
                        await sleep(5000);
                        terminal.print("El consejer del rei s'acosta a tu lentament.");
                        terminal.print('');
                        await sleep(5000);
                        terminal.print(`<span class="color-magenta">Consejer:</span> Has aconseguit el què tots creiem impossible`);
                        terminal.print('');
                        await sleep(5000);
                        terminal.print(`<span class="color-magenta">Consejer:</span> Ens has alliberat de la tirania del Rei`);
                        terminal.print('');
                        await sleep(5000);
                        terminal.print(`<span class="color-magenta">Consejer:</span> Segons la llei, ara tu has de gobernar la ciutat sota la muntanya.`);
                        terminal.print('');
                        await sleep(5000);
                        terminal.print(`<span class="color-green">+100 vida, +100 atac, +30 armadura</span>`);
                        gameState.stats.vida += 100;
                        gameState.stats.atac += 100;
                        gameState.stats.armadura += 30;
                        terminal.print('');
                        await sleep(2000);
                        terminal.print(`<span class="color-magenta">Consejer:</span> Ara, endinsa't a la muntanya per complir la profecia, confiam en tu.`);
                        terminal.print('');
                        await sleep(5000);
                        gameState.rutas.km = 0;
                        gameState.rutas.ruta = 3;
                        gameState.rutas.dins_event = false;
                        gameState.partida.events_ciutat = true;
                    }
                });
            } else {
                terminal.print('...');
                terminal.print('');
                await sleep(2000);
                terminal.print('Fora d\'aqui.');
                terminal.print('');
                await sleep(1000);
            }
        }
    }
}

// ==================== RUTA 3 - MUNTANYA ====================

async function rutaMuntanya() {
    terminal.print('');
    await sleep(2000);
    
    while (true) {
        terminal.print('');
        terminal.print(`<span class="color-cyan">${gameState.partida.nom}</span> --- vida: ${gameState.stats.vida}, Muntanya, km: ${gameState.rutas.km}`);
        terminal.print('');
        terminal.print('Caminar --- Stats --- Sortir del Joc');
        terminal.print(`${gameState.partida.nom}, ets a la ruta ${gameState.rutas.ruta}, que vols fer? (1,2,3) `);
        
        const op = await new Promise(resolve => {
            terminal.getInput(input => {
                terminal.print('');
                resolve(parseInt(input));
            });
        });
        
        if (op === 1) {
            gameState.rutas.km += 1;
            terminal.print("Has caminat 1km");
            terminal.print('');
            await sleep(500);
            
            if (gameState.rutas.km === 2) {
                terminal.print("Començes a veure antigues escriptures a les parets, no entens res del que expliquen.");
                terminal.print('');
                await sleep(3000);
            }
            
            if (gameState.rutas.km === 4) {
                terminal.print("L'atmosfera de la muntanya fa que et costi respirar.");
                terminal.print('');
                await sleep(3000);
            }
            
            if (gameState.rutas.km === 6) {
                terminal.print("Avançes per una sortida i començes a escalar la muntanya per fora.");
                terminal.print('');
                await sleep(3000);
            }
            
            if (gameState.rutas.km === 8) {
                terminal.print("Veus unes escales que semblen infinites, les segueixes.");
                terminal.print('');
                await sleep(3000);
            }
            
            if (gameState.rutas.km === 10) {
                await sleep(3000);
                terminal.print('...');
                terminal.print('');
                await sleep(3000);
                terminal.print("Has arribat al punt més àlgid de la muntanya");
                terminal.print('');
                await sleep(3000);
                terminal.print("Veus una pila amb un mineral brillant adalt de tot.");
                terminal.print('');
                await sleep(3000);
                terminal.print("Et sents observat");
                terminal.print('');
                await sleep(3000);
                terminal.print("Un gran drac es fa veure davant teu.");
                terminal.print('');
                await sleep(3000);
                terminal.print(`<span class="color-red">???:</span> Quin ${gameState.stats.raça} s'atreveix a perturbar el meu somni?`);
                terminal.print('');
                await sleep(3000);
                terminal.print(`<span class="color-red">???:</span> Mmm`);
                terminal.print('');
                await sleep(3000);
                terminal.print(`<span class="color-red">???:</span> Portes la corona del rei, tot i així, no ets el rei que jo conec`);
                terminal.print('');
                await sleep(3000);
                terminal.print(`<span class="color-red">???:</span> Sembla que ha arribat el moment que estava esperant`);
                terminal.print('');
                await sleep(3000);
                terminal.print(`<span class="color-red">???:</span> Si vols obtenir el <span class="color-mithril">Mithril</span>, hauràs de derrotar-me en batalla`);
                terminal.print('');
                await sleep(3000);
                
                if (gameState.inventari["escata"]) {
                    terminal.print("Sembla que el vent se remou darrera teu.");
                    terminal.print('');
                    await sleep(3000);
                    terminal.print("És el jove drac que et va obsequiar amb la seva escata!");
                    terminal.print('');
                    await sleep(3000);
                    terminal.print("Les dues bèsties començen a lluitar violentament.");
                    terminal.print('');
                    await sleep(3000);
                    terminal.print("El drac jove ha mort, però ha ferit de gravetat a l'altre.");
                    terminal.print('');
                    await sleep(3000);
                }
                
                const resultat = await batalla(3);
                
                if (resultat === "guanya") {
                    terminal.print('');
                    terminal.print("Avançes al costat del drac caigut.");
                    terminal.print('');
                    await sleep(3000);
                    terminal.print(`T'acostes al <span class="color-mithril">Mithril</span>.`);
                    terminal.print('');
                    await sleep(3000);
                    terminal.print('');
                    terminal.print("Hi ha una escriptura gravada al mineral.");
                    terminal.print('');
                    await sleep(3000);
                    terminal.print(`<span class="color-blue">${gameState.partida.nom}:</span> final.json?`);
                    await sleep(3000);
                    
                    terminal.print('');
                    terminal.print('');
                    terminal.print(`<span class="color-green glow-text">Ho has aconseguit, ${gameState.partida.nom}, has alliberat aquest mon de la corrupcio, ara pots descansar.</span>`);
                    terminal.print('');
                    terminal.print('');
                    terminal.print('<span class="color-magenta">--- CRÈDITS ---</span>');
                    terminal.print('');
                    terminal.print('MITHRIL - Aventura RPG');
                    terminal.print('® Manel Roca');
                    terminal.print('');
                    terminal.print('Versió Web');
                    terminal.print('Adaptació a JavaScript/HTML');
                    terminal.print('');
                    terminal.print('<span class="color-yellow">Gràcies per jugar!</span>');
                    
                    await sleep(8000);
                    gameState.partida.nueva_partida = true;
                    await menuPrincipal();
                    return;
                } else if (resultat === "perd") {
                    terminal.print(`<span class="color-red">Has mort.</span>`);
                    terminal.print('');
                    await sleep(1000);
                    terminal.print(`<span class="color-red">Tal vegada en un altre vida serà.</span>`);
                    terminal.print('');
                    await sleep(5000);
                    terminal.print(`${gameState.partida.nom} --- Ruta ${gameState.rutas.ruta}, km: ${gameState.rutas.km}`);
                    gameState.partida.nueva_partida = true;
                    await sleep(3000);
                    await menuPrincipal();
                    return;
                }
            } else {
                terminal.print("No has trobat res.");
            }
        } else if (op === 2) {
            veureStats();
        } else if (op === 3) {
            terminal.print("Partida guardada!");
            await sleep(1000);
            await menuPrincipal();
            return;
        }
    }
}

// ==================== INICIALITZACIÓ ====================

document.getElementById('user-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const input = e.target.value.trim();
        if (input) {
            terminal.processInput(input);
        }
    }
});

window.addEventListener('load', () => {
    menuPrincipal();
});
