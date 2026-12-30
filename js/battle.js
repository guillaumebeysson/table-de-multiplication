import {
    BOSS_MAX_HP,
    HERO_MAX_HP,
    CRIT_SPEED_MS,
    CHRONO_DURATION_MS,
    FEEDBACK_OK_MS,
    FEEDBACK_ERR_MS,
    TIERS,
    PRESTIGE_HP_BONUS,
    TOTAL_STARS_MAX,
    toRoman,
    getTableRewardConfig
} from "./config.js";
import { makeHeroSVG, makePetSVG } from "./svg.js";
import { BOSSES, SHOP_HEROES, SHOP_WEAPONS, BADGES, getWeaponStats } from "./data.js";
import {
    save,
    persistSave,
    getTableEntry,
    getTotalStars,
    canPrestige,
    getWeaponLevel,
    getEquippedPet,
    getHeroSkin,
    getHardFactsList,
    recordHardFactSuccess,
    recordHardFactFail
} from "./storage.js";
import { SFX, vibrate } from "./audio.js";
import { el } from "./dom.js";
import { battle, timers, clearAllBattleTimers } from "./state.js";
import {
    shuffle,
    renderStarsHTML,
    showToast,
    spawnParticlesAt,
    spawnFloatDamage,
    triggerClassAnim,
    showScreen,
    updateHud
} from "./ui.js";

function getCurrentWeaponAndStats() {
    const weapon = SHOP_WEAPONS.find((w) => w.id === save.equippedWeapon) || SHOP_WEAPONS[0];
    const level = getWeaponLevel(weapon.id);
    const stats = getWeaponStats(weapon, level);
    return { weapon, level, stats };
}

function ensureWeaponStatusEl() {
    let node = document.getElementById("weapon-status-bar");
    if (!node && el.playArea) {
        node = document.createElement("div");
        node.id = "weapon-status-bar";
        node.className = "weapon-status-bar hidden";
        el.playArea.prepend(node);
    }
    return node;
}

/* -------------------------
   PRÉPARATION DES QUESTIONS & COMBAT
   ------------------------- */
function computeEffectiveOptions(mode, tier) {
    const base = {
        reverse: Boolean(save.options.reverse),
        missing: Boolean(save.options.missing),
        chrono: Boolean(save.options.chrono),
        revenge: Boolean(save.options.revenge)
    };
    if (mode === "table") {
        const cfg = TIERS[tier] || TIERS.bronze;
        if (cfg.forcedReverse) base.reverse = true;
        if (cfg.forcedChrono) base.chrono = true;
    }
    return base;
}

function buildQuestionObj(a, b) {
    const opts = battle.effectiveOptions;
    const rev = opts.reverse && Math.random() < 0.5;
    const showA = rev ? b : a;
    const showB = rev ? a : b;
    const product = a * b;

    const autoMissingChance =
        battle.mode === "table" && !opts.missing
            ? (TIERS[battle.tier]?.autoMissingChance || 0)
            : 0;
    const useMissing = opts.missing || (autoMissingChance > 0 && Math.random() < autoMissingChance);

    if (useMissing) {
        const hideFirst = Math.random() < 0.45;
        return {
            a,
            b,
            showA,
            showB,
            product,
            slot: hideFirst ? "op1" : "op2",
            expected: hideFirst ? showA : showB,
            maxLen: 2
        };
    }

    return {
        a,
        b,
        showA,
        showB,
        product,
        slot: "result",
        expected: product,
        maxLen: 3
    };
}

