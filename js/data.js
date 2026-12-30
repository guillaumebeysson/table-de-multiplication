import { makeBossSVG } from "./svg.js";

/* -------------------------
   DONNÉES DU JEU
   ------------------------- */
export const BOSSES = {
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

export const SHOP_HEROES = [
    { id: "knight", name: "Chevalier", price: 0 },
    { id: "mage", name: "Mage", price: 80 },
    { id: "archer", name: "Archer", price: 140 },
    { id: "ninja", name: "Ninja", price: 220 },
    { id: "robot", name: "Robot", price: 340 },
    { id: "dragonrider", name: "Dragonnier", price: 500 },
    { id: "paladin", name: "Paladin Doré", price: 800 },
    { id: "star_knight", name: "Chevalier Stellaire", price: 0, prestigeReq: 1 },
    { id: "phoenix_king", name: "Roi Phénix", price: 0, prestigeReq: 2 }
];

export const SHOP_WEAPONS = [
    {
        id: "sword",
        name: "Épée",
        icon: "⚔️",
        price: 0,
        upgradeCosts: { 2: 120, 3: 280 },
        dmgBonus: [0, 1, 2],
        powerName: "Classique",
        power: {}
    },
    {
        id: "fire",
        name: "Boule de feu",
        icon: "🔥",
        price: 80,
        upgradeCosts: { 2: 180, 3: 380 },
        dmgBonus: [0, 1, 2],
        powerName: "Brûlure",
        power: { burnDmg: [1, 2, 3] }
    },
    {
        id: "bolt",
        name: "Éclair",
        icon: "⚡",
        price: 150,
        upgradeCosts: { 2: 280, 3: 550 },
        dmgBonus: [0, 1, 2],
        powerName: "Double coup",
        power: { doubleChance: [0.25, 0.4, 0.55] }
    },
    {
        id: "ice",
        name: "Lame de glace",
        icon: "❄️",
        price: 240,
        upgradeCosts: { 2: 400, 3: 750 },
        dmgBonus: [0, 1, 2],
        powerName: "Gel",
        power: { shieldCharges: [1, 1, 2], chronoBonusMs: [2000, 3500, 5000] }
    },
    {
        id: "rainbow",
        name: "Rayon magique",
        icon: "🌈",
        price: 400,
        upgradeCosts: { 2: 650, 3: 1100 },
        dmgBonus: [0, 1, 2],
        powerName: "Combo",
        power: { comboStep: [3, 2, 2], comboDmg: [1, 1, 2] }
    },
    {
        id: "astral",
        name: "Lame Astrale",
        icon: "🌟",
        price: 0,
        prestigeReq: 1,
        upgradeCosts: { 2: 350, 3: 700 },
        dmgBonus: [1, 2, 3],
        powerName: "Étoile dorée",
        power: { coinMult: [1.3, 1.6, 2.0] }
    },
    {
        id: "galaxy",
        name: "Sceptre Galactique",
        icon: "🪐",
        price: 0,
        prestigeReq: 3,
        upgradeCosts: { 2: 500, 3: 1000 },
        dmgBonus: [2, 3, 5],
        powerName: "Supernova",
        power: { supernovaEvery: [5, 4, 4], supernovaDmg: [5, 7, 10] }
    }
];

function fmtSec(ms) {
    return (ms / 1000).toFixed(1).replace(".0", "").replace(".", ",");
}

export function getWeaponStats(weapon, level = 1) {
    const idx = Math.max(0, Math.min(2, (level || 1) - 1));
    const dmgBonus = weapon.dmgBonus?.[idx] ?? (level - 1);
    const p = weapon.power || {};
    const stats = {
        dmgBonus,
        burnDmg: p.burnDmg ? p.burnDmg[idx] : 0,
        doubleChance: p.doubleChance ? p.doubleChance[idx] : 0,
        shieldCharges: p.shieldCharges ? p.shieldCharges[idx] : 0,
        chronoBonusMs: p.chronoBonusMs ? p.chronoBonusMs[idx] : 0,
        comboStep: p.comboStep ? p.comboStep[idx] : 0,
        comboDmg: p.comboDmg ? p.comboDmg[idx] : 0,
        coinMult: p.coinMult ? p.coinMult[idx] : 1,
        supernovaEvery: p.supernovaEvery ? p.supernovaEvery[idx] : 0,
        supernovaDmg: p.supernovaDmg ? p.supernovaDmg[idx] : 0,
        summary: "",
        shortLabel: ""
    };

    switch (weapon.id) {
        case "fire":
            stats.summary = `Brûlure : ${stats.burnDmg} PV au tour suivant`;
            stats.shortLabel = `Brûlure ${stats.burnDmg} PV`;
            break;
        case "bolt":
            stats.summary = `${Math.round(stats.doubleChance * 100)} % de chance de double coup`;
            stats.shortLabel = `Double ${Math.round(stats.doubleChance * 100)}%`;
            break;
        case "ice":
            stats.summary = `${stats.shieldCharges} bouclier${stats.shieldCharges > 1 ? "s" : ""} • +${fmtSec(stats.chronoBonusMs)} s Chrono`;
            stats.shortLabel = `${stats.shieldCharges}🛡️ • +${fmtSec(stats.chronoBonusMs)}s`;
            break;
        case "rainbow":
            stats.summary = `+${stats.comboDmg} dégât tous les ${stats.comboStep} combos`;
            stats.shortLabel = `+${stats.comboDmg}/${stats.comboStep} combos`;
            break;
        case "astral":
            stats.summary = `+${Math.round((stats.coinMult - 1) * 100)} % de pièces gagnées`;
            stats.shortLabel = `+${Math.round((stats.coinMult - 1) * 100)}% 🪙`;
            break;
        case "galaxy":
            stats.summary = `Supernova +${stats.supernovaDmg} PV tous les ${stats.supernovaEvery} coups`;
            stats.shortLabel = `+${stats.supernovaDmg} / ${stats.supernovaEvery} coups`;
            break;
        default:
            stats.summary = "Attaque classique & équilibrée";
            stats.shortLabel = `+${stats.dmgBonus} dégât`;
    }

    return stats;
}

export const SHOP_PETS = [
    { id: "slime", name: "Slime Azur", price: 90, bonusLabel: "+1 🪙 / coup", coinPerHit: 1 },
    { id: "owl", name: "Chouette Sage", price: 180, bonusLabel: "+0,5 s critique", speedBonusMs: 500 },
    { id: "cat", name: "Chat Chanceux", price: 300, bonusLabel: "+2 🪙 / critique", coinPerCrit: 2 },
    { id: "fox", name: "Renard de Feu", price: 450, bonusLabel: "+1 dégât critique", critDmgBonus: 1 },
    { id: "dragon_baby", name: "Bébé Dragon", price: 680, bonusLabel: "+1 dégât / coup", dmgBonus: 1 },
    { id: "phoenix_pet", name: "Mini-Phénix", price: 0, prestigeReq: 2, bonusLabel: "+1 dégât • +2 🪙 crit", dmgBonus: 1, coinPerCrit: 2 }
];

export const BADGES = [
    { id: "first_win", icon: "🗡️", name: "Premier Duel", desc: "Vaincre ton 1er gardien" },
    { id: "flawless", icon: "🌟", name: "Sans-faute", desc: "Gagner avec 3 étoiles" },
    { id: "speed_3", icon: "⚡", name: "Éclair", desc: "3 critiques rapides en 1 combat" },
    { id: "combo_5", icon: "🔥", name: "En feu !", desc: "Faire une série de 5" },
    { id: "all_tables", icon: "🗺️", name: "Explorateur", desc: "Vaincre tous les gardiens (2–9)" },
    { id: "all_3stars", icon: "👑", name: "Légende Dorée", desc: "3 étoiles Bronze sur les tables 2–9" },
    { id: "chimera", icon: "🌀", name: "Dompteur", desc: "Vaincre la Chimère" },
    { id: "ghost", icon: "👻", name: "Revanche !", desc: "Vaincre le Fantôme des Erreurs" },
    { id: "missing_win", icon: "❓", name: "Détective", desc: "Gagner en mode À trous" },
    { id: "shopper", icon: "🛍️", name: "Collectionneur", desc: "Acheter un objet en boutique" },
    { id: "weapon_max", icon: "🔨", name: "Forgeron", desc: "Améliorer une arme au niveau III" },
    { id: "skin_owner", icon: "💎", name: "Stylé", desc: "Débloquer une apparence de héros" },
    { id: "pet_friend", icon: "🐾", name: "Ami des Bêtes", desc: "Adopter ton 1er familier" },
    { id: "silver_win", icon: "🥈", name: "Garde d'Argent", desc: "Vaincre un gardien en Argent" },
    { id: "gold_win", icon: "🥇", name: "Tueur d'Élite", desc: "Vaincre un gardien Or (50 PV)" },
    { id: "all_silver", icon: "🛡️", name: "Champion d'Argent", desc: "Vaincre toutes les tables en Argent" },
    { id: "all_gold", icon: "🏆", name: "Maître d'Or", desc: "Vaincre toutes les tables en Or" },
    { id: "stars_96", icon: "✨", name: "Perfection", desc: "Décrocher les 96 étoiles" },
    { id: "prestige_1", icon: "🌟", name: "Prestige I", desc: "Atteindre le Rang I" },
    { id: "prestige_2", icon: "💫", name: "Prestige II", desc: "Atteindre le Rang II" },
    { id: "prestige_3", icon: "🔱", name: "Prestige III", desc: "Atteindre le Rang III" }
];