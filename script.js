/* =====================================================================
   SUPER MULTIPLICATIONS — COMBAT DE BOSS (V2)
   - Chaque table (2–9) est un gardien avec 10 PV
   - Bonne réponse = attaque (COUP CRITIQUE -2 PV si rapide < 4s ou série ≥ 3)
   - Mauvaise réponse = riposte du gardien (-1 cœur héros) + mode revanche
   - Sauvegarde locale : étoiles, pièces, héros, armes, trophées, calculs difficiles
   - Modes : Révision interactive, Inverser, À trous, Chrono, Mélange libre
   - Effets sonores synthétisés Web Audio API (100 % hors ligne)
   ===================================================================== */

"use strict";

const STORAGE_KEY = "super_mult_boss_v2";
const BOSS_MAX_HP = 10;
const HERO_MAX_HP = 5;
const CRIT_SPEED_MS = 4000;
const CHRONO_DURATION_MS = 8000;
const FEEDBACK_OK_MS = 820;
const FEEDBACK_ERR_MS = 2100;

/* -------------------------
   ILLUSTRATIONS SVG (100 % offline, légères & expressives)
   ------------------------- */
function makeBossSVG(kind, c1, c2, eye = "#FFFFFF") {
    const shapes = {
        crystal: `
            <path d="M50 10 L82 40 L74 86 L26 86 L18 40 Z" fill="${c1}" stroke="${c2}" stroke-width="5" stroke-linejoin="round"/>
            <path d="M50 10 L62 44 L50 86 L38 44 Z" fill="rgba(255,255,255,0.28)"/>
            <ellipse cx="38" cy="52" rx="7" ry="8" fill="${eye}"/>
            <ellipse cx="62" cy="52" rx="7" ry="8" fill="${eye}"/>
            <circle cx="39" cy="53" r="3.5" fill="#0F172A"/>
            <circle cx="63" cy="53" r="3.5" fill="#0F172A"/>
            <path d="M40 68 Q50 75 60 68" stroke="#0F172A" stroke-width="4" fill="none" stroke-linecap="round"/>`,
        forest: `
            <path d="M22 48 C22 20 78 20 78 48 L82 82 Q50 92 18 82 Z" fill="${c1}" stroke="${c2}" stroke-width="5"/>
            <path d="M50 22 L38 8 L54 14 L64 4 L60 22 Z" fill="#15803D"/>
            <circle cx="37" cy="50" r="8" fill="${eye}"/>
            <circle cx="63" cy="50" r="8" fill="${eye}"/>
            <circle cx="39" cy="51" r="4" fill="#1E293B"/>
            <circle cx="61" cy="51" r="4" fill="#1E293B"/>
            <path d="M36 68 L44 63 L50 68 L56 63 L64 68" stroke="#1E293B" stroke-width="4" fill="none" stroke-linejoin="round"/>`,
        rock: `
            <polygon points="24,18 76,18 88,44 80,86 20,86 12,44" fill="${c1}" stroke="${c2}" stroke-width="5" stroke-linejoin="round"/>
            <path d="M24 34 L48 42 L76 32" stroke="${c2}" stroke-width="4" fill="none"/>
            <rect x="28" y="46" width="16" height="10" rx="3" fill="#FDE047"/>
            <rect x="56" y="46" width="16" height="10" rx="3" fill="#FDE047"/>
            <rect x="33" y="68" width="34" height="8" rx="3" fill="#292524"/>`,
        abyss: `
            <circle cx="50" cy="44" r="28" fill="${c1}" stroke="${c2}" stroke-width="5"/>
            <path d="M24 62 Q14 78 24 88 Q36 74 36 68" fill="${c1}" stroke="${c2}" stroke-width="4"/>
            <path d="M44 66 Q44 88 52 88 Q58 76 58 66" fill="${c1}" stroke="${c2}" stroke-width="4"/>
            <path d="M76 62 Q86 78 76 88 Q64 74 64 68" fill="${c1}" stroke="${c2}" stroke-width="4"/>
            <path d="M31 38 L46 44" stroke="#0F172A" stroke-width="4" stroke-linecap="round"/>
            <path d="M69 38 L54 44" stroke="#0F172A" stroke-width="4" stroke-linecap="round"/>
            <circle cx="38" cy="47" r="6" fill="#FEF08A"/>
            <circle cx="62" cy="47" r="6" fill="#FEF08A"/>
            <circle cx="38" cy="47" r="3" fill="#0F172A"/>
            <circle cx="62" cy="47" r="3" fill="#0F172A"/>`,
        ice: `
            <path d="M50 8 L76 34 L72 86 L28 86 L24 34 Z" fill="${c1}" stroke="${c2}" stroke-width="5"/>
            <polygon points="50,8 28,26 50,24 72,26" fill="#E0F2FE"/>
            <circle cx="38" cy="48" r="7" fill="#0284C7"/>
            <circle cx="62" cy="48" r="7" fill="#0284C7"/>
            <circle cx="38" cy="48" r="3" fill="#FFFFFF"/>
            <circle cx="62" cy="48" r="3" fill="#FFFFFF"/>
            <path d="M38 66 Q50 58 62 66" stroke="#0F172A" stroke-width="4" fill="none" stroke-linecap="round"/>
            <path d="M18 54 L28 48 M82 54 L72 48" stroke="#E0F2FE" stroke-width="5" stroke-linecap="round"/>`,
        obsidian: `
            <path d="M24 34 L34 10 L46 28 L54 28 L66 10 L76 34 L82 84 L18 84 Z" fill="${c1}" stroke="${c2}" stroke-width="5" stroke-linejoin="round"/>
            <rect x="28" y="38" width="44" height="22" rx="8" fill="#0F172A"/>
            <path d="M34 49 L45 45 L45 53 Z" fill="#F43F5E"/>
            <path d="M66 49 L55 45 L55 53 Z" fill="#F43F5E"/>
            <rect x="34" y="68" width="32" height="6" rx="3" fill="#94A3B8"/>`,
        lava: `
            <path d="M18 84 L26 32 L40 16 L50 28 L60 14 L74 32 L82 84 Z" fill="${c1}" stroke="${c2}" stroke-width="5" stroke-linejoin="round"/>
            <path d="M26 56 L42 64 L56 54 L74 62" stroke="#FDE047" stroke-width="4" fill="none"/>
            <path d="M30 42 L44 48" stroke="#0F172A" stroke-width="4" stroke-linecap="round"/>
            <path d="M70 42 L56 48" stroke="#0F172A" stroke-width="4" stroke-linecap="round"/>
            <circle cx="37" cy="49" r="6" fill="#FEF08A"/>
            <circle cx="63" cy="49" r="6" fill="#FEF08A"/>
            <path d="M34 72 L42 66 L50 72 L58 66 L66 72" stroke="#FDE047" stroke-width="4" fill="none"/>`,
        dragon: `
            <path d="M8 38 L28 24 L26 58 Z" fill="#7C3AED" stroke="${c2}" stroke-width="4" stroke-linejoin="round"/>
            <path d="M92 38 L72 24 L74 58 Z" fill="#7C3AED" stroke="${c2}" stroke-width="4" stroke-linejoin="round"/>
            <path d="M26 36 L34 10 L46 28 L54 28 L66 10 L74 36 L78 82 Q50 92 22 82 Z" fill="${c1}" stroke="${c2}" stroke-width="5" stroke-linejoin="round"/>
            <circle cx="38" cy="48" r="7" fill="#FDE047"/>
            <circle cx="62" cy="48" r="7" fill="#FDE047"/>
            <rect x="36" y="43" width="4" height="10" rx="2" fill="#0F172A"/>
            <rect x="60" y="43" width="4" height="10" rx="2" fill="#0F172A"/>
            <path d="M36 68 L44 74 L50 68 L56 74 L64 68" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linejoin="round"/>`,
        chaos: `
            <polygon points="50,6 62,24 86,18 78,44 92,62 72,72 68,90 50,78 32,90 28,72 8,62 22,44 14,18 38,24" fill="${c1}" stroke="${c2}" stroke-width="4" stroke-linejoin="round"/>
            <circle cx="36" cy="48" r="8" fill="#FDE047"/>
            <circle cx="64" cy="48" r="8" fill="#38BDF8"/>
            <circle cx="36" cy="48" r="3.5" fill="#0F172A"/>
            <circle cx="64" cy="48" r="3.5" fill="#0F172A"/>
            <path d="M36 67 Q50 57 64 67" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round"/>`,
        ghost: `
            <path d="M22 84 L22 44 C22 14 78 14 78 44 L78 84 L66 74 L56 84 L50 74 L44 84 L34 74 Z" fill="${c1}" stroke="${c2}" stroke-width="5" stroke-linejoin="round"/>
            <ellipse cx="38" cy="46" rx="7" ry="9" fill="#0F172A"/>
            <ellipse cx="62" cy="46" rx="7" ry="9" fill="#0F172A"/>
            <circle cx="38" cy="44" r="3" fill="#38BDF8"/>
            <circle cx="62" cy="44" r="3" fill="#38BDF8"/>
            <ellipse cx="50" cy="63" rx="8" ry="6" fill="#0F172A"/>`
    };
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${shapes[kind] || shapes.crystal}</svg>`;
}

function makeHeroSVG(kind) {
    const heroes = {
        knight: `
            <path d="M26 88 L30 56 L70 56 L74 88 Z" fill="#2563EB" stroke="#1E3A8A" stroke-width="4" stroke-linejoin="round"/>
            <circle cx="50" cy="36" r="22" fill="#94A3B8" stroke="#334155" stroke-width="4"/>
            <rect x="34" y="30" width="32" height="12" rx="5" fill="#0F172A"/>
            <circle cx="43" cy="36" r="3.5" fill="#38BDF8"/>
            <circle cx="57" cy="36" r="3.5" fill="#38BDF8"/>
            <path d="M46 14 L50 4 L62 12 L52 18 Z" fill="#EF4444"/>
            <rect x="74" y="34" width="8" height="36" rx="3" fill="#E2E8F0" stroke="#475569" stroke-width="3" transform="rotate(18 78 52)"/>`,
        mage: `
            <path d="M26 88 L34 52 L66 52 L74 88 Z" fill="#7C3AED" stroke="#4C1D95" stroke-width="4" stroke-linejoin="round"/>
            <circle cx="50" cy="44" r="18" fill="#FED7AA" stroke="#9A3412" stroke-width="3"/>
            <path d="M20 34 L50 6 L80 34 Z" fill="#5B21B6" stroke="#3B0764" stroke-width="4" stroke-linejoin="round"/>
            <circle cx="43" cy="44" r="3.5" fill="#0F172A"/>
            <circle cx="57" cy="44" r="3.5" fill="#0F172A"/>
            <path d="M44 52 Q50 56 56 52" stroke="#9A3412" stroke-width="3" fill="none" stroke-linecap="round"/>
            <line x1="78" y1="84" x2="78" y2="30" stroke="#92400E" stroke-width="5" stroke-linecap="round"/>
            <circle cx="78" cy="24" r="8" fill="#38BDF8"/>`,
        archer: `
            <path d="M26 88 L32 54 L68 54 L74 88 Z" fill="#16A34A" stroke="#14532D" stroke-width="4" stroke-linejoin="round"/>
            <circle cx="50" cy="40" r="18" fill="#FED7AA" stroke="#9A3412" stroke-width="3"/>
            <path d="M28 34 Q50 12 72 34 L66 22 L34 22 Z" fill="#15803D" stroke="#14532D" stroke-width="3"/>
            <circle cx="44" cy="40" r="3.5" fill="#0F172A"/>
            <circle cx="56" cy="40" r="3.5" fill="#0F172A"/>
            <path d="M45 48 Q50 52 55 48" stroke="#9A3412" stroke-width="3" fill="none"/>
            <path d="M74 28 Q90 50 74 72" stroke="#92400E" stroke-width="5" fill="none" stroke-linecap="round"/>
            <line x1="74" y1="28" x2="74" y2="72" stroke="#E2E8F0" stroke-width="2"/>`,
        ninja: `
            <path d="M26 88 L32 54 L68 54 L74 88 Z" fill="#1E293B" stroke="#0F172A" stroke-width="4" stroke-linejoin="round"/>
            <circle cx="50" cy="38" r="20" fill="#1E293B" stroke="#0F172A" stroke-width="4"/>
            <rect x="31" y="31" width="38" height="13" rx="5" fill="#FED7AA"/>
            <path d="M28 24 L72 24" stroke="#EF4444" stroke-width="6" stroke-linecap="round"/>
            <path d="M72 24 L84 18 L80 28 Z" fill="#EF4444"/>
            <circle cx="43" cy="38" r="3.5" fill="#0F172A"/>
            <circle cx="57" cy="38" r="3.5" fill="#0F172A"/>`,
        robot: `
            <line x1="50" y1="6" x2="50" y2="18" stroke="#475569" stroke-width="4"/>
            <circle cx="50" cy="6" r="4" fill="#FACC15"/>
            <rect x="28" y="54" width="44" height="34" rx="8" fill="#0EA5E9" stroke="#0369A1" stroke-width="4"/>
            <rect x="26" y="18" width="48" height="34" rx="10" fill="#CBD5E1" stroke="#475569" stroke-width="4"/>
            <rect x="34" y="27" width="32" height="14" rx="4" fill="#0F172A"/>
            <circle cx="43" cy="34" r="4" fill="#22C55E"/>
            <circle cx="57" cy="34" r="4" fill="#22C55E"/>
            <rect x="40" y="64" width="20" height="10" rx="3" fill="#FDE047"/>`,
        dragonrider: `
            <path d="M24 88 L32 52 L68 52 L76 88 Z" fill="#DC2626" stroke="#7F1D1D" stroke-width="4" stroke-linejoin="round"/>
            <circle cx="50" cy="38" r="20" fill="#FED7AA" stroke="#9A3412" stroke-width="3"/>
            <path d="M28 32 L32 10 L46 22 L54 22 L68 10 L72 32 Z" fill="#991B1B" stroke="#450A0A" stroke-width="3" stroke-linejoin="round"/>
            <circle cx="43" cy="39" r="3.5" fill="#0F172A"/>
            <circle cx="57" cy="39" r="3.5" fill="#0F172A"/>
            <path d="M44 48 Q50 53 56 48" stroke="#9A3412" stroke-width="3" fill="none"/>
            <path d="M74 34 L86 24 L82 42 Z" fill="#F97316"/>`,
        paladin: `
            <path d="M24 88 L30 54 L70 54 L76 88 Z" fill="#F59E0B" stroke="#B45309" stroke-width="4" stroke-linejoin="round"/>
            <circle cx="50" cy="36" r="21" fill="#FDE047" stroke="#B45309" stroke-width="4"/>
            <path d="M32 14 L50 4 L68 14 L64 24 L36 24 Z" fill="#FEF08A" stroke="#CA8A04" stroke-width="3"/>
            <rect x="34" y="30" width="32" height="12" rx="5" fill="#1E293B"/>
            <circle cx="43" cy="36" r="3.8" fill="#38BDF8"/>
            <circle cx="57" cy="36" r="3.8" fill="#38BDF8"/>
            <path d="M72 32 L80 18 L86 34 L76 68 Z" fill="#FFFFFF" stroke="#EAB308" stroke-width="3"/>`
    };
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${heroes[kind] || heroes.knight}</svg>`;
}