export function startBattle(mode, config = {}) {
    clearAllBattleTimers();
    battle.mode = mode;
    battle.tier = mode === "table" ? (config.tier || "bronze") : "bronze";
    battle.table = config.table || 2;
    battle.mixTables = config.mixTables || [];
    battle.bossId = mode === "table" ? battle.table : mode;
    battle.effectiveOptions = computeEffectiveOptions(mode, battle.tier);

    // Modes crédités pour les 96 étoiles
    const activeModes = [];
    if (battle.effectiveOptions.reverse) activeModes.push("reverse");
    if (battle.effectiveOptions.missing) activeModes.push("missing");
    if (battle.effectiveOptions.chrono) activeModes.push("chrono");
    if (activeModes.length === 0) activeModes.push("normal");
    else activeModes.push("normal");
    battle.activeModes = activeModes;

    const prestigeHpBonus = save.prestige * PRESTIGE_HP_BONUS;

    let pool = [];
    if (mode === "table") {
        for (let m = 1; m <= 10; m++) pool.push({ a: battle.table, b: m });
        const tierCfg = TIERS[battle.tier] || TIERS.bronze;
        battle.bossMaxHp = tierCfg.hp + prestigeHpBonus;
        const pTag = save.prestige > 0 ? ` • P${toRoman(save.prestige)}` : "";
        el.currentTableTitle.textContent = `Table de ${battle.table} (${tierCfg.icon} ${tierCfg.label}${pTag})`;
    } else if (mode === "mix") {
        const allPairs = [];
        battle.mixTables.forEach((t) => {
            for (let m = 1; m <= 10; m++) allPairs.push({ a: t, b: m });
        });
        pool = shuffle(allPairs).slice(0, 12);
        battle.bossMaxHp = BOSS_MAX_HP + prestigeHpBonus;
        el.currentTableTitle.textContent = battle.mixTables.length === 8
            ? "Mélange (2–9)"
            : `Mélange (${battle.mixTables.join(",")})`;
    } else if (mode === "hard") {
        const hardList = getHardFactsList();
        pool = hardList.slice(0, 10).map((f) => ({ a: f.a, b: f.b }));
        battle.bossMaxHp = Math.max(1, Math.min(BOSS_MAX_HP, pool.length)) + prestigeHpBonus;
        el.currentTableTitle.textContent = "Calculs difficiles";
    }

    const { stats: weaponStats } = getCurrentWeaponAndStats();

    battle.queue = shuffle(pool);
    battle.bossHp = battle.bossMaxHp;
    battle.heroHp = HERO_MAX_HP;
    battle.burnPending = 0;
    battle.iceShields = weaponStats.shieldCharges || 0;
    battle.hitsLanded = 0;
    battle.input = "";
    battle.combo = 0;
    battle.maxCombo = 0;
    battle.attacks = 0;
    battle.mistakes = 0;
    battle.crits = 0;
    battle.speedCrits = 0;
    battle.coinsGained = 0;
    battle.startTime = Date.now();
    battle.isLocked = false;
    battle.isActive = true;

    const boss = BOSSES[battle.bossId];
    const heroMeta = SHOP_HEROES.find((h) => h.id === save.equippedHero) || SHOP_HEROES[0];
    const heroSkin = getHeroSkin(heroMeta.id);
    const pet = getEquippedPet();

    el.arena.dataset.theme = boss.theme;
    el.bossNameLabel.textContent = mode === "table" && battle.tier !== "bronze"
        ? `${boss.name} (${TIERS[battle.tier].label})`
        : boss.name;
    el.bossSprite.className = "fighter-sprite boss-sprite";
    el.bossSprite.innerHTML = boss.svg;
    el.heroName.textContent = heroMeta.name;
    el.heroSprite.className = "fighter-sprite";
    el.heroSprite.innerHTML = makeHeroSVG(heroMeta.id, heroSkin);

    if (el.petSprite) {
        if (pet) {
            el.petSprite.innerHTML = makePetSVG(pet.id);
            el.petSprite.classList.remove("hidden");
        } else {
            el.petSprite.innerHTML = "";
            el.petSprite.classList.add("hidden");
        }
    }

    el.playArea.classList.remove("hidden");
    el.resultPanel.classList.add("hidden");
    el.resultPanel.classList.remove("is-defeat");
    el.damageLayer.innerHTML = "";
    el.chronoBarWrap.classList.toggle("hidden", !battle.effectiveOptions.chrono);

    updateBattleUI();
    showScreen(el.gameScreen);
    nextQuestion();
}

