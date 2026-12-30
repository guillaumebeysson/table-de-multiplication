import { BOSS_MAX_HP, HERO_MAX_HP } from "./config.js";

/* -------------------------
   ÉTAT DU JEU & TIMERS
   ------------------------- */
export const uiState = {
    currentLearnTable: 2,
    selectedTier: "bronze", // "bronze" | "silver" | "gold"
    hideLearnAnswers: false,
    activeShopTab: "heroes", // "heroes" | "weapons" | "pets"
    mixSelectedTables: new Set([6, 7, 8, 9])
};

export const battle = {
    mode: "table", // "table" | "mix" | "hard"
    tier: "bronze", // "bronze" | "silver" | "gold"
    table: 2,
    mixTables: [],
    bossId: 2,
    bossHp: BOSS_MAX_HP,
    bossMaxHp: BOSS_MAX_HP,
    heroHp: HERO_MAX_HP,
    burnPending: 0,
    iceShields: 0,
    hitsLanded: 0,
    effectiveOptions: {
        reverse: false,
        missing: false,
        chrono: false,
        revenge: true
    },
    activeModes: ["normal"],
    queue: [],
    currentQ: null,
    input: "",
    combo: 0,
    maxCombo: 0,
    attacks: 0,
    mistakes: 0,
    crits: 0,
    speedCrits: 0,
    coinsGained: 0,
    startTime: 0,
    qStartTime: 0,
    isLocked: false,
    isActive: false
};

export const timers = {
    feedback: null,
    impact: null,
    doubleHit: null,
    critIndicator: null,
    chrono: null,
    resetConfirm: null,
    prestigeConfirm: null,
    backspaceHold: null
};

export function clearAllBattleTimers() {
    if (timers.feedback) {
        clearTimeout(timers.feedback);
        timers.feedback = null;
    }
    if (timers.impact) {
        clearTimeout(timers.impact);
        timers.impact = null;
    }
    if (timers.doubleHit) {
        clearTimeout(timers.doubleHit);
        timers.doubleHit = null;
    }
    if (timers.critIndicator) {
        clearTimeout(timers.critIndicator);
        timers.critIndicator = null;
    }
    if (timers.chrono) {
        clearInterval(timers.chrono);
        timers.chrono = null;
    }
}