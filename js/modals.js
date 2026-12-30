import { HERO_SKINS, MAX_WEAPON_LEVEL, PRESTIGE_HP_BONUS, toRoman } from "./config.js";
import { makeHeroSVG, makePetSVG } from "./svg.js";
import { SHOP_HEROES, SHOP_WEAPONS, SHOP_PETS, BADGES, getWeaponStats } from "./data.js";
import {
    save,
    persistSave,
    canPrestige,
    getWeaponLevel,
    getHeroSkin,
    isSkinUnlocked
} from "./storage.js";
import { SFX } from "./audio.js";
import { el } from "./dom.js";
import { uiState } from "./state.js";
import { showToast, updateHud, getPrestigeStatusText } from "./ui.js";
import { checkAndUnlockBadges } from "./battle.js";

/* -------------------------
   MODALES : MÉLANGE, BOUTIQUE, TROPHÉES & PRESTIGE
   ------------------------- */
export function openModal(modalEl) {
    SFX.click();
    modalEl.classList.remove("hidden");
}

export function closeModal(modalEl) {
    modalEl.classList.add("hidden");
}

export function renderMixModal() {
    el.mixTablesGrid.innerHTML = "";
    for (let t = 2; t <= 9; t++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `mix-table-btn${uiState.mixSelectedTables.has(t) ? " selected" : ""}`;
        btn.textContent = `× ${t}`;
        btn.addEventListener("click", () => {
            SFX.click();
            if (uiState.mixSelectedTables.has(t)) {
                uiState.mixSelectedTables.delete(t);
            } else {
                uiState.mixSelectedTables.add(t);
            }
            renderMixModal();
        });
        el.mixTablesGrid.appendChild(btn);
    }
    el.btnStartMix.disabled = uiState.mixSelectedTables.size === 0;
}

function renderHeroesShop() {
    SHOP_HEROES.forEach((item) => {
        const owned = save.unlockedHeroes.includes(item.id);
        const equipped = save.equippedHero === item.id;
        const lockedPrestige = Boolean(item.prestigeReq && save.prestige < item.prestigeReq);
        const activeSkin = getHeroSkin(item.id);

        const card = document.createElement("div");
        card.className = `shop-item${equipped ? " is-equipped" : ""}`;

        const preview = document.createElement("div");
        preview.className = "shop-item-preview";
        preview.innerHTML = makeHeroSVG(item.id, activeSkin);

        const name = document.createElement("span");
        name.className = "shop-item-name";
        name.textContent = item.name;
        card.append(preview, name);

        if (item.prestigeReq) {
            const tag = document.createElement("span");
            tag.className = "shop-item-tag is-prestige";
            tag.textContent = `Prestige ${toRoman(item.prestigeReq)}`;
            card.appendChild(tag);
        }

        const btn = document.createElement("button");
        btn.type = "button";
        if (lockedPrestige) {
            btn.className = "shop-item-btn btn-locked-prestige";
            btn.textContent = `👑 Rang ${toRoman(item.prestigeReq)} req.`;
            btn.disabled = true;
        } else if (equipped) {
            btn.className = "shop-item-btn btn-equipped";
            btn.textContent = "✓ Équipé";
            btn.disabled = true;
        } else if (owned) {
            btn.className = "shop-item-btn btn-equip";
            btn.textContent = "Équiper";
            btn.addEventListener("click", () => {
                SFX.click();
                save.equippedHero = item.id;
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
                save.unlockedHeroes.push(item.id);
                save.equippedHero = item.id;
                SFX.buy();
                checkAndUnlockBadges(false, 0);
                persistSave();
                updateHud();
                renderShop();
                showToast(`✨ ${item.name} débloqué !`);
            });
        }
        card.appendChild(btn);

        if (owned) {
            const skinsRow = document.createElement("div");
            skinsRow.className = "shop-skins-row";
            HERO_SKINS.forEach((skin) => {
                const skinOwned = isSkinUnlocked(item.id, skin.id);
                const skinBtn = document.createElement("button");
                skinBtn.type = "button";
                skinBtn.className = `skin-chip-btn${activeSkin === skin.id ? " is-active" : ""}`;
                if (skinOwned) {
                    skinBtn.textContent = activeSkin === skin.id ? `✓ ${skin.label}` : skin.label;
                    skinBtn.addEventListener("click", () => {
                        SFX.click();
                        save.equippedSkins[item.id] = skin.id;
                        save.equippedHero = item.id;
                        persistSave();
                        renderShop();
                    });
                } else {
                    skinBtn.textContent = `${skin.label} ${skin.price}`;
                    skinBtn.disabled = save.coins < skin.price;
                    skinBtn.addEventListener("click", () => {
                        if (save.coins < skin.price) return;
                        save.coins -= skin.price;
                        if (!Array.isArray(save.unlockedSkins[item.id])) {
                            save.unlockedSkins[item.id] = [];
                        }
                        save.unlockedSkins[item.id].push(skin.id);
                        save.equippedSkins[item.id] = skin.id;
                        save.equippedHero = item.id;
                        SFX.buy();
                        checkAndUnlockBadges(false, 0);
                        persistSave();
                        updateHud();
                        renderShop();
                        showToast(`💎 ${item.name} (${skin.label}) débloqué !`);
                    });
                }
                skinsRow.appendChild(skinBtn);
            });
            card.appendChild(skinsRow);
        }

        el.shopItemsGrid.appendChild(card);
    });
}