export function updateBattleUI() {
    el.bossHpVal.textContent = String(Math.max(0, battle.bossHp));
    el.bossHpMax.textContent = String(battle.bossMaxHp);
    const pct = Math.max(0, Math.min(100, (battle.bossHp / battle.bossMaxHp) * 100));
    el.bossHpFill.style.width = `${pct}%`;
    el.bossHpBarWrap.setAttribute("aria-valuemax", String(battle.bossMaxHp));
    el.bossHpBarWrap.setAttribute("aria-valuenow", String(Math.max(0, battle.bossHp)));
    el.bossHpFill.classList.toggle("hp-mid", pct <= 55 && pct > 25);
    el.bossHpFill.classList.toggle("hp-low", pct <= 25);

    let heartsStr = "";
    for (let i = 0; i < HERO_MAX_HP; i++) {
        heartsStr += i < battle.heroHp ? "❤️" : "🖤";
    }
    el.heroHearts.textContent = heartsStr;

    el.battleCoinsGained.textContent = `+${battle.coinsGained}`;

    if (battle.combo >= 2) {
        el.comboBadge.textContent = `🔥 x${battle.combo}`;
        el.comboBadge.classList.remove("hidden");
    } else {
        el.comboBadge.classList.add("hidden");
    }

    const statusEl = ensureWeaponStatusEl();
    if (statusEl) {
        const { weapon, stats } = getCurrentWeaponAndStats();
        const chips = [];

        if (battle.burnPending > 0) {
            chips.push(`<span class="ws-chip is-fire">🔥 Brûlure prête (-${battle.burnPending} PV)</span>`);
        }
        if (weapon.id === "ice" && battle.iceShields > 0) {
            chips.push(`<span class="ws-chip is-ice">🧊 Bouclier ×${battle.iceShields}</span>`);
        }
        if (weapon.id === "ice" && battle.effectiveOptions.chrono) {
            const sec = (stats.chronoBonusMs / 1000).toFixed(1).replace(".0", "").replace(".", ",");
            chips.push(`<span class="ws-chip is-ice">⏱️ +${sec} s</span>`);
        }
        if (weapon.id === "bolt") {
            chips.push(`<span class="ws-chip is-bolt">⚡ Double ${Math.round(stats.doubleChance * 100)}%</span>`);
        }
        if (weapon.id === "rainbow") {
            const bonus = Math.floor(battle.combo / stats.comboStep) * stats.comboDmg;
            chips.push(`<span class="ws-chip is-rainbow">🌈 Combo +${bonus} dégât</span>`);
        }
        if (weapon.id === "astral") {
            chips.push(`<span class="ws-chip is-astral">🌟 Pièces +${Math.round((stats.coinMult - 1) * 100)}%</span>`);
        }
        if (weapon.id === "galaxy") {
            const inCycle = battle.hitsLanded % stats.supernovaEvery;
            const isNext = inCycle === stats.supernovaEvery - 1;
            chips.push(
                isNext
                    ? `<span class="ws-chip is-galaxy is-ready">🪐 SUPERNOVA PRÊTE (+${stats.supernovaDmg}) !</span>`
                    : `<span class="ws-chip is-galaxy">🪐 Supernova ${inCycle}/${stats.supernovaEvery}</span>`
            );
        }

        if (chips.length > 0) {
            statusEl.innerHTML = chips.join("");
            statusEl.classList.remove("hidden");
        } else {
            statusEl.innerHTML = "";
            statusEl.classList.add("hidden");
        }
    }
}

export function renderQuestionInput() {
    const q = battle.currentQ;
    if (!q) return;

    const val = battle.input;
    const fill = (node, slotName, text) => {
        if (q.slot === slotName) {
            node.className = `answer-slot${val !== "" ? " is-filled" : ""}`;
            node.textContent = val !== "" ? val : "?";
        } else {
            node.className = "";
            node.textContent = String(text);
        }
    };

    fill(el.op1, "op1", q.showA);
    fill(el.op2, "op2", q.showB);
    fill(el.opResult, "result", q.product);
}

function getCritThresholdMs() {
    const pet = getEquippedPet();
    return CRIT_SPEED_MS + (pet?.speedBonusMs || 0);
}

function startCritIndicator() {
    if (timers.critIndicator) clearTimeout(timers.critIndicator);
    const thresholdMs = getCritThresholdMs();
    const thresholdSec = (thresholdMs / 1000).toFixed(1).replace(".0", "").replace(".", ",");
    if (battle.combo >= 2) {
        el.critReadyIndicator.textContent = "🔥 CRITIQUE PRÊT";
        el.critReadyIndicator.className = "crit-indicator is-guaranteed";
    } else {
        el.critReadyIndicator.textContent = `⚡ Rapide < ${thresholdSec}s`;
        el.critReadyIndicator.className = "crit-indicator";
        timers.critIndicator = setTimeout(() => {
            if (battle.combo < 2) {
                el.critReadyIndicator.classList.add("is-expired");
            }
        }, thresholdMs);
    }
}

function startChrono() {
    if (timers.chrono) {
        clearInterval(timers.chrono);
        timers.chrono = null;
    }
    if (!battle.effectiveOptions.chrono) return;

    const { stats: weaponStats } = getCurrentWeaponAndStats();
    const durationMs = CHRONO_DURATION_MS + (weaponStats.chronoBonusMs || 0);

    const started = Date.now();
    el.chronoBarFill.style.width = "100%";
    el.chronoBarFill.classList.remove("is-urgent");

    timers.chrono = setInterval(() => {
        if (!battle.isActive || battle.isLocked) return;
        const left = Math.max(0, durationMs - (Date.now() - started));
        const pct = (left / durationMs) * 100;
        el.chronoBarFill.style.width = `${pct}%`;
        el.chronoBarFill.classList.toggle("is-urgent", pct <= 35);
        if (left <= 0) {
            clearInterval(timers.chrono);
            timers.chrono = null;
            handleWrongAnswer(true);
        }
    }, 60);
}