/* -------------------------
   DONNÉES DU JEU
   ------------------------- */
const BOSSES = {
    2: { name: "Blob de Cristal", theme: "crystal", accent: "#06B6D4", accentDark: "#0E7490", proj: "💧", svg: makeBossSVG("crystal", "#22D3EE", "#0E7490") },
    3: { name: "Lutin des Forêts", theme: "forest", accent: "#22C55E", accentDark: "#15803D", proj: "🍃", svg: makeBossSVG("forest", "#4ADE80", "#166534") },
    4: { name: "Golem des Rochers", theme: "rock", accent: "#A8A29E", accentDark: "#57534E", proj: "🪨", svg: makeBossSVG("rock", "#A8A29E", "#44403C") },
    5: { name: "Krakou des Abysses", theme: "abyss", accent: "#0284C7", accentDark: "#075985", proj: "🌊", svg: makeBossSVG("abyss", "#0EA5E9", "#0C4A6E") },
    6: { name: "Sorcier de Glace", theme: "ice", accent: "#60A5FA", accentDark: "#1D4ED8", proj: "❄️", svg: makeBossSVG("ice", "#93C5FD", "#1E40AF") },
    7: { name: "Chevalier d'Obsidienne", theme: "obsidian", accent: "#64748B", accentDark: "#334155", proj: "⚔️", svg: makeBossSVG("obsidian", "#475569", "#0F172A") },
    8: { name: "Titan de Lave", theme: "lava", accent: "#F97316", accentDark: "#B91C1C", proj: "🔥", svg: makeBossSVG("lava", "#EA580C", "#7C2D12") },
    9: { name: "Dragon Éternel", theme: "dragon", accent: "#9333EA", accentDark: "#581C87", proj: "💜", svg: makeBossSVG("dragon", "#A855F7", "#4C1D95") },
    mix: { name: "Chimère du Chaos", theme: "chaos", accent: "#EC4899", accentDark: "#86198F", proj: "💥", svg: makeBossSVG("chaos", "#EC4899", "#581C87") },
    hard: { name: "Fantôme des Erreurs", theme: "ghost", accent: "#6366F1", accentDark: "#312E81", proj: "👻", svg: makeBossSVG("ghost", "#818CF8", "#312E81") }
};