function renderWeaponsShop() {
    SHOP_WEAPONS.forEach((item) => {
        const owned = save.unlockedWeapons.includes(item.id);
        const equipped = save.equippedWeapon === item.id;
        const lockedPrestige = Boolean(item.prestigeReq && save.prestige < item.prestigeReq);
        const lvl = getWeaponLevel(item.id);
        const curStats = getWeaponStats(item, lvl);

        const card = document.createElement("div");
        card.className = `shop-item${equipped ? " is-equipped" : ""}`;

        const preview = document.createElement("div");
        preview.className = "shop-item-preview";
        preview.textContent = item.icon;

        const name = document.createElement("span");
        name.className = "shop-item-name";
        name.textContent = item.name;
        card.append(preview, name);

        if (item.prestigeReq) {
            const tag = document.createElement("span");
            tag.className = "shop-item-tag is-prestige";
            tag.textContent = `Prestige ${toRoman(item.prestigeReq)}`;
            card.appendChild(tag);
        }

        const powerTag = document.createElement("span");
        powerTag.className = `shop-item-tag is-power-${item.id}`;
        powerTag.textContent = item.powerName;
        card.appendChild(powerTag);

        const descLbl = document.createElement("span");
        descLbl.className = "shop-item-power-desc";
        descLbl.textContent = owned
            ? `Niv. ${toRoman(lvl)} • +${curStats.dmgBonus} dégât • ${curStats.summary}`
            : `Niv. I • +${curStats.dmgBonus} dégât • ${curStats.summary}`;
        card.appendChild(descLbl);

        const btn = document.createElement("button");
        btn.type = "button";
        if (lockedPrestige) {
            btn.className = "shop-item-btn btn-locked-prestige";
            btn.textContent = `👑 Rang ${toRoman(item.prestigeReq)} req.`;
            btn.disabled = true;
        } else if (equipped) {
            btn.className = "shop-item-btn btn-equipped";
            btn.textContent = "✓ Équipé";
            btn.disabled = true;
        } else if (owned) {
            btn.className = "shop-item-btn btn-equip";
            btn.textContent = "Équiper";
            btn.addEventListener("click", () => {
                SFX.click();
                save.equippedWeapon = item.id;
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
                save.unlockedWeapons.push(item.id);
                save.weaponLevels[item.id] = 1;
                save.equippedWeapon = item.id;
                SFX.buy();
                checkAndUnlockBadges(false, 0);
                persistSave();
                updateHud();
                renderShop();
                showToast(`⚔️ ${item.name} débloquée (${item.powerName}) !`);
            });
        }
        card.appendChild(btn);

        if (owned && lvl < MAX_WEAPON_LEVEL) {
            const nextLvl = lvl + 1;
            const nextStats = getWeaponStats(item, nextLvl);
            const dmgDiff = nextStats.dmgBonus - curStats.dmgBonus;
            const cost = item.upgradeCosts?.[nextLvl] || 300;
            const upgradeDetail = item.id === "sword"
                ? `+${dmgDiff} dégât`
                : `+${dmgDiff} • ${nextStats.shortLabel}`;

            const upBtn = document.createElement("button");
            upBtn.type = "button";
            upBtn.className = "shop-item-btn btn-upgrade";
            upBtn.textContent = `⬆️ Niv. ${toRoman(nextLvl)} (${upgradeDetail}) • 🪙 ${cost}`;
            upBtn.disabled = save.coins < cost;
            upBtn.addEventListener("click", () => {
                if (save.coins < cost) return;
                save.coins -= cost;
                save.weaponLevels[item.id] = nextLvl;
                save.equippedWeapon = item.id;
                SFX.upgrade();
                checkAndUnlockBadges(false, 0);
                persistSave();
                updateHud();
                renderShop();
                showToast(`🔨 ${item.name} Niv. ${toRoman(nextLvl)} : +${nextStats.dmgBonus} dégât • ${nextStats.shortLabel} !`);
            });
            card.appendChild(upBtn);
        } else if (owned && lvl >= MAX_WEAPON_LEVEL) {
            const maxTag = document.createElement("span");
            maxTag.className = "shop-item-tag";
            maxTag.textContent = "★ MAX";
            card.appendChild(maxTag);
        }

        el.shopItemsGrid.appendChild(card);
    });
}