function nextQuestion() {
    if (!battle.isActive) return;

    // Pouvoir Brûlure (Boule de feu) : dégâts bonus au début du tour suivant
    let burnMsg = "";
    if (battle.burnPending > 0) {
        const burnDmg = battle.burnPending;
        battle.burnPending = 0;
        battle.bossHp = Math.max(0, battle.bossHp - burnDmg);

        triggerClassAnim(el.bossSprite, "anim-hurt", 380);
        const rect = el.bossSprite.getBoundingClientRect();
        spawnParticlesAt(
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
            16,
            ["#F97316", "#EF4444", "#FDE047"]
        );
        spawnFloatDamage(`-${burnDmg} 🔥`, "dmg-crit", 68, 28);
        SFX.hit(1);
        updateBattleUI();

        if (battle.bossHp <= 0) {
            battle.isLocked = true;
            el.feedback.textContent = `🔥 KO par brûlure ! (-${burnDmg} PV)`;
            el.feedback.className = "feedback crit";
            timers.feedback = setTimeout(() => finishBattle(true), 750);
            return;
        }
        burnMsg = `🔥 Brûlure ! (-${burnDmg} PV)`;
    }

    if (battle.queue.length === 0) {
        if (battle.mode === "table") {
            for (let m = 1; m <= 10; m++) battle.queue.push({ a: battle.table, b: m });
        } else if (battle.mode === "mix") {
            battle.mixTables.forEach((t) => battle.queue.push({ a: t, b: 1 + Math.floor(Math.random() * 10) }));
        } else {
            const hard = getHardFactsList();
            battle.queue = hard.length ? hard.map((f) => ({ a: f.a, b: f.b })) : [{ a: 7, b: 8 }];
        }
        battle.queue = shuffle(battle.queue);
    }

    const pair = battle.queue.shift();
    battle.currentQ = buildQuestionObj(pair.a, pair.b);
    battle.input = "";
    battle.isLocked = false;
    battle.qStartTime = Date.now();

    if (burnMsg) {
        el.feedback.textContent = burnMsg;
        el.feedback.className = "feedback crit";
    } else {
        el.feedback.textContent = "";
        el.feedback.className = "feedback";
    }

    renderQuestionInput();
    updateBattleUI();
    startCritIndicator();
    startChrono();
}

/* -------------------------
   MÉCANIQUES DE RÉPONSE & COMBAT
   ------------------------- */
