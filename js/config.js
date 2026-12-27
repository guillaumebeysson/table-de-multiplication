export const STORAGE_KEY = "super_mult_boss_v2";
export const BOSS_MAX_HP = 10;
export const HERO_MAX_HP = 5;
export const CRIT_SPEED_MS = 4000;
export const CHRONO_DURATION_MS = 8000;
export const FEEDBACK_OK_MS = 820;
export const FEEDBACK_ERR_MS = 2100;
export const MAX_WEAPON_LEVEL = 3;
export const PRESTIGE_HP_BONUS = 10;
export const TOTAL_TABLES_COUNT = 8; // Tables 2 à 9
export const TOTAL_STARS_MAX = TOTAL_TABLES_COUNT * 4 * 3; // 96 étoiles
export const PRESTIGE_STAR_REQ = TOTAL_STARS_MAX;

export const GAME_MODES = [
    { id: "normal", label: "Normal", icon: "⚔️" },
    { id: "reverse", label: "Inversé", icon: "🔄" },
    { id: "missing", label: "À trous", icon: "❓" },
    { id: "chrono", label: "Chrono", icon: "⏱️" }
];

export const TIERS = {
    bronze: {
        id: "bronze",
        label: "Bronze",
        icon: "🥉",
        hp: 10,
        coinMult: 1,
        forcedReverse: false,
        forcedChrono: false,
        autoMissingChance: 0,
        desc: "10 PV • Règles libres"
    },
    silver: {
        id: "silver",
        label: "Argent",
        icon: "🥈",
        hp: 25,
        coinMult: 1.5,
        forcedReverse: true,
        forcedChrono: false,
        autoMissingChance: 0,
        desc: "25 PV • Inversé obligatoire • Pièces ×1,5"
    },
    gold: {
        id: "gold",
        label: "Or Élite",
        icon: "🥇",
        hp: 50,
        coinMult: 2.2,
        forcedReverse: true,
        forcedChrono: true,
        autoMissingChance: 0.45,
        desc: "50 PV • Chrono + Inversé + À trous • Pièces ×2,2"
    }
};

export const HERO_SKINS = [
    { id: "base", label: "Base", price: 0 },
    { id: "gold", label: "Or", price: 150 },
    { id: "crystal", label: "Cristal", price: 300 },
    { id: "shadow", label: "Ombre", price: 550 }
];

export function toRoman(num) {
    if (!num || num <= 0) return "";
    const map = [
        [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
        [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]
    ];
    let n = Math.floor(num);
    let out = "";
    for (const [val, sym] of map) {
        while (n >= val) {
            out += sym;
            n -= val;
        }
    }
    return out;
}

export function getTableRewardConfig(mode, table = 2, mixTables = []) {
    if (mode === "hard") {
        return { hit: 4, crit: 8, winBase: 45, perStar: 12, multLabel: "×2,5" };
    }
    if (mode === "mix") {
        const hasHard = mixTables.some((t) => t >= 6);
        return hasHard
            ? { hit: 4, crit: 7, winBase: 40, perStar: 10, multLabel: "×2,2" }
            : { hit: 3, crit: 5, winBase: 24, perStar: 7, multLabel: "×1,5" };
    }
    const byTable = {
        2: { hit: 1, crit: 2, winBase: 8, perStar: 4, multLabel: "×1" },
        3: { hit: 1, crit: 2, winBase: 8, perStar: 4, multLabel: "×1" },
        4: { hit: 2, crit: 3, winBase: 12, perStar: 5, multLabel: "×1,25" },
        5: { hit: 2, crit: 3, winBase: 12, perStar: 5, multLabel: "×1,25" },
        6: { hit: 3, crit: 5, winBase: 22, perStar: 7, multLabel: "×1,7" },
        7: { hit: 3, crit: 6, winBase: 26, perStar: 8, multLabel: "×2" },
        8: { hit: 4, crit: 7, winBase: 30, perStar: 9, multLabel: "×2,2" },
        9: { hit: 4, crit: 8, winBase: 34, perStar: 10, multLabel: "×2,4" }
    };
    return byTable[table] || byTable[2];
}