const SHOP_HEROES = [
    { id: "knight", name: "Chevalier", price: 0 },
    { id: "mage", name: "Mage", price: 50 },
    { id: "archer", name: "Archer", price: 80 },
    { id: "ninja", name: "Ninja", price: 120 },
    { id: "robot", name: "Robot", price: 160 },
    { id: "dragonrider", name: "Dragonnier", price: 220 },
    { id: "paladin", name: "Paladin Doré", price: 350 }
];

const SHOP_WEAPONS = [
    { id: "sword", name: "Épée", icon: "⚔️", price: 0 },
    { id: "fire", name: "Boule de feu", icon: "🔥", price: 60 },
    { id: "bolt", name: "Éclair", icon: "⚡", price: 110 },
    { id: "ice", name: "Lame de glace", icon: "❄️", price: 150 },
    { id: "rainbow", name: "Rayon magique", icon: "🌈", price: 250 }
];

const BADGES = [
    { id: "first_win", icon: "🗡️", name: "Premier Duel", desc: "Vaincre ton 1er gardien" },
    { id: "flawless", icon: "🌟", name: "Sans-faute", desc: "Gagner avec 3 étoiles" },
    { id: "speed_3", icon: "⚡", name: "Éclair", desc: "3 critiques rapides en 1 combat" },
    { id: "combo_5", icon: "🔥", name: "En feu !", desc: "Faire une série de 5" },
    { id: "all_tables", icon: "🗺️", name: "Explorateur", desc: "Vaincre tous les gardiens (2–9)" },
    { id: "all_3stars", icon: "👑", name: "Légende Dorée", desc: "3 étoiles sur toutes les tables" },
    { id: "chimera", icon: "🌀", name: "Dompteur", desc: "Vaincre la Chimère" },
    { id: "ghost", icon: "👻", name: "Revanche !", desc: "Vaincre le Fantôme des Erreurs" },
    { id: "missing_win", icon: "❓", name: "Détective", desc: "Gagner en mode À trous" },
    { id: "shopper", icon: "🛍️", name: "Collectionneur", desc: "Acheter un objet en boutique" }
];

/* -------------------------
   SAUVEGARDE LOCALE SÉCURISÉE
   ------------------------- */
function createDefaultSave() {
    return {
        coins: 0,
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
        unlockedWeapons: ["sword"],
        equippedWeapon: "sword",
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

let save = loadSave();

function loadSave() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return createDefaultSave();
        const parsed = JSON.parse(raw);
        const base = createDefaultSave();
        return {
            ...base,
            ...parsed,
            options: { ...base.options, ...(parsed.options || {}) },
            tables: parsed.tables || {},
            hardFacts: parsed.hardFacts || {},
            stats: { ...base.stats, ...(parsed.stats || {}) },
            unlockedHeroes: Array.isArray(parsed.unlockedHeroes) && parsed.unlockedHeroes.length ? parsed.unlockedHeroes : ["knight"],
            unlockedWeapons: Array.isArray(parsed.unlockedWeapons) && parsed.unlockedWeapons.length ? parsed.unlockedWeapons : ["sword"],
            unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : []
        };
    } catch {
        return createDefaultSave();
    }
}

function persistSave() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
        // Navigation privée ou quota plein : on continue sans erreur
    }
}

/* -------------------------
   MOTEUR AUDIO WEB AUDIO API (0 fichier externe)
   ------------------------- */
let audioCtx = null;

function ensureAudio() {
    if (!save.soundOn) return null;
    if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => { });
    }
    return audioCtx;
}

function playTone(freq, duration, type = "sine", gainVal = 0.14, delay = 0, freqEnd = null) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
}

const SFX = {
    click() {
        playTone(540, 0.055, "triangle", 0.08, 0, 420);
    },
    erase() {
        playTone(280, 0.06, "triangle", 0.07, 0, 200);
    },
    hit(combo = 1) {
        const boost = Math.min(combo, 8) * 35;
        playTone(360 + boost, 0.12, "triangle", 0.16, 0, 620 + boost);
        playTone(180, 0.11, "sawtooth", 0.07, 0.06, 90);
    },
    crit(combo = 1) {
        const boost = Math.min(combo, 8) * 25;
        playTone(520 + boost, 0.1, "square", 0.09, 0, 960 + boost);
        playTone(780 + boost, 0.16, "triangle", 0.16, 0.07, 1180 + boost);
        playTone(130, 0.18, "sawtooth", 0.1, 0.05, 65);
    },
    hurt() {
        playTone(220, 0.18, "sawtooth", 0.12, 0, 95);
        playTone(140, 0.24, "square", 0.07, 0.1, 70);
    },
    win() {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, idx) => playTone(n, idx === 3 ? 0.42 : 0.16, "triangle", 0.16, idx * 0.11));
    },
    lose() {
        [330, 293.66, 261.63, 220].forEach((n, idx) => playTone(n, 0.22, "triangle", 0.12, idx * 0.13));
    },
    buy() {
        playTone(660, 0.1, "sine", 0.14, 0);
        playTone(990, 0.18, "sine", 0.16, 0.08);
    },
    badge() {
        playTone(587.33, 0.1, "triangle", 0.14, 0);
        playTone(880, 0.12, "triangle", 0.14, 0.09);
        playTone(1174.66, 0.26, "triangle", 0.16, 0.18);
    }
};

