import { STORAGE_KEY, PRESTIGE_STAR_REQ } from "./config.js";
import { SHOP_HEROES, SHOP_WEAPONS, SHOP_PETS } from "./data.js";

/* -------------------------
   SAUVEGARDE LOCALE & MIGRATION SÉCURISÉE
   ------------------------- */
export function createDefaultTableEntry() {
    return {
        stars: 0,
        bestScore: 0,
        wins: 0,
        bestTimeSec: null,
        modeStars: { normal: 0, reverse: 0, missing: 0, chrono: 0 },
        tiers: {
            bronze: { stars: 0, wins: 0, bestTimeSec: null },
            silver: { stars: 0, wins: 0, bestTimeSec: null },
            gold: { stars: 0, wins: 0, bestTimeSec: null }
        }
    };
}

export function createDefaultSave() {
    return {
        coins: 0,
        prestige: 0,
        soundOn: true,
        options: {
            reverse: false,
            missing: false,
            chrono: false,
            revenge: true
        },
        tables: {},
        hardFacts: {},
        unlockedHeroes: ["knight"],
        equippedHero: "knight",
        unlockedSkins: {},
        equippedSkins: {},
        unlockedWeapons: ["sword"],
        equippedWeapon: "sword",
        weaponLevels: { sword: 1 },
        unlockedPets: [],
        equippedPet: null,
        unlockedBadges: [],
        stats: {
            totalWins: 0,
            totalCrits: 0,
            bestCombo: 0,
            mixWins: 0,
            hardWins: 0
        }
    };
}

function normalizeTableEntry(raw) {
    const base = createDefaultTableEntry();
    if (!raw) return base;
    const legacyStars = raw.stars || 0;
    const legacyWins = raw.wins || 0;
    const legacyTime = raw.bestTimeSec ?? null;

    const modeStars = {
        normal: raw.modeStars?.normal ?? legacyStars,
        reverse: raw.modeStars?.reverse ?? 0,
        missing: raw.modeStars?.missing ?? 0,
        chrono: raw.modeStars?.chrono ?? 0
    };

    const bronzeStars = raw.tiers?.bronze?.stars ?? legacyStars;
    const bronzeWins = raw.tiers?.bronze?.wins ?? legacyWins;
    const bronzeTime = raw.tiers?.bronze?.bestTimeSec ?? legacyTime;

    return {
        stars: Math.max(legacyStars, bronzeStars),
        bestScore: raw.bestScore || 0,
        wins: legacyWins,
        bestTimeSec: legacyTime,
        modeStars,
        tiers: {
            bronze: { stars: bronzeStars, wins: bronzeWins, bestTimeSec: bronzeTime },
            silver: {
                stars: raw.tiers?.silver?.stars ?? 0,
                wins: raw.tiers?.silver?.wins ?? 0,
                bestTimeSec: raw.tiers?.silver?.bestTimeSec ?? null
            },
            gold: {
                stars: raw.tiers?.gold?.stars ?? 0,
                wins: raw.tiers?.gold?.wins ?? 0,
                bestTimeSec: raw.tiers?.gold?.bestTimeSec ?? null
            }
        }
    };
}

function grantPrestigeRewards(target) {
    const granted = [];
    SHOP_HEROES.forEach((h) => {
        if (h.prestigeReq && target.prestige >= h.prestigeReq && !target.unlockedHeroes.includes(h.id)) {
            target.unlockedHeroes.push(h.id);
            granted.push({ type: "hero", item: h });
        }
    });
    SHOP_WEAPONS.forEach((w) => {
        if (w.prestigeReq && target.prestige >= w.prestigeReq && !target.unlockedWeapons.includes(w.id)) {
            target.unlockedWeapons.push(w.id);
            target.weaponLevels[w.id] = target.weaponLevels[w.id] || 1;
            granted.push({ type: "weapon", item: w });
        }
    });
    SHOP_PETS.forEach((p) => {
        if (p.prestigeReq && target.prestige >= p.prestigeReq && !target.unlockedPets.includes(p.id)) {
            target.unlockedPets.push(p.id);
            granted.push({ type: "pet", item: p });
        }
    });
    return granted;
}

export function loadSave() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return createDefaultSave();
        const parsed = JSON.parse(raw);
        const base = createDefaultSave();

        const tables = {};
        if (parsed.tables && typeof parsed.tables === "object") {
            Object.keys(parsed.tables).forEach((k) => {
                tables[k] = normalizeTableEntry(parsed.tables[k]);
            });
        }

        const merged = {
            ...base,
            ...parsed,
            prestige: Math.max(0, parseInt(parsed.prestige || 0, 10) || 0),
            options: { ...base.options, ...(parsed.options || {}) },
            tables,
            hardFacts: parsed.hardFacts || {},
            stats: { ...base.stats, ...(parsed.stats || {}) },
            unlockedHeroes: Array.isArray(parsed.unlockedHeroes) && parsed.unlockedHeroes.length ? parsed.unlockedHeroes : ["knight"],
            unlockedSkins: parsed.unlockedSkins && typeof parsed.unlockedSkins === "object" ? parsed.unlockedSkins : {},
            equippedSkins: parsed.equippedSkins && typeof parsed.equippedSkins === "object" ? parsed.equippedSkins : {},
            unlockedWeapons: Array.isArray(parsed.unlockedWeapons) && parsed.unlockedWeapons.length ? parsed.unlockedWeapons : ["sword"],
            weaponLevels: { sword: 1, ...(parsed.weaponLevels || {}) },
            unlockedPets: Array.isArray(parsed.unlockedPets) ? parsed.unlockedPets : [],
            equippedPet: parsed.equippedPet || null,
            unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : []
        };

        grantPrestigeRewards(merged);
        return merged;
    } catch {
        return createDefaultSave();
    }
}