function handleCorrectAnswer() {
    battle.isLocked = true;
    if (timers.chrono) {
        clearInterval(timers.chrono);
        timers.chrono = null;
    }

    const elapsedMs = Date.now() - battle.qStartTime;
    const isSpeedCrit = elapsedMs <= getCritThresholdMs();
    const isComboCrit = battle.combo >= 2;
    const isCrit = isSpeedCrit || isComboCrit;

    battle.combo++;
    battle.hitsLanded++;
    battle.maxCombo = Math.max(battle.maxCombo, battle.combo);
    battle.attacks++;
    if (isCrit) battle.crits++;
    if (isSpeedCrit) battle.speedCrits++;

    const { weapon, stats: weaponStats } = getCurrentWeaponAndStats();
    const weaponBonus = weaponStats.dmgBonus || 0;
    const pet = getEquippedPet();
    const petDmgBonus = pet?.dmgBonus || 0;
    const petCritBonus = isCrit ? (pet?.critDmgBonus || 0) : 0;

    // Pouvoir Rayon magique (bonus selon le combo actuel)
    const comboBonus = weaponStats.comboStep > 0
        ? Math.floor(battle.combo / weaponStats.comboStep) * weaponStats.comboDmg
        : 0;

    // Pouvoir Sceptre Galactique (Supernova tous les N coups)
    const isSupernova = weaponStats.supernovaEvery > 0 &&
        (battle.hitsLanded % weaponStats.supernovaEvery === 0);
    const supernovaBonus = isSupernova ? weaponStats.supernovaDmg : 0;

    const baseDmg = isCrit ? 2 : 1;
    const singleHitDmg = baseDmg + weaponBonus + petDmgBonus + petCritBonus + comboBonus + supernovaBonus;

    // Pouvoir Éclair (chance de double coup)
    const isDouble = weaponStats.doubleChance > 0 && Math.random() < weaponStats.doubleChance;
    const dmg = isDouble ? singleHitDmg * 2 : singleHitDmg;

    battle.bossHp = Math.max(0, battle.bossHp - dmg);

    // Pouvoir Boule de feu (brûlure au prochain tour si boss encore debout)
    if (weaponStats.burnDmg > 0 && battle.bossHp > 0) {
        battle.burnPending = weaponStats.burnDmg;
    }

    // Gains de pièces rééquilibrés selon table, palier, familier et Lame Astrale
    const reward = getTableRewardConfig(battle.mode, battle.table, battle.mixTables);
    const tierMult = battle.mode === "table" ? (TIERS[battle.tier]?.coinMult || 1) : 1;
    const baseCoin = isCrit ? reward.crit : reward.hit;
    const petCoinBonus = (pet?.coinPerHit || 0) + (isCrit ? (pet?.coinPerCrit || 0) : 0);
    const coinMult = weaponStats.coinMult || 1;
    const coinGain = Math.round((Math.round(baseCoin * tierMult) + petCoinBonus) * coinMult);
    battle.coinsGained += coinGain;

    recordHardFactSuccess(battle.currentQ.a, battle.currentQ.b, battle.mode === "hard");

    const extras = [];
    if (comboBonus > 0) extras.push(`🌈+${comboBonus}`);
    if (weaponStats.burnDmg > 0 && battle.bossHp > 0) extras.push(`🔥 Brûlure`);
    if (coinMult > 1) extras.push(`+${Math.round((coinMult - 1) * 100)}%🪙`);

    if (isSupernova) {
        el.feedback.textContent = `🪐 SUPERNOVA ! (-${dmg} PV)`;
        el.feedback.className = "feedback crit";
        SFX.crit(8);
        vibrate([40, 20, 60, 20, 80]);
    } else if (isDouble) {
        el.feedback.textContent = `⚡ DOUBLE COUP ! (-${dmg} PV)${isCrit ? " • CRIT" : ""}`;
        el.feedback.className = "feedback crit";
        SFX.crit(battle.combo + 2);
        vibrate([30, 15, 30, 15, 45]);
    } else if (isCrit) {
        const why = isSpeedCrit && isComboCrit
            ? "Rapide + Série"
            : isSpeedCrit
                ? "Réponse éclair"
                : `Série x${battle.combo}`;
        const extStr = extras.length ? ` • ${extras.join(" ")}` : "";
        el.feedback.textContent = `💥 CRITIQUE (-${dmg} PV) • ${why}${extStr}`;
        el.feedback.className = "feedback crit";
        SFX.crit(battle.combo);
        vibrate([30, 20, 45]);
    } else {
        const extStr = extras.length ? ` • ${extras.join(" ")}` : "";
        el.feedback.textContent = `⚔️ Touché ! (-${dmg} PV)${extStr}`;
        el.feedback.className = "feedback success";
        SFX.hit(battle.combo);
        vibrate(25);
    }

    el.projectile.textContent = weapon.icon;
    el.projectile.classList.remove("hidden", "fire-hero", "fire-hero-crit", "fire-boss");
    void el.projectile.offsetWidth;
    el.projectile.classList.add(isCrit || isSupernova || isDouble ? "fire-hero-crit" : "fire-hero");

    triggerClassAnim(el.heroSprite, "anim-lunge-right", 380);
    if (el.petSprite && !el.petSprite.classList.contains("hidden")) {
        triggerClassAnim(el.petSprite, "anim-pet-cheer", 450);
    }

    timers.impact = setTimeout(() => {
        if (!battle.isActive) return;
        triggerClassAnim(el.bossSprite, "anim-hurt", 420);
        triggerClassAnim(el.arena, isCrit || isSupernova || isDouble ? "shake-heavy" : "shake-light", 420);
        if (isCrit || isSupernova || isDouble) {
            triggerClassAnim(el.critFlash, "flash-gold", 460);
        }
        const rect = el.bossSprite.getBoundingClientRect();
        spawnParticlesAt(
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
            isSupernova ? 44 : (isCrit || isDouble ? 30 : 14),
            isSupernova
                ? ["#FDE047", "#A855F7", "#38BDF8", "#FFFFFF", "#EC4899"]
                : (isCrit || isDouble
                    ? ["#FDE047", "#F97316", "#FFFFFF", "#EC4899"]
                    : ["#38BDF8", "#FFFFFF", "#4ADE80"])
        );
        const firstLabel = isSupernova
            ? `-${dmg} NOVA!`
            : isDouble
                ? `-${singleHitDmg}`
                : isCrit
                    ? `-${dmg} CRIT!`
                    : `-${dmg}`;
        spawnFloatDamage(firstLabel, isCrit || isSupernova || isDouble ? "dmg-crit" : "dmg-normal", 76, 40);
        updateBattleUI();
    }, 200);

    if (isDouble) {
        timers.doubleHit = setTimeout(() => {
            if (!battle.isActive) return;
            triggerClassAnim(el.bossSprite, "anim-hurt", 320);
            triggerClassAnim(el.arena, "shake-light", 280);
            const rect = el.bossSprite.getBoundingClientRect();
            spawnParticlesAt(
                rect.left + rect.width / 2,
                rect.top + rect.height / 2,
                20,
                ["#FDE047", "#38BDF8", "#FFFFFF"]
            );
            spawnFloatDamage(`-${singleHitDmg} ⚡x2!`, "dmg-crit", 68, 26);
            SFX.hit(battle.combo + 2);
        }, 420);
    }

    const waitMs = (isCrit || isSupernova ? FEEDBACK_OK_MS + 180 : FEEDBACK_OK_MS) + (isDouble ? 220 : 0);
    timers.feedback = setTimeout(() => {
        el.projectile.classList.add("hidden");
        if (battle.bossHp <= 0) {
            finishBattle(true);
        } else {
            nextQuestion();
        }
    }, waitMs);
}