function vibrate(pattern) {
    if (navigator.vibrate) {
        try {
            navigator.vibrate(pattern);
        } catch {
            // Non supporté
        }
    }
}

/* -------------------------
   RÉFÉRENCES DOM
   ------------------------- */
const el = {
    particleLayer: document.getElementById("particle-layer"),
    toastContainer: document.getElementById("toast-container"),
    mainHeader: document.getElementById("main-header"),
    soundToggleBtn: document.getElementById("sound-toggle-btn"),
    battleSoundBtn: document.getElementById("battle-sound-btn"),
    hudStars: document.getElementById("hud-stars"),
    hudStarsMax: document.getElementById("hud-stars-max"),
    hudCoins: document.getElementById("hud-coins"),
    hudBadgesCount: document.getElementById("hud-badges-count"),
    hudBadgesTotal: document.getElementById("hud-badges-total"),

    menuScreen: document.getElementById("menu-screen"),
    learnScreen: document.getElementById("learn-screen"),
    gameScreen: document.getElementById("game-screen"),

    tableButtons: document.getElementById("table-buttons"),
    btnMixMode: document.getElementById("btn-mix-mode"),
    btnHardMode: document.getElementById("btn-hard-mode"),
    hardCountLabel: document.getElementById("hard-count-label"),

    learnBossBanner: document.getElementById("learn-boss-banner"),
    learnBossAvatar: document.getElementById("learn-boss-avatar"),
    learnTableTitle: document.getElementById("learn-table-title"),
    learnBossName: document.getElementById("learn-boss-name"),
    learnBossStars: document.getElementById("learn-boss-stars"),
    toggleHideAnswers: document.getElementById("toggle-hide-answers"),
    revealAllBtn: document.getElementById("reveal-all-btn"),
    tableDisplay: document.getElementById("table-display"),
    btnStartBattle: document.getElementById("btn-start-battle"),

    battleBackBtn: document.getElementById("battle-back-btn"),
    currentTableTitle: document.getElementById("current-table-title"),
    comboBadge: document.getElementById("combo-badge"),
    battleCoinsGained: document.getElementById("battle-coins-gained"),

    arena: document.getElementById("arena"),
    critFlash: document.getElementById("crit-flash"),
    damageLayer: document.getElementById("damage-layer"),
    projectile: document.getElementById("projectile"),
    heroHearts: document.getElementById("hero-hearts"),
    heroName: document.getElementById("hero-name"),
    heroSprite: document.getElementById("hero-sprite"),
    bossNameLabel: document.getElementById("boss-name-label"),
    bossHpVal: document.getElementById("boss-hp-val"),
    bossHpMax: document.getElementById("boss-hp-max"),
    bossHpBarWrap: document.getElementById("boss-hp-bar-wrap"),
    bossHpFill: document.getElementById("boss-hp-fill"),
    bossSprite: document.getElementById("boss-sprite"),
    critReadyIndicator: document.getElementById("crit-ready-indicator"),

    playArea: document.getElementById("play-area"),
    chronoBarWrap: document.getElementById("chrono-bar-wrap"),
    chronoBarFill: document.getElementById("chrono-bar-fill"),
    op1: document.getElementById("op1"),
    op2: document.getElementById("op2"),
    opResult: document.getElementById("op-result"),
    feedback: document.getElementById("feedback"),
    btnBackspace: document.getElementById("btn-backspace"),
    btnOk: document.getElementById("btn-ok"),

    resultPanel: document.getElementById("result-panel"),
    resultStars: document.getElementById("result-stars"),
    resultTitle: document.getElementById("result-title"),
    resultSubtitle: document.getElementById("result-subtitle"),
    resAttacks: document.getElementById("res-attacks"),
    resCrits: document.getElementById("res-crits"),
    resAccuracy: document.getElementById("res-accuracy"),
    resCoins: document.getElementById("res-coins"),
    resExtraInfo: document.getElementById("res-extra-info"),
    resNewBadges: document.getElementById("res-new-badges"),
    btnNextTable: document.getElementById("btn-next-table"),
    btnRetryBattle: document.getElementById("btn-retry-battle"),

    openShopBtn: document.getElementById("open-shop-btn"),
    openBadgesBtn: document.getElementById("open-badges-btn"),
    mixModal: document.getElementById("mix-modal"),
    mixTablesGrid: document.getElementById("mix-tables-grid"),
    mixSelectAll: document.getElementById("mix-select-all"),
    mixSelectHard: document.getElementById("mix-select-hard"),
    mixSelectNone: document.getElementById("mix-select-none"),
    btnStartMix: document.getElementById("btn-start-mix"),

    shopModal: document.getElementById("shop-modal"),
    shopCoins: document.getElementById("shop-coins"),
    shopItemsGrid: document.getElementById("shop-items-grid"),

    badgesModal: document.getElementById("badges-modal"),
    badgesGrid: document.getElementById("badges-grid"),
    statTotalWins: document.getElementById("stat-total-wins"),
    statBestCombo: document.getElementById("stat-best-combo"),
    statTotalCrits: document.getElementById("stat-total-crits"),
    btnResetSave: document.getElementById("btn-reset-save")
};

/* -------------------------
   ÉTAT DU JEU & TIMERS
   ------------------------- */
let currentLearnTable = 2;
let hideLearnAnswers = false;
let activeShopTab = "heroes";
let mixSelectedTables = new Set([6, 7, 8, 9]);
let resetConfirmTimer = null;

const battle = {
    mode: "table", // "table" | "mix" | "hard"
    table: 2,
    mixTables: [],
    bossId: 2,
    bossHp: BOSS_MAX_HP,
    bossMaxHp: BOSS_MAX_HP,
    heroHp: HERO_MAX_HP,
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

let feedbackTimer = null;
let impactTimer = null;
let critIndicatorTimer = null;
let chronoTimer = null;

function clearAllBattleTimers() {
    if (feedbackTimer) {
        clearTimeout(feedbackTimer);
        feedbackTimer = null;
    }
    if (impactTimer) {
        clearTimeout(impactTimer);
        impactTimer = null;
    }
    if (critIndicatorTimer) {
        clearTimeout(critIndicatorTimer);
        critIndicatorTimer = null;
    }
    if (chronoTimer) {
        clearInterval(chronoTimer);
        chronoTimer = null;
    }
}

/* -------------------------
   UTILITAIRES UI
   ------------------------- */
function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function renderStarsHTML(stars, max = 3) {
    let out = "";
    for (let i = 1; i <= max; i++) {
        out += `<span class="${i <= stars ? "star-on" : "star-off"}">★</span>`;
    }
    return out;
}

function showToast(msg) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = msg;
    el.toastContainer.appendChild(toast);
    toast.addEventListener("animationend", () => toast.remove(), { once: true });
}

function spawnParticlesAt(x, y, count = 22, colors = ["#FDE047", "#F97316", "#38BDF8", "#FFFFFF"]) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
        const p = document.createElement("span");
        p.className = "particle";
        const angle = Math.random() * Math.PI * 2;
        const dist = 42 + Math.random() * 110;
        p.style.left = `${x}px`;
        p.style.top = `${y}px`;
        p.style.background = colors[Math.floor(Math.random() * colors.length)];
        p.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
        p.style.setProperty("--ty", `${Math.sin(angle) * dist - 20}px`);
        p.style.setProperty("--rot", `${(Math.random() - 0.5) * 600}deg`);
        p.style.setProperty("--dur", `${550 + Math.random() * 380}ms`);
        if (i % 2 === 0) p.style.borderRadius = "50%";
        p.addEventListener("animationend", () => p.remove(), { once: true });
        frag.appendChild(p);
    }
    el.particleLayer.appendChild(frag);
}

