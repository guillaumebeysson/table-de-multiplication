import { TIERS, toRoman } from "./config.js";
import {
    save,
    persistSave,
    resetSave,
    canPrestige,
    performPrestige,
    getHardFactsList
} from "./storage.js";
import { SFX } from "./audio.js";
import { el } from "./dom.js";
import { uiState, battle, timers } from "./state.js";
import {
    toggleSound,
    syncOptionToggles,
    renderMenu,
    openLearnScreen,
    renderLearnTable,
    showScreen,
    showToast
} from "./ui.js";
import { startBattle, renderQuestionInput, submitAnswer, checkAndUnlockBadges } from "./battle.js";
import {
    openModal,
    closeModal,
    renderMixModal,
    renderShop,
    renderBadgesModal
} from "./modals.js";

/* -------------------------
   PAVÉ NUMÉRIQUE TACTILE
   ------------------------- */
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

/* -------------------------
   ÉVÉNEMENTS (DOM, PAVÉ NUMÉRIQUE & CLAVIER PHYSIQUE)
   ------------------------- */
export function initEvents() {
    el.soundToggleBtn.addEventListener("click", toggleSound);
    el.battleSoundBtn.addEventListener("click", toggleSound);

    const openPrestigeModal = () => {
        renderBadgesModal();
        openModal(el.badgesModal);
        setTimeout(() => el.prestigePanel?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 60);
    };

    if (el.hudPrestige) {
        el.hudPrestige.addEventListener("click", openPrestigeModal);
    }
    if (el.prestigeMenuBtn) {
        el.prestigeMenuBtn.addEventListener("click", openPrestigeModal);
    }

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
        uiState.hideLearnAnswers = !uiState.hideLearnAnswers;
        renderLearnTable();
    });

    el.revealAllBtn.addEventListener("click", () => {
        SFX.click();
        uiState.hideLearnAnswers = false;
        renderLearnTable();
    });

    document.querySelectorAll(".opt-toggle").forEach((btn) => {
        btn.addEventListener("click", () => {
            const key = btn.dataset.opt;
            const inLearn = !el.learnScreen.classList.contains("hidden");
            const tierCfg = inLearn ? TIERS[uiState.selectedTier] : null;
            if (tierCfg && ((key === "reverse" && tierCfg.forcedReverse) || (key === "chrono" && tierCfg.forcedChrono))) {
                SFX.click();
                showToast(`Obligatoire en palier ${tierCfg.label} !`);
                return;
            }
            SFX.click();
            save.options[key] = !save.options[key];
            persistSave();
            syncOptionToggles();
        });
    });

    el.btnStartBattle.addEventListener("click", () => {
        SFX.click();
        startBattle("table", { table: uiState.currentLearnTable, tier: uiState.selectedTier });
    });

    el.btnNextTable.addEventListener("click", () => {
        SFX.click();
        if (battle.table < 9) {
            openLearnScreen(battle.table + 1);
        }
    });

    el.btnRetryBattle.addEventListener("click", () => {
        SFX.click();
        startBattle(battle.mode, {
            table: battle.table,
            tier: battle.tier,
            mixTables: battle.mixTables
        });
    });

    el.btnMixMode.addEventListener("click", () => {
        syncOptionToggles();
        renderMixModal();
        openModal(el.mixModal);
    });

    el.mixSelectAll.addEventListener("click", () => {
        SFX.click();
        uiState.mixSelectedTables = new Set([2, 3, 4, 5, 6, 7, 8, 9]);
        renderMixModal();
    });

    el.mixSelectHard.addEventListener("click", () => {
        SFX.click();
        uiState.mixSelectedTables = new Set([6, 7, 8, 9]);
        renderMixModal();
    });

    el.mixSelectNone.addEventListener("click", () => {
        SFX.click();
        uiState.mixSelectedTables.clear();
        renderMixModal();
    });

    el.btnStartMix.addEventListener("click", () => {
        if (uiState.mixSelectedTables.size === 0) return;
        closeModal(el.mixModal);
        SFX.click();
        const sorted = Array.from(uiState.mixSelectedTables).sort((a, b) => a - b);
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
            uiState.activeShopTab = tab.dataset.shopTab;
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

    if (el.btnPrestige) {
        el.btnPrestige.addEventListener("click", () => {
            if (!canPrestige()) return;
            if (!el.btnPrestige.classList.contains("is-confirming")) {
                el.btnPrestige.classList.add("is-confirming");
                el.btnPrestige.textContent = "Confirmer le Prestige ? (Reset tables & boutique)";
                clearTimeout(timers.prestigeConfirm);
                timers.prestigeConfirm = setTimeout(() => {
                    el.btnPrestige.classList.remove("is-confirming");
                    el.btnPrestige.textContent = `👑 Passer Prestige ${toRoman(save.prestige + 1)} (Nouvelle Aventure)`;
                }, 4000);
                return;
            }

            clearTimeout(timers.prestigeConfirm);
            const granted = performPrestige();
            checkAndUnlockBadges(false, 0);
            persistSave();
            SFX.prestige();
            closeModal(el.badgesModal);
            renderMenu();
            showToast(`👑 Prestige ${toRoman(save.prestige)} atteint ! Boss +10 PV !`);
            granted.forEach((g) => showToast(`🎁 Débloqué : ${g.item.name} !`));
        });
    }

    el.btnResetSave.addEventListener("click", () => {
        if (!el.btnResetSave.classList.contains("is-confirming")) {
            el.btnResetSave.classList.add("is-confirming");
            el.btnResetSave.textContent = "Confirmer la suppression ?";
            clearTimeout(timers.resetConfirm);
            timers.resetConfirm = setTimeout(() => {
                el.btnResetSave.classList.remove("is-confirming");
                el.btnResetSave.textContent = "Réinitialiser la progression";
            }, 3500);
            return;
        }

        clearTimeout(timers.resetConfirm);
        resetSave();
        closeModal(el.badgesModal);
        renderMenu();
        showToast("Progression remise à zéro.");
    });

    document.querySelectorAll(".btn-num").forEach((btn) => {
        btn.addEventListener("click", () => appendDigit(btn.dataset.num));
    });

    const cancelBsTimer = () => {
        if (timers.backspaceHold) {
            clearTimeout(timers.backspaceHold);
            timers.backspaceHold = null;
        }
    };
    el.btnBackspace.addEventListener("pointerdown", () => {
        cancelBsTimer();
        timers.backspaceHold = setTimeout(() => {
            clearAllDigits();
            timers.backspaceHold = null;
        }, 450);
    });
    el.btnBackspace.addEventListener("pointerup", () => {
        if (timers.backspaceHold) {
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
}