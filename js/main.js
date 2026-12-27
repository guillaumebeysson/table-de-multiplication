import { initDynamicUI, renderMenu, syncOptionToggles } from "./ui.js";
import { initEvents } from "./events.js";

// Lancement
initDynamicUI();
initEvents();
renderMenu();
syncOptionToggles();