function spawnFloatDamage(text, cls, leftPct, topPct) {
    const span = document.createElement("span");
    span.className = `float-dmg ${cls}`;
    span.textContent = text;
    span.style.left = `${leftPct}%`;
    span.style.top = `${topPct}%`;
    el.damageLayer.appendChild(span);
    span.addEventListener("animationend", () => span.remove(), { once: true });
}

function triggerClassAnim(node, cls, durationMs = 450) {
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
    setTimeout(() => node.classList.remove(cls), durationMs);
}

/* -------------------------
   NAVIGATION & HUD
   ------------------------- */
function showScreen(screenEl) {
    clearAllBattleTimers();
    el.projectile.classList.add("hidden");
    [el.menuScreen, el.learnScreen, el.gameScreen].forEach((s) => s.classList.add("hidden"));
    screenEl.classList.remove("hidden");
    el.mainHeader.classList.toggle("hidden", screenEl === el.gameScreen);
    window.scrollTo({ top: 0, behavior: "instant" });
}

function updateSoundButtons() {
    const icon = save.soundOn ? "🔊" : "🔇";
    el.soundToggleBtn.textContent = icon;
    el.battleSoundBtn.textContent = icon;
}

function toggleSound() {
    save.soundOn = !save.soundOn;
    persistSave();
    updateSoundButtons();
    if (save.soundOn) SFX.click();
}

function getHardFactsList() {
    return Object.values(save.hardFacts).filter((f) => f && f.a && f.b);
}

function updateHud() {
    let totalStars = 0;
    for (let t = 2; t <= 9; t++) {
        totalStars += save.tables[t]?.stars || 0;
    }
    el.hudStars.textContent = String(totalStars);
    el.hudStarsMax.textContent = "24";
    el.hudCoins.textContent = String(save.coins);
    el.hudBadgesCount.textContent = String(save.unlockedBadges.length);
    el.hudBadgesTotal.textContent = String(BADGES.length);

    const hardCount = getHardFactsList().length;
    el.hardCountLabel.textContent = hardCount > 0
        ? `${hardCount} calcul${hardCount > 1 ? "s" : ""} à revoir`
        : "Aucun pour l'instant";
    el.btnHardMode.disabled = hardCount === 0;
}

function syncOptionToggles() {
    document.querySelectorAll(".opt-toggle").forEach((btn) => {
        const key = btn.dataset.opt;
        const active = Boolean(save.options[key]);
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
    });
}

/* -------------------------
   ÉCRAN 1 : MENU DES GARDIENS
   ------------------------- */
function renderMenu() {
    updateHud();
    updateSoundButtons();
    el.tableButtons.innerHTML = "";

    const frag = document.createDocumentFragment();
    for (let t = 2; t <= 9; t++) {
        const boss = BOSSES[t];
        const info = save.tables[t] || { stars: 0, wins: 0 };

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `btn-table${info.stars === 3 ? " is-mastered" : ""}`;
        btn.style.setProperty("--card-accent", boss.accent);
        btn.style.setProperty("--card-accent-dark", boss.accentDark);

        if (info.stars === 3) {
            const crown = document.createElement("span");
            crown.className = "table-card-crown";
            crown.textContent = "👑";
            crown.setAttribute("aria-hidden", "true");
            btn.appendChild(crown);
        }

        const avatar = document.createElement("div");
        avatar.className = "table-card-avatar";
        avatar.innerHTML = boss.svg;

        const title = document.createElement("span");
        title.className = "table-card-title";
        title.textContent = `Table de ${t}`;

        const bossLbl = document.createElement("span");
        bossLbl.className = "table-card-boss";
        bossLbl.textContent = boss.name;

        const stars = document.createElement("div");
        stars.className = "table-card-stars";
        stars.innerHTML = renderStarsHTML(info.stars);
        stars.setAttribute("aria-label", `${info.stars} étoiles sur 3`);

        btn.append(avatar, title, bossLbl, stars);
        btn.addEventListener("click", () => {
            SFX.click();
            openLearnScreen(t);
        });
        frag.appendChild(btn);
    }

    el.tableButtons.appendChild(frag);
}

/* -------------------------
   ÉCRAN 2 : RÉVISION INTERACTIVE
   ------------------------- */
function renderLearnTable() {
    el.tableDisplay.innerHTML = "";
    const frag = document.createDocumentFragment();

    for (let i = 1; i <= 10; i++) {
        const row = document.createElement("button");
        row.type = "button";
        row.className = `table-row-item${hideLearnAnswers ? " is-hidden-answer" : ""}`;

        const expr = document.createElement("span");
        expr.textContent = `${currentLearnTable} × ${i} =`;

        const res = document.createElement("strong");
        if (hideLearnAnswers) {
            res.className = "mystery-mark";
            res.textContent = "?";
            row.addEventListener("click", () => {
                if (row.classList.contains("is-revealed-answer")) return;
                SFX.click();
                res.className = "";
                res.textContent = String(currentLearnTable * i);
                row.classList.remove("is-hidden-answer");
                row.classList.add("is-revealed-answer");
            });
        } else {
            res.textContent = String(currentLearnTable * i);
            row.disabled = true;
        }

        row.append(expr, res);
        frag.appendChild(row);
    }

    el.tableDisplay.appendChild(frag);
    el.toggleHideAnswers.classList.toggle("active", hideLearnAnswers);
    el.toggleHideAnswers.textContent = hideLearnAnswers ? "👀 Mode révision actif" : "🙈 Cacher les réponses";
    el.revealAllBtn.classList.toggle("hidden", !hideLearnAnswers);
}

function openLearnScreen(table) {
    currentLearnTable = table;
    hideLearnAnswers = false;
    const boss = BOSSES[table];
    const info = save.tables[table] || { stars: 0 };

    el.learnBossBanner.style.setProperty("--card-accent", boss.accent);
    el.learnBossAvatar.innerHTML = boss.svg;
    el.learnTableTitle.textContent = `Table de ${table}`;
    el.learnBossName.textContent = `Gardien : ${boss.name} (${BOSS_MAX_HP} PV)`;
    el.learnBossStars.innerHTML = renderStarsHTML(info.stars);

    syncOptionToggles();
    renderLearnTable();
    showScreen(el.learnScreen);
}

/* -------------------------
   PRÉPARATION DES QUESTIONS & COMBAT
   ------------------------- */