function handleWrongAnswer(isTimeout = false) {
    battle.isLocked = true;
    if (timers.chrono) {
        clearInterval(timers.chrono);
        timers.chrono = null;
    }

    const q = battle.currentQ;
    battle.combo = 0;
    battle.mistakes++;

    const blockedByIce = battle.iceShields > 0;
    if (blockedByIce) {
        battle.iceShields -= 1;
    } else {
        battle.heroHp = Math.max(0, battle.heroHp - 1);
    }

    recordHardFactFail(q.a, q.b);

    if (battle.effectiveOptions.revenge) {
        const insertAt = Math.min(2, battle.queue.length);
        battle.queue.splice(insertAt, 0, { a: q.a, b: q.b });
    }

    const correction = q.slot === "result"
        ? `${q.showA} × ${q.showB} = ${q.product}`
        : q.slot === "op1"
            ? `${q.expected} × ${q.showB} = ${q.product}`
            : `${q.showA} × ${q.expected} = ${q.product}`;

    if (blockedByIce) {
        el.feedback.textContent = isTimeout
            ? `🧊 Temps écoulé, bouclier de glace ! C'était ${correction}`
            : `🧊 Riposte bloquée ! C'était ${correction}`;
        el.feedback.className = "feedback success";
        SFX.click();
        vibrate([25, 20, 25]);
    } else {
        el.feedback.textContent = isTimeout
            ? `⏰ Trop lent ! C'était ${correction}`
            : `💥 Riposte ! C'était ${correction}`;
        el.feedback.className = "feedback error";
        SFX.hurt();
        vibrate([60, 40, 60]);
    }

    const boss = BOSSES[battle.bossId];
    el.projectile.textContent = boss.proj;
    el.projectile.classList.remove("hidden", "fire-hero", "fire-hero-crit", "fire-boss");
    void el.projectile.offsetWidth;
    el.projectile.classList.add("fire-boss");

    triggerClassAnim(el.bossSprite, "anim-lunge-left", 420);
    timers.impact = setTimeout(() => {
        if (!battle.isActive) return;
        if (blockedByIce) {
            const rect = el.heroSprite.getBoundingClientRect();
            spawnParticlesAt(
                rect.left + rect.width / 2,
                rect.top + rect.height / 2,
                18,
                ["#E0F2FE", "#38BDF8", "#FFFFFF"]
            );
            triggerClassAnim(el.arena, "shake-light", 300);
            spawnFloatDamage("🧊 BLOQUÉ !", "dmg-ice-block", 24, 40);
        } else {
            triggerClassAnim(el.heroSprite, "anim-hurt", 420);
            triggerClassAnim(el.arena, "shake-heavy", 420);
            triggerClassAnim(el.critFlash, "flash-red", 420);
            spawnFloatDamage("-1 ❤️", "dmg-boss-hit", 24, 42);
        }
        updateBattleUI();
    }, 200);

    timers.feedback = setTimeout(() => {
        el.projectile.classList.add("hidden");
        if (battle.heroHp <= 0) {
            finishBattle(false);
        } else {
            nextQuestion();
        }
    }, FEEDBACK_ERR_MS);
}

export function submitAnswer() {
    if (!battle.isActive || battle.isLocked) return;
    if (battle.input === "") return;

    const val = parseInt(battle.input, 10);
    if (val === battle.currentQ.expected) {
        handleCorrectAnswer();
    } else {
        handleWrongAnswer(false);
    }
}

