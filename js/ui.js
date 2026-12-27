import {
    TIERS,
    GAME_MODES,
    TOTAL_STARS_MAX,
    PRESTIGE_HP_BONUS,
    PRESTIGE_STAR_REQ,
    toRoman,
    getTableRewardConfig
} from "./config.js";
import { BOSSES, BADGES } from "./data.js";
import {
    save,
    persistSave,
    getHardFactsList,
    getTableTotalStars,
    getTotalStars,
    isTierUnlocked,
    getHighestBeatenTier,
    canPrestige,
    isBaseShopCompleted
} from "./storage.js";
import { SFX } from "./audio.js";
import { el } from "./dom.js";
import { uiState, clearAllBattleTimers } from "./state.js";

/* -------------------------
   MONTAGE DES COMPOSANTS DYNAMIQUES
   (sans modifier index.html ni style.css)
   ------------------------- */
export function initDynamicUI() {
    // 1. Badge Prestige dans l'en-tête
    if (el.mainHeader && !el.hudPrestige) {
        const badge = document.createElement("button");
        badge.type = "button";
        badge.id = "hud-prestige";
        badge.className = "hud-prestige-badge hidden";
        badge.title = "Voir mon rang Prestige";
        el.mainHeader.appendChild(badge);
        el.hudPrestige = badge;
    }

    // 2. Bannière Prestige dans le menu principal
    if (el.tableButtons?.parentElement && !el.prestigeMenuBanner) {
        const banner = document.createElement("div");
        banner.id = "prestige-menu-banner";
        banner.className = "prestige-menu-banner hidden";
        banner.innerHTML = `
            <div class="prestige-menu-banner-text">
                <strong id="prestige-menu-title">👑 Prestige disponible !</strong>
                <span>Repars avec une couronne permanente et des récompenses secrètes.</span>
            </div>
            <button type="button" id="prestige-menu-btn" class="prestige-menu-btn">Voir</button>
        `;
        el.tableButtons.parentElement.insertBefore(banner, el.tableButtons);
        el.prestigeMenuBanner = banner;
        el.prestigeMenuTitle = banner.querySelector("#prestige-menu-title");
        el.prestigeMenuBtn = banner.querySelector("#prestige-menu-btn");
    }

    // 3. Sélecteur Bronze / Argent / Or + étoiles par mode sur l'écran Révision
    if (el.learnBossBanner && !el.learnTierBar) {
        const tierBar = document.createElement("div");
        tierBar.id = "learn-tier-bar";
        tierBar.className = "learn-tier-bar";

        const tierInfo = document.createElement("p");
        tierInfo.id = "learn-tier-info";
        tierInfo.className = "learn-tier-info";

        const modesStars = document.createElement("div");
        modesStars.id = "learn-modes-stars";
        modesStars.className = "learn-modes-stars";

        el.learnBossBanner.after(tierBar, tierInfo, modesStars);
        el.learnTierBar = tierBar;
        el.learnTierInfo = tierInfo;
        el.learnModesStars = modesStars;
    }

    // 4. Emplacement du familier à côté du héros
    if (el.heroSprite?.parentElement && !el.petSprite) {
        el.heroSprite.parentElement.classList.add("has-pet-anchor");
        const petEl = document.createElement("div");
        petEl.id = "pet-sprite";
        petEl.className = "pet-sprite hidden";
        petEl.setAttribute("aria-hidden", "true");
        el.heroSprite.after(petEl);
        el.petSprite = petEl;
    }

    // 5. Onglet Familiers dans la boutique
    const existingTab = document.querySelector(".shop-tab");
    if (existingTab?.parentElement && !el.petsShopTab) {
        const petsTab = document.createElement("button");
        petsTab.type = "button";
        petsTab.className = "shop-tab";
        petsTab.dataset.shopTab = "pets";
        petsTab.setAttribute("role", "tab");
        petsTab.setAttribute("aria-selected", "false");
        petsTab.textContent = "Familiers";
        existingTab.parentElement.appendChild(petsTab);
        el.petsShopTab = petsTab;
    }

    // 6. Carte Prestige dans la modale Trophées (juste avant Réinitialiser)
    if (el.btnResetSave && !el.prestigePanel) {
        const panel = document.createElement("div");
        panel.id = "prestige-panel";
        panel.className = "prestige-panel";
        panel.innerHTML = `
            <div id="prestige-panel-title" class="prestige-panel-title">👑 Mode Prestige</div>
            <p id="prestige-panel-desc" class="prestige-panel-desc"></p>
            <button type="button" id="btn-prestige" class="prestige-action-btn">Nouvelle Aventure (Prestige)</button>
        `;
        el.btnResetSave.before(panel);
        el.prestigePanel = panel;
        el.prestigePanelTitle = panel.querySelector("#prestige-panel-title");
        el.prestigePanelDesc = panel.querySelector("#prestige-panel-desc");
        el.btnPrestige = panel.querySelector("#btn-prestige");
    }
}