function buildQuestionObj(a, b) {
    const rev = save.options.reverse && Math.random() < 0.5;
    const showA = rev ? b : a;
    const showB = rev ? a : b;
    const product = a * b;

    if (save.options.missing) {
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

function startBattle(mode, config = {}) {
    clearAllBattleTimers();
    battle.mode = mode;
    battle.table = config.table || 2;
    battle.mixTables = config.mixTables || [];
    battle.bossId = mode === "table" ? battle.table : mode;

    let pool = [];
    if (mode === "table") {
        for (let m = 1; m <= 10; m++) pool.push({ a: battle.table, b: m });
        battle.bossMaxHp = BOSS_MAX_HP;
        el.currentTableTitle.textContent = `Table de ${battle.table}`;
    } else if (mode === "mix") {
        const allPairs = [];
        battle.mixTables.forEach((t) => {
            for (let m = 1; m <= 10; m++) allPairs.push({ a: t, b: m });
        });
        pool = shuffle(allPairs).slice(0, 12);
        battle.bossMaxHp = BOSS_MAX_HP;
        el.currentTableTitle.textContent = battle.mixTables.length === 8
            ? "Mélange (2–9)"
            : `Mélange (${battle.mixTables.join(",")})`;
    } else if (mode === "hard") {
        const hardList = getHardFactsList();
        pool = hardList.slice(0, 10).map((f) => ({ a: f.a, b: f.b }));
        battle.bossMaxHp = Math.max(1, Math.min(BOSS_MAX_HP, pool.length));
        el.currentTableTitle.textContent = "Calculs difficiles";
    }

    battle.queue = shuffle(pool);
    battle.bossHp = battle.bossMaxHp;
    battle.heroHp = HERO_MAX_HP;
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

    el.arena.dataset.theme = boss.theme;
    el.bossNameLabel.textContent = boss.name;
    el.bossSprite.className = "fighter-sprite boss-sprite";
    el.bossSprite.innerHTML = boss.svg;
    el.heroName.textContent = heroMeta.name;
    el.heroSprite.className = "fighter-sprite";
    el.heroSprite.innerHTML = makeHeroSVG(heroMeta.id);

    el.playArea.classList.remove("hidden");
    el.resultPanel.classList.add("hidden");
    el.resultPanel.classList.remove("is-defeat");
    el.damageLayer.innerHTML = "";
    el.chronoBarWrap.classList.toggle("hidden", !save.options.chrono);

    updateBattleUI();
    showScreen(el.gameScreen);
    nextQuestion();
}

function updateBattleUI() {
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
}

function renderQuestionInput() {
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

function startCritIndicator() {
    if (critIndicatorTimer) clearTimeout(critIndicatorTimer);
    if (battle.combo >= 2) {
        el.critReadyIndicator.textContent = "🔥 CRITIQUE PRÊT";
        el.critReadyIndicator.className = "crit-indicator is-guaranteed";
    } else {
        el.critReadyIndicator.textContent = "⚡ Rapide < 4s";
        el.critReadyIndicator.className = "crit-indicator";
        critIndicatorTimer = setTimeout(() => {
            if (battle.combo < 2) {
                el.critReadyIndicator.classList.add("is-expired");
            }
        }, CRIT_SPEED_MS);
    }
}

function startChrono() {
    if (chronoTimer) {
        clearInterval(chronoTimer);
        chronoTimer = null;
    }
    if (!save.options.chrono) return;

    const started = Date.now();
    el.chronoBarFill.style.width = "100%";
    el.chronoBarFill.classList.remove("is-urgent");

    chronoTimer = setInterval(() => {
        if (!battle.isActive || battle.isLocked) return;
        const left = Math.max(0, CHRONO_DURATION_MS - (Date.now() - started));
        const pct = (left / CHRONO_DURATION_MS) * 100;
        el.chronoBarFill.style.width = `${pct}%`;
        el.chronoBarFill.classList.toggle("is-urgent", pct <= 35);
        if (left <= 0) {
            clearInterval(chronoTimer);
            chronoTimer = null;
            handleWrongAnswer(true);
        }
    }, 60);
}

function nextQuestion() {
    if (!battle.isActive) return;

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

    el.feedback.textContent = "";
    el.feedback.className = "feedback";
    renderQuestionInput();
    startCritIndicator();
    startChrono();
}

/* -------------------------
   MÉCANIQUES DE RÉPONSE, COMBAT & MÉMOIRE D'ERREURS
   ------------------------- */
function recordHardFactSuccess(a, b) {
    const key = `${a}x${b}`;
    const entry = save.hardFacts[key];
    if (!entry) return;
    entry.goodStreak = (entry.goodStreak || 0) + 1;
    if (entry.goodStreak >= 2 || battle.mode === "hard") {
        delete save.hardFacts[key];
    }
}

function recordHardFactFail(a, b) {
    const key = `${a}x${b}`;
    const existing = save.hardFacts[key];
    save.hardFacts[key] = {
        a,
        b,
        fails: (existing?.fails || 0) + 1,
        goodStreak: 0
    };
}

function handleCorrectAnswer() {
    battle.isLocked = true;
    if (chronoTimer) {
        clearInterval(chronoTimer);
        chronoTimer = null;
    }

    const elapsedMs = Date.now() - battle.qStartTime;
    const isSpeedCrit = elapsedMs <= CRIT_SPEED_MS;
    const isComboCrit = battle.combo >= 2;
    const isCrit = isSpeedCrit || isComboCrit;

    battle.combo++;
    battle.maxCombo = Math.max(battle.maxCombo, battle.combo);
    battle.attacks++;
    if (isCrit) battle.crits++;
    if (isSpeedCrit) battle.speedCrits++;

    const dmg = isCrit ? 2 : 1;
    battle.bossHp = Math.max(0, battle.bossHp - dmg);
    const coinGain = isCrit ? 4 : 2;
    battle.coinsGained += coinGain;

    recordHardFactSuccess(battle.currentQ.a, battle.currentQ.b);

    if (isCrit) {
        const why = isSpeedCrit && isComboCrit
            ? "Rapide + Série"
            : isSpeedCrit
                ? "Réponse éclair"
                : `Série x${battle.combo}`;
        el.feedback.textContent = `💥 COUP CRITIQUE (-${dmg} PV) • ${why} !`;
        el.feedback.className = "feedback crit";
        SFX.crit(battle.combo);
        vibrate([30, 20, 45]);
    } else {
        el.feedback.textContent = `⚔️ Touché ! (-${dmg} PV)`;
        el.feedback.className = "feedback success";
        SFX.hit(battle.combo);
        vibrate(25);
    }

    const weapon = SHOP_WEAPONS.find((w) => w.id === save.equippedWeapon) || SHOP_WEAPONS[0];
    el.projectile.textContent = weapon.icon;
    el.projectile.classList.remove("hidden", "fire-hero", "fire-hero-crit", "fire-boss");
    void el.projectile.offsetWidth;
    el.projectile.classList.add(isCrit ? "fire-hero-crit" : "fire-hero");

    triggerClassAnim(el.heroSprite, "anim-lunge-right", 380);
    impactTimer = setTimeout(() => {
        if (!battle.isActive) return;
        triggerClassAnim(el.bossSprite, "anim-hurt", 420);
        triggerClassAnim(el.arena, isCrit ? "shake-heavy" : "shake-light", 420);
        if (isCrit) {
            triggerClassAnim(el.critFlash, "flash-gold", 460);
        }
        const rect = el.bossSprite.getBoundingClientRect();
        spawnParticlesAt(
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
            isCrit ? 30 : 14,
            isCrit ? ["#FDE047", "#F97316", "#FFFFFF", "#EC4899"] : ["#38BDF8", "#FFFFFF", "#4ADE80"]
        );
        spawnFloatDamage(isCrit ? `-${dmg} CRIT!` : `-${dmg}`, isCrit ? "dmg-crit" : "dmg-normal", 76, 40);
        updateBattleUI();
    }, 200);

    feedbackTimer = setTimeout(() => {
        el.projectile.classList.add("hidden");
        if (battle.bossHp <= 0) {
            finishBattle(true);
        } else {
            nextQuestion();
        }
    }, isCrit ? FEEDBACK_OK_MS + 180 : FEEDBACK_OK_MS);
}

function handleWrongAnswer(isTimeout = false) {
    battle.isLocked = true;
    if (chronoTimer) {
        clearInterval(chronoTimer);
        chronoTimer = null;
    }

    const q = battle.currentQ;
    battle.combo = 0;
    battle.mistakes++;
    battle.heroHp = Math.max(0, battle.heroHp - 1);

    recordHardFactFail(q.a, q.b);

    if (save.options.revenge) {
        const insertAt = Math.min(2, battle.queue.length);
        battle.queue.splice(insertAt, 0, { a: q.a, b: q.b });
    }

    const correction = q.slot === "result"
        ? `${q.showA} × ${q.showB} = ${q.product}`
        : q.slot === "op1"
            ? `${q.expected} × ${q.showB} = ${q.product}`
            : `${q.showA} × ${q.expected} = ${q.product}`;

    el.feedback.textContent = isTimeout
        ? `⏰ Trop lent ! C'était ${correction}`
        : `💥 Riposte ! C'était ${correction}`;
    el.feedback.className = "feedback error";

    SFX.hurt();
    vibrate([60, 40, 60]);

    const boss = BOSSES[battle.bossId];
    el.projectile.textContent = boss.proj;
    el.projectile.classList.remove("hidden", "fire-hero", "fire-hero-crit", "fire-boss");
    void el.projectile.offsetWidth;
    el.projectile.classList.add("fire-boss");

    triggerClassAnim(el.bossSprite, "anim-lunge-left", 420);
    impactTimer = setTimeout(() => {
        if (!battle.isActive) return;
        triggerClassAnim(el.heroSprite, "anim-hurt", 420);
        triggerClassAnim(el.arena, "shake-heavy", 420);
        triggerClassAnim(el.critFlash, "flash-red", 420);
        spawnFloatDamage("-1 ❤️", "dmg-boss-hit", 24, 42);
        updateBattleUI();
    }, 200);

    feedbackTimer = setTimeout(() => {
        el.projectile.classList.add("hidden");
        if (battle.heroHp <= 0) {
            finishBattle(false);
        } else {
            nextQuestion();
        }
    }, FEEDBACK_ERR_MS);
}

function submitAnswer() {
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
function checkAndUnlockBadges(won, stars) {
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
        if (save.options.missing) unlock("missing_win");

        const allWon = [2, 3, 4, 5, 6, 7, 8, 9].every((t) => (save.tables[t]?.wins || 0) >= 1);
        if (allWon) unlock("all_tables");

        const all3 = [2, 3, 4, 5, 6, 7, 8, 9].every((t) => (save.tables[t]?.stars || 0) === 3);
        if (all3) unlock("all_3stars");
    }

    if (save.unlockedHeroes.length > 1 || save.unlockedWeapons.length > 1) {
        unlock("shopper");
    }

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

    const durationSec = Math.max(1, Math.round((Date.now() - battle.startTime) / 1000));
    const totalAttempts = battle.attacks + battle.mistakes;
    const accuracy = totalAttempts > 0 ? Math.round((battle.attacks / totalAttempts) * 100) : 0;

    let stars = 0;
    let bonusCoins = 0;
    let newBadges = [];

    if (won) {
        stars = battle.mistakes === 0 ? 3 : battle.mistakes <= 2 ? 2 : 1;
        bonusCoins = 10 + stars * 5 + (save.options.chrono ? 6 : 0) + (save.options.missing ? 6 : 0);
        battle.coinsGained += bonusCoins;

        save.stats.totalWins++;
        save.stats.totalCrits += battle.crits;
        save.stats.bestCombo = Math.max(save.stats.bestCombo, battle.maxCombo);

        if (battle.mode === "table") {
            const prev = save.tables[battle.table] || { stars: 0, bestScore: 0, wins: 0, bestTimeSec: null };
            save.tables[battle.table] = {
                stars: Math.max(prev.stars, stars),
                bestScore: Math.max(prev.bestScore, accuracy),
                wins: prev.wins + 1,
                bestTimeSec: prev.bestTimeSec === null ? durationSec : Math.min(prev.bestTimeSec, durationSec)
            };
        } else if (battle.mode === "mix") {
            save.stats.mixWins++;
        } else if (battle.mode === "hard") {
            save.stats.hardWins++;
        }

        el.bossSprite.classList.add("anim-boss-ko");
        el.heroSprite.classList.add("anim-hero-win");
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

    if (won && battle.mistakes === 0 && battle.attacks < 10 && battle.mode === "table") {
        el.resExtraInfo.textContent = `⚡ KO Express en ${battle.attacks} coups grâce aux critiques !`;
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

/* -------------------------
   MODALES : MÉLANGE, BOUTIQUE, TROPHÉES
   ------------------------- */
function openModal(modalEl) {
    SFX.click();
    modalEl.classList.remove("hidden");
}

function closeModal(modalEl) {
    modalEl.classList.add("hidden");
}

function renderMixModal() {
    el.mixTablesGrid.innerHTML = "";
    for (let t = 2; t <= 9; t++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `mix-table-btn${mixSelectedTables.has(t) ? " selected" : ""}`;
        btn.textContent = `× ${t}`;
        btn.addEventListener("click", () => {
            SFX.click();
            if (mixSelectedTables.has(t)) {
                mixSelectedTables.delete(t);
            } else {
                mixSelectedTables.add(t);
            }
            renderMixModal();
        });
        el.mixTablesGrid.appendChild(btn);
    }
    el.btnStartMix.disabled = mixSelectedTables.size === 0;
}

function renderShop() {
    el.shopCoins.textContent = String(save.coins);
    el.shopItemsGrid.innerHTML = "";

    const items = activeShopTab === "heroes" ? SHOP_HEROES : SHOP_WEAPONS;
    const unlockedList = activeShopTab === "heroes" ? save.unlockedHeroes : save.unlockedWeapons;
    const equippedId = activeShopTab === "heroes" ? save.equippedHero : save.equippedWeapon;

    items.forEach((item) => {
        const owned = unlockedList.includes(item.id);
        const equipped = equippedId === item.id;

        const card = document.createElement("div");
        card.className = `shop-item${equipped ? " is-equipped" : ""}`;

        const preview = document.createElement("div");
        preview.className = "shop-item-preview";
        if (activeShopTab === "heroes") {
            preview.innerHTML = makeHeroSVG(item.id);
        } else {
            preview.textContent = item.icon;
        }

        const name = document.createElement("span");
        name.className = "shop-item-name";
        name.textContent = item.name;

        const btn = document.createElement("button");
        btn.type = "button";
        if (equipped) {
            btn.className = "shop-item-btn btn-equipped";
            btn.textContent = "✓ Équipé";
            btn.disabled = true;
        } else if (owned) {
            btn.className = "shop-item-btn btn-equip";
            btn.textContent = "Équiper";
            btn.addEventListener("click", () => {
                SFX.click();
                if (activeShopTab === "heroes") save.equippedHero = item.id;
                else save.equippedWeapon = item.id;
                persistSave();
                renderShop();
            });
        } else {
            btn.className = "shop-item-btn btn-buy";
            btn.textContent = `🪙 ${item.price}`;
            btn.disabled = save.coins < item.price;
            btn.addEventListener("click", () => {
                if (save.coins < item.price) return;
                save.coins -= item.price;
                unlockedList.push(item.id);
                if (activeShopTab === "heroes") save.equippedHero = item.id;
                else save.equippedWeapon = item.id;
                SFX.buy();
                checkAndUnlockBadges(false, 0);
                persistSave();
                updateHud();
                renderShop();
                showToast(`✨ ${item.name} débloqué !`);
            });
        }

        card.append(preview, name, btn);
        el.shopItemsGrid.appendChild(card);
    });
}

function renderBadgesModal() {
    el.statTotalWins.textContent = String(save.stats.totalWins);
    el.statBestCombo.textContent = String(save.stats.bestCombo);
    el.statTotalCrits.textContent = String(save.stats.totalCrits);

    el.badgesGrid.innerHTML = "";
    BADGES.forEach((b) => {
        const unlocked = save.unlockedBadges.includes(b.id);
        const card = document.createElement("div");
        card.className = `badge-card${unlocked ? " is-unlocked" : ""}`;
        card.innerHTML = `
            <span class="badge-icon">${unlocked ? b.icon : "🔒"}</span>
            <span class="badge-text">
                <strong>${b.name}</strong>
                <small>${b.desc}</small>
            </span>
        `;
        el.badgesGrid.appendChild(card);
    });

    el.btnResetSave.classList.remove("is-confirming");
    el.btnResetSave.textContent = "Réinitialiser la progression";
}

/* -------------------------
   ÉVÉNEMENTS (DOM, PAVÉ NUMÉRIQUE & CLAVIER PHYSIQUE)
   ------------------------- */
el.soundToggleBtn.addEventListener("click", toggleSound);
el.battleSoundBtn.addEventListener("click", toggleSound);

document.querySelectorAll('[data-action="go-menu"]').forEach((btn) => {
    btn.addEventListener("click", () => {
        SFX.click();
        battle.isActive = false;
        renderMenu();
        showScreen(el.menuScreen);
    });
});

el.battleBackBtn.addEventListener("click", () => {
    SFX.click();
    battle.isActive = false;
    renderMenu();
    showScreen(el.menuScreen);
});

el.toggleHideAnswers.addEventListener("click", () => {
    SFX.click();
    hideLearnAnswers = !hideLearnAnswers;
    renderLearnTable();
});

el.revealAllBtn.addEventListener("click", () => {
    SFX.click();
    hideLearnAnswers = false;
    renderLearnTable();
});

document.querySelectorAll(".opt-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
        SFX.click();
        const key = btn.dataset.opt;
        save.options[key] = !save.options[key];
        persistSave();
        syncOptionToggles();
    });
});

el.btnStartBattle.addEventListener("click", () => {
    SFX.click();
    startBattle("table", { table: currentLearnTable });
});

el.btnNextTable.addEventListener("click", () => {
    SFX.click();
    if (battle.table < 9) {
        openLearnScreen(battle.table + 1);
    }
});

el.btnRetryBattle.addEventListener("click", () => {
    SFX.click();
    startBattle(battle.mode, { table: battle.table, mixTables: battle.mixTables });
});

el.btnMixMode.addEventListener("click", () => {
    syncOptionToggles();
    renderMixModal();
    openModal(el.mixModal);
});

el.mixSelectAll.addEventListener("click", () => {
    SFX.click();
    mixSelectedTables = new Set([2, 3, 4, 5, 6, 7, 8, 9]);
    renderMixModal();
});

el.mixSelectHard.addEventListener("click", () => {
    SFX.click();
    mixSelectedTables = new Set([6, 7, 8, 9]);
    renderMixModal();
});

el.mixSelectNone.addEventListener("click", () => {
    SFX.click();
    mixSelectedTables.clear();
    renderMixModal();
});

el.btnStartMix.addEventListener("click", () => {
    if (mixSelectedTables.size === 0) return;
    closeModal(el.mixModal);
    SFX.click();
    const sorted = Array.from(mixSelectedTables).sort((a, b) => a - b);
    startBattle("mix", { mixTables: sorted });
});

el.btnHardMode.addEventListener("click", () => {
    if (getHardFactsList().length === 0) return;
    SFX.click();
    startBattle("hard");
});

el.openShopBtn.addEventListener("click", () => {
    renderShop();
    openModal(el.shopModal);
});

document.querySelectorAll(".shop-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
        SFX.click();
        activeShopTab = tab.dataset.shopTab;
        document.querySelectorAll(".shop-tab").forEach((t) => {
            const active = t === tab;
            t.classList.toggle("active", active);
            t.setAttribute("aria-selected", String(active));
        });
        renderShop();
    });
});