/* -------------------------
   FIN DE COMBAT, ÉTOILES & TROPHÉES
   ------------------------- */
export function checkAndUnlockBadges(won, stars) {
    const newlyUnlocked = [];
    const unlock = (id) => {
        if (save.unlockedBadges.includes(id)) return;
        const meta = BADGES.find((b) => b.id === id);
        if (!meta) return;
        save.unlockedBadges.push(id);
        newlyUnlocked.push(meta);
    };

    if (won) {
        unlock("first_win");
        if (stars === 3) unlock("flawless");
        if (battle.speedCrits >= 3) unlock("speed_3");
        if (battle.maxCombo >= 5) unlock("combo_5");
        if (battle.mode === "mix") unlock("chimera");
        if (battle.mode === "hard") unlock("ghost");
        if (battle.effectiveOptions.missing) unlock("missing_win");

        if (battle.mode === "table" && battle.tier === "silver") unlock("silver_win");
        if (battle.mode === "table" && battle.tier === "gold") unlock("gold_win");

        const tablesRange = [2, 3, 4, 5, 6, 7, 8, 9];
        if (tablesRange.every((t) => (save.tables[t]?.wins || 0) >= 1)) unlock("all_tables");
        if (tablesRange.every((t) => (save.tables[t]?.tiers?.bronze?.stars || 0) === 3)) unlock("all_3stars");
        if (tablesRange.every((t) => (save.tables[t]?.tiers?.silver?.wins || 0) >= 1)) unlock("all_silver");
        if (tablesRange.every((t) => (save.tables[t]?.tiers?.gold?.wins || 0) >= 1)) unlock("all_gold");
        if (getTotalStars() >= TOTAL_STARS_MAX) unlock("stars_96");
    }

    if (
        save.unlockedHeroes.some((id) => id !== "knight" && !SHOP_HEROES.find((h) => h.id === id)?.prestigeReq) ||
        save.unlockedWeapons.some((id) => id !== "sword" && !SHOP_WEAPONS.find((w) => w.id === id)?.prestigeReq)
    ) {
        unlock("shopper");
    }
    if (Object.values(save.weaponLevels).some((lvl) => lvl >= 3)) unlock("weapon_max");
    if (Object.values(save.unlockedSkins).some((arr) => Array.isArray(arr) && arr.length > 0)) unlock("skin_owner");
    if (save.unlockedPets.length > 0) unlock("pet_friend");

    if (save.prestige >= 1) unlock("prestige_1");
    if (save.prestige >= 2) unlock("prestige_2");
    if (save.prestige >= 3) unlock("prestige_3");

    if (newlyUnlocked.length > 0) {
        SFX.badge();
        newlyUnlocked.forEach((b) => showToast(`🏆 Trophée : ${b.name} !`));
    }
    return newlyUnlocked;
}