export let save = loadSave();

export function persistSave() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
        // Navigation privée ou quota plein : on continue sans erreur
    }
}

export function resetSave() {
    save = createDefaultSave();
    persistSave();
    return save;
}

export function getTableEntry(t) {
    if (!save.tables[t]) {
        save.tables[t] = createDefaultTableEntry();
    }
    return normalizeTableEntry(save.tables[t]);
}

export function getTableTotalStars(t) {
    const entry = save.tables[t];
    if (!entry) return 0;
    const ms = entry.modeStars || {};
    return (ms.normal || 0) + (ms.reverse || 0) + (ms.missing || 0) + (ms.chrono || 0);
}

export function getTotalStars() {
    let total = 0;
    for (let t = 2; t <= 9; t++) {
        total += getTableTotalStars(t);
    }
    return total;
}

export function isTierUnlocked(table, tier) {
    if (tier === "bronze") return true;
    const entry = save.tables[table];
    if (!entry) return false;
    if (tier === "silver") {
        return (entry.tiers?.bronze?.stars || 0) >= 3;
    }
    if (tier === "gold") {
        return (entry.tiers?.silver?.wins || 0) >= 1;
    }
    return false;
}

export function getHighestUnlockedTier(table) {
    if (isTierUnlocked(table, "gold")) return "gold";
    if (isTierUnlocked(table, "silver")) return "silver";
    return "bronze";
}

export function getHighestBeatenTier(table) {
    const entry = save.tables[table];
    if (!entry) return null;
    if ((entry.tiers?.gold?.wins || 0) >= 1) return "gold";
    if ((entry.tiers?.silver?.wins || 0) >= 1) return "silver";
    if ((entry.tiers?.bronze?.wins || 0) >= 1) return "bronze";
    return null;
}

export function isBaseShopCompleted() {
    const baseHeroes = SHOP_HEROES.filter((h) => !h.prestigeReq);
    const baseWeapons = SHOP_WEAPONS.filter((w) => !w.prestigeReq);
    const basePets = SHOP_PETS.filter((p) => !p.prestigeReq);
    return (
        baseHeroes.every((h) => save.unlockedHeroes.includes(h.id)) &&
        baseWeapons.every((w) => save.unlockedWeapons.includes(w.id)) &&
        basePets.every((p) => save.unlockedPets.includes(p.id))
    );
}

export function canPrestige() {
    return getTotalStars() >= PRESTIGE_STAR_REQ || isBaseShopCompleted();
}

export function performPrestige() {
    const nextPrestige = save.prestige + 1;
    save.prestige = nextPrestige;
    save.coins = 0;
    save.tables = {};
    save.hardFacts = {};
    save.unlockedHeroes = ["knight"];
    save.equippedHero = "knight";
    save.unlockedSkins = {};
    save.equippedSkins = {};
    save.unlockedWeapons = ["sword"];
    save.equippedWeapon = "sword";
    save.weaponLevels = { sword: 1 };
    save.unlockedPets = [];
    save.equippedPet = null;

    const granted = grantPrestigeRewards(save);
    // Équipe automatiquement la nouvelle récompense exclusive du palier atteint
    granted.forEach((g) => {
        if (g.item.prestigeReq === nextPrestige) {
            if (g.type === "hero") save.equippedHero = g.item.id;
            if (g.type === "weapon") save.equippedWeapon = g.item.id;
            if (g.type === "pet") save.equippedPet = g.item.id;
        }
    });

    persistSave();
    return granted;
}

export function getWeaponLevel(weaponId) {
    return Math.max(1, Math.min(3, save.weaponLevels[weaponId] || 1));
}

export function getEquippedPet() {
    if (!save.equippedPet) return null;
    return SHOP_PETS.find((p) => p.id === save.equippedPet) || null;
}

export function getHeroSkin(heroId) {
    return save.equippedSkins[heroId] || "base";
}

export function isSkinUnlocked(heroId, skinId) {
    if (skinId === "base") return true;
    const list = save.unlockedSkins[heroId];
    return Array.isArray(list) && list.includes(skinId);
}

export function getHardFactsList() {
    return Object.values(save.hardFacts).filter((f) => f && f.a && f.b);
}

export function recordHardFactSuccess(a, b, isHardMode = false) {
    const key = `${a}x${b}`;
    const entry = save.hardFacts[key];
    if (!entry) return;
    entry.goodStreak = (entry.goodStreak || 0) + 1;
    if (entry.goodStreak >= 2 || isHardMode) {
        delete save.hardFacts[key];
    }
}

export function recordHardFactFail(a, b) {
    const key = `${a}x${b}`;
    const existing = save.hardFacts[key];
    save.hardFacts[key] = {
        a,
        b,
        fails: (existing?.fails || 0) + 1,
        goodStreak: 0
    };
}