el.openBadgesBtn.addEventListener("click", () => {
    renderBadgesModal();
    openModal(el.badgesModal);
});

document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
        SFX.click();
        const target = document.getElementById(btn.dataset.close);
        if (target) closeModal(target);
    });
});

document.querySelectorAll(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
        if (e.target === overlay) closeModal(overlay);
    });
});

el.btnResetSave.addEventListener("click", () => {
    if (!el.btnResetSave.classList.contains("is-confirming")) {
        el.btnResetSave.classList.add("is-confirming");
        el.btnResetSave.textContent = "Confirmer la suppression ?";
        clearTimeout(resetConfirmTimer);
        resetConfirmTimer = setTimeout(() => {
            el.btnResetSave.classList.remove("is-confirming");
            el.btnResetSave.textContent = "Réinitialiser la progression";
        }, 3500);
        return;
    }

    clearTimeout(resetConfirmTimer);
    save = createDefaultSave();
    persistSave();
    closeModal(el.badgesModal);
    renderMenu();
    showToast("Progression remise à zéro.");
});

// Pavé numérique tactile
function appendDigit(digit) {
    if (!battle.isActive || battle.isLocked || !battle.currentQ) return;
    if (battle.input.length >= battle.currentQ.maxLen) return;
    SFX.click();
    battle.input += String(digit);
    renderQuestionInput();
}