function finishBattle(won) {
    battle.isActive = false;
    battle.isLocked = true;
    clearAllBattleTimers();

    const wasPrestigeReady = canPrestige();
    const durationSec = Math.max(1, Math.round((Date.now() - battle.startTime) / 1000));
    const totalAttempts = battle.attacks + battle.mistakes;
    const accuracy = totalAttempts > 0 ? Math.round((battle.attacks / totalAttempts) * 100) : 0;

    let stars = 0;
    let bonusCoins = 0;
    let newBadges = [];
    let unlockedTierMsg = "";

    if (won) {
        stars = battle.mistakes === 0 ? 3 : battle.mistakes <= 2 ? 2 : 1;

        const reward = getTableRewardConfig(battle.mode, battle.table, battle.mixTables);
        const tierMult = battle.mode === "table" ? (TIERS[battle.tier]?.coinMult || 1) : 1;
        const optBonus =
            (battle.effectiveOptions.chrono ? 8 : 0) +
            (battle.effectiveOptions.missing ? 8 : 0) +
            (battle.effectiveOptions.reverse ? 5 : 0);
        const prestigeBonus = save.prestige * 10;
        const { stats: weaponStats } = getCurrentWeaponAndStats();
        const weaponCoinMult = weaponStats.coinMult || 1;
        bonusCoins = Math.round(
            (Math.round((reward.winBase + stars * reward.perStar) * tierMult) + optBonus + prestigeBonus) *
            weaponCoinMult
        );
        battle.coinsGained += bonusCoins;

        save.stats.totalWins++;
        save.stats.totalCrits += battle.crits;
        save.stats.bestCombo = Math.max(save.stats.bestCombo, battle.maxCombo);

        if (battle.mode === "table") {
            const entry = getTableEntry(battle.table);
            const prevTier = entry.tiers[battle.tier] || { stars: 0, wins: 0, bestTimeSec: null };
            const prevSilverUnlocked = (entry.tiers.bronze.stars || 0) >= 3;
            const prevGoldUnlocked = (entry.tiers.silver.wins || 0) >= 1;

            entry.wins += 1;
            entry.bestScore = Math.max(entry.bestScore, accuracy);
            entry.bestTimeSec = entry.bestTimeSec === null ? durationSec : Math.min(entry.bestTimeSec, durationSec);
            entry.stars = Math.max(entry.stars, battle.tier === "bronze" ? stars : entry.stars);

            entry.tiers[battle.tier] = {
                stars: Math.max(prevTier.stars, stars),
                wins: prevTier.wins + 1,
                bestTimeSec: prevTier.bestTimeSec === null ? durationSec : Math.min(prevTier.bestTimeSec, durationSec)
            };

            battle.activeModes.forEach((m) => {
                entry.modeStars[m] = Math.max(entry.modeStars[m] || 0, stars);
            });

            save.tables[battle.table] = entry;

            if (!prevSilverUnlocked && (entry.tiers.bronze.stars || 0) >= 3) {
                unlockedTierMsg = "🥈 Palier Argent débloqué !";
            } else if (!prevGoldUnlocked && (entry.tiers.silver.wins || 0) >= 1) {
                unlockedTierMsg = "🥇 Palier Or (50 PV) débloqué !";
            }
        } else if (battle.mode === "mix") {
            save.stats.mixWins++;
        } else if (battle.mode === "hard") {
            save.stats.hardWins++;
        }

        el.bossSprite.classList.add("anim-boss-ko");
        el.heroSprite.classList.add("anim-hero-win");
        if (el.petSprite && !el.petSprite.classList.contains("hidden")) {
            triggerClassAnim(el.petSprite, "anim-pet-cheer", 600);
        }
        SFX.win();
        vibrate([40, 30, 60, 30, 90]);

        const rect = el.arena.getBoundingClientRect();
        spawnParticlesAt(
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
            45,
            ["#FDE047", "#4ADE80", "#38BDF8", "#EC4899", "#FFFFFF"]
        );
    } else {
        SFX.lose();
        vibrate([100, 60, 100]);
    }

    save.coins += battle.coinsGained;
    newBadges = checkAndUnlockBadges(won, stars);
    persistSave();
    updateHud();

    if (!wasPrestigeReady && canPrestige()) {
        showToast(`👑 Mode Prestige ${toRoman(save.prestige + 1)} débloqué !`);
    }

    el.playArea.classList.add("hidden");
    el.resultPanel.classList.remove("hidden");
    el.resultPanel.classList.toggle("is-defeat", !won);

    el.resultStars.innerHTML = won ? renderStarsHTML(stars) : "💔";
    el.resultTitle.textContent = won
        ? (stars === 3 ? "🏆 Victoire Parfaite !" : stars === 2 ? "🌟 Gardien Vaincu !" : "💪 Victoire !")
        : "😵 Le gardien a gagné…";

    const boss = BOSSES[battle.bossId];
    el.resultSubtitle.textContent = won
        ? (stars === 3
            ? `Tu as terrassé ${boss.name} sans aucune erreur !`
            : `Bravo, ${boss.name} est vaincu en ${durationSec} s !`)
        : `Ne te décourage pas ! Révise vite les calculs et prends ta revanche contre ${boss.name}.`;

    el.resAttacks.textContent = String(battle.attacks);
    el.resCrits.textContent = String(battle.crits);
    el.resAccuracy.textContent = `${accuracy}%`;
    el.resCoins.textContent = `+${battle.coinsGained} 🪙`;

    if (won && unlockedTierMsg) {
        el.resExtraInfo.textContent = `${unlockedTierMsg} • Temps : ${durationSec} s`;
    } else if (won) {
        el.resExtraInfo.textContent = `Temps : ${durationSec} s • Combo max : ${battle.maxCombo}`;
    } else {
        el.resExtraInfo.textContent = `Tu gardes les +${battle.coinsGained} pièces gagnées pendant le combat.`;
    }

    if (newBadges.length > 0) {
        el.resNewBadges.innerHTML = `Nouveaux trophées : ${newBadges.map((b) => `${b.icon} ${b.name}`).join(" • ")}`;
        el.resNewBadges.classList.remove("hidden");
    } else {
        el.resNewBadges.classList.add("hidden");
    }

    const canNextTable = won && battle.mode === "table" && battle.table < 9;
    el.btnNextTable.classList.toggle("hidden", !canNextTable);
}