function renderPetsShop() {
    SHOP_PETS.forEach((item) => {
        const owned = save.unlockedPets.includes(item.id);
        const equipped = save.equippedPet === item.id;
        const lockedPrestige = Boolean(item.prestigeReq && save.prestige < item.prestigeReq);

        const card = document.createElement("div");
        card.className = `shop-item${equipped ? " is-equipped" : ""}`;

        const preview = document.createElement("div");
        preview.className = "shop-item-preview";
        preview.innerHTML = makePetSVG(item.id);

        const name = document.createElement("span");
        name.className = "shop-item-name";
        name.textContent = item.name;

        const bonusTag = document.createElement("span");
        bonusTag.className = "shop-item-tag is-pet-bonus";
        bonusTag.textContent = item.bonusLabel;

        card.append(preview, name, bonusTag);

        if (item.prestigeReq) {
            const tag = document.createElement("span");
            tag.className = "shop-item-tag is-prestige";
            tag.textContent = `Prestige ${toRoman(item.prestigeReq)}`;
            card.appendChild(tag);
        }

        const btn = document.createElement("button");
        btn.type = "button";
        if (lockedPrestige) {
            btn.className = "shop-item-btn btn-locked-prestige";
            btn.textContent = `👑 Rang ${toRoman(item.prestigeReq)} req.`;
            btn.disabled = true;
        } else if (equipped) {
            btn.className = "shop-item-btn btn-unequip";
            btn.textContent = "✓ Équipé (retirer)";
            btn.addEventListener("click", () => {
                SFX.click();
                save.equippedPet = null;
                persistSave();
                renderShop();
            });
        } else if (owned) {
            btn.className = "shop-item-btn btn-equip";
            btn.textContent = "Équiper";
            btn.addEventListener("click", () => {
                SFX.click();
                save.equippedPet = item.id;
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
                save.unlockedPets.push(item.id);
                save.equippedPet = item.id;
                SFX.buy();
                checkAndUnlockBadges(false, 0);
                persistSave();
                updateHud();
                renderShop();
                showToast(`🐾 ${item.name} adopté !`);
            });
        }
        card.appendChild(btn);

        el.shopItemsGrid.appendChild(card);
    });
}

export function renderShop() {
    el.shopCoins.textContent = String(save.coins);
    el.shopItemsGrid.innerHTML = "";
    if (uiState.activeShopTab === "heroes") renderHeroesShop();
    else if (uiState.activeShopTab === "weapons") renderWeaponsShop();
    else renderPetsShop();
}

export function renderBadgesModal() {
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

    if (el.prestigePanel && el.btnPrestige) {
        const ready = canPrestige();
        const nextR = toRoman(save.prestige + 1);
        const currentLabel = save.prestige > 0 ? `Rang actuel : ${toRoman(save.prestige)} (+${save.prestige * PRESTIGE_HP_BONUS} PV boss)` : "Pas encore de Prestige";
        const rewardHint =
            save.prestige === 0 ? "Récompense Rang I : Chevalier Stellaire + Lame Astrale" :
                save.prestige === 1 ? "Récompense Rang II : Roi Phénix + Mini-Phénix" :
                    save.prestige === 2 ? "Récompense Rang III : Sceptre Galactique" :
                        `Bonus permanent : +${(save.prestige + 1) * 10} pièces / victoire`;

        el.prestigePanelTitle.textContent = `👑 Mode Prestige (${currentLabel})`;
        el.prestigePanelDesc.textContent = `${rewardHint}. Remet les tables, pièces et objets standards à zéro en gardant la couronne, les trophées et les stats. ${getPrestigeStatusText()}`;
        el.btnPrestige.classList.remove("is-confirming");
        el.btnPrestige.disabled = !ready;
        el.btnPrestige.textContent = ready
            ? `👑 Passer Prestige ${nextR} (Nouvelle Aventure)`
            : `🔒 Prestige ${nextR} verrouillé`;
    }

    el.btnResetSave.classList.remove("is-confirming");
    el.btnResetSave.textContent = "Réinitialiser la progression";
}