function eraseLastDigit() {
    if (!battle.isActive || battle.isLocked) return;
    if (battle.input.length === 0) return;
    SFX.erase();
    battle.input = battle.input.slice(0, -1);
    renderQuestionInput();
}

function clearAllDigits() {
    if (!battle.isActive || battle.isLocked) return;
    if (battle.input.length === 0) return;
    SFX.erase();
    battle.input = "";
    renderQuestionInput();
}

document.querySelectorAll(".btn-num").forEach((btn) => {
    btn.addEventListener("click", () => appendDigit(btn.dataset.num));
});

// Appui court sur ⌫ = efface 1 chiffre, appui long (450 ms) = vide tout
let bsHoldTimer = null;
const cancelBsTimer = () => {
    if (bsHoldTimer) {
        clearTimeout(bsHoldTimer);
        bsHoldTimer = null;
    }
};
el.btnBackspace.addEventListener("pointerdown", () => {
    cancelBsTimer();
    bsHoldTimer = setTimeout(() => {
        clearAllDigits();
        bsHoldTimer = null;
    }, 450);
});
el.btnBackspace.addEventListener("pointerup", () => {
    if (bsHoldTimer) {
        cancelBsTimer();
        eraseLastDigit();
    }
});
el.btnBackspace.addEventListener("pointerleave", cancelBsTimer);
el.btnBackspace.addEventListener("pointercancel", cancelBsTimer);
el.btnBackspace.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        eraseLastDigit();
    }
});

el.btnOk.addEventListener("click", submitAnswer);

// Support du clavier physique (PC / tablette)
document.addEventListener("keydown", (e) => {
    if (!el.gameScreen.classList.contains("hidden") && battle.isActive && !battle.isLocked) {
        if (e.key >= "0" && e.key <= "9") {
            appendDigit(e.key);
        } else if (e.key === "Backspace") {
            e.preventDefault();
            eraseLastDigit();
        } else if (e.key === "Delete" || e.key === "c" || e.key === "C") {
            clearAllDigits();
        } else if (e.key === "Enter") {
            e.preventDefault();
            submitAnswer();
        }
    } else if (e.key === "Escape") {
        document.querySelectorAll(".modal-overlay:not(.hidden)").forEach((m) => closeModal(m));
    }
});

/* -------------------------
   ENREGISTREMENT SERVICE WORKER (PWA)
   ------------------------- */
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js").catch((err) => {
            console.error("Erreur Service Worker :", err);
        });
    });
}

// Lancement
renderMenu();
syncOptionToggles();