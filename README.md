# ⚔️ MITHRIL - Dungeon Terminal RPG

Versió web del joc d'aventures RPG MITHRIL amb estil terminal retro i temàtica de mazmorra pixel art.

![Dungeon](https://img.shields.io/badge/theme-dungeon-8B4513?style=for-the-badge)
![Terminal](https://img.shields.io/badge/style-terminal-D4AF37?style=for-the-badge)
![RPG](https://img.shields.io/badge/genre-RPG-red?style=for-the-badge)

## 🎮 Jugar Ara

**[https://tu-usuario.github.io/mithril-game](https://tu-usuario.github.io/mithril-game)**

## 🚀 Desplegar a GitHub Pages

### Pas 1: Crear Repositori

1. Ves a [GitHub](https://github.com)
2. Crea un nou repositori anomenat `mithril-game`
3. Marca'l com a **Públic**

### Pas 2: Pujar Arxius

**Opció A - Des de GitHub Web:**
1. Clic a "Add file" → "Upload files"
2. Arrossega: `index.html`, `game.js`, `README.md`
3. Commit changes

**Opció B - Des de Terminal:**
```bash
git init
git add .
git commit -m "Joc Mithril"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/mithril-game.git
git push -u origin main
```

### Pas 3: Activar Pages

1. Settings → Pages
2. Source: **main**
3. Save
4. Espera 2-3 minuts
5. Visita: `https://tu-usuario.github.io/mithril-game`

## 🎯 Com Jugar

### Controls
- Escriu números per seleccionar opcions (1, 2, 3...)
- Escriu noms d'objectes per usar-los
- Prem **Enter** per enviar

### Objectiu
Arribar al cim de la muntanya i derrotar **Glaurung** per obtenir el **Mithril**.

## 🗺️ Història del Joc

### Ruta 1 - El Camí
- Camina i lluita contra enemics
- Al km 10: **Poble** amb mercat i taberna
- Compra objectes, aposta monedes

### Ruta 2 - La Plana
- Enemics més forts
- Al km 10: **Ciutat** amb armeria, plaça i castell
- **Pista important**: Escolta la cançó del vell a la plaça
- **Contrasenya del castell**: Descobreix-la!
- **Boss**: Rei de la Muntanya

### Ruta 3 - La Muntanya
- Ascensió final
- Textos narratius cada 2 km
- Al km 10: **Boss Final** - Glaurung el Drac

## 🏆 Races

### 🏹 Elf
**Estadístiques:**
- Vida: 30
- Atac: 20
- Armadura: 0
- Agilitat: 100

**Avantatges:** Màxima agilitat, perfecte per fugir  
**Desavantatges:** Poca vida

### ⚔️ Humà
**Estadístiques:**
- Vida: 35
- Atac: 20
- Armadura: 0
- Agilitat: 75

**Avantatges:** Equilibrat  
**Desavantatges:** Cap especialització

### 🛡️ Nan
**Estadístiques:**
- Vida: 30
- Atac: 15
- Armadura: 20
- Agilitat: 20

**Avantatges:** Molt resistent  
**Desavantatges:** Lent, difícil fugir

## 👾 Enemics

### Ruta 1
| Enemic | Vida | Atac | Armadura | Precisió | EXP |
|--------|------|------|----------|----------|-----|
| Goblin | 30 | 10 | 0 | 75% | 20 |
| Esquelet | 20 | 25 | 0 | 50% | 20 |
| Troll | 50 | 30 | 0 | 50% | 35 |

### Ruta 2
| Enemic | Vida | Atac | Armadura | Precisió | EXP |
|--------|------|------|----------|----------|-----|
| Fangus Mutant | 60 | 10 | 15 | 70% | 30 |
| Llop | 30 | 35 | 0 | 60% | 45 |
| Drac Jove | 85 | 45 | 5 | 35% | 70 |

### Bosses
| Boss | Vida | Atac | Armadura | Precisió |
|------|------|------|----------|----------|
| Rei de la Muntanya | 200 | 75 | 20 | 90% |
| Glaurung | 250 | 75 | 10 | 90% |

## 🎒 Objectes

### Consumibles
- **Poció** - Restaura 2 vida
- **Poció Gran** - Restaura 3 vida
- **Bolet** - +1 atac temporal
- **Bolet Gran** - +2 atac temporal
- **Sopa** - +2 armadura

### Equipables (Armes)
- **Espassa** - +15 atac
- **Destral** - +20 atac
- **Arc** - +15 atac
- **Puñal** - +10 atac

### Equipables (Armadura)
- **Pechera** - +10 armadura
- **Escut** - +15 armadura

### Equipables (Accessoris)
- **Anell** - +1 atac (⚠️ **IMPORTANT** per evento especial!)
- **Capa** - +10 agilitat
- **Escata de Drac** - +10 atac (⚠️ **MOLT IMPORTANT** per final!)

## 🔑 Secrets i Consells

### 🎵 La Cançó del Vell
A la plaça de la ciutat, un vell canta:
> *"La muntanya ens dóna fred, i el castell un gran poder.*  
> *Però la bèstia més temuda, la que escup el foc i mai perduda,*  
> *És la resposta al que vols sentir. Per poder seguir..."*

**Pista:** La contrasenya del castell està en la cançó.

### 🐉 Evento del Drac Jove
Si tens l'**Anell** quan lluites contra el Drac Jove, passa algo especial...
Rebràs una **Escata de Drac** que et serà útil al final!

### 💀 El Rei de la Muntanya
Si mors contra el Rei, tindràs una segona oportunitat...
I descobriràs un poder ocult: **Python**.

### ⛰️ La Muntanya Final
Si portes l'**Escata de Drac** a la batalla final, el Drac Jove t'ajudarà!

## 💡 Estratègies

### Gestió de Recursos
- Guarda **pocions** per bosses
- Compra objectes al poble abans de continuar
- Aposta **prudentment** a la taberna

### Combat
- **Elfs**: Fuig d'enemics difícils
- **Nans**: Aguanta i ataca
- **Humans**: Adaptable, tria segons situació

### Progressió
1. Recull monedes a Ruta 1
2. Compra objectes al poble
3. Aposta per més monedes
4. Compra armes a l'armeria (Ruta 2)
5. Derrota el Rei (necessites ser fort!)
6. Puja la muntanya amb bon equipament

## 🎨 Característiques Visuals

- **Efecte CRT**: Parpadeo de pantalla retro
- **Torxes animades**: Flames que es mouen
- **Colors temàtics**: Or, marró, terra
- **Font pixel**: Press Start 2P
- **Decoracions**: Cranis, espases, escuts
- **Efectes de text**: Brillantor en textos importants

## 🛠️ Tecnologies

- HTML5
- CSS3 (animacions, efectes)
- JavaScript Vanilla (sense frameworks)
- Font: Press Start 2P (Google Fonts)
- LocalStorage (guardats futurs)

## 📱 Compatibilitat

✅ Chrome, Firefox, Safari, Edge  
✅ Mòbils i tablets  
✅ Qualsevol dispositiu modern  

## 🎯 Diferències amb la Versió Python

### ✅ Implementat
- ✅ Totes les 3 rutes
- ✅ Tots els enemics
- ✅ Sistema de combat complet
- ✅ Poble amb mercat i taberna
- ✅ Ciutat amb armeria, plaça i castell
- ✅ Evento del Rei
- ✅ Muntanya amb narrativa
- ✅ Boss final Glaurung
- ✅ Events especials (anell, escata)
- ✅ Final del joc amb crèdits

### ⚠️ No Implementat
- ❌ Sistema d'equipament (només consumibles)
- ❌ Arxius ASCII externs
- ❌ Sistema d'experiència/nivells
- ❌ Guardat persistent entre sessions

## 🐛 Solucionar Problemes

**El joc no carrega:**
- Comprova la consola del navegador (F12)
- Assegura't que `game.js` estigui al mateix directori

**No puc escriure:**
- Fes clic al camp d'entrada
- El joc espera un número/text específic

**El text va massa ràpid:**
- Els diàlegs tenen sleep() per timing
- És normal en alguns navegadors

## 📜 Crèdits

**Joc Original:** Manel Roca  
**Versió Web:** Adaptació JavaScript  
**Font:** Press Start 2P (Google Fonts)  
**Tema:** Dungeon Pixel Art Retro  

## 📄 Llicència

© Manel Roca - Ús educatiu i personal

---

```
          ▄▄▄▄███▄▄▄▄    ▄█      ███        ▄█    █▄       
        ▄██▀▀▀███▀▀▀██▄ ███  ▀█████████▄   ███    ███     
        ███   ███   ███ ███▌    ▀███▀▀██   ███    ███     
        ███   ███   ███ ███▌     ███   ▀  ▄███▄▄▄▄███▄▄  
        ███   ███   ███ ███▌     ███     ▀▀███▀▀▀▀███▀  
        ███   ███   ███ ███      ███       ███    ███   
        ███   ███   ███ ███      ███       ███    ███     
         ▀█   ███   █▀  █▀      ▄████▀     ███    █▀      
                                                          
                    ® Manel Roca                               
```

**⚔️ Bona sort, aventurer! ⚔️**