/* -------------------------
   UTILITAIRES UI
   ------------------------- */
export function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

export function renderStarsHTML(stars, max = 3) {
    let out = "";
    for (let i = 1; i <= max; i++) {
        out += `<span class="${i <= stars ? "star-on" : "star-off"}">★</span>`;
    }
    return out;
}

export function showToast(msg) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = msg;
    el.toastContainer.appendChild(toast);
    toast.addEventListener("animationend", () => toast.remove(), { once: true });
}

export function spawnParticlesAt(x, y, count = 22, colors = ["#FDE047", "#F97316", "#38BDF8", "#FFFFFF"]) {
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

export function spawnFloatDamage(text, cls, leftPct, topPct) {
    const span = document.createElement("span");
    span.className = `float-dmg ${cls}`;
    span.textContent = text;
    span.style.left = `${leftPct}%`;
    span.style.top = `${topPct}%`;
    el.damageLayer.appendChild(span);
    span.addEventListener("animationend", () => span.remove(), { once: true });
}

export function triggerClassAnim(node, cls, durationMs = 450) {
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
    setTimeout(() => node.classList.remove(cls), durationMs);
}

/* -------------------------
   NAVIGATION & HUD
   ------------------------- */
export function showScreen(screenEl) {
    clearAllBattleTimers();
    el.projectile.classList.add("hidden");
    [el.menuScreen, el.learnScreen, el.gameScreen].forEach((s) => s.classList.add("hidden"));
    screenEl.classList.remove("hidden");
    el.mainHeader.classList.toggle("hidden", screenEl === el.gameScreen);
    window.scrollTo({ top: 0, behavior: "instant" });
}

export function updateSoundButtons() {
    const icon = save.soundOn ? "🔊" : "🔇";
    el.soundToggleBtn.textContent = icon;
    el.battleSoundBtn.textContent = icon;
}

export function toggleSound() {
    save.soundOn = !save.soundOn;
    persistSave();
    updateSoundButtons();
    if (save.soundOn) SFX.click();
}

export function updateHud() {
    const totalStars = getTotalStars();
    el.hudStars.textContent = String(totalStars);
    el.hudStarsMax.textContent = String(TOTAL_STARS_MAX);
    el.hudCoins.textContent = String(save.coins);
    el.hudBadgesCount.textContent = String(save.unlockedBadges.length);
    el.hudBadgesTotal.textContent = String(BADGES.length);

    if (el.hudPrestige) {
        if (save.prestige > 0) {
            el.hudPrestige.textContent = `👑 Rang ${toRoman(save.prestige)}`;
            el.hudPrestige.classList.remove("hidden");
        } else {
            el.hudPrestige.classList.add("hidden");
        }
    }

    if (el.prestigeMenuBanner) {
        const ready = canPrestige();
        el.prestigeMenuBanner.classList.toggle("hidden", !ready);
        if (ready && el.prestigeMenuTitle) {
            const nextR = toRoman(save.prestige + 1);
            el.prestigeMenuTitle.textContent = `👑 Prestige ${nextR} disponible !`;
        }
    }

    const hardCount = getHardFactsList().length;
    el.hardCountLabel.textContent = hardCount > 0
        ? `${hardCount} calcul${hardCount > 1 ? "s" : ""} à revoir`
        : "Aucun pour l'instant";
    el.btnHardMode.disabled = hardCount === 0;
}

export function syncOptionToggles() {
    const inLearn = !el.learnScreen.classList.contains("hidden");
    const tierCfg = inLearn ? TIERS[uiState.selectedTier] : null;

    document.querySelectorAll(".opt-toggle").forEach((btn) => {
        const key = btn.dataset.opt;
        const isForced = Boolean(
            tierCfg && (
                (key === "reverse" && tierCfg.forcedReverse) ||
                (key === "chrono" && tierCfg.forcedChrono)
            )
        );
        const active = isForced || Boolean(save.options[key]);
        btn.classList.toggle("active", active);
        btn.classList.toggle("is-forced", isForced);
        btn.setAttribute("aria-pressed", String(active));
    });
}

/* -------------------------
   ÉCRAN 1 : MENU DES GARDIENS
   ------------------------- */
export function renderMenu() {
    updateHud();
    updateSoundButtons();
    el.tableButtons.innerHTML = "";

    const frag = document.createDocumentFragment();
    for (let t = 2; t <= 9; t++) {
        const boss = BOSSES[t];
        const tableStars = getTableTotalStars(t);
        const bronzeStars = save.tables[t]?.tiers?.bronze?.stars ?? save.tables[t]?.stars ?? 0;
        const highestBeaten = getHighestBeatenTier(t);
        const reward = getTableRewardConfig("table", t);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `btn-table${tableStars === 12 || bronzeStars === 3 ? " is-mastered" : ""}`;
        btn.style.setProperty("--card-accent", boss.accent);
        btn.style.setProperty("--card-accent-dark", boss.accentDark);

        if (tableStars === 12 || highestBeaten === "gold") {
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
        stars.innerHTML = `${renderStarsHTML(bronzeStars)}`;
        stars.setAttribute("aria-label", `${tableStars} étoiles sur 12`);

        const meta = document.createElement("div");
        meta.className = "table-card-meta";
        const starPill = document.createElement("span");
        starPill.className = "meta-pill";
        starPill.textContent = `★ ${tableStars}/12`;
        meta.appendChild(starPill);

        if (reward.multLabel !== "×1") {
            const coinPill = document.createElement("span");
            coinPill.className = "meta-pill is-coin-boost";
            coinPill.textContent = `🪙 ${reward.multLabel}`;
            meta.appendChild(coinPill);
        }
        if (highestBeaten === "silver" || highestBeaten === "gold") {
            const tierPill = document.createElement("span");
            tierPill.className = `meta-pill is-tier-${highestBeaten}`;
            tierPill.textContent = `${TIERS[highestBeaten].icon}`;
            meta.appendChild(tierPill);
        }

        btn.append(avatar, title, bossLbl, stars, meta);
        btn.addEventListener("click", () => {
            SFX.click();
            openLearnScreen(t);
        });
        frag.appendChild(btn);
    }

    el.tableButtons.appendChild(frag);
}

/* -------------------------
   ÉCRAN 2 : RÉVISION INTERACTIVE + PALIERS
   ------------------------- */
export function renderLearnTierAndModes() {
    if (!el.learnTierBar) return;
    const t = uiState.currentLearnTable;
    const entry = save.tables[t] || {};
    const prestigeBonus = save.prestige * PRESTIGE_HP_BONUS;

    el.learnTierBar.innerHTML = "";
    ["bronze", "silver", "gold"].forEach((tierId) => {
        const cfg = TIERS[tierId];
        const unlocked = isTierUnlocked(t, tierId);
        const tierWins = entry.tiers?.[tierId]?.wins || 0;
        const hpTotal = cfg.hp + prestigeBonus;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `tier-btn${uiState.selectedTier === tierId ? " is-active" : ""}`;
        btn.dataset.tier = tierId;
        btn.disabled = !unlocked;
        btn.innerHTML = `
            <span>${unlocked ? cfg.icon : "🔒"} ${cfg.label}</span>
            <small>${unlocked ? `${hpTotal} PV${tierWins > 0 ? " ✓" : ""}` : (tierId === "silver" ? "3★ Bronze req." : "Argent req.")}</small>
        `;
        btn.addEventListener("click", () => {
            if (!unlocked) return;
            SFX.click();
            uiState.selectedTier = tierId;
            renderLearnTierAndModes();
            syncOptionToggles();
            updateLearnBannerStats();
        });
        el.learnTierBar.appendChild(btn);
    });

    const selectedCfg = TIERS[uiState.selectedTier];
    const reward = getTableRewardConfig("table", t);
    const totalMult = Math.round(
        parseFloat(reward.multLabel.replace("×", "").replace(",", ".")) * selectedCfg.coinMult * 10
    ) / 10;
    el.learnTierInfo.textContent = `${selectedCfg.desc} • Gains table : 🪙 ×${String(totalMult).replace(".", ",")}`;

    el.learnModesStars.innerHTML = "";
    GAME_MODES.forEach((m) => {
        const s = entry.modeStars?.[m.id] || 0;
        const chip = document.createElement("div");
        chip.className = "mode-star-chip";
        chip.innerHTML = `<span>${m.icon} ${m.label}</span><div>${renderStarsHTML(s)}</div>`;
        el.learnModesStars.appendChild(chip);
    });
}

function updateLearnBannerStats() {
    const t = uiState.currentLearnTable;
    const boss = BOSSES[t];
    const cfg = TIERS[uiState.selectedTier];
    const totalHp = cfg.hp + save.prestige * PRESTIGE_HP_BONUS;
    const entry = save.tables[t] || {};
    const tierStars = entry.tiers?.[uiState.selectedTier]?.stars || 0;

    el.learnBossName.textContent = `Gardien ${cfg.label} : ${boss.name} (${totalHp} PV)`;
    el.learnBossStars.innerHTML = renderStarsHTML(tierStars);
}

export function renderLearnTable() {
    el.tableDisplay.innerHTML = "";
    const frag = document.createDocumentFragment();

    for (let i = 1; i <= 10; i++) {
        const row = document.createElement("button");
        row.type = "button";
        row.className = `table-row-item${uiState.hideLearnAnswers ? " is-hidden-answer" : ""}`;

        const expr = document.createElement("span");
        expr.textContent = `${uiState.currentLearnTable} × ${i} =`;

        const res = document.createElement("strong");
        if (uiState.hideLearnAnswers) {
            res.className = "mystery-mark";
            res.textContent = "?";
            row.addEventListener("click", () => {
                if (row.classList.contains("is-revealed-answer")) return;
                SFX.click();
                res.className = "";
                res.textContent = String(uiState.currentLearnTable * i);
                row.classList.remove("is-hidden-answer");
                row.classList.add("is-revealed-answer");
            });
        } else {
            res.textContent = String(uiState.currentLearnTable * i);
            row.disabled = true;
        }

        row.append(expr, res);
        frag.appendChild(row);
    }

    el.tableDisplay.appendChild(frag);
    el.toggleHideAnswers.classList.toggle("active", uiState.hideLearnAnswers);
    el.toggleHideAnswers.textContent = uiState.hideLearnAnswers ? "👀 Mode révision actif" : "🙈 Cacher les réponses";
    el.revealAllBtn.classList.toggle("hidden", !uiState.hideLearnAnswers);
}

export function openLearnScreen(table) {
    uiState.currentLearnTable = table;
    uiState.selectedTier = "bronze";
    uiState.hideLearnAnswers = false;
    const boss = BOSSES[table];

    el.learnBossBanner.style.setProperty("--card-accent", boss.accent);
    el.learnBossAvatar.innerHTML = boss.svg;
    el.learnTableTitle.textContent = `Table de ${table}`;

    renderLearnTierAndModes();
    updateLearnBannerStats();
    renderLearnTable();
    showScreen(el.learnScreen);
    syncOptionToggles();
}

export function getPrestigeStatusText() {
    const stars = getTotalStars();
    const shopDone = isBaseShopCompleted();
    const parts = [];
    parts.push(`Étoiles : ${stars}/${PRESTIGE_STAR_REQ} min.`);
    parts.push(`Boutique de base : ${shopDone ? "✓ Terminée" : "en cours"}`);
    return parts.join(" • ");
}