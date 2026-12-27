/* -------------------------
   ILLUSTRATIONS SVG (100 % offline, légères & expressives)
   ------------------------- */
export function makeBossSVG(kind, c1, c2, eye = "#FFFFFF") {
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

export function makeHeroSVG(kind, skin = "base") {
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
            <path d="M72 32 L80 18 L86 34 L76 68 Z" fill="#FFFFFF" stroke="#EAB308" stroke-width="3"/>`,
        star_knight: `
            <path d="M12 58 Q28 40 34 62 L24 82 Z" fill="#38BDF8" stroke="#0369A1" stroke-width="3"/>
            <path d="M88 58 Q72 40 66 62 L76 82 Z" fill="#38BDF8" stroke="#0369A1" stroke-width="3"/>
            <path d="M25 88 L30 54 L70 54 L75 88 Z" fill="#1E3A8A" stroke="#0F172A" stroke-width="4" stroke-linejoin="round"/>
            <circle cx="50" cy="36" r="21" fill="#E0F2FE" stroke="#0284C7" stroke-width="4"/>
            <rect x="33" y="29" width="34" height="13" rx="6" fill="#0F172A"/>
            <polygon points="43,31 45,35 49,35 46,38 47,41 43,39 39,41 40,38 37,35 41,35" fill="#FDE047"/>
            <polygon points="57,31 59,35 63,35 60,38 61,41 57,39 53,41 54,38 51,35 55,35" fill="#FDE047"/>
            <polygon points="50,4 54,14 64,14 56,20 58,28 50,23 42,28 44,20 36,14 46,14" fill="#FACC15" stroke="#B45309" stroke-width="2"/>`,
        phoenix_king: `
            <path d="M8 46 L26 22 L30 56 L14 70 Z" fill="#F97316" stroke="#9A3412" stroke-width="3.5" stroke-linejoin="round"/>
            <path d="M92 46 L74 22 L70 56 L86 70 Z" fill="#F97316" stroke="#9A3412" stroke-width="3.5" stroke-linejoin="round"/>
            <path d="M24 88 L30 54 L70 54 L76 88 Z" fill="#DC2626" stroke="#7F1D1D" stroke-width="4" stroke-linejoin="round"/>
            <circle cx="50" cy="38" r="20" fill="#FDE047" stroke="#EA580C" stroke-width="4"/>
            <path d="M30 22 L38 6 L48 18 L52 4 L62 18 L70 8 L68 24 Z" fill="#EF4444" stroke="#7F1D1D" stroke-width="3" stroke-linejoin="round"/>
            <circle cx="43" cy="39" r="3.5" fill="#7F1D1D"/>
            <circle cx="57" cy="39" r="3.5" fill="#7F1D1D"/>
            <path d="M44 48 Q50 53 56 48" stroke="#9A3412" stroke-width="3" fill="none"/>`
    };

    const skinOverlays = {
        gold: `<polygon points="18,16 20,22 26,22 21,26 23,32 18,28 13,32 15,26 10,22 16,22" fill="#FDE047" stroke="#B45309" stroke-width="1.5"/>
               <circle cx="84" cy="20" r="4" fill="#FEF08A" stroke="#CA8A04" stroke-width="1.5"/>`,
        crystal: `<polygon points="18,14 23,24 18,34 13,24" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.5"/>
                  <polygon points="84,12 88,20 84,28 80,20" fill="#BAE6FD" stroke="#0369A1" stroke-width="1.5"/>`,
        shadow: `<circle cx="50" cy="50" r="44" fill="none" stroke="rgba(168,85,247,0.55)" stroke-width="3" stroke-dasharray="6 5"/>
                 <circle cx="16" cy="28" r="3.5" fill="#C084FC"/>
                 <circle cx="84" cy="24" r="3" fill="#A855F7"/>`
    };

    const skinClass = skin !== "base" ? ` hero-skin-${skin}` : "";
    const overlay = skinOverlays[skin] || "";
    return `<svg class="hero-svg${skinClass}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${heroes[kind] || heroes.knight}${overlay}</svg>`;
}

export function makePetSVG(kind) {
    const pets = {
        slime: `
            <path d="M18 76 C14 40 34 22 50 22 C66 22 86 40 82 76 Q50 88 18 76 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="5"/>
            <ellipse cx="38" cy="40" rx="8" ry="5" fill="rgba(255,255,255,0.65)" transform="rotate(-20 38 40)"/>
            <circle cx="40" cy="56" r="5.5" fill="#0F172A"/>
            <circle cx="62" cy="56" r="5.5" fill="#0F172A"/>
            <circle cx="38" cy="54" r="2" fill="#FFFFFF"/>
            <circle cx="60" cy="54" r="2" fill="#FFFFFF"/>
            <path d="M45 67 Q50 72 55 67" stroke="#0F172A" stroke-width="3" fill="none" stroke-linecap="round"/>`,
        owl: `
            <ellipse cx="50" cy="56" rx="28" ry="30" fill="#B45309" stroke="#78350F" stroke-width="5"/>
            <polygon points="28,34 24,16 40,28" fill="#92400E" stroke="#78350F" stroke-width="3"/>
            <polygon points="72,34 76,16 60,28" fill="#92400E" stroke="#78350F" stroke-width="3"/>
            <ellipse cx="50" cy="66" rx="16" ry="15" fill="#FEF3C7"/>
            <circle cx="40" cy="48" r="9" fill="#FFFFFF" stroke="#78350F" stroke-width="2.5"/>
            <circle cx="60" cy="48" r="9" fill="#FFFFFF" stroke="#78350F" stroke-width="2.5"/>
            <circle cx="40" cy="48" r="4.5" fill="#0F172A"/>
            <circle cx="60" cy="48" r="4.5" fill="#0F172A"/>
            <polygon points="46,56 54,56 50,64" fill="#F59E0B"/>`,
        cat: `
            <polygon points="26,38 22,12 42,28" fill="#FACC15" stroke="#B45309" stroke-width="4" stroke-linejoin="round"/>
            <polygon points="74,38 78,12 58,28" fill="#FACC15" stroke="#B45309" stroke-width="4" stroke-linejoin="round"/>
            <ellipse cx="50" cy="56" rx="30" ry="26" fill="#FDE047" stroke="#B45309" stroke-width="5"/>
            <circle cx="39" cy="52" r="4.5" fill="#0F172A"/>
            <circle cx="61" cy="52" r="4.5" fill="#0F172A"/>
            <polygon points="47,58 53,58 50,62" fill="#EC4899"/>
            <path d="M44 65 Q50 70 56 65" stroke="#78350F" stroke-width="2.5" fill="none"/>
            <line x1="20" y1="54" x2="32" y2="56" stroke="#78350F" stroke-width="2.5"/>
            <line x1="80" y1="54" x2="68" y2="56" stroke="#78350F" stroke-width="2.5"/>`,
        fox: `
            <polygon points="22,42 18,12 44,28" fill="#F97316" stroke="#9A3412" stroke-width="4" stroke-linejoin="round"/>
            <polygon points="78,42 82,12 56,28" fill="#F97316" stroke="#9A3412" stroke-width="4" stroke-linejoin="round"/>
            <path d="M18 52 Q50 18 82 52 Q70 84 50 86 Q30 84 18 52 Z" fill="#FB923C" stroke="#9A3412" stroke-width="5"/>
            <path d="M24 58 Q50 66 76 58 Q64 82 50 84 Q36 82 24 58 Z" fill="#FFF7ED"/>
            <circle cx="38" cy="48" r="4.5" fill="#0F172A"/>
            <circle cx="62" cy="48" r="4.5" fill="#0F172A"/>
            <circle cx="50" cy="66" r="4.5" fill="#0F172A"/>`,
        dragon_baby: `
            <path d="M10 52 L24 38 L24 62 Z" fill="#10B981" stroke="#065F46" stroke-width="3"/>
            <path d="M90 52 L76 38 L76 62 Z" fill="#10B981" stroke="#065F46" stroke-width="3"/>
            <ellipse cx="50" cy="56" rx="26" ry="26" fill="#34D399" stroke="#065F46" stroke-width="5"/>
            <polygon points="36,34 32,16 44,28" fill="#FDE047" stroke="#B45309" stroke-width="2.5"/>
            <polygon points="64,34 68,16 56,28" fill="#FDE047" stroke="#B45309" stroke-width="2.5"/>
            <circle cx="40" cy="52" r="5" fill="#FEF08A"/>
            <circle cx="60" cy="52" r="5" fill="#FEF08A"/>
            <circle cx="40" cy="52" r="2.5" fill="#0F172A"/>
            <circle cx="60" cy="52" r="2.5" fill="#0F172A"/>
            <path d="M42 66 Q50 71 58 66" stroke="#065F46" stroke-width="3" fill="none" stroke-linecap="round"/>`,
        phoenix_pet: `
            <path d="M8 46 Q20 26 30 48 L22 68 Z" fill="#F97316" stroke="#9A3412" stroke-width="3"/>
            <path d="M92 46 Q80 26 70 48 L78 68 Z" fill="#F97316" stroke="#9A3412" stroke-width="3"/>
            <ellipse cx="50" cy="56" rx="24" ry="26" fill="#EF4444" stroke="#7F1D1D" stroke-width="4.5"/>
            <path d="M42 30 L46 10 L52 24 L56 12 L58 30 Z" fill="#FDE047" stroke="#B45309" stroke-width="2.5"/>
            <ellipse cx="50" cy="64" rx="14" ry="13" fill="#FDE047"/>
            <circle cx="41" cy="48" r="4.5" fill="#FFFFFF"/>
            <circle cx="59" cy="48" r="4.5" fill="#FFFFFF"/>
            <circle cx="41" cy="48" r="2.5" fill="#0F172A"/>
            <circle cx="59" cy="48" r="2.5" fill="#0F172A"/>
            <polygon points="46,56 54,56 50,63" fill="#F59E0B"/>`
    };
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${pets[kind] || pets.slime}</svg>`;
}