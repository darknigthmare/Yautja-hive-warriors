/**
 * Modern AAA Visual Assets & Miniatures for Yautja Hive Warriors.
 * High-fidelity diegetic vector illustrations and dedicated tactical square slot icons.
 */
import { EXPANDED_HUNTER_PORTRAITS_V93 } from '../data/YautjaBaseExpandedHunters.js';

/* =========================================================================
   1. HUNTER MINIATURE ILLUSTRATIONS (8 PREDATORS)
   ========================================================================= */

export const HUNTER_MINIATURE_ILLUSTRATIONS = {
  jungle_hunter: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Jungle Hunter 1987">
    <defs>
      <radialGradient id="jh-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#0b2416"/>
        <stop offset="60%" stop-color="#05120c"/>
        <stop offset="100%" stop-color="#020805"/>
      </radialGradient>
      <linearGradient id="jh-metal" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#cfd8dc"/>
        <stop offset="45%" stop-color="#78909c"/>
        <stop offset="70%" stop-color="#37474f"/>
        <stop offset="100%" stop-color="#212121"/>
      </linearGradient>
      <linearGradient id="jh-plasma" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#00e5ff"/>
        <stop offset="100%" stop-color="#0077b6"/>
      </linearGradient>
      <filter id="jh-glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3" result="blur"/>
        <feComposite in="SourceGraphic" in2="blur" operator="over"/>
      </filter>
    </defs>
    <!-- Background & Jungle Vines -->
    <rect width="240" height="240" fill="url(#jh-bg)" rx="12"/>
    <path d="M10 240 Q40 140 25 80 Q15 40 45 0" stroke="#163820" stroke-width="5" fill="none" opacity="0.6"/>
    <path d="M230 240 Q190 150 215 90 Q225 40 200 0" stroke="#1b4327" stroke-width="6" fill="none" opacity="0.5"/>
    <path d="M0 190 Q90 170 120 240" stroke="#122a1b" stroke-width="4" fill="none" opacity="0.4"/>
    <!-- Dreadlocks -->
    <g fill="#1a1c1e" stroke="#0a0a0a" stroke-width="1.5">
      <path d="M68 95 C55 125 45 180 50 220 C54 220 58 200 64 165 C68 135 72 105 76 95 Z"/>
      <path d="M78 90 C62 125 58 190 65 235 C70 235 75 195 80 155 C82 125 84 100 86 90 Z"/>
      <path d="M88 85 C78 125 75 195 82 240 C87 240 90 200 93 160 C94 125 94 95 95 85 Z"/>
      <path d="M172 95 C185 125 195 180 190 220 C186 220 182 200 176 165 C172 135 168 105 164 95 Z"/>
      <path d="M162 90 C178 125 182 190 175 235 C170 235 165 195 160 155 C158 125 156 100 154 90 Z"/>
      <path d="M152 85 C162 125 165 195 158 240 C153 240 150 200 147 160 C146 125 146 95 145 85 Z"/>
    </g>
    <!-- Dreadlock Clasps (Bronze) -->
    <rect x="52" y="150" width="8" height="5" rx="1" fill="#c49746"/>
    <rect x="65" y="170" width="8" height="5" rx="1" fill="#c49746"/>
    <rect x="180" y="150" width="8" height="5" rx="1" fill="#c49746"/>
    <rect x="167" y="170" width="8" height="5" rx="1" fill="#c49746"/>
    <!-- Classic Silver 1987 Bio-Mask -->
    <polygon points="120,40 155,58 165,95 150,145 120,175 90,145 75,95 85,58" fill="url(#jh-metal)" stroke="#455a64" stroke-width="2"/>
    <!-- Forehead Ridge & Brow -->
    <path d="M98 68 Q120 78 142 68 Q138 88 120 90 Q102 88 98 68 Z" fill="#455a64" opacity="0.6"/>
    <line x1="120" y1="45" x2="120" y2="78" stroke="#37474f" stroke-width="2"/>
    <!-- Eye Slits -->
    <polygon points="94,98 114,103 112,112 92,106" fill="#151d24" stroke="#00e5ff" stroke-width="0.8"/>
    <polygon points="146,98 126,103 128,112 148,106" fill="#151d24" stroke="#00e5ff" stroke-width="0.8"/>
    <!-- Snout & Respiratory Vents -->
    <polygon points="112,125 128,125 124,152 116,152" fill="#263238"/>
    <circle cx="116" cy="140" r="1.5" fill="#10171d"/>
    <circle cx="124" cy="140" r="1.5" fill="#10171d"/>
    <circle cx="116" cy="146" r="1.5" fill="#10171d"/>
    <circle cx="124" cy="146" r="1.5" fill="#10171d"/>
    <!-- Shoulder Plasma Caster (Left) -->
    <g transform="translate(42, 60)">
      <rect x="0" y="8" width="22" height="10" rx="2" fill="#37474f" stroke="#263238" stroke-width="1.5"/>
      <polygon points="16,2 32,5 32,15 16,18" fill="#455a64" stroke="#263238" stroke-width="1.2"/>
      <circle cx="30" cy="10" r="4" fill="#00e5ff" filter="url(#jh-glow)"/>
      <circle cx="30" cy="10" r="2" fill="#ffffff"/>
    </g>
    <!-- Tri-Laser Targeting Reticle (Red 3 Dots) -->
    <g filter="url(#jh-glow)">
      <circle cx="156" cy="85" r="2" fill="#ff1a1a"/>
      <circle cx="162" cy="82" r="2" fill="#ff1a1a"/>
      <circle cx="160" cy="89" r="2" fill="#ff1a1a"/>
    </g>
    <!-- Gauntlet Wristblades Hint (Right Foreground) -->
    <g transform="translate(182, 160)">
      <rect x="0" y="10" width="16" height="35" rx="3" fill="#37474f" stroke="#212121"/>
      <polygon points="6,10 6,-35 10,-30 10,10" fill="#cfd8dc" stroke="#90a4ae" stroke-width="1"/>
      <polygon points="12,10 12,-30 16,-25 16,10" fill="#b0bec5" stroke="#78909c" stroke-width="1"/>
    </g>
    <!-- Border & Sci-Fi Frame -->
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#00e5ff" stroke-width="1.5" opacity="0.4"/>
    <path d="M12 28 L28 12 M212 12 L228 28 M12 212 L28 228 M228 212 L212 228" stroke="#00e5ff" stroke-width="2" opacity="0.8"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#00e5ff" text-anchor="middle" letter-spacing="3" opacity="0.9">JUNGLE 1987</text>
  </svg>`,

  city_hunter: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="City Hunter 1997">
    <defs>
      <radialGradient id="ch-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#2a1226"/>
        <stop offset="50%" stop-color="#150a18"/>
        <stop offset="100%" stop-color="#07030a"/>
      </radialGradient>
      <linearGradient id="ch-bronze" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e0a96d"/>
        <stop offset="50%" stop-color="#996538"/>
        <stop offset="85%" stop-color="#5a381e"/>
        <stop offset="100%" stop-color="#2b180d"/>
      </linearGradient>
      <linearGradient id="ch-lightning" x1="0%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stop-color="#00ffff"/>
        <stop offset="100%" stop-color="#ff00aa"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#ch-bg)" rx="12"/>
    <!-- LA Skyline & Lightning -->
    <polygon points="15,240 15,130 35,130 35,240" fill="#1b1222" opacity="0.7"/>
    <polygon points="40,240 40,110 65,110 65,240" fill="#20152a" opacity="0.8"/>
    <polygon points="175,240 175,100 200,100 200,240" fill="#20152a" opacity="0.8"/>
    <polygon points="205,240 205,140 225,140 225,240" fill="#1b1222" opacity="0.7"/>
    <!-- Lightning Flash -->
    <polyline points="50,10 40,55 58,62 38,110" stroke="#00ffff" stroke-width="2" fill="none" opacity="0.75"/>
    <polyline points="190,15 200,45 188,52 205,95" stroke="#ff00bb" stroke-width="1.8" fill="none" opacity="0.6"/>
    <!-- Dreadlocks with Bronze Bands -->
    <g fill="#181318" stroke="#09050b" stroke-width="1.5">
      <path d="M70 95 C55 125 45 180 50 220 C54 220 58 200 64 165 C68 135 72 105 76 95 Z"/>
      <path d="M80 90 C64 125 60 190 68 235 C73 235 77 195 82 155 C84 125 86 100 88 90 Z"/>
      <path d="M170 95 C185 125 195 180 190 220 C186 220 182 200 176 165 C172 135 168 105 164 95 Z"/>
      <path d="M160 90 C176 125 180 190 172 235 C167 235 163 195 158 155 C156 125 154 100 152 90 Z"/>
    </g>
    <!-- Bronze Dreadlock Bands -->
    <rect x="52" y="145" width="8" height="6" rx="1" fill="#e0a96d"/>
    <rect x="66" y="165" width="8" height="6" rx="1" fill="#e0a96d"/>
    <rect x="180" y="145" width="8" height="6" rx="1" fill="#e0a96d"/>
    <rect x="166" y="165" width="8" height="6" rx="1" fill="#e0a96d"/>
    <!-- Angular Bronze Predator 2 Bio-Mask -->
    <polygon points="120,38 158,56 168,96 152,148 120,178 88,148 72,96 82,56" fill="url(#ch-bronze)" stroke="#e0a96d" stroke-width="1.8"/>
    <!-- Distinctive Segmented Forehead Ridges -->
    <path d="M92 64 Q120 74 148 64" stroke="#422513" stroke-width="3" fill="none"/>
    <path d="M96 74 Q120 84 144 74" stroke="#422513" stroke-width="2.5" fill="none"/>
    <path d="M102 84 Q120 92 138 84" stroke="#422513" stroke-width="2" fill="none"/>
    <!-- Narrow Angled Eyes -->
    <polygon points="92,100 114,106 112,114 90,107" fill="#0d080c" stroke="#ffaa00" stroke-width="1"/>
    <polygon points="148,100 126,106 128,114 150,107" fill="#0d080c" stroke="#ffaa00" stroke-width="1"/>
    <!-- Vent Grill -->
    <rect x="114" y="130" width="12" height="24" rx="2" fill="#2b180d" stroke="#5a381e"/>
    <line x1="116" y1="136" x2="124" y2="136" stroke="#e0a96d"/>
    <line x1="116" y1="142" x2="124" y2="142" stroke="#e0a96d"/>
    <line x1="116" y1="148" x2="124" y2="148" stroke="#e0a96d"/>
    <!-- Combistick Spear Raised in Background -->
    <line x1="215" y1="20" x2="175" y2="190" stroke="#c0c0c0" stroke-width="4"/>
    <polygon points="215,20 225,5 210,12" fill="#00ffff"/>
    <circle cx="218" cy="14" r="5" fill="#00ffff" opacity="0.6"/>
    <!-- Frame -->
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#e0a96d" stroke-width="1.5" opacity="0.4"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#e0a96d" text-anchor="middle" letter-spacing="3">CITY 1997</text>
  </svg>`,

  wolf_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Wolf Predator Requiem">
    <defs>
      <radialGradient id="wp-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#141e2b"/>
        <stop offset="55%" stop-color="#0a0f16"/>
        <stop offset="100%" stop-color="#020406"/>
      </radialGradient>
      <linearGradient id="wp-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#90a4ae"/>
        <stop offset="40%" stop-color="#455a64"/>
        <stop offset="80%" stop-color="#263238"/>
        <stop offset="100%" stop-color="#10171d"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#wp-bg)" rx="12"/>
    <!-- Rain Streaks & Acid Splatter -->
    <line x1="30" y1="0" x2="10" y2="240" stroke="#00e5ff" stroke-width="0.8" opacity="0.25"/>
    <line x1="120" y1="0" x2="100" y2="240" stroke="#00e5ff" stroke-width="0.8" opacity="0.2"/>
    <line x1="210" y1="0" x2="190" y2="240" stroke="#00e5ff" stroke-width="0.8" opacity="0.25"/>
    <!-- Acid Corrosion Glow Bottom -->
    <circle cx="50" cy="220" r="18" fill="#00ff66" opacity="0.15"/>
    <!-- Dual Shoulder Cannons (Left and Right) -->
    <g transform="translate(36, 52)">
      <rect x="0" y="6" width="20" height="9" rx="2" fill="#263238" stroke="#37474f"/>
      <circle cx="20" cy="10" r="3.5" fill="#00e5ff"/>
    </g>
    <g transform="translate(184, 52)">
      <rect x="4" y="6" width="20" height="9" rx="2" fill="#263238" stroke="#37474f"/>
      <circle cx="4" cy="10" r="3.5" fill="#00e5ff"/>
    </g>
    <!-- Dark Grey Dreads with Thorns -->
    <g fill="#151a1e" stroke="#090b0d" stroke-width="1.5">
      <path d="M68 95 C52 125 42 185 48 230 C53 230 57 200 64 165 C68 135 72 105 76 95 Z"/>
      <path d="M172 95 C188 125 198 185 192 230 C187 230 183 200 176 165 C172 135 168 105 164 95 Z"/>
    </g>
    <!-- Weathered Cracked Bio-Mask -->
    <polygon points="120,40 156,58 166,98 150,146 120,174 90,146 74,98 84,58" fill="url(#wp-mask)" stroke="#78909c" stroke-width="1.8"/>
    <!-- Acid Burn Gouge Across Face & Severed Tusk Area -->
    <path d="M85 70 Q110 110 145 135" stroke="#00ff88" stroke-width="2.5" fill="none" opacity="0.85"/>
    <path d="M88 74 Q112 112 143 138" stroke="#10171d" stroke-width="1.2" fill="none"/>
    <!-- Battle Scars -->
    <line x1="130" y1="62" x2="148" y2="82" stroke="#10171d" stroke-width="2"/>
    <line x1="126" y1="68" x2="144" y2="88" stroke="#cfd8dc" stroke-width="0.8"/>
    <!-- Asymmetric Eyes (Left Damaged, Right Glowing Cyan) -->
    <polygon points="94,102 112,106 110,113 92,109" fill="#151d24" stroke="#37474f" stroke-width="1"/>
    <polygon points="146,102 128,106 130,113 148,109" fill="#00e5ff" stroke="#ffffff" stroke-width="1"/>
    <!-- Plasma Whip Coiled around Shoulder -->
    <path d="M40 190 Q90 170 140 210 Q190 230 220 180" stroke="#00d2ff" stroke-width="3" fill="none" stroke-dasharray="4 2"/>
    <!-- Frame -->
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#00e5ff" stroke-width="1.5" opacity="0.4"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#00e5ff" text-anchor="middle" letter-spacing="3">WOLF · CLEANER</text>
  </svg>`,

  berserker_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Berserker Predator Mr Black">
    <defs>
      <radialGradient id="bp-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#3d0a0a"/>
        <stop offset="55%" stop-color="#200505"/>
        <stop offset="100%" stop-color="#080101"/>
      </radialGradient>
      <linearGradient id="bp-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#4a3b32"/>
        <stop offset="50%" stop-color="#2b1f1a"/>
        <stop offset="100%" stop-color="#140c09"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#bp-bg)" rx="12"/>
    <!-- Twin Alien Moons in Crimson Sky -->
    <circle cx="45" cy="45" r="14" fill="#ff4d4d" opacity="0.4"/>
    <circle cx="75" cy="35" r="7" fill="#ff9900" opacity="0.5"/>
    <!-- Scarlet Black Dreadlocks -->
    <g fill="#180505" stroke="#ff1a1a" stroke-width="0.8">
      <path d="M65 95 C50 130 40 190 45 235 C52 235 56 195 62 165 C66 135 70 105 74 95 Z"/>
      <path d="M175 95 C190 130 200 190 195 235 C188 235 184 195 178 165 C174 135 170 105 166 95 Z"/>
    </g>
    <!-- Super Predator Dark Mask -->
    <polygon points="120,32 162,52 172,98 154,152 120,182 86,152 68,98 78,52" fill="url(#bp-mask)" stroke="#8b0000" stroke-width="2"/>
    <!-- Bone Jaw Plate Affixed to Mouth Area -->
    <polygon points="98,138 120,126 142,138 136,172 120,180 104,172" fill="#d7ccc8" stroke="#8d6e63" stroke-width="1.5"/>
    <line x1="110" y1="145" x2="110" y2="165" stroke="#5d4037" stroke-width="1.5"/>
    <line x1="120" y1="142" x2="120" y2="168" stroke="#5d4037" stroke-width="1.5"/>
    <line x1="130" y1="145" x2="130" y2="165" stroke="#5d4037" stroke-width="1.5"/>
    <!-- Glowing Crimson Single Optical Eye Lens (Right) -->
    <polygon points="90,96 114,103 112,112 88,105" fill="#100505" stroke="#ff1a1a" stroke-width="1"/>
    <polygon points="150,96 126,103 128,112 152,105" fill="#ff0000" stroke="#ff9999" stroke-width="1.5"/>
    <circle cx="139" cy="107" r="3" fill="#ffffff"/>
    <!-- Giant Arm Scythe Blade Foreground -->
    <path d="M190 220 Q205 120 230 70 Q225 110 200 220 Z" fill="#cfd8dc" stroke="#b71c1c" stroke-width="1.5"/>
    <!-- Frame -->
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#ff1a1a" stroke-width="1.5" opacity="0.5"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#ff3333" text-anchor="middle" letter-spacing="3">BERSERKER 2010</text>
  </svg>`,

  alpha_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Alpha Predator 100th">
    <defs>
      <radialGradient id="ap-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#2d261e"/>
        <stop offset="55%" stop-color="#18130d"/>
        <stop offset="100%" stop-color="#080604"/>
      </radialGradient>
      <linearGradient id="ap-bone" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f5ebe0"/>
        <stop offset="40%" stop-color="#d6ccc2"/>
        <stop offset="80%" stop-color="#a89f91"/>
        <stop offset="100%" stop-color="#6b6357"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#ap-bg)" rx="12"/>
    <!-- Bone Ribs & Ancestral Spikes Background -->
    <path d="M20 200 Q40 120 70 80" stroke="#8d7f71" stroke-width="4" fill="none" opacity="0.4"/>
    <path d="M220 200 Q200 120 170 80" stroke="#8d7f71" stroke-width="4" fill="none" opacity="0.4"/>
    <!-- White Chitin Insectoid Carapace Mask -->
    <polygon points="120,30 165,54 175,102 150,154 120,186 90,154 65,102 75,54" fill="url(#ap-bone)" stroke="#e3d5ca" stroke-width="2"/>
    <!-- Organic Mandible Carvings & Multiple Eye Pores -->
    <circle cx="100" cy="95" r="3" fill="#1c1611"/>
    <circle cx="108" cy="100" r="2.5" fill="#1c1611"/>
    <circle cx="95" cy="105" r="2" fill="#1c1611"/>
    <circle cx="140" cy="95" r="3" fill="#1c1611"/>
    <circle cx="132" cy="100" r="2.5" fill="#1c1611"/>
    <circle cx="145" cy="105" r="2" fill="#1c1611"/>
    <!-- Primal Tusks Extending Outward -->
    <path d="M80 120 Q60 145 55 170 Q70 150 85 138 Z" fill="#f5ebe0" stroke="#a89f91"/>
    <path d="M160 120 Q180 145 185 170 Q170 150 155 138 Z" fill="#f5ebe0" stroke="#a89f91"/>
    <!-- Alpha Bone Sickle Foreground -->
    <path d="M170 230 Q220 190 225 120 Q205 150 170 170 Z" fill="#f5ebe0" stroke="#8d7f71" stroke-width="1.5"/>
    <path d="M210 135 L202 145 M200 155 L192 165" stroke="#6b6357" stroke-width="1.5"/>
    <!-- Frame -->
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#d6ccc2" stroke-width="1.5" opacity="0.4"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#d6ccc2" text-anchor="middle" letter-spacing="3">ALPHA · ANCESTRAL</text>
  </svg>`,

  feral_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Feral Predator 1719">
    <defs>
      <radialGradient id="fp-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#2b2014"/>
        <stop offset="55%" stop-color="#140f09"/>
        <stop offset="100%" stop-color="#050302"/>
      </radialGradient>
      <linearGradient id="fp-skull" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e6ccb2"/>
        <stop offset="45%" stop-color="#b08968"/>
        <stop offset="85%" stop-color="#7f5539"/>
        <stop offset="100%" stop-color="#43281c"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#fp-bg)" rx="12"/>
    <!-- Northern Great Plains Sunrise Silhouette -->
    <path d="M0 160 Q120 140 240 160 L240 240 L0 240 Z" fill="#1b120c" opacity="0.6"/>
    <!-- Primitive Dreadlocks (Thinner, Animalistic) -->
    <g fill="#1a1410" stroke="#080605" stroke-width="1.2">
      <path d="M60 90 C45 125 35 180 40 230 C46 230 50 195 56 165 C60 135 64 105 68 90 Z"/>
      <path d="M180 90 C195 125 205 180 200 230 C194 230 190 195 184 165 C180 135 176 105 172 90 Z"/>
    </g>
    <!-- Bone Skull Bio-Mask (Open Lower Jaw Area) -->
    <polygon points="120,40 160,58 166,98 145,135 120,150 95,135 74,98 80,58" fill="url(#fp-skull)" stroke="#b08968" stroke-width="1.8"/>
    <!-- Exposed Predatory Mandibles with Needle Teeth -->
    <g fill="#7f5539" stroke="#43281c" stroke-width="1">
      <path d="M90 135 Q75 160 85 180 Q100 170 102 145 Z"/>
      <path d="M150 135 Q165 160 155 180 Q140 170 138 145 Z"/>
    </g>
    <!-- Teeth -->
    <polygon points="88,155 92,165 95,155" fill="#f5ebe0"/>
    <polygon points="98,152 102,162 104,152" fill="#f5ebe0"/>
    <polygon points="152,155 148,165 145,155" fill="#f5ebe0"/>
    <polygon points="142,152 138,162 136,152" fill="#f5ebe0"/>
    <!-- Dark Sunken Eye Sockets with Infrared Glow -->
    <ellipse cx="102" cy="94" rx="8" ry="6" fill="#1b120c"/>
    <circle cx="102" cy="94" r="2.5" fill="#ff7700"/>
    <ellipse cx="138" cy="94" rx="8" ry="6" fill="#1b120c"/>
    <circle cx="138" cy="94" r="2.5" fill="#ff7700"/>
    <!-- Expandable Cut Blade Shield Edge -->
    <path d="M25 120 Q15 160 30 200 L42 195 Q30 160 38 125 Z" fill="#a89f91" stroke="#43281c"/>
    <!-- Frame -->
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#b08968" stroke-width="1.5" opacity="0.4"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#e6ccb2" text-anchor="middle" letter-spacing="3">FERAL 1719</text>
  </svg>`,

  samurai_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Samurai Predator PHG">
    <defs>
      <radialGradient id="sp-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#300d13"/>
        <stop offset="55%" stop-color="#170609"/>
        <stop offset="100%" stop-color="#060102"/>
      </radialGradient>
      <linearGradient id="sp-lacquer" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#b71c1c"/>
        <stop offset="50%" stop-color="#7f0000"/>
        <stop offset="90%" stop-color="#3e0000"/>
        <stop offset="100%" stop-color="#1a0000"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#sp-bg)" rx="12"/>
    <!-- Blood Moon & Cherry Blossom Embers -->
    <circle cx="120" cy="90" r="55" fill="#b71c1c" opacity="0.15"/>
    <circle cx="45" cy="50" r="2.5" fill="#ff7b7b" opacity="0.6"/>
    <circle cx="195" cy="65" r="2" fill="#ff7b7b" opacity="0.5"/>
    <!-- Horned Samurai Kabuto Crest (Kuwagata) -->
    <path d="M120 38 Q100 15 75 10 Q95 28 115 45 Z" fill="#ffd700" stroke="#b8860b" stroke-width="1"/>
    <path d="M120 38 Q140 15 165 10 Q145 28 125 45 Z" fill="#ffd700" stroke="#b8860b" stroke-width="1"/>
    <circle cx="120" cy="40" r="4" fill="#ffd700"/>
    <!-- Lacquered Crimson Helmet Mask -->
    <polygon points="120,44 158,62 168,102 150,150 120,178 90,150 72,102 82,62" fill="url(#sp-lacquer)" stroke="#ffd700" stroke-width="1.8"/>
    <!-- Samurai Mempo Faceplate Ridges -->
    <path d="M96 122 Q120 135 144 122" stroke="#ffd700" stroke-width="1.5" fill="none"/>
    <path d="M100 138 Q120 148 140 138" stroke="#ffd700" stroke-width="1.5" fill="none"/>
    <!-- Glowing Golden Slit Visor -->
    <polygon points="92,98 114,103 112,110 90,105" fill="#000" stroke="#ffcc00" stroke-width="1.2"/>
    <polygon points="148,98 126,103 128,110 150,105" fill="#000" stroke="#ffcc00" stroke-width="1.2"/>
    <!-- Katana Diagonal Blade in Foreground -->
    <line x1="25" y1="210" x2="205" y2="40" stroke="#e0e0e0" stroke-width="3"/>
    <line x1="28" y1="212" x2="208" y2="42" stroke="#ffffff" stroke-width="1.2"/>
    <circle cx="180" cy="62" r="7" fill="#ffd700" stroke="#333"/>
    <!-- Frame -->
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#b71c1c" stroke-width="1.5" opacity="0.4"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#ffd700" text-anchor="middle" letter-spacing="3">SAMURAI · RONIN</text>
  </svg>`,

  viking_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Viking Predator PHG">
    <defs>
      <radialGradient id="vp-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#0f2438"/>
        <stop offset="55%" stop-color="#07131e"/>
        <stop offset="100%" stop-color="#02060a"/>
      </radialGradient>
      <linearGradient id="vp-iron" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#b0bec5"/>
        <stop offset="45%" stop-color="#607d8b"/>
        <stop offset="85%" stop-color="#37474f"/>
        <stop offset="100%" stop-color="#1c2833"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#vp-bg)" rx="12"/>
    <!-- Nordic Blizzard Aurora Borealis Swirl -->
    <path d="M10 50 Q70 10 130 45 T230 30" stroke="#00ffcc" stroke-width="4" fill="none" opacity="0.35"/>
    <path d="M10 70 Q80 30 150 65 T230 50" stroke="#00b4d8" stroke-width="3" fill="none" opacity="0.25"/>
    <!-- Iron Horns Extending from Helmet -->
    <path d="M78 65 Q50 35 30 45 Q45 75 72 82 Z" fill="#cfd8dc" stroke="#37474f" stroke-width="1.5"/>
    <path d="M162 65 Q190 35 210 45 Q195 75 168 82 Z" fill="#cfd8dc" stroke="#37474f" stroke-width="1.5"/>
    <!-- Wrought Iron Bio-Mask with Runic Engravings -->
    <polygon points="120,42 156,60 166,102 148,150 120,178 92,150 74,102 84,60" fill="url(#vp-iron)" stroke="#90a4ae" stroke-width="2"/>
    <!-- Spectacle Eye Guard (Gjermundbu Style) -->
    <circle cx="104" cy="104" r="14" fill="none" stroke="#263238" stroke-width="3"/>
    <circle cx="136" cy="104" r="14" fill="none" stroke="#263238" stroke-width="3"/>
    <!-- Eyes Icy Cyan Glow -->
    <circle cx="104" cy="104" r="3" fill="#00e5ff"/>
    <circle cx="136" cy="104" r="3" fill="#00e5ff"/>
    <!-- Runic Inscriptions on Nose Bridge -->
    <line x1="120" y1="70" x2="120" y2="135" stroke="#00ffff" stroke-width="1.5" opacity="0.75"/>
    <polyline points="115,85 120,90 125,85" stroke="#00ffff" stroke-width="1.2" fill="none" opacity="0.75"/>
    <polyline points="115,115 120,120 125,115" stroke="#00ffff" stroke-width="1.2" fill="none" opacity="0.75"/>
    <!-- Heavy Double-Bitted Viking Axe Flanking Side -->
    <g transform="translate(160, 110)">
      <line x1="10" y1="80" x2="50" y2="-10" stroke="#795548" stroke-width="4"/>
      <path d="M35 15 C55 -5 65 30 45 40 Z" fill="#cfd8dc" stroke="#37474f" stroke-width="1.5"/>
    </g>
    <!-- Frame -->
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#00e5ff" stroke-width="1.5" opacity="0.4"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#00e5ff" text-anchor="middle" letter-spacing="3">VIKING · VALHALLA</text>
  </svg>`,

  scar_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Scar Predator AVP 2004">
    <defs>
      <radialGradient id="sc-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#0d2230"/>
        <stop offset="60%" stop-color="#06121a"/>
        <stop offset="100%" stop-color="#020609"/>
      </radialGradient>
      <linearGradient id="sc-steel" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#d5dee5"/>
        <stop offset="45%" stop-color="#8796a3"/>
        <stop offset="85%" stop-color="#3c4752"/>
        <stop offset="100%" stop-color="#1b2229"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#sc-bg)" rx="12"/>
    <polygon points="20,240 120,75 220,240" fill="#0b1a24" stroke="#1b3b4b" stroke-width="1.5" opacity="0.65"/>
    <g fill="#15191d" stroke="#080a0c" stroke-width="1.4">
      <path d="M68 94 C52 126 44 184 50 226 C55 226 60 198 66 162 C70 132 73 104 76 94 Z"/>
      <path d="M172 94 C188 126 196 184 190 226 C185 226 180 198 174 162 C170 132 167 104 164 94 Z"/>
    </g>
    <polygon points="120,38 156,56 166,96 150,146 120,176 90,146 74,96 84,56" fill="url(#sc-steel)" stroke="#607d8b" stroke-width="2"/>
    <!-- Blooded Clan Lightning Mark on Forehead -->
    <polyline points="118,52 126,64 117,67 124,81" stroke="#33ff99" stroke-width="2.6" fill="none"/>
    <polygon points="94,98 114,103 112,111 92,105" fill="#10171e" stroke="#33eeff" stroke-width="1"/>
    <polygon points="146,98 126,103 128,111 148,105" fill="#10171e" stroke="#33eeff" stroke-width="1"/>
    <polygon points="112,126 128,126 124,152 116,152" fill="#263238"/>
    <!-- 6-Blade Shuriken Foreground -->
    <g transform="translate(184, 174) scale(0.75)" stroke="#33eeff" stroke-width="1.2" fill="#cfd8dc">
      <circle cx="0" cy="0" r="14" fill="#263238"/>
      <polygon points="0,-36 7,-14 -7,-14"/>
      <polygon points="31,-18 14,-2 8,-13"/>
      <polygon points="31,18 8,13 14,2"/>
      <polygon points="0,36 -7,14 7,14"/>
      <polygon points="-31,18 -14,2 -8,13"/>
      <polygon points="-31,-18 -8,-13 -14,-2"/>
    </g>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#33eeff" stroke-width="1.5" opacity="0.45"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#33eeff" text-anchor="middle" letter-spacing="3">SCAR · AVP 2004</text>
  </svg>`,

  celtic_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Celtic Predator AVP 2004">
    <defs>
      <radialGradient id="ce-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#142329"/>
        <stop offset="60%" stop-color="#0a1216"/>
        <stop offset="100%" stop-color="#030709"/>
      </radialGradient>
      <linearGradient id="ce-iron" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#b8c4cc"/>
        <stop offset="50%" stop-color="#62707a"/>
        <stop offset="100%" stop-color="#222a30"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#ce-bg)" rx="12"/>
    <!-- Razor Net Grid Background -->
    <path d="M20 40 L220 200 M60 20 L220 150 M20 90 L180 220 M220 40 L20 200 M180 20 L20 150" stroke="#88ccdd" stroke-width="0.8" opacity="0.22"/>
    <g fill="#121518" stroke="#050708" stroke-width="1.5">
      <path d="M64 92 C48 128 40 186 46 230 C52 230 58 198 64 162 Z"/>
      <path d="M176 92 C192 128 200 186 194 230 C188 230 182 198 176 162 Z"/>
    </g>
    <!-- Heavy Fluted Celtic Bio-Mask -->
    <polygon points="120,34 162,54 172,100 156,152 120,180 84,152 68,100 78,54" fill="url(#ce-iron)" stroke="#90a4ae" stroke-width="2.2"/>
    <path d="M96 58 Q120 72 144 58 M92 72 Q120 86 148 72" stroke="#263238" stroke-width="2.6" fill="none"/>
    <polygon points="90,98 114,104 111,113 87,107" fill="#0b1014" stroke="#88ccdd" stroke-width="1.2"/>
    <polygon points="150,98 126,104 129,113 153,107" fill="#0b1014" stroke="#88ccdd" stroke-width="1.2"/>
    <!-- Ribbed Cheek Plates -->
    <rect x="82" y="122" width="18" height="26" rx="3" fill="#37474f" stroke="#90a4ae"/>
    <rect x="140" y="122" width="18" height="26" rx="3" fill="#37474f" stroke="#90a4ae"/>
    <rect x="110" y="126" width="20" height="30" rx="2" fill="#1e272c" stroke="#62707a"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#88ccdd" stroke-width="1.5" opacity="0.45"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#88ccdd" text-anchor="middle" letter-spacing="3">CELTIC · BRAWLER</text>
  </svg>`,

  chopper_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Chopper Predator AVP 2004">
    <defs>
      <radialGradient id="cp-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#291d12"/>
        <stop offset="60%" stop-color="#140e08"/>
        <stop offset="100%" stop-color="#060402"/>
      </radialGradient>
      <linearGradient id="cp-bronze" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#cbb28c"/>
        <stop offset="50%" stop-color="#7c6648"/>
        <stop offset="100%" stop-color="#2e2418"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#cp-bg)" rx="12"/>
    <!-- Twin Dorsal Skull Spikes -->
    <path d="M55 180 L30 35 L46 42 L72 175 Z" fill="#d7ccc8" stroke="#5d4037" opacity="0.75"/>
    <path d="M185 180 L210 35 L194 42 L168 175 Z" fill="#d7ccc8" stroke="#5d4037" opacity="0.75"/>
    <circle cx="38" cy="48" r="10" fill="#e6ccb2" stroke="#5d4037"/>
    <circle cx="202" cy="48" r="10" fill="#e6ccb2" stroke="#5d4037"/>
    <!-- Ribbed Gill Bio-Mask -->
    <polygon points="120,40 156,58 166,98 148,150 120,176 92,150 74,98 84,58" fill="url(#cp-bronze)" stroke="#cbb28c" stroke-width="2"/>
    <polygon points="92,98 114,104 112,112 90,106" fill="#120d08" stroke="#ffaa33" stroke-width="1.1"/>
    <polygon points="148,98 126,104 128,112 150,106" fill="#120d08" stroke="#ffaa33" stroke-width="1.1"/>
    <line x1="94" y1="128" x2="112" y2="138" stroke="#2e2418" stroke-width="2.5"/>
    <line x1="94" y1="138" x2="112" y2="148" stroke="#2e2418" stroke-width="2.5"/>
    <line x1="146" y1="128" x2="128" y2="138" stroke="#2e2418" stroke-width="2.5"/>
    <line x1="146" y1="138" x2="128" y2="148" stroke="#2e2418" stroke-width="2.5"/>
    <!-- Twin Long Scimitar Arm Blades -->
    <path d="M22 215 Q52 165 82 155 Q58 182 34 224 Z" fill="#e0e0e0" stroke="#9e9e9e"/>
    <path d="M218 215 Q188 165 158 155 Q182 182 206 224 Z" fill="#e0e0e0" stroke="#9e9e9e"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#ffaa33" stroke-width="1.5" opacity="0.45"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#ffaa33" text-anchor="middle" letter-spacing="3">CHOPPER · SCIMITAR</text>
  </svg>`,

  tracker_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Tracker Predator 2010">
    <defs>
      <radialGradient id="tr-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#2c1d11"/>
        <stop offset="60%" stop-color="#160e08"/>
        <stop offset="100%" stop-color="#070402"/>
      </radialGradient>
      <linearGradient id="tr-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#695c4e"/>
        <stop offset="55%" stop-color="#383028"/>
        <stop offset="100%" stop-color="#17130f"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#tr-bg)" rx="12"/>
    <circle cx="185" cy="44" r="16" fill="#ff7733" opacity="0.28"/>
    <g fill="#16110d" stroke="#080604" stroke-width="1.4">
      <path d="M66 94 C50 128 42 186 48 232 C54 232 58 198 64 162 Z"/>
      <path d="M174 94 C190 128 198 186 192 232 C186 232 182 198 176 162 Z"/>
    </g>
    <polygon points="120,36 160,56 170,100 152,150 120,178 88,150 70,100 80,56" fill="url(#tr-mask)" stroke="#8d6e63" stroke-width="2"/>
    <polygon points="92,98 114,104 112,112 90,106" fill="#120b07" stroke="#ff6622" stroke-width="1.2"/>
    <polygon points="148,98 126,104 128,112 150,106" fill="#120b07" stroke="#ff6622" stroke-width="1.2"/>
    <!-- Twin Forward Boar Tusks -->
    <path d="M94 138 Q62 156 54 192 Q74 176 102 154 Z" fill="#efe5d8" stroke="#8d6e63" stroke-width="1.5"/>
    <path d="M146 138 Q178 156 186 192 Q166 176 138 154 Z" fill="#efe5d8" stroke="#8d6e63" stroke-width="1.5"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#cc8844" stroke-width="1.5" opacity="0.45"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#ff9955" text-anchor="middle" letter-spacing="3">TRACKER 2010</text>
  </svg>`,

  falconer_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Falconer Predator 2010">
    <defs>
      <radialGradient id="fa-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#11291e"/>
        <stop offset="60%" stop-color="#08150f"/>
        <stop offset="100%" stop-color="#020705"/>
      </radialGradient>
      <linearGradient id="fa-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#8da192"/>
        <stop offset="50%" stop-color="#47574c"/>
        <stop offset="100%" stop-color="#1b241e"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#fa-bg)" rx="12"/>
    <!-- Recon Falcon Drone Silhouette -->
    <polygon points="182,36 216,24 198,42 222,50 186,48 172,60 176,44" fill="#66ffaa" opacity="0.65"/>
    <g fill="#101612" stroke="#050806" stroke-width="1.4">
      <path d="M68 94 C52 128 44 186 50 230 C56 230 60 198 66 162 Z"/>
      <path d="M172 94 C188 128 196 186 190 230 C184 230 180 198 174 162 Z"/>
    </g>
    <!-- Aerodynamic Beaked Falconer Mask -->
    <polygon points="120,32 156,56 164,98 146,152 120,184 94,152 76,98 84,56" fill="url(#fa-mask)" stroke="#66ffaa" stroke-width="1.6"/>
    <polygon points="120,34 126,118 120,168 114,118" fill="#2b362e" opacity="0.8"/>
    <polygon points="92,98 114,106 111,114 89,106" fill="#0a120d" stroke="#66ffaa" stroke-width="1.2"/>
    <polygon points="148,98 126,106 129,114 151,106" fill="#0a120d" stroke="#66ffaa" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#66ffaa" stroke-width="1.5" opacity="0.45"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#66ffaa" text-anchor="middle" letter-spacing="3">FALCONER 2010</text>
  </svg>`,

  ahab_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Ahab Predator Fire and Stone">
    <defs>
      <radialGradient id="ah-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#2e2314"/>
        <stop offset="60%" stop-color="#171109"/>
        <stop offset="100%" stop-color="#070502"/>
      </radialGradient>
      <linearGradient id="ah-gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ecd09c"/>
        <stop offset="50%" stop-color="#9e7f4c"/>
        <stop offset="100%" stop-color="#3d2f1a"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#ah-bg)" rx="12"/>
    <!-- Red Elder Shoulder Cape Drape -->
    <path d="M40 240 Q70 165 190 175 L225 240 Z" fill="#6b1d1d" opacity="0.72"/>
    <g fill="#221b14" stroke="#0d0a07" stroke-width="1.4">
      <path d="M68 94 C52 128 44 186 50 228 C56 228 60 198 66 162 Z"/>
      <path d="M172 94 C188 128 196 186 190 228 C184 228 180 198 174 162 Z"/>
    </g>
    <polygon points="120,38 158,56 166,98 150,148 120,176 90,148 74,98 82,56" fill="url(#ah-gold)" stroke="#eebb55" stroke-width="2"/>
    <!-- Left Working Optic + Right Scarred Blinded Optic Plate -->
    <polygon points="92,98 114,104 112,112 90,106" fill="#eebb55" stroke="#ffffff" stroke-width="1"/>
    <rect x="126" y="92" width="26" height="22" rx="3" fill="#3a2e1f" stroke="#1b140c" stroke-width="1.5"/>
    <line x1="128" y1="86" x2="150" y2="122" stroke="#140e08" stroke-width="3"/>
    <!-- Harpoon Spear Foreground -->
    <line x1="204" y1="24" x2="168" y2="200" stroke="#d7ccc8" stroke-width="3.5"/>
    <polygon points="204,24 214,8 196,18" fill="#eebb55"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#eebb55" stroke-width="1.5" opacity="0.45"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#eebb55" text-anchor="middle" letter-spacing="3">AHAB · ELDER</text>
  </svg>`,

  scarface_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Scarface Concrete Jungle 2005">
    <defs>
      <radialGradient id="sf-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#102138"/>
        <stop offset="55%" stop-color="#08111e"/>
        <stop offset="100%" stop-color="#03060b"/>
      </radialGradient>
      <linearGradient id="sf-steel" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#c3d0dc"/>
        <stop offset="50%" stop-color="#5d6e7e"/>
        <stop offset="100%" stop-color="#1e2730"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#sf-bg)" rx="12"/>
    <!-- Neonopolis Skyline Grid -->
    <rect x="18" y="118" width="24" height="122" fill="#0d1a2d" stroke="#44aaff" stroke-width="0.7" opacity="0.55"/>
    <rect x="198" y="106" width="24" height="134" fill="#0d1a2d" stroke="#ff33aa" stroke-width="0.7" opacity="0.5"/>
    <g fill="#11151c" stroke="#06080c" stroke-width="1.4">
      <path d="M68 94 C52 128 44 186 50 230 C56 230 60 198 66 162 Z"/>
      <path d="M172 94 C188 128 196 186 190 230 C184 230 180 198 174 162 Z"/>
    </g>
    <polygon points="120,38 158,56 166,98 150,148 120,176 90,148 74,98 82,56" fill="url(#sf-steel)" stroke="#44aaff" stroke-width="1.8"/>
    <!-- Deep Left-Optic Diagonal Gouge Scar -->
    <line x1="86" y1="74" x2="116" y2="132" stroke="#0a0e14" stroke-width="4"/>
    <line x1="88" y1="74" x2="118" y2="132" stroke="#ff3355" stroke-width="1.2"/>
    <polygon points="92,98 114,104 112,112 90,106" fill="#182028" stroke="#5d6e7e" stroke-width="1"/>
    <polygon points="148,98 126,104 128,112 150,106" fill="#44aaff" stroke="#ffffff" stroke-width="1.2"/>
    <!-- Glaive Blade Accent -->
    <path d="M28 206 L208 48 L196 68 L42 214 Z" fill="#cfd8dc" opacity="0.35"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#44aaff" stroke-width="1.5" opacity="0.45"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#44aaff" text-anchor="middle" letter-spacing="3">SCARFACE 2005</text>
  </svg>`,

  dek_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Dek Predator Badlands 2025">
    <defs>
      <radialGradient id="dk-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#381f12"/>
        <stop offset="60%" stop-color="#1c0f09"/>
        <stop offset="100%" stop-color="#080402"/>
      </radialGradient>
      <linearGradient id="dk-carapace" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#c9a27e"/>
        <stop offset="50%" stop-color="#7d593d"/>
        <stop offset="100%" stop-color="#362316"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#dk-bg)" rx="12"/>
    <!-- Genna Badlands Red Mesa & Thorn Vines -->
    <polygon points="0,200 45,150 92,188 165,142 240,192 240,240 0,240" fill="#23120b" opacity="0.75"/>
    <path d="M14 235 Q36 170 22 115" stroke="#5a3220" stroke-width="3" fill="none"/>
    <!-- Swept Crown Dreadlocks -->
    <g fill="#1a120d" stroke="#080503" stroke-width="1.4">
      <path d="M74 84 C50 112 40 174 48 226 C55 226 60 190 68 152 Z"/>
      <path d="M166 84 C190 112 200 174 192 226 C185 226 180 190 172 152 Z"/>
    </g>
    <!-- Earned Badlands Bone-Plated Mask -->
    <polygon points="120,40 156,58 164,98 146,146 120,172 94,146 76,98 84,58" fill="url(#dk-carapace)" stroke="#ff7733" stroke-width="1.8"/>
    <polygon points="94,98 114,104 112,111 92,105" fill="#170d08" stroke="#ff7733" stroke-width="1.2"/>
    <polygon points="146,98 126,104 128,111 148,105" fill="#170d08" stroke="#ff7733" stroke-width="1.2"/>
    <!-- Compound Bow Arc Foreground -->
    <path d="M188 42 Q222 120 188 198" stroke="#e6ccb2" stroke-width="3.5" fill="none"/>
    <line x1="188" y1="42" x2="188" y2="198" stroke="#ff7733" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#ff7733" stroke-width="1.5" opacity="0.45"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#ff9966" text-anchor="middle" letter-spacing="3">DEK · BADLANDS</text>
  </svg>`,

  classic_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Classic Predator 2010">
    <defs>
      <radialGradient id="cl-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#14261c"/>
        <stop offset="60%" stop-color="#09130e"/>
        <stop offset="100%" stop-color="#030705"/>
      </radialGradient>
      <linearGradient id="cl-metal" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#c8d3d9"/>
        <stop offset="50%" stop-color="#6e7f8a"/>
        <stop offset="100%" stop-color="#222a30"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#cl-bg)" rx="12"/>
    <polygon points="35,240 65,65 85,65 65,240" fill="#18221c" opacity="0.55"/>
    <polygon points="205,240 175,65 155,65 175,240" fill="#18221c" opacity="0.55"/>
    <g fill="#14181a" stroke="#07090a" stroke-width="1.4">
      <path d="M68 94 C52 128 44 186 50 228 C56 228 60 198 66 162 Z"/>
      <path d="M172 94 C188 128 196 186 190 228 C184 228 180 198 174 162 Z"/>
    </g>
    <polygon points="120,40 156,58 165,96 150,146 120,175 90,146 75,96 84,58" fill="url(#cl-metal)" stroke="#55ddff" stroke-width="1.6"/>
    <!-- Battle Damage Dent & Crack on Left Cheek -->
    <polyline points="84,108 98,122 90,138 104,150" stroke="#11161a" stroke-width="3" fill="none"/>
    <polygon points="94,98 114,103 112,111 92,105" fill="#10171d" stroke="#55ddff" stroke-width="1"/>
    <polygon points="146,98 126,103 128,111 148,105" fill="#10171d" stroke="#55ddff" stroke-width="1"/>
    <circle cx="156" cy="84" r="2" fill="#ff2222"/>
    <circle cx="162" cy="81" r="2" fill="#ff2222"/>
    <circle cx="160" cy="88" r="2" fill="#ff2222"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#55ddff" stroke-width="1.5" opacity="0.45"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#55ddff" text-anchor="middle" letter-spacing="3">CLASSIC 2010</text>
  </svg>`,

  fugitive_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Fugitive Predator 2018">
    <defs>
      <radialGradient id="fg-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#0d2a2c"/>
        <stop offset="60%" stop-color="#061417"/>
        <stop offset="100%" stop-color="#020708"/>
      </radialGradient>
      <linearGradient id="fg-chrome" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#eef5f9"/>
        <stop offset="45%" stop-color="#8fa3b0"/>
        <stop offset="100%" stop-color="#263238"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#fg-bg)" rx="12"/>
    <!-- Lab Stargazer Escape Grid -->
    <line x1="0" y1="60" x2="240" y2="60" stroke="#33ffcc" stroke-width="0.7" opacity="0.25"/>
    <line x1="0" y1="120" x2="240" y2="120" stroke="#33ffcc" stroke-width="0.7" opacity="0.25"/>
    <line x1="0" y1="180" x2="240" y2="180" stroke="#33ffcc" stroke-width="0.7" opacity="0.25"/>
    <g fill="#121619" stroke="#06080a" stroke-width="1.4">
      <path d="M70 94 C54 128 46 186 52 228 C58 228 62 198 68 162 Z"/>
      <path d="M170 94 C186 128 194 186 188 228 C182 228 178 198 172 162 Z"/>
    </g>
    <!-- Sleek Faceted Chrome Fugitive Mask -->
    <polygon points="120,36 154,54 162,96 146,148 120,176 94,148 78,96 86,54" fill="url(#fg-chrome)" stroke="#33ffcc" stroke-width="1.8"/>
    <polygon points="90,94 116,102 113,111 88,103" fill="#061417" stroke="#33ffcc" stroke-width="1.3"/>
    <polygon points="150,94 124,102 127,111 152,103" fill="#061417" stroke="#33ffcc" stroke-width="1.3"/>
    <polyline points="104,72 120,80 136,72" stroke="#263238" stroke-width="2.2" fill="none"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#33ffcc" stroke-width="1.5" opacity="0.45"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#33ffcc" text-anchor="middle" letter-spacing="3">FUGITIVE 2018</text>
  </svg>`,

  greyback_elder_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Greyback Elder Predator 2">
    <defs>
      <radialGradient id="gb-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#332412"/>
        <stop offset="60%" stop-color="#1a1209"/>
        <stop offset="100%" stop-color="#080502"/>
      </radialGradient>
      <linearGradient id="gb-brass" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f6dca0"/>
        <stop offset="50%" stop-color="#b58942"/>
        <stop offset="100%" stop-color="#4a3314"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#gb-bg)" rx="12"/>
    <!-- Greyed Elder Dreadlocks with Golden Clasps -->
    <g fill="#646a73" stroke="#2c3036" stroke-width="1.4">
      <path d="M64 90 C48 128 40 186 46 232 C54 232 58 198 64 162 Z"/>
      <path d="M76 86 C60 128 54 190 60 236 C67 236 72 198 76 162 Z"/>
      <path d="M176 90 C192 128 200 186 194 232 C186 232 182 198 176 162 Z"/>
      <path d="M164 86 C180 128 186 190 180 236 C173 236 168 198 164 162 Z"/>
    </g>
    <rect x="48" y="152" width="9" height="6" fill="#ffcc44"/>
    <rect x="183" y="152" width="9" height="6" fill="#ffcc44"/>
    <!-- Golden Angel / Greyback Elder Crowned Mask -->
    <polygon points="120,36 158,56 166,98 150,148 120,176 90,148 74,98 82,56" fill="url(#gb-brass)" stroke="#ffcc44" stroke-width="2"/>
    <polygon points="92,98 114,104 112,112 90,106" fill="#1c1308" stroke="#ffcc44" stroke-width="1.2"/>
    <polygon points="148,98 126,104 128,112 150,106" fill="#1c1308" stroke="#ffcc44" stroke-width="1.2"/>
    <!-- 1715 Flintlock Pistol Silhouette Foreground -->
    <path d="M36 198 L102 180 L106 188 L54 204 L46 222 L34 218 Z" fill="#b58942" stroke="#f6dca0" stroke-width="1"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#ffcc44" stroke-width="1.5" opacity="0.5"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#ffcc44" text-anchor="middle" letter-spacing="3">GREYBACK · 1718</text>
  </svg>`,

  elder_avp_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Antarctic Elder AVP 2004">
    <defs>
      <radialGradient id="ea-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#2e1218"/>
        <stop offset="60%" stop-color="#14080b"/>
        <stop offset="100%" stop-color="#050203"/>
      </radialGradient>
      <linearGradient id="ea-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#d7cfc2"/>
        <stop offset="50%" stop-color="#877b6c"/>
        <stop offset="100%" stop-color="#332d26"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#ea-bg)" rx="12"/>
    <!-- Crimson Ceremonial Mantle Cape -->
    <path d="M22 240 Q60 148 120 156 Q180 148 218 240 Z" fill="#8b1a1a" stroke="#dd4444" stroke-width="1.2" opacity="0.85"/>
    <g fill="#4f545c" stroke="#1e2126" stroke-width="1.4">
      <path d="M66 92 C50 128 42 186 48 228 C55 228 60 198 66 162 Z"/>
      <path d="M174 92 C190 128 198 186 192 228 C185 228 180 198 174 162 Z"/>
    </g>
    <polygon points="120,36 158,56 168,98 150,148 120,178 90,148 72,98 82,56" fill="url(#ea-mask)" stroke="#dd4444" stroke-width="2"/>
    <polyline points="110,48 120,66 130,48" stroke="#dd4444" stroke-width="2.4" fill="none"/>
    <polygon points="92,98 114,104 112,112 90,106" fill="#180b0b" stroke="#ff6655" stroke-width="1.2"/>
    <polygon points="148,98 126,104 128,112 150,106" fill="#180b0b" stroke="#ff6655" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#dd4444" stroke-width="1.5" opacity="0.5"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#ff7766" text-anchor="middle" letter-spacing="3">ELDER · AVP 2004</text>
  </svg>`,

  dark_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Dark Aliens vs Predator 2010">
    <defs>
      <radialGradient id="dr-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#19162e"/>
        <stop offset="60%" stop-color="#0b0a17"/>
        <stop offset="100%" stop-color="#030308"/>
      </radialGradient>
      <linearGradient id="dr-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#7c8499"/>
        <stop offset="50%" stop-color="#3a3f4d"/>
        <stop offset="100%" stop-color="#14161c"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#dr-bg)" rx="12"/>
    <!-- Lord Sarcophagus Pyramid Glyph Background -->
    <polygon points="120,22 204,196 36,196" fill="none" stroke="#9988ff" stroke-width="1" opacity="0.28"/>
    <g fill="#0e1015" stroke="#040507" stroke-width="1.4">
      <path d="M68 94 C52 128 44 186 50 230 C56 230 60 198 66 162 Z"/>
      <path d="M172 94 C188 128 196 186 190 230 C184 230 180 198 174 162 Z"/>
    </g>
    <!-- Ancient Mandibulated Mask of Lord -->
    <polygon points="120,36 158,56 168,98 150,150 120,180 90,150 72,98 82,56" fill="url(#dr-mask)" stroke="#9988ff" stroke-width="1.9"/>
    <polygon points="92,98 114,104 112,112 90,106" fill="#090812" stroke="#9988ff" stroke-width="1.2"/>
    <polygon points="148,98 126,104 128,112 150,106" fill="#090812" stroke="#9988ff" stroke-width="1.2"/>
    <path d="M92 138 L78 174 L98 156 Z" fill="#b0b8cc" stroke="#3a3f4d"/>
    <path d="M148 138 L162 174 L142 156 Z" fill="#b0b8cc" stroke="#3a3f4d"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#9988ff" stroke-width="1.5" opacity="0.48"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#b3a6ff" text-anchor="middle" letter-spacing="3">DARK · BG-386</text>
  </svg>`,

  kok_pilot_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Aviator Hunter Killer of Killers 2025">
    <defs>
      <radialGradient id="kp-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#2b2416"/>
        <stop offset="60%" stop-color="#141310"/>
        <stop offset="100%" stop-color="#050504"/>
      </radialGradient>
      <linearGradient id="kp-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#9aa89e"/>
        <stop offset="50%" stop-color="#4e5c53"/>
        <stop offset="100%" stop-color="#1d2420"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#kp-bg)" rx="12"/>
    <!-- Pacific Clouds & Flak Bursts -->
    <circle cx="52" cy="52" r="10" fill="#ff9933" opacity="0.25"/>
    <circle cx="192" cy="64" r="12" fill="#ff6622" opacity="0.22"/>
    <g fill="#121613" stroke="#060806" stroke-width="1.4">
      <path d="M68 94 C52 128 44 186 50 228 C56 228 60 198 66 162 Z"/>
      <path d="M172 94 C188 128 196 186 190 228 C184 228 180 198 174 162 Z"/>
    </g>
    <!-- High-Altitude Aviator Rebreather Bio-Mask -->
    <polygon points="120,38 158,56 166,98 150,150 120,178 90,150 74,98 82,56" fill="url(#kp-mask)" stroke="#ff9933" stroke-width="1.8"/>
    <polygon points="90,94 115,102 112,113 88,105" fill="#ff9933" stroke="#ffffff" stroke-width="1"/>
    <polygon points="150,94 125,102 128,113 152,105" fill="#ff9933" stroke="#ffffff" stroke-width="1"/>
    <path d="M100 148 Q72 172 64 210" stroke="#37474f" stroke-width="6" fill="none"/>
    <path d="M140 148 Q168 172 176 210" stroke="#37474f" stroke-width="6" fill="none"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#ff9933" stroke-width="1.5" opacity="0.48"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#ffaa55" text-anchor="middle" letter-spacing="3">AVIATOR · 1942</text>
  </svg>`,

  broken_tusk_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Broken Tusk Dachande AVP 1989">
    <defs>
      <radialGradient id="bt-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#382311"/>
        <stop offset="60%" stop-color="#1c1108"/>
        <stop offset="100%" stop-color="#090502"/>
      </radialGradient>
      <linearGradient id="bt-bronze" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f2cf94"/>
        <stop offset="50%" stop-color="#a68144"/>
        <stop offset="100%" stop-color="#453015"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#bt-bg)" rx="12"/>
    <path d="M0 175 Q80 155 160 170 T240 165 L240 240 L0 240 Z" fill="#2b190b" opacity="0.65"/>
    <g fill="#18120c" stroke="#080603" stroke-width="1.4">
      <path d="M66 92 C50 128 42 186 48 230 C54 230 60 198 66 162 Z"/>
      <path d="M174 92 C190 128 198 186 192 230 C186 230 180 198 174 162 Z"/>
    </g>
    <polygon points="120,36 158,56 166,98 150,148 120,176 90,148 74,98 82,56" fill="url(#bt-bronze)" stroke="#f5a623" stroke-width="2"/>
    <polygon points="92,98 114,104 112,112 90,106" fill="#180f06" stroke="#f5a623" stroke-width="1.2"/>
    <polygon points="148,98 126,104 128,112 150,106" fill="#180f06" stroke="#f5a623" stroke-width="1.2"/>
    <!-- Left Intact Tusk & Right Snapped Broken Tusk -->
    <path d="M94 146 Q72 162 66 188 Q82 174 102 158 Z" fill="#f5ebe0" stroke="#7c5b34"/>
    <polygon points="146,146 162,158 154,168 140,158" fill="#f5ebe0" stroke="#7c5b34"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f5a623" stroke-width="1.5" opacity="0.5"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fbbf24" text-anchor="middle" letter-spacing="3">BROKEN TUSK 89</text>
  </svg>`,

  enforcer_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Enforcer Predator Dark Horse">
    <defs>
      <radialGradient id="ef-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#172436"/>
        <stop offset="60%" stop-color="#0b121c"/>
        <stop offset="100%" stop-color="#03060a"/>
      </radialGradient>
      <linearGradient id="ef-ivory" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="50%" stop-color="#cbd5e1"/>
        <stop offset="100%" stop-color="#475569"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#ef-bg)" rx="12"/>
    <g fill="#12161e" stroke="#06080c" stroke-width="1.4">
      <path d="M68 94 C52 128 44 186 50 228 C56 228 60 198 66 162 Z"/>
      <path d="M172 94 C188 128 196 186 190 228 C184 228 180 198 174 162 Z"/>
    </g>
    <!-- White-Steel Judicial Enforcer Bio-Mask -->
    <polygon points="120,34 156,54 166,98 148,150 120,178 92,150 74,98 84,54" fill="url(#ef-ivory)" stroke="#38bdf8" stroke-width="2"/>
    <polygon points="92,98 114,104 112,112 90,106" fill="#0f172a" stroke="#38bdf8" stroke-width="1.3"/>
    <polygon points="148,98 126,104 128,112 150,106" fill="#0f172a" stroke="#38bdf8" stroke-width="1.3"/>
    <polygon points="112,48 128,48 124,78 116,78" fill="#38bdf8" opacity="0.8"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#e2e8f0" stroke-width="1.5" opacity="0.5"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#e2e8f0" text-anchor="middle" letter-spacing="3">ENFORCER · CLAN</text>
  </svg>`,

  bad_blood_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Bad Blood Renegade Dark Horse">
    <defs>
      <radialGradient id="bb-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#450a0a"/>
        <stop offset="60%" stop-color="#220505"/>
        <stop offset="100%" stop-color="#090101"/>
      </radialGradient>
      <linearGradient id="bb-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#991b1b"/>
        <stop offset="50%" stop-color="#450a0a"/>
        <stop offset="100%" stop-color="#170404"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#bb-bg)" rx="12"/>
    <!-- Impaled Trophy Skulls Silhouette -->
    <circle cx="42" cy="54" r="11" fill="#e7e5e4" opacity="0.65"/><circle cx="198" cy="54" r="11" fill="#e7e5e4" opacity="0.65"/>
    <g fill="#1c0606" stroke="#dc2626" stroke-width="0.9">
      <path d="M64 92 C48 128 40 186 46 232 C52 232 58 198 64 162 Z"/>
      <path d="M176 92 C192 128 200 186 194 232 C188 232 182 198 176 162 Z"/>
    </g>
    <polygon points="120,34 160,54 170,100 152,152 120,180 88,152 70,100 80,54" fill="url(#bb-mask)" stroke="#ef4444" stroke-width="2"/>
    <polygon points="90,96 114,104 112,113 88,105" fill="#dc2626" stroke="#fca5a5" stroke-width="1.2"/>
    <polygon points="150,96 126,104 128,113 152,105" fill="#dc2626" stroke="#fca5a5" stroke-width="1.2"/>
    <line x1="94" y1="62" x2="146" y2="148" stroke="#fca5a5" stroke-width="2.4"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#dc2626" stroke-width="1.5" opacity="0.55"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#f87171" text-anchor="middle" letter-spacing="3">BAD BLOOD · OUTLAW</text>
  </svg>`,

  prince_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Prince Predator AvP2 2001">
    <defs>
      <radialGradient id="pr-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#0d2938"/>
        <stop offset="60%" stop-color="#06141c"/>
        <stop offset="100%" stop-color="#02070a"/>
      </radialGradient>
      <linearGradient id="pr-steel" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#bae6fd"/>
        <stop offset="50%" stop-color="#5a768a"/>
        <stop offset="100%" stop-color="#1c2933"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#pr-bg)" rx="12"/>
    <g fill="#10181f" stroke="#05080b" stroke-width="1.4">
      <path d="M68 94 C52 128 44 186 50 228 C56 228 60 198 66 162 Z"/>
      <path d="M172 94 C188 128 196 186 190 228 C184 228 180 198 174 162 Z"/>
    </g>
    <polygon points="120,38 158,56 166,98 150,148 120,176 90,148 74,98 82,56" fill="url(#pr-steel)" stroke="#22d3ee" stroke-width="1.8"/>
    <polygon points="92,98 114,104 112,112 90,106" fill="#08151f" stroke="#22d3ee" stroke-width="1.2"/>
    <polygon points="148,98 126,104 128,112 150,106" fill="#08151f" stroke="#22d3ee" stroke-width="1.2"/>
    <line x1="120" y1="50" x2="120" y2="152" stroke="#22d3ee" stroke-width="1.4" opacity="0.65"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#22d3ee" stroke-width="1.5" opacity="0.45"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#67e8f9" text-anchor="middle" letter-spacing="3">PRINCE · AVP2 2001</text>
  </svg>`,

  upgrade_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Upgrade Predator 2018">
    <defs>
      <radialGradient id="up-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#2b1212"/>
        <stop offset="60%" stop-color="#140909"/>
        <stop offset="100%" stop-color="#060202"/>
      </radialGradient>
      <linearGradient id="up-exo" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#6b7280"/>
        <stop offset="50%" stop-color="#27272a"/>
        <stop offset="100%" stop-color="#09090b"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#up-bg)" rx="12"/>
    <g fill="#0e0c0d" stroke="#ef4444" stroke-width="0.9">
      <path d="M60 88 C44 126 36 186 44 234 C52 234 58 198 64 162 Z"/>
      <path d="M180 88 C196 126 204 186 196 234 C188 234 182 198 176 162 Z"/>
    </g>
    <!-- Exo-Dermal Reinforced Unmasked Colossus Silhouette -->
    <polygon points="120,28 166,50 176,102 156,158 120,186 84,158 64,102 74,50" fill="url(#up-exo)" stroke="#ef4444" stroke-width="2.2"/>
    <polygon points="88,94 114,102 110,112 86,104" fill="#ef4444" stroke="#ffffff" stroke-width="1"/>
    <polygon points="152,94 126,102 130,112 154,104" fill="#ef4444" stroke="#ffffff" stroke-width="1"/>
    <path d="M84 146 L104 176 L120 156 L136 176 L156 146" fill="none" stroke="#9ca3af" stroke-width="3"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#ef4444" stroke-width="1.5" opacity="0.55"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#f87171" text-anchor="middle" letter-spacing="3">UPGRADE · 2018</text>
  </svg>`,

  kok_viking_hunter: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Fjord Hunter 841 Killer of Killers">
    <defs>
      <radialGradient id="kv-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#0f2b27"/>
        <stop offset="60%" stop-color="#071614"/>
        <stop offset="100%" stop-color="#020807"/>
      </radialGradient>
      <linearGradient id="kv-bone" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#b8c9c4"/>
        <stop offset="50%" stop-color="#4d635d"/>
        <stop offset="100%" stop-color="#1b2623"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#kv-bg)" rx="12"/>
    <path d="M16 44 Q118 16 224 44" stroke="#34d399" stroke-width="3.5" fill="none" opacity="0.45"/>
    <path d="M74 66 Q44 46 28 66 Q48 84 74 86 Z" fill="#e7e5e4" stroke="#4d635d"/>
    <path d="M166 66 Q196 46 212 66 Q192 84 166 86 Z" fill="#e7e5e4" stroke="#4d635d"/>
    <polygon points="120,38 158,58 168,100 150,152 120,178 90,152 72,100 82,58" fill="url(#kv-bone)" stroke="#34d399" stroke-width="1.8"/>
    <polygon points="92,98 114,104 112,112 90,106" fill="#071614" stroke="#34d399" stroke-width="1.2"/>
    <polygon points="148,98 126,104 128,112 150,106" fill="#071614" stroke="#34d399" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#34d399" stroke-width="1.5" opacity="0.48"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#6ee7b7" text-anchor="middle" letter-spacing="3">FJORD · 841</text>
  </svg>`,

  kok_samurai_hunter: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Sengoku Hunter 1609 Killer of Killers">
    <defs>
      <radialGradient id="ks-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#2b0f1e"/>
        <stop offset="60%" stop-color="#14070e"/>
        <stop offset="100%" stop-color="#060204"/>
      </radialGradient>
      <linearGradient id="ks-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#9e425e"/>
        <stop offset="50%" stop-color="#4d1d2d"/>
        <stop offset="100%" stop-color="#1a090f"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#ks-bg)" rx="12"/>
    <circle cx="120" cy="84" r="52" fill="#f43f5e" opacity="0.14"/>
    <g fill="#12090d" stroke="#050204" stroke-width="1.4">
      <path d="M68 94 C52 128 44 186 50 228 C56 228 60 198 66 162 Z"/>
      <path d="M172 94 C188 128 196 186 190 228 C184 228 180 198 174 162 Z"/>
    </g>
    <polygon points="120,38 156,56 164,98 148,148 120,176 92,148 76,98 84,56" fill="url(#ks-mask)" stroke="#f43f5e" stroke-width="1.8"/>
    <polygon points="88,96 116,102 114,109 86,103" fill="#090306" stroke="#fda4af" stroke-width="1.2"/>
    <polygon points="152,96 124,102 126,109 154,103" fill="#090306" stroke="#fda4af" stroke-width="1.2"/>
    <path d="M98 46 L120 30 L142 46" fill="none" stroke="#fda4af" stroke-width="2.5"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f43f5e" stroke-width="1.5" opacity="0.48"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fda4af" text-anchor="middle" letter-spacing="3">SENGOKU · 1609</text>
  </svg>`,

  stalker_kenner_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Stalker Kenner Tribute NECA">
    <defs>
      <radialGradient id="sk-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#112b18"/>
        <stop offset="60%" stop-color="#07170b"/>
        <stop offset="100%" stop-color="#020804"/>
      </radialGradient>
      <linearGradient id="sk-glow" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#bbf7d0"/>
        <stop offset="50%" stop-color="#4ade80"/>
        <stop offset="100%" stop-color="#166534"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#sk-bg)" rx="12"/>
    <g fill="#0c170f" stroke="#4ade80" stroke-width="0.7">
      <path d="M68 94 C52 128 44 186 50 228 C56 228 60 198 66 162 Z"/>
      <path d="M172 94 C188 128 196 186 190 228 C184 228 180 198 174 162 Z"/>
    </g>
    <polygon points="120,36 156,56 164,98 148,148 120,176 92,148 76,98 84,56" fill="url(#sk-glow)" stroke="#86efac" stroke-width="1.8"/>
    <polygon points="92,98 114,104 112,112 90,106" fill="#052e16" stroke="#bbf7d0" stroke-width="1.2"/>
    <polygon points="148,98 126,104 128,112 150,106" fill="#052e16" stroke="#bbf7d0" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#4ade80" stroke-width="1.5" opacity="0.5"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#86efac" text-anchor="middle" letter-spacing="3">STALKER · KENNER</text>
  </svg>`,

  cleopatra_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Cleopatra Predator Hunting Grounds">
    <defs>
      <radialGradient id="cl-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#3b2609"/><stop offset="60%" stop-color="#1c1205"/><stop offset="100%" stop-color="#080501"/>
      </radialGradient>
      <linearGradient id="cl-gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fde68a"/><stop offset="50%" stop-color="#d97706"/><stop offset="100%" stop-color="#5c3305"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#cl-bg)" rx="12"/>
    <circle cx="120" cy="48" r="22" fill="#fbbf24" opacity="0.28"/>
    <path d="M46 78 L80 56 L70 198 L40 184 Z" fill="#92400e" stroke="#fbbf24" stroke-width="1.2"/>
    <path d="M194 78 L160 56 L170 198 L200 184 Z" fill="#92400e" stroke="#fbbf24" stroke-width="1.2"/>
    <polygon points="120,34 158,56 164,98 148,150 120,178 92,150 76,98 82,56" fill="url(#cl-gold)" stroke="#fef08a" stroke-width="1.9"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#1c1205" stroke="#fde68a" stroke-width="1.2"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#1c1205" stroke="#fde68a" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f59e0b" stroke-width="1.5" opacity="0.52"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fde68a" text-anchor="middle" letter-spacing="3">CLEOPATRA · PHG</text>
  </svg>`,

  anubis_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Anubis Predator Hunting Grounds">
    <defs>
      <radialGradient id="an-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#2b1445"/><stop offset="60%" stop-color="#130820"/><stop offset="100%" stop-color="#05020a"/>
      </radialGradient>
      <linearGradient id="an-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#4c1d95"/><stop offset="50%" stop-color="#1e1b2e"/><stop offset="100%" stop-color="#090710"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#an-bg)" rx="12"/>
    <!-- Tall Jackal Ears -->
    <polygon points="86,62 72,14 104,48" fill="#1e1b2e" stroke="#f59e0b" stroke-width="1.6"/>
    <polygon points="154,62 168,14 136,48" fill="#1e1b2e" stroke="#f59e0b" stroke-width="1.6"/>
    <polygon points="120,42 156,60 162,102 146,154 120,182 94,154 78,102 84,60" fill="url(#an-mask)" stroke="#a855f7" stroke-width="1.8"/>
    <polygon points="92,98 114,104 112,112 90,106" fill="#c084fc" stroke="#ffffff" stroke-width="0.9"/>
    <polygon points="148,98 126,104 128,112 150,106" fill="#c084fc" stroke="#ffffff" stroke-width="0.9"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#a855f7" stroke-width="1.5" opacity="0.5"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#d8b4fe" text-anchor="middle" letter-spacing="3">ANUBIS · PHG</text>
  </svg>`,

  valkyrie_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Valkyrie Predator Hunting Grounds">
    <defs>
      <radialGradient id="vk-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#112b3c"/><stop offset="60%" stop-color="#081621"/><stop offset="100%" stop-color="#02080d"/>
      </radialGradient>
      <linearGradient id="vk-steel" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e0f2fe"/><stop offset="50%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#vk-bg)" rx="12"/>
    <!-- Winged Valkyrie Crest -->
    <polygon points="78,76 28,36 42,84 74,98" fill="#cbd5e1" stroke="#38bdf8" stroke-width="1.5"/>
    <polygon points="162,76 212,36 198,84 166,98" fill="#cbd5e1" stroke="#38bdf8" stroke-width="1.5"/>
    <polygon points="120,38 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#vk-steel)" stroke="#38bdf8" stroke-width="1.8"/>
    <polygon points="92,98 114,104 112,112 90,106" fill="#082f49" stroke="#7dd3fc" stroke-width="1.2"/>
    <polygon points="148,98 126,104 128,112 150,106" fill="#082f49" stroke="#7dd3fc" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#38bdf8" stroke-width="1.5" opacity="0.5"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#7dd3fc" text-anchor="middle" letter-spacing="3">VALKYRIE · PHG</text>
  </svg>`,

  pirate_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Pirate Predator Hunting Grounds">
    <defs>
      <radialGradient id="pi-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#331d10"/><stop offset="60%" stop-color="#190e07"/><stop offset="100%" stop-color="#070402"/>
      </radialGradient>
      <linearGradient id="pi-brass" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#d6b48a"/><stop offset="50%" stop-color="#8a6544"/><stop offset="100%" stop-color="#3b2616"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#pi-bg)" rx="12"/>
    <path d="M52 64 Q120 34 188 64 L174 84 Q120 68 66 84 Z" fill="#422006" stroke="#f97316" stroke-width="1.6"/>
    <polygon points="120,46 156,64 164,102 148,150 120,178 92,150 76,102 84,64" fill="url(#pi-brass)" stroke="#fb923c" stroke-width="1.8"/>
    <polygon points="92,98 114,104 112,112 90,106" fill="#1a0d05" stroke="#fdba74" stroke-width="1.2"/>
    <polygon points="148,98 126,104 128,112 150,106" fill="#1a0d05" stroke="#fdba74" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f97316" stroke-width="1.5" opacity="0.5"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fdba74" text-anchor="middle" letter-spacing="3">PIRATE · PHG</text>
  </svg>`,

  lord_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Lord Predator AvP 2010 BG-386">
    <defs>
      <radialGradient id="ld-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#271d3d"/><stop offset="60%" stop-color="#130d1f"/><stop offset="100%" stop-color="#05030a"/>
      </radialGradient>
      <linearGradient id="ld-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e9d5a1"/><stop offset="50%" stop-color="#9c8244"/><stop offset="100%" stop-color="#362b16"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#ld-bg)" rx="12"/>
    <polygon points="120,32 160,54 168,100 150,152 120,180 90,152 72,100 80,54" fill="url(#ld-mask)" stroke="#a78bfa" stroke-width="2"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#140c24" stroke="#c4b5fd" stroke-width="1.3"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#140c24" stroke="#c4b5fd" stroke-width="1.3"/>
    <path d="M90 140 L74 176 L98 158 Z" fill="#fef3c7" stroke="#78350f"/>
    <path d="M150 140 L166 176 L142 158 Z" fill="#fef3c7" stroke="#78350f"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#a78bfa" stroke-width="1.5" opacity="0.52"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#ddd6fe" text-anchor="middle" letter-spacing="3">LORD · BG-386</text>
  </svg>`,

  big_mama_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Big Mama Predator Deadliest of the Species">
    <defs>
      <radialGradient id="bm-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#421024"/><stop offset="60%" stop-color="#210611"/><stop offset="100%" stop-color="#0a0205"/>
      </radialGradient>
      <linearGradient id="bm-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f9a8d4"/><stop offset="50%" stop-color="#9d174d"/><stop offset="100%" stop-color="#3b0720"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#bm-bg)" rx="12"/>
    <g fill="#1c0812" stroke="#f43f5e" stroke-width="0.9">
      <path d="M62 90 C44 128 38 186 44 232 C50 232 56 198 64 162 Z"/>
      <path d="M178 90 C196 128 202 186 196 232 C190 232 184 198 176 162 Z"/>
    </g>
    <polygon points="120,34 160,54 168,100 150,152 120,180 90,152 72,100 80,54" fill="url(#bm-mask)" stroke="#fb7185" stroke-width="2"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#1f0511" stroke="#fda4af" stroke-width="1.2"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#1f0511" stroke="#fda4af" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#e11d48" stroke-width="1.5" opacity="0.52"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fda4af" text-anchor="middle" letter-spacing="3">BIG MAMA · CLAN</text>
  </svg>`,

  bionic_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Bionic Predator Hunting Grounds">
    <defs>
      <radialGradient id="bn-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#0f2936"/><stop offset="60%" stop-color="#08161f"/><stop offset="100%" stop-color="#02070a"/>
      </radialGradient>
      <linearGradient id="bn-chrome" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e2e8f0"/><stop offset="50%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#bn-bg)" rx="12"/>
    <polygon points="120,34 158,54 166,98 150,150 120,178 90,150 74,98 82,54" fill="url(#bn-chrome)" stroke="#06b6d4" stroke-width="1.9"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#0f172a" stroke="#06b6d4" stroke-width="1.2"/>
    <circle cx="140" cy="104" r="13" fill="#083344" stroke="#22d3ee" stroke-width="2.2"/><circle cx="140" cy="104" r="5" fill="#67e8f9"/>
    <line x1="120" y1="36" x2="120" y2="176" stroke="#22d3ee" stroke-width="1.2" stroke-dasharray="4 3"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#06b6d4" stroke-width="1.5" opacity="0.52"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#67e8f9" text-anchor="middle" letter-spacing="3">BIONIC · PHG</text>
  </svg>`,

  emissary_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Emissary Predator Hunting Grounds">
    <defs>
      <radialGradient id="em-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#222b18"/><stop offset="60%" stop-color="#11170c"/><stop offset="100%" stop-color="#050803"/>
      </radialGradient>
      <linearGradient id="em-olive" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#a3b18a"/><stop offset="50%" stop-color="#586944"/><stop offset="100%" stop-color="#242e1b"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#em-bg)" rx="12"/>
    <polygon points="120,38 158,56 166,100 148,150 120,178 92,150 74,100 82,56" fill="url(#em-olive)" stroke="#84cc16" stroke-width="1.8"/>
    <rect x="84" y="92" width="72" height="18" rx="3" fill="#0f172a" stroke="#bef264" stroke-width="1.4"/>
    <line x1="94" y1="101" x2="146" y2="101" stroke="#84cc16" stroke-width="2" opacity="0.8"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#84cc16" stroke-width="1.5" opacity="0.5"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#bef264" text-anchor="middle" letter-spacing="3">EMISSARY · PHG</text>
  </svg>`,

  oni_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Oni Predator Hunting Grounds">
    <defs>
      <radialGradient id="on-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#450a0a"/><stop offset="60%" stop-color="#210404"/><stop offset="100%" stop-color="#080101"/>
      </radialGradient>
      <linearGradient id="on-lacq" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#dc2626"/><stop offset="50%" stop-color="#7f1d1d"/><stop offset="100%" stop-color="#240707"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#on-bg)" rx="12"/>
    <path d="M84 56 Q62 24 78 12 Q94 34 102 48 Z" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.4"/>
    <path d="M156 56 Q178 24 162 12 Q146 34 138 48 Z" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.4"/>
    <polygon points="120,38 158,56 166,100 148,150 120,178 92,150 74,100 82,56" fill="url(#on-lacq)" stroke="#f87171" stroke-width="1.9"/>
    <polygon points="90,94 115,104 112,113 88,104" fill="#fbbf24" stroke="#ffffff" stroke-width="0.9"/>
    <polygon points="150,94 125,104 128,113 152,104" fill="#fbbf24" stroke="#ffffff" stroke-width="0.9"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#ef4444" stroke-width="1.5" opacity="0.52"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fca5a5" text-anchor="middle" letter-spacing="3">ONI · PHG</text>
  </svg>`,

  hornhead_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Hornhead Predator Life and Death">
    <defs>
      <radialGradient id="hh-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#38210d"/><stop offset="60%" stop-color="#1b0f06"/><stop offset="100%" stop-color="#080401"/>
      </radialGradient>
      <linearGradient id="hh-bronze" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fcd34d"/><stop offset="50%" stop-color="#b45309"/><stop offset="100%" stop-color="#451a03"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#hh-bg)" rx="12"/>
    <polygon points="82,62 42,18 68,68" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
    <polygon points="158,62 198,18 172,68" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
    <polygon points="120,38 158,58 166,100 148,150 120,178 92,150 74,100 82,58" fill="url(#hh-bronze)" stroke="#f59e0b" stroke-width="1.9"/>
    <polygon points="92,98 114,104 112,112 90,106" fill="#1c0d04" stroke="#fde68a" stroke-width="1.2"/>
    <polygon points="148,98 126,104 128,112 150,106" fill="#1c0d04" stroke="#fde68a" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#d97706" stroke-width="1.5" opacity="0.52"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fde68a" text-anchor="middle" letter-spacing="3">HORNHEAD · LV223</text>
  </svg>`,

  lasershot_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Lasershot Clan Leader Kenner NECA">
    <defs>
      <radialGradient id="ls-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#132547"/><stop offset="60%" stop-color="#091326"/><stop offset="100%" stop-color="#02050c"/>
      </radialGradient>
      <linearGradient id="ls-blue" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#93c5fd"/><stop offset="50%" stop-color="#2563eb"/><stop offset="100%" stop-color="#1e3a8a"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#ls-bg)" rx="12"/>
    <polygon points="120,34 158,54 166,98 150,150 120,178 90,150 74,98 82,54" fill="url(#ls-blue)" stroke="#60a5fa" stroke-width="1.9"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#0c1933" stroke="#93c5fd" stroke-width="1.2"/>
    <circle cx="142" cy="102" r="14" fill="#1e1b4b" stroke="#f43f5e" stroke-width="2.2"/><circle cx="142" cy="102" r="6" fill="#fb7185"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#3b82f6" stroke-width="1.5" opacity="0.52"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#93c5fd" text-anchor="middle" letter-spacing="3">LASERSHOT · CLAN</text>
  </svg>`,

  capcom_warrior_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Predator Warrior Capcom Arcade 1994">
    <defs>
      <radialGradient id="cw-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#0f2e24"/><stop offset="60%" stop-color="#071813"/><stop offset="100%" stop-color="#020806"/>
      </radialGradient>
      <linearGradient id="cw-jade" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#a7f3d0"/><stop offset="50%" stop-color="#10b981"/><stop offset="100%" stop-color="#064e3b"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#cw-bg)" rx="12"/>
    <polygon points="120,36 158,56 166,98 148,150 120,178 92,150 74,98 82,56" fill="url(#cw-jade)" stroke="#34d399" stroke-width="1.9"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#042f2e" stroke="#a7f3d0" stroke-width="1.2"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#042f2e" stroke="#a7f3d0" stroke-width="1.2"/>
    <line x1="42" y1="194" x2="198" y2="38" stroke="#6ee7b7" stroke-width="2" opacity="0.45"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#10b981" stroke-width="1.5" opacity="0.5"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#6ee7b7" text-anchor="middle" letter-spacing="3">WARRIOR · CPS2 94</text>
  </svg>`,

  ancient_primal_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Ancient Predator Primal Hunt 2002">
    <defs>
      <radialGradient id="ap-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#332614"/><stop offset="60%" stop-color="#191209"/><stop offset="100%" stop-color="#070502"/>
      </radialGradient>
      <linearGradient id="ap-gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fde68a"/><stop offset="50%" stop-color="#b5893a"/><stop offset="100%" stop-color="#453011"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#ap-bg)" rx="12"/>
    <polygon points="120,30 160,54 168,100 150,152 120,180 90,152 72,100 80,54" fill="url(#ap-gold)" stroke="#f59e0b" stroke-width="2"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#1a1106" stroke="#fde68a" stroke-width="1.2"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#1a1106" stroke="#fde68a" stroke-width="1.2"/>
    <polygon points="120,42 132,62 120,76 108,62" fill="#f59e0b" opacity="0.85"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f59e0b" stroke-width="1.5" opacity="0.52"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fde68a" text-anchor="middle" letter-spacing="3">ANCIENT · PRIMAL</text>
  </svg>`,

  vanguard_extinction_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Vanguard Predator AvP Extinction">
    <defs>
      <radialGradient id="vg-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#382210"/><stop offset="60%" stop-color="#1c1108"/><stop offset="100%" stop-color="#080502"/>
      </radialGradient>
      <linearGradient id="vg-bronze" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fbbf24"/><stop offset="50%" stop-color="#92400e"/><stop offset="100%" stop-color="#361805"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#vg-bg)" rx="12"/>
    <polygon points="120,32 164,54 172,102 152,154 120,182 88,154 68,102 76,54" fill="url(#vg-bronze)" stroke="#d97706" stroke-width="2.1"/>
    <rect x="82" y="92" width="76" height="16" rx="2" fill="#170b04" stroke="#fbbf24" stroke-width="1.4"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#d97706" stroke-width="1.5" opacity="0.52"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fbbf24" text-anchor="middle" letter-spacing="3">VANGUARD · LV742</text>
  </svg>`,

  blazer_extinction_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Military Blazer AvP Extinction">
    <defs>
      <radialGradient id="bz-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#451508"/><stop offset="60%" stop-color="#220a04"/><stop offset="100%" stop-color="#090301"/>
      </radialGradient>
      <linearGradient id="bz-fire" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fdba74"/><stop offset="50%" stop-color="#ea580c"/><stop offset="100%" stop-color="#431407"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#bz-bg)" rx="12"/>
    <circle cx="42" cy="54" r="12" fill="#f97316" opacity="0.55"/><circle cx="198" cy="54" r="12" fill="#f97316" opacity="0.55"/>
    <polygon points="120,36 158,56 166,100 148,150 120,178 92,150 74,100 82,56" fill="url(#bz-fire)" stroke="#fb923c" stroke-width="1.9"/>
    <rect x="86" y="94" width="68" height="14" rx="3" fill="#ffedd5" stroke="#ea580c" stroke-width="1.4"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f97316" stroke-width="1.5" opacity="0.55"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fdba74" text-anchor="middle" letter-spacing="3">BLAZER · LV742</text>
  </svg>`,

  hydra_extinction_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Military Hydra AvP Extinction">
    <defs>
      <radialGradient id="hy-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#0c263b"/><stop offset="60%" stop-color="#061420"/><stop offset="100%" stop-color="#02070c"/>
      </radialGradient>
      <linearGradient id="hy-cyan" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#bae6fd"/><stop offset="50%" stop-color="#0284c7"/><stop offset="100%" stop-color="#082f49"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#hy-bg)" rx="12"/>
    <polygon points="120,36 158,56 166,100 148,150 120,178 92,150 74,100 82,56" fill="url(#hy-cyan)" stroke="#38bdf8" stroke-width="1.9"/>
    <circle cx="98" cy="100" r="8" fill="#082f49" stroke="#7dd3fc" stroke-width="1.5"/>
    <circle cx="120" cy="96" r="8" fill="#082f49" stroke="#7dd3fc" stroke-width="1.5"/>
    <circle cx="142" cy="100" r="8" fill="#082f49" stroke="#7dd3fc" stroke-width="1.5"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#38bdf8" stroke-width="1.5" opacity="0.52"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#7dd3fc" text-anchor="middle" letter-spacing="3">HYDRA · LV742</text>
  </svg>`,

  amazon_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Amazon Predator Hunting Grounds">
    <defs>
      <radialGradient id="am-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#143018"/><stop offset="60%" stop-color="#0a1a0c"/><stop offset="100%" stop-color="#030804"/>
      </radialGradient>
      <linearGradient id="am-leaf" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#bef264"/><stop offset="50%" stop-color="#4d7c0f"/><stop offset="100%" stop-color="#1a2e05"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#am-bg)" rx="12"/>
    <polygon points="120,36 156,56 164,98 148,148 120,176 92,148 76,98 84,56" fill="url(#am-leaf)" stroke="#84cc16" stroke-width="1.9"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#142608" stroke="#d9f99d" stroke-width="1.2"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#142608" stroke="#d9f99d" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#22c55e" stroke-width="1.5" opacity="0.5"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#86efac" text-anchor="middle" letter-spacing="3">AMAZON · PHG</text>
  </svg>`,

  witch_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Witch Predator Hunting Grounds">
    <defs>
      <radialGradient id="wt-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#2e1045"/><stop offset="60%" stop-color="#170824"/><stop offset="100%" stop-color="#06020a"/>
      </radialGradient>
      <linearGradient id="wt-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e9d5ff"/><stop offset="50%" stop-color="#7e22ce"/><stop offset="100%" stop-color="#2e1065"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#wt-bg)" rx="12"/>
    <polygon points="120,30 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#wt-mask)" stroke="#c084fc" stroke-width="1.9"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#1e0836" stroke="#f3e8ff" stroke-width="1.2"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#1e0836" stroke="#f3e8ff" stroke-width="1.2"/>
    <polygon points="120,44 128,68 120,80 112,68" fill="#f0abfc"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#a855f7" stroke-width="1.5" opacity="0.52"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#e9d5ff" text-anchor="middle" letter-spacing="3">WITCH · PHG</text>
  </svg>`,

  spartan_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Spartan Predator AvP 2010">
    <defs>
      <radialGradient id="sp-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#3a2c10"/><stop offset="60%" stop-color="#1c1508"/><stop offset="100%" stop-color="#070502"/>
      </radialGradient>
      <linearGradient id="sp-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#ca8a04"/><stop offset="100%" stop-color="#5c4620"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#sp-bg)" rx="12"/>
    <polygon points="120,24 134,54 106,54" fill="#facc15" stroke="#713f12" stroke-width="1.5"/>
    <polygon points="120,38 158,62 166,104 150,154 120,180 90,154 74,104 82,62" fill="url(#sp-mask)" stroke="#fde047" stroke-width="1.9"/>
    <polygon points="90,98 114,106 112,114 88,107" fill="#1c1406" stroke="#fef08a" stroke-width="1.2"/>
    <polygon points="150,98 126,106 128,114 152,107" fill="#1c1406" stroke="#fef08a" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#eab308" stroke-width="1.5" opacity="0.54"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fef08a" text-anchor="middle" letter-spacing="3">SPARTAN · BG-386</text>
  </svg>`,

  smiley_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Smiley Predator Dark Horse">
    <defs>
      <radialGradient id="sm-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#1d2c16"/><stop offset="60%" stop-color="#0f170b"/><stop offset="100%" stop-color="#040703"/>
      </radialGradient>
      <linearGradient id="sm-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f1f5e8"/><stop offset="55%" stop-color="#a3b18a"/><stop offset="100%" stop-color="#344e41"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#sm-bg)" rx="12"/>
    <polygon points="120,30 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#sm-mask)" stroke="#84cc16" stroke-width="1.9"/>
    <path d="M90,136 Q120,158 150,136" fill="none" stroke="#1a2414" stroke-width="4" stroke-linecap="round"/>
    <line x1="100" y1="138" x2="100" y2="152" stroke="#1a2414" stroke-width="2.4"/>
    <line x1="114" y1="143" x2="114" y2="156" stroke="#1a2414" stroke-width="2.4"/>
    <line x1="126" y1="143" x2="126" y2="156" stroke="#1a2414" stroke-width="2.4"/>
    <line x1="140" y1="138" x2="140" y2="152" stroke="#1a2414" stroke-width="2.4"/>
    <polygon points="90,94 114,102 112,110 88,103" fill="#0f170b" stroke="#bef264" stroke-width="1.2"/>
    <polygon points="150,94 126,102 128,110 152,103" fill="#0f170b" stroke="#bef264" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#84cc16" stroke-width="1.5" opacity="0.52"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#d9f99d" text-anchor="middle" letter-spacing="3">SMILEY · AVP</text>
  </svg>`,

  top_knot_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Top-Knot Predator Dark Horse">
    <defs>
      <radialGradient id="tk-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#3c111c"/><stop offset="60%" stop-color="#1d080e"/><stop offset="100%" stop-color="#080204"/>
      </radialGradient>
      <linearGradient id="tk-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fda4af"/><stop offset="50%" stop-color="#be123c"/><stop offset="100%" stop-color="#4c0519"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#tk-bg)" rx="12"/>
    <polygon points="120,16 132,48 108,48" fill="#fb7185" stroke="#881337" stroke-width="1.6"/>
    <polygon points="120,34 156,58 164,100 148,152 120,178 92,152 76,100 84,58" fill="url(#tk-mask)" stroke="#fb7185" stroke-width="1.9"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#1e060d" stroke="#fecdd3" stroke-width="1.2"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#1e060d" stroke="#fecdd3" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f43f5e" stroke-width="1.5" opacity="0.54"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fecdd3" text-anchor="middle" letter-spacing="3">TOP-KNOT · WAR</text>
  </svg>`,

  exiled_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Exiled Predator Hunting Grounds">
    <defs>
      <radialGradient id="ex-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#3a1c0b"/><stop offset="60%" stop-color="#1c0d05"/><stop offset="100%" stop-color="#070301"/>
      </radialGradient>
      <linearGradient id="ex-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fed7aa"/><stop offset="50%" stop-color="#c2410c"/><stop offset="100%" stop-color="#431407"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#ex-bg)" rx="12"/>
    <polygon points="120,30 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#ex-mask)" stroke="#fb923c" stroke-width="1.9"/>
    <line x1="94" y1="62" x2="146" y2="144" stroke="#431407" stroke-width="3.2" opacity="0.78"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#1c0c04" stroke="#ffedd5" stroke-width="1.2"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#1c0c04" stroke="#ffedd5" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f97316" stroke-width="1.5" opacity="0.52"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fed7aa" text-anchor="middle" letter-spacing="3">EXILED · PHG</text>
  </svg>`,

  jotun_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Jotun Predator Hunting Grounds">
    <defs>
      <radialGradient id="jt-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#132944"/><stop offset="60%" stop-color="#091526"/><stop offset="100%" stop-color="#03070e"/>
      </radialGradient>
      <linearGradient id="jt-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#dbeafe"/><stop offset="50%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1e3a5f"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#jt-bg)" rx="12"/>
    <polygon points="120,28 164,58 172,104 154,158 120,184 86,158 68,104 76,58" fill="url(#jt-mask)" stroke="#93c5fd" stroke-width="2.1"/>
    <polygon points="88,96 114,104 112,113 86,106" fill="#091526" stroke="#eff6ff" stroke-width="1.3"/>
    <polygon points="152,96 126,104 128,113 154,106" fill="#091526" stroke="#eff6ff" stroke-width="1.3"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#60a5fa" stroke-width="1.5" opacity="0.54"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#bfdbfe" text-anchor="middle" letter-spacing="3">JOTUN · PHG</text>
  </svg>`,

  hive_wars_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Hive Wars Predator Kenner NECA">
    <defs>
      <radialGradient id="hw-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#0d1b4c"/><stop offset="60%" stop-color="#070e2a"/><stop offset="100%" stop-color="#020512"/>
      </radialGradient>
      <linearGradient id="hw-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#93c5fd"/><stop offset="50%" stop-color="#2563eb"/><stop offset="100%" stop-color="#172554"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#hw-bg)" rx="12"/>
    <polygon points="120,28 158,54 166,100 150,152 120,180 90,152 74,100 82,54" fill="url(#hw-mask)" stroke="#60a5fa" stroke-width="2.0"/>
    <polygon points="104,50 120,76 136,50" fill="#1e3a8a" stroke="#93c5fd" stroke-width="1.3"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#060c24" stroke="#bfdbfe" stroke-width="1.2"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#060c24" stroke="#bfdbfe" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#3b82f6" stroke-width="1.5" opacity="0.54"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#93c5fd" text-anchor="middle" letter-spacing="3">HIVE WARS · NECA</text>
  </svg>`,

  long_spear_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Long Spear Concrete Jungle">
    <defs>
      <radialGradient id="ls-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#0b2e3a"/><stop offset="60%" stop-color="#061920"/><stop offset="100%" stop-color="#02080a"/>
      </radialGradient>
      <linearGradient id="ls-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#bae6fd"/><stop offset="50%" stop-color="#0284c7"/><stop offset="100%" stop-color="#0c4a6e"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#ls-bg)" rx="12"/>
    <polygon points="120,26 156,54 164,98 148,152 120,180 92,152 76,98 84,54" fill="url(#ls-mask)" stroke="#38bdf8" stroke-width="1.9"/>
    <rect x="86" y="96" width="68" height="12" rx="3" fill="#082f49" stroke="#7dd3fc" stroke-width="1.4"/>
    <line x1="120" y1="36" x2="120" y2="170" stroke="#e0f2fe" stroke-width="1.5" opacity="0.65"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#06b6d4" stroke-width="1.5" opacity="0.54"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#bae6fd" text-anchor="middle" letter-spacing="3">LONG SPEAR · CJ</text>
  </svg>`,

  swift_knife_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Swift Knife Concrete Jungle">
    <defs>
      <radialGradient id="sk-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#0d3238"/><stop offset="60%" stop-color="#071c20"/><stop offset="100%" stop-color="#020a0c"/>
      </radialGradient>
      <linearGradient id="sk-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#cffafe"/><stop offset="50%" stop-color="#0891b2"/><stop offset="100%" stop-color="#164e63"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#sk-bg)" rx="12"/>
    <polygon points="120,28 152,58 158,100 144,152 120,178 96,152 82,100 88,58" fill="url(#sk-mask)" stroke="#22d3ee" stroke-width="1.8"/>
    <polygon points="88,96 114,102 112,110 86,104" fill="#083344" stroke="#a5f3fc" stroke-width="1.3"/>
    <polygon points="152,96 126,102 128,110 154,104" fill="#083344" stroke="#a5f3fc" stroke-width="1.3"/>
    <path d="M84,132 L120,118 L156,132" fill="none" stroke="#67e8f9" stroke-width="2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#22d3ee" stroke-width="1.5" opacity="0.54"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#cffafe" text-anchor="middle" letter-spacing="3">SWIFT KNIFE · CJ</text>
  </svg>`,

  gladiator_phg_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Gladiator Predator Hunting Grounds">
    <defs>
      <radialGradient id="gl-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#3c260a"/><stop offset="60%" stop-color="#1e1305"/><stop offset="100%" stop-color="#080501"/>
      </radialGradient>
      <linearGradient id="gl-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fde68a"/><stop offset="50%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#gl-bg)" rx="12"/>
    <polygon points="120,14 136,52 104,52" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/>
    <polygon points="120,38 158,62 166,104 150,156 120,182 90,156 74,104 82,62" fill="url(#gl-mask)" stroke="#fbbf24" stroke-width="2.0"/>
    <line x1="94" y1="98" x2="146" y2="98" stroke="#451a03" stroke-width="5"/>
    <line x1="106" y1="126" x2="106" y2="154" stroke="#451a03" stroke-width="3"/>
    <line x1="120" y1="126" x2="120" y2="158" stroke="#451a03" stroke-width="3"/>
    <line x1="134" y1="126" x2="134" y2="154" stroke="#451a03" stroke-width="3"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f59e0b" stroke-width="1.5" opacity="0.56"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fde68a" text-anchor="middle" letter-spacing="3">GLADIATOR · PHG</text>
  </svg>`,

  capcom_hunter_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Predator Hunter Capcom Arcade 1994">
    <defs>
      <radialGradient id="ch94-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#0d3426"/><stop offset="60%" stop-color="#061b13"/><stop offset="100%" stop-color="#020805"/>
      </radialGradient>
      <linearGradient id="ch94-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#a7f3d0"/><stop offset="50%" stop-color="#059669"/><stop offset="100%" stop-color="#064e3b"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#ch94-bg)" rx="12"/>
    <polygon points="120,30 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#ch94-mask)" stroke="#34d399" stroke-width="1.9"/>
    <polygon points="90,94 114,102 112,110 88,103" fill="#022c22" stroke="#6ee7b7" stroke-width="1.2"/>
    <polygon points="150,94 126,102 128,110 152,103" fill="#022c22" stroke="#6ee7b7" stroke-width="1.2"/>
    <circle cx="120" cy="64" r="6" fill="#34d399"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#10b981" stroke-width="1.5" opacity="0.54"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#a7f3d0" text-anchor="middle" letter-spacing="3">HUNTER · ARCADE 94</text>
  </svg>`,

  nightstorm_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Nightstorm Predator Kenner NECA">
    <defs>
      <radialGradient id="ns-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#36220a"/><stop offset="60%" stop-color="#1a1004"/><stop offset="100%" stop-color="#070401"/>
      </radialGradient>
      <linearGradient id="ns-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fef3c7"/><stop offset="50%" stop-color="#b45309"/><stop offset="100%" stop-color="#451a03"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#ns-bg)" rx="12"/>
    <polygon points="120,24 162,56 168,100 150,154 120,182 90,154 72,100 78,56" fill="url(#ns-mask)" stroke="#f59e0b" stroke-width="2.0"/>
    <polygon points="104,48 120,76 136,48" fill="#78350f" stroke="#fde68a" stroke-width="1.3"/>
    <polygon points="90,98 114,106 112,114 88,107" fill="#1c0d02" stroke="#fde68a" stroke-width="1.2"/>
    <polygon points="150,98 126,106 128,114 152,107" fill="#1c0d02" stroke="#fde68a" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#d97706" stroke-width="1.5" opacity="0.54"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fef3c7" text-anchor="middle" letter-spacing="3">NIGHTSTORM · NECA</text>
  </svg>`,

  spear_master_extinction_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Spear Master AvP Extinction">
    <defs>
      <radialGradient id="sme-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#2c1646"/><stop offset="60%" stop-color="#160a24"/><stop offset="100%" stop-color="#06020b"/>
      </radialGradient>
      <linearGradient id="sme-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e9d5ff"/><stop offset="50%" stop-color="#9333ea"/><stop offset="100%" stop-color="#3b0764"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#sme-bg)" rx="12"/>
    <polygon points="120,26 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#sme-mask)" stroke="#c084fc" stroke-width="1.9"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#1e0634" stroke="#f3e8ff" stroke-width="1.2"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#1e0634" stroke="#f3e8ff" stroke-width="1.2"/>
    <line x1="68" y1="168" x2="172" y2="44" stroke="#d8b4fe" stroke-width="2.4" opacity="0.72"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#a855f7" stroke-width="1.5" opacity="0.54"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#e9d5ff" text-anchor="middle" letter-spacing="3">SPEAR MASTER · LV-742</text>
  </svg>`,

  brawler_extinction_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Brawler AvP Extinction">
    <defs>
      <radialGradient id="brw-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#3c1b0a"/><stop offset="60%" stop-color="#1e0d05"/><stop offset="100%" stop-color="#080301"/>
      </radialGradient>
      <linearGradient id="brw-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fed7aa"/><stop offset="50%" stop-color="#ea580c"/><stop offset="100%" stop-color="#431407"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#brw-bg)" rx="12"/>
    <polygon points="120,26 164,56 170,104 152,156 120,182 88,156 70,104 76,56" fill="url(#brw-mask)" stroke="#fb923c" stroke-width="2.1"/>
    <polygon points="88,96 114,104 112,113 86,105" fill="#1e0b04" stroke="#ffedd5" stroke-width="1.3"/>
    <polygon points="152,96 126,104 128,113 154,105" fill="#1e0b04" stroke="#ffedd5" stroke-width="1.3"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f97316" stroke-width="1.5" opacity="0.54"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fed7aa" text-anchor="middle" letter-spacing="3">BRAWLER · LV-742</text>
  </svg>`,

  disc_master_extinction_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Disc Master AvP Extinction">
    <defs>
      <radialGradient id="dme-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#0c2642"/><stop offset="60%" stop-color="#061424"/><stop offset="100%" stop-color="#02070d"/>
      </radialGradient>
      <linearGradient id="dme-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#bae6fd"/><stop offset="50%" stop-color="#0284c7"/><stop offset="100%" stop-color="#0c4a6e"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#dme-bg)" rx="12"/>
    <circle cx="120" cy="108" r="76" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="10 6" opacity="0.55"/>
    <polygon points="120,28 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#dme-mask)" stroke="#7dd3fc" stroke-width="1.9"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#082f49" stroke="#e0f2fe" stroke-width="1.2"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#082f49" stroke="#e0f2fe" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#38bdf8" stroke-width="1.5" opacity="0.54"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#bae6fd" text-anchor="middle" letter-spacing="3">DISC MASTER · LV-742</text>
  </svg>`,

  stalker_extinction_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Stalker AvP Extinction">
    <defs>
      <radialGradient id="ste-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#0d311a"/><stop offset="60%" stop-color="#07190e"/><stop offset="100%" stop-color="#020804"/>
      </radialGradient>
      <linearGradient id="ste-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#bbf7d0"/><stop offset="50%" stop-color="#16a34a"/><stop offset="100%" stop-color="#14532d"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#ste-bg)" rx="12"/>
    <polygon points="120,28 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#ste-mask)" stroke="#4ade80" stroke-width="1.9"/>
    <rect x="86" y="95" width="68" height="14" rx="4" fill="#052e16" stroke="#86efac" stroke-width="1.4"/>
    <circle cx="120" cy="102" r="4" fill="#4ade80"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#22c55e" stroke-width="1.5" opacity="0.54"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#bbf7d0" text-anchor="middle" letter-spacing="3">STALKER · LV-742</text>
  </svg>`,

  exalted_phg_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Exalted Predator Hunting Grounds">
    <defs>
      <radialGradient id="exl-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#3d0f22"/><stop offset="60%" stop-color="#1f0711"/><stop offset="100%" stop-color="#080205"/>
      </radialGradient>
      <linearGradient id="exl-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fecdd3"/><stop offset="50%" stop-color="#e11d48"/><stop offset="100%" stop-color="#4c0519"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#exl-bg)" rx="12"/>
    <polygon points="56,74 84,48 92,84" fill="#fda4af" stroke="#881337" stroke-width="1.2"/>
    <polygon points="184,74 156,48 148,84" fill="#fda4af" stroke="#881337" stroke-width="1.2"/>
    <polygon points="120,30 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#exl-mask)" stroke="#fb7185" stroke-width="1.9"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#210510" stroke="#ffe4e6" stroke-width="1.2"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#210510" stroke="#ffe4e6" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f43f5e" stroke-width="1.5" opacity="0.54"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fecdd3" text-anchor="middle" letter-spacing="3">EXALTED · PHG</text>
  </svg>`,

  captured_phg_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Captured Predator Hunting Grounds">
    <defs>
      <radialGradient id="cap-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#1e293b"/><stop offset="60%" stop-color="#0f172a"/><stop offset="100%" stop-color="#020617"/>
      </radialGradient>
      <linearGradient id="cap-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#cbd5e1"/><stop offset="50%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#cap-bg)" rx="12"/>
    <path d="M24 196 Q70 176 92 148 M216 196 Q170 176 148 148" stroke="#94a3b8" stroke-width="4" stroke-dasharray="8 4" fill="none" opacity="0.72"/>
    <polygon points="120,30 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#cap-mask)" stroke="#94a3b8" stroke-width="1.9"/>
    <path d="M90 66 L152 134" stroke="#38bdf8" stroke-width="2" opacity="0.8"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#0f172a" stroke="#38bdf8" stroke-width="1.2"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#0f172a" stroke="#38bdf8" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#38bdf8" stroke-width="1.5" opacity="0.54"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#bae6fd" text-anchor="middle" letter-spacing="3">CAPTURED · PHG</text>
  </svg>`,

  father_phg_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Father Elder Hunting Grounds">
    <defs>
      <radialGradient id="fth-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#3b2609"/><stop offset="60%" stop-color="#1e1305"/><stop offset="100%" stop-color="#090501"/>
      </radialGradient>
      <linearGradient id="fth-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fef08a"/><stop offset="48%" stop-color="#d97706"/><stop offset="100%" stop-color="#451a03"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#fth-bg)" rx="12"/>
    <polygon points="120,18 142,42 98,42" fill="#f59e0b" opacity="0.82"/>
    <polygon points="120,28 158,56 166,100 150,152 120,180 90,152 74,100 82,56" fill="url(#fth-mask)" stroke="#fbbf24" stroke-width="2"/>
    <path d="M98 70 Q120 82 142 70" stroke="#451a03" stroke-width="2.6" fill="none"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#1c0d02" stroke="#fef08a" stroke-width="1.2"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#1c0d02" stroke="#fef08a" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f59e0b" stroke-width="1.5" opacity="0.58"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fde68a" text-anchor="middle" letter-spacing="3">FATHER ELDER · PHG</text>
  </svg>`,

  last_clan_gb_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Last of His Clan Game Boy 1993">
    <defs>
      <radialGradient id="lcg-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#2e1b4d"/><stop offset="60%" stop-color="#170d29"/><stop offset="100%" stop-color="#07030e"/>
      </radialGradient>
      <linearGradient id="lcg-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ddd6fe"/><stop offset="50%" stop-color="#7c3aed"/><stop offset="100%" stop-color="#2e1065"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#lcg-bg)" rx="12"/>
    <polygon points="120,28 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#lcg-mask)" stroke="#a78bfa" stroke-width="1.9"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#1e1038" stroke="#e9d5ff" stroke-width="1.2"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#1e1038" stroke="#e9d5ff" stroke-width="1.2"/>
    <circle cx="152" cy="78" r="2.2" fill="#f43f5e"/><circle cx="158" cy="75" r="2.2" fill="#f43f5e"/><circle cx="156" cy="82" r="2.2" fill="#f43f5e"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#a78bfa" stroke-width="1.5" opacity="0.56"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#ddd6fe" text-anchor="middle" letter-spacing="2">LAST CLAN · 1993</text>
  </svg>`,

  jaguar_warrior_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Young Warrior Atari Jaguar 1994">
    <defs>
      <radialGradient id="jag-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#0b3626"/><stop offset="60%" stop-color="#061d15"/><stop offset="100%" stop-color="#020a07"/>
      </radialGradient>
      <linearGradient id="jag-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#a7f3d0"/><stop offset="50%" stop-color="#10b981"/><stop offset="100%" stop-color="#064e3b"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#jag-bg)" rx="12"/>
    <line x1="20" y1="40" x2="220" y2="40" stroke="#34d399" stroke-width="1" stroke-dasharray="6 4" opacity="0.35"/>
    <line x1="20" y1="196" x2="220" y2="196" stroke="#34d399" stroke-width="1" stroke-dasharray="6 4" opacity="0.35"/>
    <polygon points="120,28 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#jag-mask)" stroke="#34d399" stroke-width="1.9"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#042f2e" stroke="#a7f3d0" stroke-width="1.2"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#042f2e" stroke="#a7f3d0" stroke-width="1.2"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#34d399" stroke-width="1.5" opacity="0.56"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#a7f3d0" text-anchor="middle" letter-spacing="2">GOLGOTHA · 1994</text>
  </svg>`,

  mkx_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Predator Mortal Kombat X">
    <defs>
      <radialGradient id="mkx-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#3f1111"/><stop offset="60%" stop-color="#1f0707"/><stop offset="100%" stop-color="#080202"/>
      </radialGradient>
      <linearGradient id="mkx-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e5e7eb"/><stop offset="52%" stop-color="#9ca3af"/><stop offset="100%" stop-color="#374151"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#mkx-bg)" rx="12"/>
    <circle cx="120" cy="112" r="78" fill="none" stroke="#ef4444" stroke-width="2" stroke-dasharray="14 6" opacity="0.52"/>
    <polygon points="120,28 158,56 166,100 150,152 120,180 90,152 74,100 82,56" fill="url(#mkx-mask)" stroke="#f87171" stroke-width="2"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#1a0505" stroke="#ef4444" stroke-width="1.4"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#1a0505" stroke="#ef4444" stroke-width="1.4"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#ef4444" stroke-width="1.5" opacity="0.6"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fecaca" text-anchor="middle" letter-spacing="3">OUTWORLD · MKX</text>
  </svg>`,

  kwei_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Kwei Predator Badlands">
    <defs>
      <radialGradient id="kwi-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#162d3f"/><stop offset="60%" stop-color="#0a1722"/><stop offset="100%" stop-color="#03080d"/>
      </radialGradient>
      <linearGradient id="kwi-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#cbd5e1"/><stop offset="50%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#kwi-bg)" rx="12"/>
    <polygon points="120,28 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#kwi-mask)" stroke="#38bdf8" stroke-width="1.9"/>
    <line x1="120" y1="36" x2="120" y2="86" stroke="#38bdf8" stroke-width="2.2"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#0c1a26" stroke="#7dd3fc" stroke-width="1.3"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#0c1a26" stroke="#7dd3fc" stroke-width="1.3"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#38bdf8" stroke-width="1.5" opacity="0.56"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#bae6fd" text-anchor="middle" letter-spacing="3">KWEI · BADLANDS</text>
  </svg>`,

  lava_planet_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Lava Planet Predator Kenner NECA">
    <defs>
      <radialGradient id="lvp-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#521908"/><stop offset="60%" stop-color="#260b04"/><stop offset="100%" stop-color="#0b0301"/>
      </radialGradient>
      <linearGradient id="lvp-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fdba74"/><stop offset="48%" stop-color="#ea580c"/><stop offset="100%" stop-color="#431407"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#lvp-bg)" rx="12"/>
    <path d="M20 205 Q80 175 120 198 Q165 215 220 185" stroke="#f97316" stroke-width="3" fill="none" opacity="0.72"/>
    <polygon points="120,26 160,54 168,100 152,154 120,182 88,154 72,100 80,54" fill="url(#lvp-mask)" stroke="#fb923c" stroke-width="2"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#1c0902" stroke="#fed7aa" stroke-width="1.3"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#1c0902" stroke="#fed7aa" stroke-width="1.3"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f97316" stroke-width="1.5" opacity="0.58"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fed7aa" text-anchor="middle" letter-spacing="3">LAVA PLANET</text>
  </svg>`,

  viper_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Viper Predator Kenner NECA">
    <defs>
      <radialGradient id="vpr-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#0e3b1f"/><stop offset="60%" stop-color="#071e10"/><stop offset="100%" stop-color="#020a05"/>
      </radialGradient>
      <linearGradient id="vpr-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#bbf7d0"/><stop offset="50%" stop-color="#16a34a"/><stop offset="100%" stop-color="#14532d"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#vpr-bg)" rx="12"/>
    <polygon points="120,28 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#vpr-mask)" stroke="#4ade80" stroke-width="1.9"/>
    <polygon points="94,148 102,174 108,150" fill="#ecfdf5"/>
    <polygon points="146,148 138,174 132,150" fill="#ecfdf5"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#052e16" stroke="#86efac" stroke-width="1.3"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#052e16" stroke="#86efac" stroke-width="1.3"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#22c55e" stroke-width="1.5" opacity="0.58"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#bbf7d0" text-anchor="middle" letter-spacing="3">VIPER · NECA</text>
  </svg>`,

  cracked_tusk_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Cracked Tusk Predator Kenner NECA">
    <defs>
      <radialGradient id="crt-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#3c2910"/><stop offset="60%" stop-color="#1f1508"/><stop offset="100%" stop-color="#0a0602"/>
      </radialGradient>
      <linearGradient id="crt-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fde68a"/><stop offset="50%" stop-color="#b45309"/><stop offset="100%" stop-color="#451a03"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#crt-bg)" rx="12"/>
    <polygon points="120,28 158,56 166,100 150,152 120,180 90,152 74,100 82,56" fill="url(#crt-mask)" stroke="#f59e0b" stroke-width="2"/>
    <polygon points="94,152 102,174 108,154" fill="#fef3c7"/>
    <polygon points="146,152 140,164 134,154" fill="#fef3c7"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#1c0f02" stroke="#fde68a" stroke-width="1.3"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#1c0f02" stroke="#fde68a" stroke-width="1.3"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f59e0b" stroke-width="1.5" opacity="0.58"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fde68a" text-anchor="middle" letter-spacing="2">CRACKED TUSK</text>
  </svg>`,

  ghost_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Ghost Predator Kenner NECA">
    <defs>
      <radialGradient id="ghs-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#263445"/><stop offset="60%" stop-color="#121a24"/><stop offset="100%" stop-color="#05080c"/>
      </radialGradient>
      <linearGradient id="ghs-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f8fafc"/><stop offset="50%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#334155"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#ghs-bg)" rx="12"/>
    <polygon points="120,28 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#ghs-mask)" stroke="#e2e8f0" stroke-width="1.9" opacity="0.92"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#0f172a" stroke="#93c5fd" stroke-width="1.4"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#0f172a" stroke="#93c5fd" stroke-width="1.4"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#93c5fd" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.62"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#e2e8f0" text-anchor="middle" letter-spacing="3">GHOST · NECA</text>
  </svg>`,

  scavage_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Scavage Predator Kenner NECA">
    <defs>
      <radialGradient id="scv-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#382414"/><stop offset="60%" stop-color="#1b1109"/><stop offset="100%" stop-color="#080402"/>
      </radialGradient>
      <linearGradient id="scv-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f5ebe0"/><stop offset="52%" stop-color="#c2b29b"/><stop offset="100%" stop-color="#6b5844"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#scv-bg)" rx="12"/>
    <polygon points="120,26 160,54 168,100 150,152 120,180 90,152 72,100 80,54" fill="url(#scv-mask)" stroke="#d6ccc2" stroke-width="2"/>
    <rect x="100" y="138" width="40" height="24" rx="4" fill="#3a2819" stroke="#f5ebe0" stroke-width="1.3"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#1e1209" stroke="#f59e0b" stroke-width="1.3"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#1e1209" stroke="#f59e0b" stroke-width="1.3"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#d97706" stroke-width="1.5" opacity="0.58"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fde68a" text-anchor="middle" letter-spacing="3">SCAVAGE · NECA</text>
  </svg>`,

  spiked_tail_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Spiked Tail Predator Kenner NECA">
    <defs>
      <radialGradient id="spt-bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#0f2b42"/><stop offset="60%" stop-color="#071624"/><stop offset="100%" stop-color="#02070d"/>
      </radialGradient>
      <linearGradient id="spt-mask" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#bae6fd"/><stop offset="50%" stop-color="#0284c7"/><stop offset="100%" stop-color="#0c4a6e"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#spt-bg)" rx="12"/>
    <polygon points="48,58 74,40 82,76" fill="#38bdf8" opacity="0.72"/>
    <polygon points="192,58 166,40 158,76" fill="#38bdf8" opacity="0.72"/>
    <polygon points="120,28 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#spt-mask)" stroke="#7dd3fc" stroke-width="2"/>
    <polygon points="90,96 114,104 112,112 88,105" fill="#082f49" stroke="#e0f2fe" stroke-width="1.3"/>
    <polygon points="150,96 126,104 128,112 152,105" fill="#082f49" stroke="#e0f2fe" stroke-width="1.3"/>
    <rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#0ea5e9" stroke-width="1.5" opacity="0.6"/>
    <text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#bae6fd" text-anchor="middle" letter-spacing="2">SPIKED TAIL</text>
  </svg>`,

  extinction_hunter_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Hunter AvP Extinction">
    <defs><radialGradient id="exh-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#0d3038"/><stop offset="100%" stop-color="#030a0c"/></radialGradient><linearGradient id="exh-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#a5f3fc"/><stop offset="50%" stop-color="#0891b2"/><stop offset="100%" stop-color="#164e63"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#exh-bg)" rx="12"/><polygon points="120,28 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#exh-mask)" stroke="#22d3ee" stroke-width="1.9"/><rect x="86" y="96" width="68" height="12" rx="4" fill="#083344" stroke="#67e8f9" stroke-width="1.3"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#22d3ee" stroke-width="1.5" opacity="0.58"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#a5f3fc" text-anchor="middle" letter-spacing="2">HUNTER · LV-742</text>
  </svg>`,

  hashori_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Hashori Widow Clan Rage War">
    <defs><radialGradient id="hsh-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#420e24"/><stop offset="100%" stop-color="#0a0206"/></radialGradient><linearGradient id="hsh-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fecdd3"/><stop offset="50%" stop-color="#e11d48"/><stop offset="100%" stop-color="#4c0519"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#hsh-bg)" rx="12"/><polygon points="120,26 156,54 164,98 148,150 120,178 92,150 76,98 84,54" fill="url(#hsh-mask)" stroke="#fb7185" stroke-width="2"/><polygon points="90,96 114,104 112,112 88,105" fill="#1f0510" stroke="#ffe4e6" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#1f0510" stroke="#ffe4e6" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f43f5e" stroke-width="1.5" opacity="0.6"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fecdd3" text-anchor="middle" letter-spacing="2">HASHORI · WIDOW</text>
  </svg>`,

  renegade_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Renegade Predator Kenner NECA">
    <defs><radialGradient id="rng-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#3f1e0d"/><stop offset="100%" stop-color="#0a0402"/></radialGradient><linearGradient id="rng-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fed7aa"/><stop offset="50%" stop-color="#c2410c"/><stop offset="100%" stop-color="#431407"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#rng-bg)" rx="12"/><polygon points="120,28 158,56 166,100 150,152 120,180 90,152 74,100 82,56" fill="url(#rng-mask)" stroke="#fb923c" stroke-width="2"/><line x1="92" y1="64" x2="148" y2="64" stroke="#431407" stroke-width="3"/><polygon points="90,96 114,104 112,112 88,105" fill="#1a0902" stroke="#fed7aa" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#1a0902" stroke="#fed7aa" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f97316" stroke-width="1.5" opacity="0.58"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fed7aa" text-anchor="middle" letter-spacing="3">RENEGADE</text>
  </svg>`,

  shesh_kuk_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Shesh-Kuk Hish-Qu-Ten">
    <defs><radialGradient id="shk-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#3b121e"/><stop offset="100%" stop-color="#080205"/></radialGradient><linearGradient id="shk-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fda4af"/><stop offset="50%" stop-color="#be123c"/><stop offset="100%" stop-color="#4c0519"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#shk-bg)" rx="12"/><polygon points="120,26 160,56 168,102 150,154 120,182 90,154 72,102 80,56" fill="url(#shk-mask)" stroke="#fb7185" stroke-width="2"/><polygon points="90,96 114,104 112,112 88,105" fill="#1a040a" stroke="#fecdd3" stroke-width="1.3"/><polygon points="150,96 126,104 128,112 152,105" fill="#1a040a" stroke="#fecdd3" stroke-width="1.3"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#e11d48" stroke-width="1.5" opacity="0.6"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fecdd3" text-anchor="middle" letter-spacing="2">SHESH-KUK · HISH</text>
  </svg>`,

  shorty_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Shorty AVP War">
    <defs><radialGradient id="sht-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#3d340d"/><stop offset="100%" stop-color="#090702"/></radialGradient><linearGradient id="sht-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#ca8a04"/><stop offset="100%" stop-color="#422006"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#sht-bg)" rx="12"/><polygon points="120,30 154,58 162,100 146,148 120,174 94,148 78,100 86,58" fill="url(#sht-mask)" stroke="#facc15" stroke-width="2"/><polygon points="90,96 114,104 112,112 88,105" fill="#1c1602" stroke="#fef9c3" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#1c1602" stroke="#fef9c3" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#facc15" stroke-width="1.5" opacity="0.58"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fef08a" text-anchor="middle" letter-spacing="3">SHORTY · WAR</text>
  </svg>`,

  skinner_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Skinner Bad Blood Marvel">
    <defs><radialGradient id="skn-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#450a0a"/><stop offset="100%" stop-color="#090101"/></radialGradient><linearGradient id="skn-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fca5a5"/><stop offset="50%" stop-color="#b91c1c"/><stop offset="100%" stop-color="#450a0a"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#skn-bg)" rx="12"/><polygon points="120,26 158,56 166,100 150,152 120,180 90,152 74,100 82,56" fill="url(#skn-mask)" stroke="#ef4444" stroke-width="2"/><line x1="90" y1="68" x2="152" y2="132" stroke="#fee2e2" stroke-width="2.4"/><polygon points="90,96 114,104 112,112 88,105" fill="#1a0303" stroke="#fecaca" stroke-width="1.3"/><polygon points="150,96 126,104 128,112 152,105" fill="#1a0303" stroke="#fecaca" stroke-width="1.3"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#dc2626" stroke-width="1.5" opacity="0.62"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fecaca" text-anchor="middle" letter-spacing="2">SKINNER · ROGUE</text>
  </svg>`,

  tichinde_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Tichinde AVP Prey">
    <defs><radialGradient id="tch-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#2e1647"/><stop offset="100%" stop-color="#07030c"/></radialGradient><linearGradient id="tch-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#e9d5ff"/><stop offset="50%" stop-color="#9333ea"/><stop offset="100%" stop-color="#3b0764"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#tch-bg)" rx="12"/><polygon points="120,28 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#tch-mask)" stroke="#c084fc" stroke-width="1.9"/><polygon points="90,96 114,104 112,112 88,105" fill="#1b092e" stroke="#f3e8ff" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#1b092e" stroke="#f3e8ff" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#a855f7" stroke-width="1.5" opacity="0.58"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#e9d5ff" text-anchor="middle" letter-spacing="2">TICHINDE · PREY</text>
  </svg>`,

  predator_archie_crossover: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Riverdale Crossover Predator">
    <defs><radialGradient id="arc-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#14324d"/><stop offset="100%" stop-color="#040b14"/></radialGradient><linearGradient id="arc-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="50%" stop-color="#0284c7"/><stop offset="100%" stop-color="#0c4a6e"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#arc-bg)" rx="12"/><polygon points="120,28 156,56 164,98 148,150 120,178 92,150 76,98 84,56" fill="url(#arc-mask)" stroke="#38bdf8" stroke-width="2"/><polygon points="90,96 114,104 112,112 88,105" fill="#082f49" stroke="#f8fafc" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#082f49" stroke="#f8fafc" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#38bdf8" stroke-width="1.5" opacity="0.58"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#bae6fd" text-anchor="middle" letter-spacing="2">CROSSOVER · POP</text>
  </svg>`,

  lost_tribe_guardian: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Guardian Predator Lost Tribe">
    <defs><radialGradient id="ltg-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#3c2614"/><stop offset="100%" stop-color="#0a0603"/></radialGradient><linearGradient id="ltg-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f5d0a9"/><stop offset="50%" stop-color="#b45309"/><stop offset="100%" stop-color="#451a03"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#ltg-bg)" rx="12"/><polygon points="120,24 158,52 164,102 146,154 120,182 94,154 76,102 82,52" fill="url(#ltg-mask)" stroke="#f59e0b" stroke-width="2"/><path d="M96 58 L120 42 L144 58" fill="none" stroke="#fde68a" stroke-width="2"/><polygon points="90,96 114,104 112,112 88,105" fill="#1c0d03" stroke="#fef3c7" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#1c0d03" stroke="#fef3c7" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f59e0b" stroke-width="1.5" opacity="0.6"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fde68a" text-anchor="middle" letter-spacing="2">GUARDIAN · 1990</text>
  </svg>`,

  lost_tribe_warrior: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Ram Warrior Predator Lost Tribe">
    <defs><radialGradient id="ltw-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#2c1d12"/><stop offset="100%" stop-color="#070503"/></radialGradient><linearGradient id="ltw-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#cbd5e1"/><stop offset="50%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#ltw-bg)" rx="12"/><polygon points="120,26 160,56 166,104 148,154 120,180 92,154 74,104 80,56" fill="url(#ltw-mask)" stroke="#94a3b8" stroke-width="2"/><circle cx="120" cy="64" r="10" fill="none" stroke="#f97316" stroke-width="1.8"/><polygon points="88,98 114,105 112,113 86,106" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.2"/><polygon points="152,98 126,105 128,113 154,106" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#94a3b8" stroke-width="1.5" opacity="0.6"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#e2e8f0" text-anchor="middle" letter-spacing="2">WARRIOR · RAM</text>
  </svg>`,

  lost_tribe_boar: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Boar Predator Lost Tribe">
    <defs><radialGradient id="ltb-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#3f1a10"/><stop offset="100%" stop-color="#0b0402"/></radialGradient><linearGradient id="ltb-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fdba74"/><stop offset="50%" stop-color="#c2410c"/><stop offset="100%" stop-color="#431407"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#ltb-bg)" rx="12"/><polygon points="120,28 162,60 168,108 148,156 120,182 92,156 72,108 78,60" fill="url(#ltb-mask)" stroke="#fb923c" stroke-width="2"/><path d="M84 148 Q72 134 78 118 M156 148 Q168 134 162 118" fill="none" stroke="#ffedd5" stroke-width="3"/><polygon points="90,96 114,104 112,112 88,105" fill="#1c0802" stroke="#fed7aa" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#1c0802" stroke="#fed7aa" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#ea580c" stroke-width="1.5" opacity="0.62"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fed7aa" text-anchor="middle" letter-spacing="3">BOAR · LOST TRIBE</text>
  </svg>`,

  lost_tribe_shaman: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Shaman Predator Lost Tribe">
    <defs><radialGradient id="ltsh-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#2c1d0f"/><stop offset="100%" stop-color="#080502"/></radialGradient><linearGradient id="ltsh-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fef3c7"/><stop offset="50%" stop-color="#a16207"/><stop offset="100%" stop-color="#291a04"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#ltsh-bg)" rx="12"/><polygon points="120,22 154,54 160,104 144,158 120,186 96,158 80,104 86,54" fill="url(#ltsh-mask)" stroke="#eab308" stroke-width="2"/><line x1="120" y1="30" x2="120" y2="168" stroke="#fef08a" stroke-width="1.6" stroke-dasharray="5,4"/><polygon points="90,96 114,104 112,112 88,105" fill="#171002" stroke="#fef9c3" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#171002" stroke="#fef9c3" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#eab308" stroke-width="1.5" opacity="0.58"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fef08a" text-anchor="middle" letter-spacing="2">SHAMAN · MYSTIC</text>
  </svg>`,

  lost_tribe_snake: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Snake Predator Lost Tribe">
    <defs><radialGradient id="ltsn-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#0f3322"/><stop offset="100%" stop-color="#020a06"/></radialGradient><linearGradient id="ltsn-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#bbf7d0"/><stop offset="50%" stop-color="#15803d"/><stop offset="100%" stop-color="#052e16"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#ltsn-bg)" rx="12"/><polygon points="120,26 154,58 162,100 144,152 120,180 96,152 78,100 86,58" fill="url(#ltsn-mask)" stroke="#22c55e" stroke-width="2"/><path d="M98 70 Q120 82 142 70" fill="none" stroke="#86efac" stroke-width="2"/><polygon points="90,96 114,104 112,112 88,105" fill="#052e16" stroke="#dcfce7" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#052e16" stroke="#dcfce7" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#22c55e" stroke-width="1.5" opacity="0.6"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#bbf7d0" text-anchor="middle" letter-spacing="2">SNAKE · SHADOW</text>
  </svg>`,

  lost_tribe_stalker: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Stalker Predator Lost Tribe">
    <defs><radialGradient id="ltst-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#2c2419"/><stop offset="100%" stop-color="#080604"/></radialGradient><linearGradient id="ltst-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#e7e5e4"/><stop offset="50%" stop-color="#78716c"/><stop offset="100%" stop-color="#292524"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#ltst-bg)" rx="12"/><polygon points="120,28 156,56 164,100 146,150 120,178 94,150 76,100 84,56" fill="url(#ltst-mask)" stroke="#d6d3d1" stroke-width="2"/><line x1="94" y1="136" x2="146" y2="136" stroke="#facc15" stroke-width="2"/><polygon points="90,96 114,104 112,112 88,105" fill="#1c1917" stroke="#f5f5f4" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#1c1917" stroke="#f5f5f4" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#a8a29e" stroke-width="1.5" opacity="0.58"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#e7e5e4" text-anchor="middle" letter-spacing="2">STALKER · 1990</text>
  </svg>`,

  lost_tribe_armored: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Armored Lost Predator Borg">
    <defs><radialGradient id="lta-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#172554"/><stop offset="100%" stop-color="#030712"/></radialGradient><linearGradient id="lta-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#bfdbfe"/><stop offset="50%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#lta-bg)" rx="12"/><polygon points="120,24 162,56 168,106 150,156 120,182 90,156 72,106 78,56" fill="url(#lta-mask)" stroke="#60a5fa" stroke-width="2.2"/><rect x="108" y="48" width="24" height="14" rx="2" fill="#0f172a" stroke="#93c5fd" stroke-width="1.4"/><polygon points="90,96 114,104 112,112 88,105" fill="#0f172a" stroke="#dbeafe" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#0f172a" stroke="#dbeafe" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#60a5fa" stroke-width="1.5" opacity="0.62"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#bfdbfe" text-anchor="middle" letter-spacing="2">ARMORED · LOST</text>
  </svg>`,

  lost_tribe_scout: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Scout Predator Lost Tribe">
    <defs><radialGradient id="ltsc-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#163a42"/><stop offset="100%" stop-color="#040d10"/></radialGradient><linearGradient id="ltsc-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ccfbf1"/><stop offset="50%" stop-color="#0d9488"/><stop offset="100%" stop-color="#134e4a"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#ltsc-bg)" rx="12"/><polygon points="120,26 154,56 160,98 144,150 120,176 96,150 80,98 86,56" fill="url(#ltsc-mask)" stroke="#2dd4bf" stroke-width="2"/><circle cx="144" cy="74" r="7" fill="#ef4444" opacity="0.85"/><polygon points="90,96 114,104 112,112 88,105" fill="#042f2e" stroke="#99f6e4" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#042f2e" stroke="#99f6e4" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#14b8a6" stroke-width="1.5" opacity="0.6"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#99f6e4" text-anchor="middle" letter-spacing="3">SCOUT · RECON</text>
  </svg>`,

  kalakta_elder_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Kalakta Ancient Elder Rage War">
    <defs><radialGradient id="klk-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#422006"/><stop offset="100%" stop-color="#0a0501"/></radialGradient><linearGradient id="klk-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#d97706"/><stop offset="100%" stop-color="#451a03"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#klk-bg)" rx="12"/><polygon points="120,20 164,52 170,104 150,158 120,186 90,158 70,104 76,52" fill="url(#klk-mask)" stroke="#fbbf24" stroke-width="2.4"/><polygon points="104,40 120,26 136,40 120,56" fill="#fef3c7" opacity="0.85"/><polygon points="90,96 114,104 112,112 88,105" fill="#1c0d03" stroke="#fef3c7" stroke-width="1.3"/><polygon points="150,96 126,104 128,112 152,105" fill="#1c0d03" stroke="#fef3c7" stroke-width="1.3"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f59e0b" stroke-width="1.6" opacity="0.68"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fde68a" text-anchor="middle" letter-spacing="2">KALAKTA · ELDER</text>
  </svg>`,

  yaquita_wounded_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Yaquita Rift War Hunter">
    <defs><radialGradient id="yqt-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#3b0d1c"/><stop offset="100%" stop-color="#090205"/></radialGradient><linearGradient id="yqt-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fbcfe8"/><stop offset="50%" stop-color="#be185d"/><stop offset="100%" stop-color="#500724"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#yqt-bg)" rx="12"/><polygon points="120,28 156,56 164,100 146,152 120,178 94,152 76,100 84,56" fill="url(#yqt-mask)" stroke="#f472b6" stroke-width="2"/><line x1="86" y1="62" x2="148" y2="142" stroke="#84cc16" stroke-width="2.2"/><polygon points="90,96 114,104 112,112 88,105" fill="#1f0510" stroke="#fce7f3" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#1f0510" stroke="#fce7f3" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#ec4899" stroke-width="1.5" opacity="0.6"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fbcfe8" text-anchor="middle" letter-spacing="2">YAQUITA · RIFT</text>
  </svg>`,

  ny_ytap_battlemaster_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Ny'ytap Clan Battlemaster">
    <defs><radialGradient id="nyy-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#3f130d"/><stop offset="100%" stop-color="#0b0302"/></radialGradient><linearGradient id="nyy-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fed7aa"/><stop offset="50%" stop-color="#9a3412"/><stop offset="100%" stop-color="#2c0c04"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#nyy-bg)" rx="12"/><polygon points="120,24 162,56 168,106 148,156 120,184 92,156 72,106 78,56" fill="url(#nyy-mask)" stroke="#fb923c" stroke-width="2.2"/><path d="M90 66 L150 66 M96 146 L144 146" stroke="#fdba74" stroke-width="2"/><polygon points="90,96 114,104 112,112 88,105" fill="#1c0602" stroke="#ffedd5" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#1c0602" stroke="#ffedd5" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#ea580c" stroke-width="1.5" opacity="0.62"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fed7aa" text-anchor="middle" letter-spacing="2">NY'YTAP · MASTER</text>
  </svg>`,

  wakanda_prince_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Wakanda Prince Predator Marvel">
    <defs><radialGradient id="wkp-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#2e1065"/><stop offset="100%" stop-color="#070214"/></radialGradient><linearGradient id="wkp-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ddd6fe"/><stop offset="50%" stop-color="#7c3aed"/><stop offset="100%" stop-color="#2e1065"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#wkp-bg)" rx="12"/><polygon points="120,24 158,54 166,100 148,154 120,182 92,154 74,100 82,54" fill="url(#wkp-mask)" stroke="#a78bfa" stroke-width="2.2"/><polygon points="120,44 134,64 120,84 106,64" fill="none" stroke="#c4b5fd" stroke-width="1.8"/><polygon points="90,96 114,104 112,112 88,105" fill="#1e063d" stroke="#ede9fe" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#1e063d" stroke="#ede9fe" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#8b5cf6" stroke-width="1.6" opacity="0.64"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#ddd6fe" text-anchor="middle" letter-spacing="2">WAKANDA · PRINCE</text>
  </svg>`,

  njohrr_badlands_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Njohrr Badlands 2025">
    <defs><radialGradient id="njh-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#431a0c"/><stop offset="100%" stop-color="#0b0402"/></radialGradient><linearGradient id="njh-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fde68a"/><stop offset="50%" stop-color="#b45309"/><stop offset="100%" stop-color="#3b1206"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#njh-bg)" rx="12"/><polygon points="120,24 162,56 168,104 150,156 120,184 90,156 72,104 78,56" fill="url(#njh-mask)" stroke="#f97316" stroke-width="2.2"/><path d="M98 52 L120 74 L142 52" fill="none" stroke="#fef3c7" stroke-width="2"/><polygon points="90,96 114,104 112,112 88,105" fill="#1f0a03" stroke="#fed7aa" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#1f0a03" stroke="#fed7aa" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#f97316" stroke-width="1.6" opacity="0.64"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fed7aa" text-anchor="middle" letter-spacing="2">NJOHRR · GENNA</text>
  </svg>`,

  claw_avp2010_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Claw AVP 2010 Hunter">
    <defs><radialGradient id="clw-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#0f293a"/><stop offset="100%" stop-color="#03090f"/></radialGradient><linearGradient id="clw-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#bae6fd"/><stop offset="50%" stop-color="#0369a1"/><stop offset="100%" stop-color="#082f49"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#clw-bg)" rx="12"/><polygon points="120,26 156,56 164,100 146,152 120,178 94,152 76,100 84,56" fill="url(#clw-mask)" stroke="#38bdf8" stroke-width="2"/><path d="M96 56 L108 124 M112 50 L124 124 M128 56 L140 124" stroke="#e0f2fe" stroke-width="1.8"/><polygon points="90,96 114,104 112,112 88,105" fill="#082f49" stroke="#e0f2fe" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#082f49" stroke="#e0f2fe" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#0ea5e9" stroke-width="1.5" opacity="0.6"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#bae6fd" text-anchor="middle" letter-spacing="2">CLAW · BG-386</text>
  </svg>`,

  overkill_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Overkill Predator Heavy">
    <defs><radialGradient id="ovk-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#3d0c0c"/><stop offset="100%" stop-color="#0a0202"/></radialGradient><linearGradient id="ovk-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fca5a5"/><stop offset="50%" stop-color="#991b1b"/><stop offset="100%" stop-color="#3b0707"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#ovk-bg)" rx="12"/><polygon points="120,22 164,54 170,106 150,158 120,184 90,158 70,106 76,54" fill="url(#ovk-mask)" stroke="#ef4444" stroke-width="2.2"/><circle cx="120" cy="144" r="11" fill="none" stroke="#f87171" stroke-width="2"/><polygon points="90,96 114,104 112,112 88,105" fill="#1a0303" stroke="#fecaca" stroke-width="1.3"/><polygon points="150,96 126,104 128,112 152,105" fill="#1a0303" stroke="#fecaca" stroke-width="1.3"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#dc2626" stroke-width="1.6" opacity="0.64"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#fecaca" text-anchor="middle" letter-spacing="2">OVERKILL · SIEGE</text>
  </svg>`,

  sister_midnight_predator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="Sister Midnight Predator">
    <defs><radialGradient id="smd-bg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#050412"/></radialGradient><linearGradient id="smd-mask" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#c7d2fe"/><stop offset="50%" stop-color="#4338ca"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient></defs>
    <rect width="240" height="240" fill="url(#smd-bg)" rx="12"/><polygon points="120,26 154,56 162,100 144,152 120,178 96,152 78,100 86,56" fill="url(#smd-mask)" stroke="#818cf8" stroke-width="2"/><path d="M108 58 A14 14 0 1 0 132 58 A10 10 0 1 1 108 58 Z" fill="#e0e7ff"/><polygon points="90,96 114,104 112,112 88,105" fill="#0f0c29" stroke="#e0e7ff" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#0f0c29" stroke="#e0e7ff" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="#6366f1" stroke-width="1.5" opacity="0.62"/><text x="120" y="224" font-family="'Orbitron', sans-serif" font-size="10" fill="#c7d2fe" text-anchor="middle" letter-spacing="2">SISTER MIDNIGHT</text>
  </svg>`,
  ...EXPANDED_HUNTER_PORTRAITS_V93
};

/* =========================================================================
   2. BIOME MINIATURE ILLUSTRATIONS (11 BIOMES)
   ========================================================================= */

export const BIOME_MINIATURE_ILLUSTRATIONS = {
  gunnison_forest: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Gunnison Forest AVP Requiem">
    <defs>
      <linearGradient id="gf-sky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#0a1824"/>
        <stop offset="60%" stop-color="#0c2318"/>
        <stop offset="100%" stop-color="#040b07"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#gf-sky)"/>
    <!-- Storm Clouds & Lightning -->
    <path d="M0 40 Q80 20 160 35 T320 30 L320 0 L0 0 Z" fill="#061017" opacity="0.7"/>
    <polyline points="140,10 132,45 142,50 128,85" stroke="#00e5ff" stroke-width="1.8" fill="none" opacity="0.75"/>
    <!-- Dense Pine Trees (Silhouettes) -->
    <g fill="#07190f" opacity="0.7">
      <polygon points="30,130 15,160 45,160"/>
      <polygon points="30,105 18,135 42,135"/>
      <polygon points="30,85 22,110 38,110"/>
      <polygon points="85,120 65,155 105,155"/>
      <polygon points="85,95 70,125 100,125"/>
      <polygon points="85,75 75,100 95,100"/>
    </g>
    <g fill="#0b2818" opacity="0.9">
      <polygon points="240,110 215,155 265,155"/>
      <polygon points="240,85 222,115 258,115"/>
      <polygon points="240,65 228,90 252,90"/>
      <polygon points="285,125 265,165 305,165"/>
      <polygon points="285,100 270,130 300,130"/>
    </g>
    <!-- Muddy Ground & Torrential Rain -->
    <path d="M0 150 Q100 140 200 155 T320 148 L320 180 L0 180 Z" fill="#040e08"/>
    <line x1="20" y1="0" x2="0" y2="180" stroke="#00e5ff" stroke-width="0.8" opacity="0.3"/>
    <line x1="80" y1="0" x2="60" y2="180" stroke="#00e5ff" stroke-width="0.8" opacity="0.3"/>
    <line x1="160" y1="0" x2="140" y2="180" stroke="#00e5ff" stroke-width="0.8" opacity="0.3"/>
    <line x1="240" y1="0" x2="220" y2="180" stroke="#00e5ff" stroke-width="0.8" opacity="0.3"/>
    <line x1="300" y1="0" x2="280" y2="180" stroke="#00e5ff" stroke-width="0.8" opacity="0.3"/>
    <!-- Telemetry Overlay -->
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#00e5ff" stroke-width="1" opacity="0.3"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#00e5ff" letter-spacing="2">SECTOR // GUNNISON RAINFOREST</text>
  </svg>`,

  xenomorph_prime: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Xenomorph Prime Hive World">
    <defs>
      <linearGradient id="xp-sky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#14061a"/>
        <stop offset="50%" stop-color="#0a190f"/>
        <stop offset="100%" stop-color="#020a05"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#xp-sky)"/>
    <!-- Biomechanical Ribbed Hive Arches -->
    <path d="M-10 180 Q40 60 160 60 Q280 60 330 180" stroke="#253529" stroke-width="8" fill="none"/>
    <path d="M15 180 Q55 80 160 80 Q265 80 305 180" stroke="#1b281f" stroke-width="6" fill="none"/>
    <path d="M40 180 Q75 105 160 105 Q245 105 280 180" stroke="#121d15" stroke-width="5" fill="none"/>
    <!-- Alien Egg Clutches (Glistening Ovomorphs) -->
    <g fill="#162e1a" stroke="#00ff66" stroke-width="0.8">
      <ellipse cx="60" cy="155" rx="10" ry="14"/>
      <path d="M55 144 Q60 140 65 144" stroke="#00ff66" stroke-width="1" fill="none"/>
      <ellipse cx="80" cy="160" rx="9" ry="12"/>
      <ellipse cx="240" cy="158" rx="11" ry="15"/>
      <path d="M234 146 Q240 142 246 146" stroke="#00ff66" stroke-width="1" fill="none"/>
      <ellipse cx="260" cy="162" rx="8" ry="11"/>
    </g>
    <!-- Glowing Acid Pools -->
    <ellipse cx="160" cy="165" rx="45" ry="10" fill="#00ff66" opacity="0.6"/>
    <ellipse cx="160" cy="165" rx="30" ry="6" fill="#ccff00" opacity="0.8"/>
    <!-- Telemetry -->
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#00ff66" stroke-width="1" opacity="0.3"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#00ff66" letter-spacing="2">HIVE // XENOMORPH PRIME RESIN</text>
  </svg>`,

  val_verde_1987: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Val Verde Jungle 1987">
    <defs>
      <linearGradient id="vv-sky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#3d2b0f"/>
        <stop offset="50%" stop-color="#1e2c13"/>
        <stop offset="100%" stop-color="#0b1709"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#vv-sky)"/>
    <!-- Stepped Mayan Temple Pyramid Silhouette -->
    <polygon points="160,50 140,75 180,75" fill="#1e2417"/>
    <polygon points="135,75 120,105 200,105 185,75" fill="#171d11"/>
    <polygon points="115,105 95,145 225,145 205,105" fill="#11160d"/>
    <!-- Rainforest Vines & Dense Canopy -->
    <path d="M0 60 Q80 80 120 20 Q160 70 320 40 L320 0 L0 0 Z" fill="#0e1e0d" opacity="0.85"/>
    <path d="M25 0 Q40 80 30 140" stroke="#1a3517" stroke-width="3" fill="none"/>
    <path d="M295 0 Q280 80 290 140" stroke="#1a3517" stroke-width="3" fill="none"/>
    <!-- Humid Mist Layer -->
    <ellipse cx="160" cy="155" rx="140" ry="20" fill="#f4a261" opacity="0.15"/>
    <!-- Telemetry -->
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#f4a261" stroke-width="1" opacity="0.4"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#f4a261" letter-spacing="2">OPERATIONAL // VAL VERDE 1987</text>
  </svg>`,

  los_angeles_1997: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Los Angeles 1997 Rooftops">
    <defs>
      <linearGradient id="la-sky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#210b24"/>
        <stop offset="60%" stop-color="#140717"/>
        <stop offset="100%" stop-color="#08020a"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#la-sky)"/>
    <!-- Distant Skyscraper Towers -->
    <rect x="30" y="70" width="35" height="110" fill="#130917"/>
    <rect x="75" y="45" width="45" height="135" fill="#1b0e21"/>
    <polygon points="97,20 85,45 110,45" fill="#1b0e21"/>
    <rect x="135" y="80" width="30" height="100" fill="#130917"/>
    <rect x="180" y="55" width="55" height="125" fill="#1c0f24"/>
    <rect x="250" y="85" width="40" height="95" fill="#130917"/>
    <!-- Neon Billboards & Antennas -->
    <rect x="85" y="60" width="25" height="10" fill="#ff007f" opacity="0.7"/>
    <rect x="195" y="75" width="25" height="8" fill="#00e5ff" opacity="0.7"/>
    <line x1="97" y1="20" x2="97" y2="5" stroke="#ff007f" stroke-width="1.5"/>
    <circle cx="97" cy="5" r="2" fill="#ff0000"/>
    <!-- Rooftop Foreground Water Tower & A/C Units -->
    <polygon points="0,150 320,150 320,180 0,180" fill="#0e0612"/>
    <rect x="260" y="125" width="28" height="25" fill="#201126" stroke="#442152"/>
    <!-- Lightning -->
    <polyline points="150,5 142,35 152,40 138,70" stroke="#ffaa00" stroke-width="1.5" fill="none" opacity="0.8"/>
    <!-- Telemetry -->
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#ff00aa" stroke-width="1" opacity="0.3"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#ffaa00" letter-spacing="2">URBAN // LOS ANGELES 1997</text>
  </svg>`,

  game_preserve_2010: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Game Preserve Planet 2010">
    <defs>
      <linearGradient id="gp-sky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#4a0f12"/>
        <stop offset="60%" stop-color="#240709"/>
        <stop offset="100%" stop-color="#0a0203"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#gp-sky)"/>
    <!-- Giant Ringed Gas Planet on Horizon -->
    <circle cx="230" cy="65" r="38" fill="#d94e34" opacity="0.75"/>
    <ellipse cx="230" cy="65" rx="60" ry="12" fill="none" stroke="#f4a261" stroke-width="3" opacity="0.6"/>
    <!-- Small Ring Moon -->
    <circle cx="140" cy="40" r="10" fill="#e76f51" opacity="0.6"/>
    <!-- Twisted Extraterrestrial Jungle & Totem -->
    <path d="M0 145 Q80 135 160 148 T320 142 L320 180 L0 180 Z" fill="#140405"/>
    <!-- Hunter Totem Pole with Skull -->
    <line x1="70" y1="95" x2="70" y2="155" stroke="#421417" stroke-width="4"/>
    <polygon points="65,95 75,95 73,85 67,85" fill="#f5ebe0"/>
    <line x1="60" y1="105" x2="80" y2="105" stroke="#421417" stroke-width="2"/>
    <!-- Telemetry -->
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#ff3333" stroke-width="1" opacity="0.35"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#ff4d4d" letter-spacing="2">RESERVE // MR BLACK PRESERVE 2010</text>
  </svg>`,

  nostromo_derelict: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Nostromo Derelict LV-426">
    <defs>
      <linearGradient id="nd-sky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#1f1810"/>
        <stop offset="60%" stop-color="#120e0a"/>
        <stop offset="100%" stop-color="#080604"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#nd-sky)"/>
    <!-- The Horseshoe Derelict Juggernaut Craft -->
    <path d="M70 145 Q110 70 160 70 Q210 70 250 145 Q210 120 160 120 Q110 120 70 145 Z" fill="#2c2217" stroke="#473726" stroke-width="2"/>
    <circle cx="160" cy="95" r="14" fill="#0f0b07" stroke="#473726" stroke-width="1.5"/>
    <!-- Dust Storm Tempest -->
    <path d="M0 155 Q80 145 160 155 T320 150 L320 180 L0 180 Z" fill="#140f0a"/>
    <line x1="0" y1="110" x2="320" y2="125" stroke="#785938" stroke-width="1" opacity="0.3"/>
    <line x1="0" y1="135" x2="320" y2="145" stroke="#785938" stroke-width="1.5" opacity="0.4"/>
    <!-- Telemetry -->
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#d4a373" stroke-width="1" opacity="0.3"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#d4a373" letter-spacing="2">LV-426 // ALIEN DERELICT CRAFT</text>
  </svg>`,

  lv426_colony: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Hadley Hope Colony LV426">
    <defs>
      <linearGradient id="lv-sky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#0a141e"/>
        <stop offset="60%" stop-color="#070d14"/>
        <stop offset="100%" stop-color="#020407"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#lv-sky)"/>
    <!-- Atmosphere Processing Station Towers -->
    <rect x="130" y="20" width="60" height="130" fill="#101c29" stroke="#1d3148" stroke-width="1.5"/>
    <polygon points="120,20 200,20 190,10 130,10" fill="#0c1724"/>
    <rect x="40" y="90" width="70" height="60" fill="#0d1824" stroke="#172b3f"/>
    <rect x="210" y="85" width="75" height="65" fill="#0d1824" stroke="#172b3f"/>
    <!-- Hazard Stripes on Bulkhead -->
    <g stroke="#ffcc00" stroke-width="2" opacity="0.75">
      <line x1="45" y1="140" x2="55" y2="150"/>
      <line x1="60" y1="140" x2="70" y2="150"/>
      <line x1="75" y1="140" x2="85" y2="150"/>
      <line x1="90" y1="140" x2="100" y2="150"/>
    </g>
    <!-- Flashing Warning Light -->
    <circle cx="160" cy="10" r="3" fill="#ff1a1a"/>
    <!-- Rain and Searchlight Beam -->
    <polygon points="160,10 50,180 270,180" fill="#00e5ff" opacity="0.06"/>
    <!-- Telemetry -->
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#00e5ff" stroke-width="1" opacity="0.3"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#00e5ff" letter-spacing="2">HADLEY\\'S HOPE // LV-426 COLONY</text>
  </svg>`,

  antarctic_pyramid: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Antarctic Pyramid AVP 2004">
    <defs>
      <linearGradient id="ap-ice" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#0b1b2b"/>
        <stop offset="60%" stop-color="#06101c"/>
        <stop offset="100%" stop-color="#010408"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#ap-ice)"/>
    <!-- Colossal Ice Stalactites Overhead -->
    <polygon points="20,0 35,60 50,0" fill="#1b3a57" opacity="0.8"/>
    <polygon points="70,0 80,45 90,0" fill="#132b42" opacity="0.7"/>
    <polygon points="230,0 245,55 260,0" fill="#1b3a57" opacity="0.8"/>
    <polygon points="280,0 290,40 300,0" fill="#132b42" opacity="0.7"/>
    <!-- Ancient Stepped Stone Pyramid -->
    <polygon points="160,65 145,85 175,85" fill="#2d3b45"/>
    <polygon points="140,85 125,115 195,115 180,85" fill="#232e36"/>
    <polygon points="120,115 95,155 225,155 200,115" fill="#1a2228"/>
    <!-- Central Sacrificial Altar & Heat Vent -->
    <polygon points="152,145 168,145 165,155 155,155" fill="#ff4d00"/>
    <ellipse cx="160" cy="155" rx="15" ry="4" fill="#ff9900" opacity="0.7"/>
    <!-- Telemetry -->
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#00e5ff" stroke-width="1" opacity="0.3"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#00e5ff" letter-spacing="2">RITUAL PYRAMID // ANTARCTIC 2004</text>
  </svg>`,

  charon_hive_core: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Charon Hive Core Rogue 1993">
    <defs>
      <linearGradient id="chc-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#1f0910"/>
        <stop offset="60%" stop-color="#120409"/>
        <stop offset="100%" stop-color="#050102"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#chc-bg)"/>
    <!-- Broken High-Tech Laboratory Cylinders -->
    <rect x="50" y="45" width="40" height="100" rx="6" fill="#1b2836" stroke="#00ffff" stroke-width="1.5" opacity="0.8"/>
    <rect x="55" y="60" width="30" height="70" fill="#00ffcc" opacity="0.25"/>
    <rect x="230" y="45" width="40" height="100" rx="6" fill="#1b2836" stroke="#00ffff" stroke-width="1.5" opacity="0.8"/>
    <rect x="235" y="60" width="30" height="70" fill="#00ffcc" opacity="0.25"/>
    <!-- Creeping Biomechanical Chitin Resin -->
    <path d="M0 160 Q60 130 110 165 T210 140 T320 160 L320 180 L0 180 Z" fill="#0b0305"/>
    <path d="M120 180 Q160 100 200 180" stroke="#ff0055" stroke-width="3" fill="none"/>
    <!-- Emergency Flashing Alarm Light -->
    <circle cx="160" cy="30" r="5" fill="#ff0044"/>
    <circle cx="160" cy="30" r="18" fill="#ff0044" opacity="0.2"/>
    <!-- Telemetry -->
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#ff0055" stroke-width="1" opacity="0.4"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#ff0055" letter-spacing="2">CHARON BASE // DR. KLEIST LAB</text>
  </svg>`,

  gateway_station: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Gateway Orbital Station">
    <defs>
      <linearGradient id="gw-space" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#020409"/>
        <stop offset="60%" stop-color="#040a14"/>
        <stop offset="100%" stop-color="#0a1e38"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#gw-space)"/>
    <!-- Stars -->
    <circle cx="40" cy="20" r="1" fill="#fff"/>
    <circle cx="120" cy="15" r="1.2" fill="#fff"/>
    <circle cx="210" cy="35" r="0.8" fill="#fff"/>
    <circle cx="280" cy="25" r="1.5" fill="#fff"/>
    <!-- Earth Curve Below -->
    <path d="M-20 220 Q160 110 340 220 Z" fill="#0c4a6e"/>
    <path d="M-20 216 Q160 112 340 216" stroke="#38bdf8" stroke-width="3" fill="none" opacity="0.75"/>
    <!-- Giant Toroid Orbital Station -->
    <ellipse cx="160" cy="80" rx="90" ry="24" fill="none" stroke="#94a3b8" stroke-width="7"/>
    <ellipse cx="160" cy="80" rx="30" ry="8" fill="#0f172a" stroke="#cbd5e1" stroke-width="2"/>
    <line x1="70" y1="80" x2="250" y2="80" stroke="#64748b" stroke-width="3"/>
    <line x1="160" y1="56" x2="160" y2="104" stroke="#64748b" stroke-width="3"/>
    <!-- Telemetry -->
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#38bdf8" stroke-width="1" opacity="0.3"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#38bdf8" letter-spacing="2">GATEWAY // ORBITAL TORUS</text>
  </svg>`,

  campbell_rock: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Campbell Rock Mining Asteroid">
    <defs>
      <linearGradient id="cr-sky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#1e0c24"/>
        <stop offset="60%" stop-color="#140817"/>
        <stop offset="100%" stop-color="#08020a"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#cr-sky)"/>
    <!-- Jagged Asteroid Crags & Volcanic Fissures -->
    <polygon points="10,180 30,120 60,140 90,95 130,150 170,110 210,155 250,85 280,135 310,105 320,180" fill="#1b1622" stroke="#4a3b5c" stroke-width="1.5"/>
    <!-- Glowing Magma / Sulfur Crevices -->
    <path d="M40 160 Q80 150 120 165 T200 155 T280 168" stroke="#ff6600" stroke-width="2.5" fill="none"/>
    <ellipse cx="140" cy="162" rx="20" ry="4" fill="#ffcc00" opacity="0.8"/>
    <!-- Industrial Mining Derrick Tower -->
    <line x1="245" y1="85" x2="245" y2="40" stroke="#ffaa00" stroke-width="2.5"/>
    <polygon points="240,40 250,40 245,30" fill="#ffaa00"/>
    <line x1="235" y1="85" x2="255" y2="85" stroke="#ffaa00" stroke-width="1.5"/>
    <!-- Telemetry -->
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#ffaa00" stroke-width="1" opacity="0.35"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#ffaa00" letter-spacing="2">ASTEROID // CAMPBELL ROCK</text>
  </svg>`,

  romulus_station: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Renaissance Station Romulus & Remus 2024">
    <defs>
      <linearGradient id="rom-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#1c080a"/>
        <stop offset="55%" stop-color="#0d111a"/>
        <stop offset="100%" stop-color="#05070b"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#rom-bg)"/>
    <!-- Ringed Planet LV-410 (Jackson's Star) Through Viewport -->
    <circle cx="245" cy="52" r="26" fill="#9a3412" opacity="0.7"/>
    <ellipse cx="245" cy="52" rx="48" ry="10" fill="none" stroke="#fb923c" stroke-width="2.5" opacity="0.65"/>
    <!-- Octagonal Zero-G Cryo Corridor Bulkheads -->
    <polygon points="30,15 290,15 310,45 310,135 290,165 30,165 10,135 10,45" fill="none" stroke="#334155" stroke-width="3"/>
    <polygon points="65,38 255,38 270,60 270,120 255,142 65,142 50,120 50,60" fill="none" stroke="#475569" stroke-width="2"/>
    <!-- Floating Zero-G Acid Globules (Neon Green) -->
    <circle cx="115" cy="88" r="8" fill="#84cc16" opacity="0.85"/>
    <circle cx="135" cy="76" r="5" fill="#bef264" opacity="0.9"/>
    <circle cx="168" cy="96" r="10" fill="#65a30d" opacity="0.8"/>
    <circle cx="195" cy="82" r="6" fill="#a3e635" opacity="0.85"/>
    <!-- Red Emergency Strobe & Cryo-Pod Glow -->
    <circle cx="160" cy="38" r="4" fill="#ef4444"/>
    <polygon points="160,38 95,142 225,142" fill="#ef4444" opacity="0.08"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#ef4444" stroke-width="1" opacity="0.4"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#f87171" letter-spacing="2">RENAISSANCE // ROMULUS ZERO-G 2024</text>
  </svg>`,

  stargazer_facility: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Project Stargazer Facility 2018">
    <defs>
      <linearGradient id="sg-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#07162c"/>
        <stop offset="60%" stop-color="#0c2233"/>
        <stop offset="100%" stop-color="#040b12"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#sg-bg)"/>
    <!-- Crashed Fugitive Ark Ship Silhouette & Energy Shield Dome -->
    <polygon points="165,145 215,72 285,95 295,145" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>
    <path d="M145 145 A75 65 0 0 1 305 145" fill="none" stroke="#00e5ff" stroke-width="2" stroke-dasharray="6 3" opacity="0.8"/>
    <!-- Stargazer Bunker & Sniper Roof Perch -->
    <rect x="25" y="85" width="95" height="60" fill="#0f172a" stroke="#475569" stroke-width="1.5"/>
    <rect x="42" y="102" width="24" height="32" fill="#00e5ff" opacity="0.25"/>
    <rect x="78" y="102" width="24" height="32" fill="#00e5ff" opacity="0.25"/>
    <!-- Searchlight & Predator Killer Pod Glow -->
    <circle cx="230" cy="122" r="9" fill="#38bdf8" opacity="0.85"/>
    <path d="M0 145 L320 145 L320 180 L0 180 Z" fill="#030712"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#38bdf8" stroke-width="1" opacity="0.35"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#38bdf8" letter-spacing="2">PROJECT STARGAZER // LAB & ARK 2018</text>
  </svg>`,

  prey_comanche_territory: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Great Plains Comanche Territory 1719">
    <defs>
      <linearGradient id="prey-sky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#3b1d0e"/>
        <stop offset="55%" stop-color="#6b3410"/>
        <stop offset="100%" stop-color="#141e12"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#prey-sky)"/>
    <!-- Amber Dawn Sun & Feral Ship Decloaking in Clouds -->
    <circle cx="160" cy="68" r="28" fill="#f59e0b" opacity="0.45"/>
    <polygon points="135,38 160,28 185,38 160,44" fill="#1c1917" stroke="#fbbf24" stroke-width="1" opacity="0.85"/>
    <!-- Great Plains Rocky Ridge & Tall Pines -->
    <polygon points="0,145 55,95 115,135 185,105 255,130 320,90 320,180 0,180" fill="#1b2416"/>
    <polygon points="42,75 28,135 56,135" fill="#0f190c"/>
    <polygon points="272,68 256,135 288,135" fill="#0f190c"/>
    <!-- Comanche Tipi & Sacred Buffalo Cairn + Orange Sariska Flowers -->
    <polygon points="105,145 120,108 135,145" fill="#d6ccc2" stroke="#78350f" stroke-width="1.2"/>
    <circle cx="180" cy="154" r="3" fill="#fb923c"/>
    <circle cx="192" cy="158" r="2.5" fill="#f97316"/>
    <circle cx="204" cy="153" r="3" fill="#fb923c"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#f59e0b" stroke-width="1" opacity="0.4"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fbbf24" letter-spacing="2">COMANCHE PLAINS // PREY 1719</text>
  </svg>`,

  killer_of_killers_arena: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Killer of Killers Gladiator Arena 2025">
    <defs>
      <linearGradient id="kok-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#27091c"/>
        <stop offset="55%" stop-color="#130b24"/>
        <stop offset="100%" stop-color="#07040e"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#kok-bg)"/>
    <!-- Three Cryo-Stasis Gladiator Pods on Central Dais (850 / 1620 / 1943) -->
    <rect x="112" y="62" width="22" height="62" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5"/>
    <rect x="149" y="54" width="22" height="70" rx="4" fill="#0f172a" stroke="#f43f5e" stroke-width="1.8"/>
    <rect x="186" y="62" width="22" height="62" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5"/>
    <!-- Viking Drakkar Prow Left & Crashed P-40 Warhawk Wing Right -->
    <path d="M28 145 Q42 95 68 82 Q54 110 52 145 Z" fill="#451a03" stroke="#f59e0b" stroke-width="1.2"/>
    <polygon points="245,145 292,102 302,114 268,145" fill="#334155" stroke="#94a3b8" stroke-width="1.2"/>
    <!-- Arena Floor & Energy Pillars -->
    <polygon points="65,124 255,124 285,158 35,158" fill="#1e1b4b" stroke="#a855f7" stroke-width="1.5"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#c084fc" stroke-width="1" opacity="0.4"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#e879f9" letter-spacing="2">ARENA // KILLER OF KILLERS 2025</text>
  </svg>`,

  lv223_engineer_structures: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="LV-223 Engineer Ampule Temple Prometheus">
    <defs>
      <linearGradient id="lv223-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#0b1720"/>
        <stop offset="55%" stop-color="#14232d"/>
        <stop offset="100%" stop-color="#050b0e"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#lv223-bg)"/>
    <!-- Dome Vault Ribs -->
    <path d="M10 175 Q160 15 310 175" fill="none" stroke="#2c3e4c" stroke-width="6"/>
    <path d="M40 175 Q160 40 280 175" fill="none" stroke="#1e2d38" stroke-width="4"/>
    <!-- Colossal Stone Engineer Head Monolith -->
    <ellipse cx="160" cy="96" rx="28" ry="38" fill="#4b5d67" stroke="#7c93a1" stroke-width="1.5"/>
    <line x1="146" y1="88" x2="155" y2="88" stroke="#18242b" stroke-width="3"/>
    <line x1="165" y1="88" x2="174" y2="88" stroke="#18242b" stroke-width="3"/>
    <line x1="160" y1="86" x2="160" y2="106" stroke="#32414a" stroke-width="2.5"/>
    <line x1="150" y1="116" x2="170" y2="116" stroke="#243139" stroke-width="2"/>
    <!-- Rows of Black Pathogen Ampule Urns -->
    <g fill="#11181f" stroke="#38bdf8" stroke-width="0.8">
      <rect x="64" y="136" width="10" height="22" rx="3"/><rect x="82" y="136" width="10" height="22" rx="3"/>
      <rect x="100" y="136" width="10" height="22" rx="3"/><rect x="210" y="136" width="10" height="22" rx="3"/>
      <rect x="228" y="136" width="10" height="22" rx="3"/><rect x="246" y="136" width="10" height="22" rx="3"/>
    </g>
    <ellipse cx="160" cy="158" rx="75" ry="6" fill="#0ea5e9" opacity="0.22"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#38bdf8" stroke-width="1" opacity="0.35"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#7dd3fc" letter-spacing="2">LV-223 // ENGINEER AMPULE TEMPLE</text>
  </svg>`,

  fiorina_161_foundry: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Fiorina Fury 161 Lead Foundry Alien 3">
    <defs>
      <linearGradient id="f161-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#2a1106"/>
        <stop offset="55%" stop-color="#1a0b05"/>
        <stop offset="100%" stop-color="#090301"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#f161-bg)"/>
    <!-- Industrial Catwalks & Piston Mold -->
    <rect x="0" y="54" width="320" height="8" fill="#29170e" stroke="#78350f"/>
    <rect x="135" y="18" width="50" height="58" fill="#3b1d0e" stroke="#f97316" stroke-width="1.5"/>
    <!-- Molten Lead Stream 1200°C -->
    <rect x="152" y="76" width="16" height="76" fill="#fb923c"/>
    <rect x="156" y="76" width="8" height="76" fill="#fef08a"/>
    <!-- Glowing Lead Basin & Sparks -->
    <polygon points="45,150 275,150 305,176 15,176" fill="#c2410c" stroke="#fdba74" stroke-width="1.5"/>
    <ellipse cx="160" cy="154" rx="46" ry="8" fill="#fde047" opacity="0.85"/>
    <circle cx="122" cy="118" r="2" fill="#fde047"/><circle cx="196" cy="110" r="2.5" fill="#fb923c"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#f97316" stroke-width="1" opacity="0.4"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fdba74" letter-spacing="2">FURY 161 // MOLTEN LEAD FOUNDRY</text>
  </svg>`,

  nostromo_refinery: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="USCSS Nostromo Towing Refinery 2122">
    <defs>
      <linearGradient id="nos-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#05080f"/>
        <stop offset="60%" stop-color="#111827"/>
        <stop offset="100%" stop-color="#06090e"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#nos-bg)"/>
    <!-- Cathedral Mile-High Ore Refinery Towers -->
    <polygon points="58,125 70,32 84,125" fill="#1f2937" stroke="#475569"/>
    <polygon points="118,125 135,20 152,125" fill="#1f2937" stroke="#64748b"/>
    <polygon points="172,125 188,24 204,125" fill="#1f2937" stroke="#64748b"/>
    <polygon points="234,125 248,38 262,125" fill="#1f2937" stroke="#475569"/>
    <rect x="38" y="122" width="244" height="24" rx="3" fill="#0f172a" stroke="#64748b" stroke-width="1.5"/>
    <!-- MU-TH-UR 6000 Amber Telemetry Lights -->
    <circle cx="96" cy="134" r="2.5" fill="#f59e0b"/><circle cx="160" cy="134" r="3" fill="#fbbf24"/><circle cx="224" cy="134" r="2.5" fill="#f59e0b"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#f59e0b" stroke-width="1" opacity="0.35"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fcd34d" letter-spacing="2">USCSS NOSTROMO // ORE REFINERY 2122</text>
  </svg>`,

  usm_auriga_labs: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="USM Auriga Cloning Laboratories">
    <defs>
      <linearGradient id="aur-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#061c1a"/>
        <stop offset="55%" stop-color="#0b2926"/>
        <stop offset="100%" stop-color="#03100f"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#aur-bg)"/>
    <!-- Ripley 1-7 Amber Bio-Stasis Cylinders -->
    <g stroke="#2dd4bf" stroke-width="1.4">
      <rect x="44" y="48" width="36" height="86" rx="8" fill="#134e4a" opacity="0.85"/>
      <rect x="98" y="44" width="38" height="90" rx="8" fill="#78350f" opacity="0.8"/>
      <rect x="184" y="44" width="38" height="90" rx="8" fill="#78350f" opacity="0.8"/>
      <rect x="240" y="48" width="36" height="86" rx="8" fill="#134e4a" opacity="0.85"/>
    </g>
    <!-- Central Surgical Observation Pod & Submerged Deck Waterline -->
    <circle cx="160" cy="88" r="20" fill="#0f766e" stroke="#5eead4" stroke-width="1.5"/>
    <path d="M0 148 Q80 140 160 148 T320 146 L320 180 L0 180 Z" fill="#0d9488" opacity="0.35"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#2dd4bf" stroke-width="1" opacity="0.38"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#5eead4" letter-spacing="2">USM AURIGA // CLONING DECK 1-8</text>
  </svg>`,

  sevastopol_station: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Sevastopol Station KG-348 Alien Isolation">
    <defs>
      <linearGradient id="sev-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#050b09"/>
        <stop offset="55%" stop-color="#0e221b"/>
        <stop offset="100%" stop-color="#040806"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#sev-bg)"/>
    <!-- Gas Giant KG-348 Horizon Bands -->
    <circle cx="242" cy="110" r="68" fill="#14532d" opacity="0.45"/>
    <path d="M178 96 Q242 82 306 98" stroke="#4ade80" stroke-width="2" fill="none" opacity="0.35"/>
    <!-- Sevastopol Triple Habitation Towers -->
    <rect x="78" y="42" width="22" height="104" fill="#1e293b" stroke="#64748b"/>
    <rect x="128" y="26" width="28" height="122" fill="#1e293b" stroke="#94a3b8"/>
    <rect x="184" y="46" width="22" height="100" fill="#1e293b" stroke="#64748b"/>
    <rect x="56" y="92" width="172" height="14" fill="#0f172a" stroke="#94a3b8"/>
    <!-- Working Joe Seegson Amber Eyes Indicator -->
    <circle cx="136" cy="56" r="2.8" fill="#fb923c"/><circle cx="148" cy="56" r="2.8" fill="#fb923c"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#fb923c" stroke-width="1" opacity="0.4"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fdba74" letter-spacing="2">SEVASTOPOL // SEEGSON APOLLO CORE</text>
  </svg>`,

  paradise_covenant: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Planet 4 Paradise Alien Covenant">
    <defs>
      <linearGradient id="par-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#1e2923"/>
        <stop offset="55%" stop-color="#2c3829"/>
        <stop offset="100%" stop-color="#0d130d"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#par-bg)"/>
    <!-- Mountain Peaks & Engineer Citadel Ring -->
    <polygon points="0,138 68,68 130,138" fill="#18221c"/>
    <polygon points="185,138 255,58 320,138" fill="#18221c"/>
    <path d="M118 138 L128 86 L192 86 L202 138 Z" fill="#334139" stroke="#94a3b8" stroke-width="1.2"/>
    <!-- Golden Wheat Field & Black Neomorph Spore Motes -->
    <path d="M0 138 L320 138 L320 180 L0 180 Z" fill="#3f3218"/>
    <g stroke="#eab308" stroke-width="1.4" opacity="0.7">
      <line x1="36" y1="168" x2="40" y2="144"/><line x1="52" y1="170" x2="55" y2="146"/>
      <line x1="252" y1="168" x2="256" y2="145"/><line x1="270" y1="170" x2="272" y2="146"/>
    </g>
    <circle cx="145" cy="118" r="2.2" fill="#e2e8f0" opacity="0.7"/><circle cx="162" cy="110" r="1.8" fill="#cbd5e1" opacity="0.8"/><circle cx="176" cy="122" r="2" fill="#e2e8f0" opacity="0.7"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#a3e635" stroke-width="1" opacity="0.35"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#d9f99d" letter-spacing="2">PLANET 4 // PARADISE SPORE VALLEY</text>
  </svg>`,

  gunnison_town: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Gunnison Colorado Blackout Hospital AVPR">
    <defs>
      <linearGradient id="gt-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#070d17"/>
        <stop offset="60%" stop-color="#111827"/>
        <stop offset="100%" stop-color="#030712"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#gt-bg)"/>
    <!-- Gunnison County Hospital & Helipad H -->
    <rect x="92" y="58" width="136" height="88" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>
    <rect x="148" y="68" width="24" height="8" fill="#dc2626"/>
    <rect x="156" y="60" width="8" height="24" fill="#dc2626"/>
    <!-- Powerline Poles in Blackout Rain -->
    <line x1="36" y1="74" x2="36" y2="152" stroke="#475569" stroke-width="3"/>
    <line x1="284" y1="74" x2="284" y2="152" stroke="#475569" stroke-width="3"/>
    <path d="M36 82 Q160 104 284 82" stroke="#64748b" stroke-width="1.2" fill="none"/>
    <!-- Sewer Grate Acid Vapor -->
    <ellipse cx="160" cy="160" rx="26" ry="5" fill="#22c55e" opacity="0.55"/>
    <line x1="70" y1="0" x2="50" y2="180" stroke="#38bdf8" stroke-width="0.8" opacity="0.3"/>
    <line x1="230" y1="0" x2="210" y2="180" stroke="#38bdf8" stroke-width="0.8" opacity="0.3"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#60a5fa" stroke-width="1" opacity="0.35"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#93c5fd" letter-spacing="2">GUNNISON // HOSPITAL BLACKOUT ZONE</text>
  </svg>`,

  prodigy_city_maginot: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Prodigy City USCSS Maginot Crash Earth 2120">
    <defs>
      <linearGradient id="pcm-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#0b132b"/>
        <stop offset="55%" stop-color="#1c2541"/>
        <stop offset="100%" stop-color="#070a14"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#pcm-bg)"/>
    <!-- Prodigy Corporate Arcology Skyscrapers -->
    <rect x="28" y="38" width="42" height="114" fill="#0f172a" stroke="#38bdf8" stroke-width="1"/>
    <rect x="82" y="24" width="48" height="128" fill="#111827" stroke="#22d3ee" stroke-width="1.2"/>
    <rect x="236" y="44" width="46" height="108" fill="#0f172a" stroke="#38bdf8" stroke-width="1"/>
    <!-- Crashed USCSS Maginot Deep-Space Science Hull -->
    <polygon points="118,152 214,82 246,112 186,154" fill="#334155" stroke="#f97316" stroke-width="1.6"/>
    <ellipse cx="168" cy="148" rx="38" ry="8" fill="#ef4444" opacity="0.5"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#22d3ee" stroke-width="1" opacity="0.4"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#67e8f9" letter-spacing="2">EARTH 2120 // PRODIGY &amp; USCSS MAGINOT</text>
  </svg>`,

  yautja_clan_ship: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Yautja Clan Mother Ship Trophy Hall">
    <defs>
      <linearGradient id="ycs-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#231407"/>
        <stop offset="55%" stop-color="#160c04"/>
        <stop offset="100%" stop-color="#080402"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#ycs-bg)"/>
    <!-- Bronze Yautja Hull Rib Arches -->
    <path d="M18 174 Q64 26 160 26 Q256 26 302 174" fill="none" stroke="#b45309" stroke-width="7"/>
    <path d="M46 174 Q84 48 160 48 Q236 48 274 174" fill="none" stroke="#78350f" stroke-width="5"/>
    <!-- Sacred Trophy Wall of Xenomorph & Giant Skulls -->
    <rect x="104" y="66" width="112" height="68" rx="4" fill="#1c1108" stroke="#d97706" stroke-width="1.5"/>
    <circle cx="130" cy="92" r="8" fill="#e7e5e4"/><circle cx="160" cy="90" r="11" fill="#f5f5f4"/><circle cx="190" cy="92" r="8" fill="#e7e5e4"/>
    <!-- Holographic Star Projection Table -->
    <ellipse cx="160" cy="152" rx="44" ry="10" fill="#0284c7" opacity="0.45" stroke="#38bdf8" stroke-width="1.5"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#f59e0b" stroke-width="1" opacity="0.4"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fbbf24" letter-spacing="2">MOTHERSHIP // CLAN TROPHY SANCTUM</text>
  </svg>`,

  lv426_derelict: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="LV-426 Space Jockey Derelict Egg Chamber 1979">
    <defs>
      <linearGradient id="der-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#071321"/>
        <stop offset="55%" stop-color="#0d1f33"/>
        <stop offset="100%" stop-color="#030811"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#der-bg)"/>
    <!-- Fossilized Space Jockey Dais & Telescopic Mast -->
    <ellipse cx="160" cy="112" rx="58" ry="14" fill="#1e293b" stroke="#475569" stroke-width="1.5"/>
    <path d="M138 108 Q168 62 216 48 L222 56 Q178 72 152 110 Z" fill="#64748b" stroke="#94a3b8" stroke-width="1.2"/>
    <circle cx="148" cy="88" r="10" fill="#cbd5e1"/>
    <!-- Blue Laser Containment Sheet Over Ovomorph Clutch -->
    <line x1="16" y1="138" x2="304" y2="138" stroke="#38bdf8" stroke-width="2.5" opacity="0.85"/>
    <rect x="16" y="136" width="288" height="8" fill="#0ea5e9" opacity="0.25"/>
    <g fill="#1e293b" stroke="#38bdf8" stroke-width="0.9">
      <ellipse cx="78" cy="158" rx="8" ry="11"/><ellipse cx="114" cy="160" rx="8" ry="11"/>
      <ellipse cx="160" cy="158" rx="9" ry="12"/><ellipse cx="206" cy="160" rx="8" ry="11"/><ellipse cx="242" cy="158" rx="8" ry="11"/>
    </g>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#38bdf8" stroke-width="1" opacity="0.4"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#7dd3fc" letter-spacing="2">LV-426 // SPACE JOCKEY DERELICT 1979</text>
  </svg>`,

  yautja_prime_arena: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Yautja Prime Sacred Coliseum">
    <defs>
      <linearGradient id="yp-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#3b0d0c"/>
        <stop offset="55%" stop-color="#5c1d0c"/>
        <stop offset="100%" stop-color="#140604"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#yp-bg)"/>
    <!-- Binary Suns of Yautja Prime -->
    <circle cx="226" cy="52" r="24" fill="#f97316" opacity="0.72"/>
    <circle cx="266" cy="66" r="11" fill="#fde047" opacity="0.8"/>
    <!-- Obsidian Coliseum Tiers & Sacred Flame Braziers -->
    <polygon points="24,154 58,92 262,92 296,154" fill="#1c1917" stroke="#d97706" stroke-width="1.6"/>
    <polygon points="68,154 92,112 228,112 252,154" fill="#292524" stroke="#f59e0b" stroke-width="1.2"/>
    <polygon points="84,86 92,68 100,86" fill="#fb923c"/><polygon points="220,86 228,68 236,86" fill="#fb923c"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#f59e0b" stroke-width="1" opacity="0.45"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fcd34d" letter-spacing="2">YAUTJA PRIME // GRAND RITE COLISEUM</text>
  </svg>`,

  ryushi_desert_outpost: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Ryushi Prosperity Wells Desert Outpost 1989">
    <defs>
      <linearGradient id="ryu-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#451a03"/>
        <stop offset="55%" stop-color="#7c2d12"/>
        <stop offset="100%" stop-color="#1c0a03"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#ryu-bg)"/>
    <!-- Red Sandstone Mesas & Twin Moons -->
    <circle cx="78" cy="48" r="14" fill="#fed7aa" opacity="0.65"/>
    <circle cx="106" cy="40" r="7" fill="#fdba74" opacity="0.55"/>
    <polygon points="0,142 36,94 94,94 122,142" fill="#431407"/>
    <polygon points="198,142 226,86 286,86 320,142" fill="#431407"/>
    <!-- Prosperity Wells Ranch Dome & Perimeter Pylons -->
    <path d="M118 142 A42 28 0 0 1 202 142 Z" fill="#292524" stroke="#fb923c" stroke-width="1.5"/>
    <line x1="72" y1="124" x2="72" y2="152" stroke="#fdba74" stroke-width="2"/>
    <line x1="248" y1="124" x2="248" y2="152" stroke="#fdba74" stroke-width="2"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#fb923c" stroke-width="1" opacity="0.4"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fed7aa" letter-spacing="2">RYUSHI // PROSPERITY WELLS OUTPOST</text>
  </svg>`,

  bg386_freya_prospect: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="BG-386 Freya Prospect Jungle & Pyramid 2010">
    <defs>
      <linearGradient id="bg386-sky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#0c261d"/>
        <stop offset="55%" stop-color="#133a2c"/>
        <stop offset="100%" stop-color="#05120d"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#bg386-sky)"/>
    <!-- Ancient Yautja Jungle Pyramid Behind Weyland-Yutani Refinery Tower -->
    <polygon points="160,44 92,146 228,146" fill="#1b2e26" stroke="#34d399" stroke-width="1.2"/>
    <rect x="232" y="60" width="32" height="86" fill="#1e293b" stroke="#eab308" stroke-width="1.4"/>
    <line x1="248" y1="60" x2="248" y2="36" stroke="#eab308" stroke-width="2"/>
    <circle cx="248" cy="36" r="3" fill="#ef4444"/>
    <!-- Jungle Swamp Canopy Foreground -->
    <path d="M0 146 Q90 138 160 148 T320 144 L320 180 L0 180 Z" fill="#04100b"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#10b981" stroke-width="1" opacity="0.4"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#6ee7b7" letter-spacing="2">BG-386 // FREYA&apos;S PROSPECT &amp; PYRAMID</text>
  </svg>`,

  bouvetoya_whaling_station: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Bouvetoya Whaling Station & Laser Bore AVP 2004">
    <defs>
      <linearGradient id="bws-sky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#0f2336"/>
        <stop offset="55%" stop-color="#1e3a52"/>
        <stop offset="100%" stop-color="#0b1622"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#bws-sky)"/>
    <!-- Antarctic Glacier Ridge & Abandoned Whaling Sheds -->
    <polygon points="0,144 48,88 112,126 184,96 262,130 320,84 320,180 0,180" fill="#1e293b"/>
    <polygon points="44,142 44,108 74,94 104,108 104,142" fill="#3b2f28" stroke="#94a3b8" stroke-width="1.2"/>
    <!-- 30-Degree Orbital Thermal Laser Ice-Bore Beam & Glowing Rim -->
    <line x1="252" y1="0" x2="188" y2="146" stroke="#38bdf8" stroke-width="4" opacity="0.72"/>
    <ellipse cx="188" cy="146" rx="22" ry="6" fill="#0284c7" stroke="#bae6fd" stroke-width="1.5"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#7dd3fc" stroke-width="1" opacity="0.4"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#bae6fd" letter-spacing="2">BOUVETØYA // WHALING STATION &amp; BORE</text>
  </svg>`,

  la_slaughterhouse_subway: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="LA Meatpacking Slaughterhouse & Subway 1997">
    <defs>
      <linearGradient id="lass-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#07171d"/>
        <stop offset="55%" stop-color="#102a33"/>
        <stop offset="100%" stop-color="#050c10"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#lass-bg)"/>
    <!-- Overhead Slaughterhouse Rail & Suspended Carcasses in Cryo Fog -->
    <line x1="18" y1="46" x2="176" y2="46" stroke="#64748b" stroke-width="3"/>
    <rect x="44" y="48" width="14" height="52" rx="6" fill="#4c1d24" stroke="#94a3b8" stroke-width="0.9"/>
    <rect x="86" y="48" width="14" height="56" rx="6" fill="#4c1d24" stroke="#94a3b8" stroke-width="0.9"/>
    <rect x="128" y="48" width="14" height="50" rx="6" fill="#4c1d24" stroke="#94a3b8" stroke-width="0.9"/>
    <!-- Derailed LA Metro Car Right & Cryo Nitrogen Mist -->
    <rect x="196" y="86" width="98" height="54" rx="6" fill="#334155" stroke="#cbd5e1" stroke-width="1.4"/>
    <line x1="196" y1="112" x2="294" y2="112" stroke="#ef4444" stroke-width="4"/>
    <ellipse cx="110" cy="148" rx="95" ry="14" fill="#38bdf8" opacity="0.22"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#22d3ee" stroke-width="1" opacity="0.4"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#67e8f9" letter-spacing="2">LOS ANGELES // ABATTOIR &amp; METRO 1997</text>
  </svg>`,

  genna_badlands: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Genna Deathworld Predator Badlands 2025">
    <defs>
      <linearGradient id="gen-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#311026"/>
        <stop offset="55%" stop-color="#581c3c"/>
        <stop offset="100%" stop-color="#170711"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#gen-bg)"/>
    <!-- Eclipse Horizon & Giant Razor-Flora Thorns of Genna -->
    <circle cx="236" cy="56" r="24" fill="#1f0918" stroke="#fb7185" stroke-width="2.5"/>
    <polygon points="56,150 76,54 96,150" fill="#2e1527" stroke="#f43f5e" stroke-width="1.2"/>
    <polygon points="88,150 112,72 128,150" fill="#2e1527" stroke="#fb7185" stroke-width="1"/>
    <polygon points="188,150 214,64 234,150" fill="#2e1527" stroke="#f43f5e" stroke-width="1.2"/>
    <circle cx="76" cy="86" r="5" fill="#fb7185"/><circle cx="214" cy="92" r="5" fill="#fb7185"/>
    <path d="M0 148 Q110 138 220 150 T320 146 L320 180 L0 180 Z" fill="#13060d"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#f43f5e" stroke-width="1" opacity="0.42"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fda4af" letter-spacing="2">GENNA // DEATHWORLD BADLANDS 2025</text>
  </svg>`,

  kok_viking_fjord: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Scandinavian Viking Fjord 841 Killer of Killers">
    <defs>
      <linearGradient id="kvf-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#071e2e"/>
        <stop offset="55%" stop-color="#12384f"/>
        <stop offset="100%" stop-color="#061119"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#kvf-bg)"/>
    <!-- Boreal Aurora Ribbon & Fjord Cliffs -->
    <path d="M16 48 Q96 22 178 46 T304 34" fill="none" stroke="#34d399" stroke-width="4" opacity="0.45"/>
    <polygon points="0,146 62,74 128,146" fill="#1e293b"/>
    <polygon points="204,146 268,68 320,146" fill="#1e293b"/>
    <!-- Beached Viking Drakkar Dragon Prow & Crimson Shields -->
    <path d="M98 144 Q148 152 198 134 L214 96 Q198 118 178 132 Z" fill="#451a03" stroke="#d97706" stroke-width="1.3"/>
    <circle cx="128" cy="140" r="6" fill="#991b1b" stroke="#fde68a"/><circle cx="148" cy="139" r="6" fill="#991b1b" stroke="#fde68a"/><circle cx="168" cy="136" r="6" fill="#991b1b" stroke="#fde68a"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#34d399" stroke-width="1" opacity="0.4"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#6ee7b7" letter-spacing="2">FJORD 841 // SHIELD-WALL &amp; DRAKKAR</text>
  </svg>`,

  kok_feudal_japan: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Feudal Japan 1609 Castle & Torii Killer of Killers">
    <defs>
      <linearGradient id="kfj-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#0f0c24"/>
        <stop offset="55%" stop-color="#1f1b3d"/>
        <stop offset="100%" stop-color="#090714"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#kfj-bg)"/>
    <!-- Full Moon, Sengoku Tenshu Keep & Vermilion Torii Gate -->
    <circle cx="238" cy="54" r="24" fill="#fef08a" opacity="0.32"/>
    <polygon points="74,98 134,98 124,84 84,84" fill="#1e293b" stroke="#94a3b8"/>
    <polygon points="62,126 146,126 134,110 74,110" fill="#1e293b" stroke="#94a3b8"/>
    <rect x="78" y="126" width="52" height="24" fill="#334155"/>
    <!-- Vermilion Torii Foreground -->
    <rect x="196" y="78" width="66" height="6" fill="#dc2626"/>
    <rect x="204" y="90" width="50" height="4" fill="#b91c1c"/>
    <rect x="208" y="84" width="6" height="66" fill="#dc2626"/><rect x="244" y="84" width="6" height="66" fill="#dc2626"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#ef4444" stroke-width="1" opacity="0.42"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fca5a5" letter-spacing="2">SENGOKU 1609 // NIGHT CASTLE &amp; TORII</text>
  </svg>`,

  new_way_city_neonopolis: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="New Way City Neonopolis Concrete Jungle 2005">
    <defs>
      <linearGradient id="nwc-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#190826"/>
        <stop offset="55%" stop-color="#2e1042"/>
        <stop offset="100%" stop-color="#090410"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#nwc-bg)"/>
    <!-- Borgia Industries Cyber-Gothic Spire & Neonopolis Monorail -->
    <rect x="44" y="54" width="36" height="98" fill="#0f172a" stroke="#22d3ee" stroke-width="1.2"/>
    <polygon points="134,152 146,28 160,18 174,28 186,152" fill="#111827" stroke="#e879f9" stroke-width="1.5"/>
    <rect x="236" y="48" width="40" height="104" fill="#0f172a" stroke="#22d3ee" stroke-width="1.2"/>
    <line x1="0" y1="118" x2="320" y2="118" stroke="#22d3ee" stroke-width="2.5" opacity="0.8"/>
    <circle cx="160" cy="64" r="9" fill="none" stroke="#22d3ee" stroke-width="2"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#e879f9" stroke-width="1" opacity="0.45"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#f0abfc" letter-spacing="2">NEONOPOLIS 2030 // BORGIA MOTHER CORE</text>
  </svg>`,

  kok_pacific_airfield: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Pacific Airfield 1942 Killer of Killers">
    <defs>
      <linearGradient id="kpa-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#1b3a4a"/>
        <stop offset="58%" stop-color="#6e5a44"/>
        <stop offset="100%" stop-color="#221d16"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#kpa-bg)"/>
    <!-- Flak Smoke Puffs & Coral Runway -->
    <circle cx="84" cy="48" r="10" fill="#1e293b" opacity="0.55"/><circle cx="228" cy="42" r="13" fill="#1e293b" opacity="0.5"/>
    <polygon points="96,172 142,108 178,108 224,172" fill="#8c7f6a" opacity="0.75"/>
    <!-- Quonset Hangar & Downed Warhawk Wing -->
    <path d="M26 146 A34 26 0 0 1 94 146 Z" fill="#4b5548" stroke="#94a3b8" stroke-width="1.2"/>
    <polygon points="204,142 276,118 284,128 216,150" fill="#3b4a36" stroke="#f97316" stroke-width="1.3"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#fb923c" stroke-width="1" opacity="0.45"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fdba74" letter-spacing="2">PACIFIC 1942 // CORAL DISPERSAL STRIP</text>
  </svg>`,

  lord_sarcophagus_temple: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Sarcophagus of Lord BG-386 AVP 2010">
    <defs>
      <linearGradient id="lst-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#120c1c"/>
        <stop offset="55%" stop-color="#261c38"/>
        <stop offset="100%" stop-color="#08060d"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#lst-bg)"/>
    <!-- Stepped Tomb Plinth & Sarcophagus of Lord -->
    <polygon points="56,156 88,118 232,118 264,156" fill="#1e1b26" stroke="#6d597a" stroke-width="1.3"/>
    <rect x="112" y="96" width="96" height="22" rx="2" fill="#9a7b4f" stroke="#c4b5fd" stroke-width="1.4"/>
    <!-- Twin Violet Ritual Braziers -->
    <rect x="64" y="94" width="14" height="32" fill="#292524"/><polygon points="64,94 71,72 78,94" fill="#a78bfa"/>
    <rect x="242" y="94" width="14" height="32" fill="#292524"/><polygon points="242,94 249,72 256,94" fill="#a78bfa"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#a78bfa" stroke-width="1" opacity="0.45"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#ddd6fe" letter-spacing="2">BG-386 // SARCOPHAGUS OF LORD</text>
  </svg>`,

  gunnison_sewers_treatment: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Gunnison Sewers Treatment Plant AVP Requiem">
    <defs>
      <linearGradient id="gst-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#071510"/>
        <stop offset="55%" stop-color="#122b24"/>
        <stop offset="100%" stop-color="#040b09"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#gst-bg)"/>
    <!-- Concrete Storm Arch & Flooded Solvent Channel -->
    <path d="M52 146 A108 86 0 0 1 268 146" fill="none" stroke="#3f4d48" stroke-width="14"/>
    <rect x="24" y="142" width="272" height="24" fill="#083344" opacity="0.8"/>
    <ellipse cx="160" cy="152" rx="68" ry="6" fill="#22d3ee" opacity="0.65"/>
    <line x1="120" y1="68" x2="120" y2="142" stroke="#475569" stroke-width="3"/>
    <line x1="200" y1="68" x2="200" y2="142" stroke="#475569" stroke-width="3"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#2dd4bf" stroke-width="1" opacity="0.42"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#5eead4" letter-spacing="2">GUNNISON 2007 // STORM SEWER SLUICE</text>
  </svg>`,

  caparis_vii_outpost: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Caparis VII Mining Outpost Three World War">
    <defs>
      <linearGradient id="cvo-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#192219"/>
        <stop offset="55%" stop-color="#2c3a2c"/>
        <stop offset="100%" stop-color="#0d120d"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#cvo-bg)"/>
    <!-- Ore Gantry Crane, Floodlight Mast & USCM Barricades -->
    <rect x="52" y="54" width="12" height="96" fill="#364038"/><rect x="156" y="54" width="12" height="96" fill="#364038"/>
    <rect x="44" y="48" width="136" height="12" fill="#b45309" stroke="#f59e0b" stroke-width="1"/>
    <polygon points="96,60 128,60 118,92 106,92" fill="#475569"/>
    <line x1="248" y1="42" x2="248" y2="150" stroke="#64748b" stroke-width="4"/>
    <polygon points="248,46 184,148 236,148" fill="#d9f99d" opacity="0.2"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#84cc16" stroke-width="1" opacity="0.45"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#bef264" letter-spacing="2">CAPARIS VII // THREE WORLD WAR OUTPOST</text>
  </svg>`,

  camp_golgotha_jaguar: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Camp Golgotha AvP Jaguar 1994">
    <defs>
      <linearGradient id="cgj-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#0b1816"/>
        <stop offset="55%" stop-color="#1a312d"/>
        <stop offset="100%" stop-color="#050b0a"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#cgj-bg)"/>
    <!-- Security Deck Corridor & Keycard Airlock -->
    <polygon points="36,154 106,86 214,86 284,154" fill="#132220" stroke="#334155" stroke-width="1.4"/>
    <rect x="118" y="64" width="84" height="72" rx="3" fill="#263532" stroke="#22fa92" stroke-width="1.5"/>
    <line x1="160" y1="64" x2="160" y2="136" stroke="#0f172a" stroke-width="3"/>
    <circle cx="218" cy="100" r="6" fill="#22fa92"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#22fa92" stroke-width="1" opacity="0.45"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#6ee7b7" letter-spacing="2">CAMP GOLGOTHA // AVP JAGUAR 1994</text>
  </svg>`,

  new_shanghai_snes: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="New Shanghai 2422 AvP SNES 1993">
    <defs>
      <linearGradient id="nss-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#1a0924"/>
        <stop offset="55%" stop-color="#3a194d"/>
        <stop offset="100%" stop-color="#0b0410"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#nss-bg)"/>
    <!-- 2422 Neon Skyline & Elevated Highway -->
    <rect x="26" y="48" width="44" height="108" fill="#1f142b" stroke="#f43f8e" stroke-width="1.2"/>
    <rect x="92" y="34" width="54" height="122" fill="#281838" stroke="#38bdf8" stroke-width="1.2"/>
    <rect x="218" y="44" width="66" height="112" fill="#1f142b" stroke="#f43f8e" stroke-width="1.2"/>
    <rect x="16" y="132" width="288" height="14" fill="#312e81" stroke="#38bdf8" stroke-width="1.3"/>
    <rect x="104" y="54" width="30" height="16" fill="#f43f8e" opacity="0.85"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#f43f8e" stroke-width="1" opacity="0.45"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#f9a8d4" letter-spacing="2">NEW SHANGHAI 2422 // AVP SNES 1993</text>
  </svg>`,

  prosperity_wells_ryushi: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Prosperity Wells Ryushi AVP Omnibus">
    <defs>
      <linearGradient id="pwr-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#362211"/>
        <stop offset="55%" stop-color="#875c32"/>
        <stop offset="100%" stop-color="#241509"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#pwr-bg)"/>
    <!-- Chigusa Drilling Derrick & Fortified Frontier Corral -->
    <path d="M0 144 Q120 124 220 138 T320 132 L320 180 L0 180 Z" fill="#4a2e16"/>
    <polygon points="88,148 112,48 136,148" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
    <line x1="96" y1="116" x2="128" y2="116" stroke="#f59e0b" stroke-width="2"/>
    <rect x="184" y="106" width="84" height="40" rx="2" fill="#5c4632" stroke="#fbbf24" stroke-width="1.3"/>
    <circle cx="112" cy="46" r="5" fill="#fde68a"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#f59e0b" stroke-width="1" opacity="0.45"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fde68a" letter-spacing="2">RYUSHI // PROSPERITY WELLS CORRAL</text>
  </svg>`,

  lv363_rift_jungle: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="LV-363 Rift War Jungle">
    <defs>
      <linearGradient id="lv3-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#0b1f16"/>
        <stop offset="55%" stop-color="#1a3d2d"/>
        <stop offset="100%" stop-color="#050e0a"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#lv3-bg)"/>
    <!-- Fractured Rift Monolith & Jungle Canopy -->
    <polygon points="136,154 148,54 176,58 188,154" fill="#1d2e25" stroke="#4be3a8" stroke-width="1.5"/>
    <line x1="162" y1="68" x2="162" y2="144" stroke="#4be3a8" stroke-width="2.6"/>
    <circle cx="66" cy="118" r="34" fill="#123022" opacity="0.85"/>
    <circle cx="258" cy="112" r="38" fill="#123022" opacity="0.85"/>
    <polygon points="244,146 254,116 264,146" fill="#34d399" opacity="0.75"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#4be3a8" stroke-width="1" opacity="0.45"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#a7f3d0" letter-spacing="2">LV-363 // RIFT WAR MONOLITH JUNGLE</text>
  </svg>`,

  phg_overgrowth_jungle: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Overgrowth Jungle Ruins Hunting Grounds">
    <defs>
      <linearGradient id="ovg-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#14291b"/><stop offset="55%" stop-color="#2e4f34"/><stop offset="100%" stop-color="#0b170e"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#ovg-bg)"/>
    <polygon points="44,154 78,96 154,96 188,154" fill="#3b4838" stroke="#67d798" stroke-width="1.2"/>
    <rect x="92" y="76" width="48" height="22" fill="#4b5a47"/>
    <line x1="248" y1="38" x2="248" y2="152" stroke="#94a3b8" stroke-width="3"/>
    <circle cx="248" cy="36" r="5" fill="#4ade80"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#67d798" stroke-width="1" opacity="0.45"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#a7f3d0" letter-spacing="2">OVERGROWTH // PHG JUNGLE RUINS</text>
  </svg>`,

  phg_backwater_swamp: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Backwater Nocturnal Swamp Hunting Grounds">
    <defs>
      <linearGradient id="bkw-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#0b1c1f"/><stop offset="55%" stop-color="#1c383d"/><stop offset="100%" stop-color="#050e10"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#bkw-bg)"/>
    <!-- Stilt Shack & Glowing Bayou Mist -->
    <rect x="68" y="86" width="84" height="36" fill="#4a3b2c" stroke="#2dd4bf" stroke-width="1.2"/>
    <line x1="78" y1="122" x2="78" y2="156" stroke="#4a3b2c" stroke-width="4"/>
    <line x1="142" y1="122" x2="142" y2="156" stroke="#4a3b2c" stroke-width="4"/>
    <rect x="16" y="144" width="288" height="24" fill="#0f2f34" opacity="0.85"/>
    <circle cx="110" cy="104" r="6" fill="#2dd4bf"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#2dd4bf" stroke-width="1" opacity="0.45"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#5eead4" letter-spacing="2">BACKWATER // PHG STILT MARSHLAND</text>
  </svg>`,

  phg_excavation_mines: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Excavation Quarry Mines Hunting Grounds">
    <defs>
      <linearGradient id="exc-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#2b1c12"/><stop offset="55%" stop-color="#704e31"/><stop offset="100%" stop-color="#1c120b"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#exc-bg)"/>
    <!-- Stepped Quarry Terraces & Headframe Wheel -->
    <polygon points="16,154 64,126 142,126 190,154" fill="#5c4430" stroke="#ea9a2c" stroke-width="1.2"/>
    <rect x="206" y="72" width="42" height="82" fill="#3f434a" stroke="#f59e0b" stroke-width="1.3"/>
    <circle cx="227" cy="60" r="14" fill="none" stroke="#fbbf24" stroke-width="2.5"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#f59e0b" stroke-width="1" opacity="0.45"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fde68a" letter-spacing="2">EXCAVATION // PHG QUARRY SHAFTS</text>
  </svg>`,

  bloodshed_arena_underground: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Bloodshed Clandestine Underground Arena">
    <defs>
      <linearGradient id="bld-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#240b12"/><stop offset="55%" stop-color="#4d1824"/><stop offset="100%" stop-color="#0d0306"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#bld-bg)"/>
    <!-- Steel Pit Cage & Crimson Floodlights -->
    <polygon points="48,40 120,152 20,152" fill="#e8203c" opacity="0.2"/>
    <polygon points="272,40 300,152 200,152" fill="#e8203c" opacity="0.2"/>
    <rect x="82" y="74" width="156" height="78" fill="none" stroke="#9ca3af" stroke-width="2" stroke-dasharray="6 4"/>
    <polygon points="146,152 160,112 174,152" fill="#e8203c"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#e8203c" stroke-width="1" opacity="0.5"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fda4af" letter-spacing="2">BLOODSHED // CLANDESTINE IRON PIT</text>
  </svg>`,

  phg_airstrip_jungle: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Airstrip Jungle Runway Hunting Grounds">
    <defs>
      <linearGradient id="air-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#192b23"/><stop offset="55%" stop-color="#3c5446"/><stop offset="100%" stop-color="#0d1712"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#air-bg)"/>
    <polygon points="84,170 134,110 186,110 236,170" fill="#475569" opacity="0.78"/>
    <rect x="34" y="64" width="44" height="86" fill="#374151" stroke="#f5a623" stroke-width="1.3"/>
    <rect x="28" y="50" width="56" height="18" fill="#0f172a" stroke="#fbbf24" stroke-width="1.2"/>
    <circle cx="56" cy="42" r="4" fill="#f5a623"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#f5a623" stroke-width="1" opacity="0.45"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fde68a" letter-spacing="2">AIRSTRIP // PHG CARTEL RUNWAY</text>
  </svg>`,

  phg_headquarters_compound: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Headquarters Fortified Compound Hunting Grounds">
    <defs>
      <linearGradient id="hq-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#15202b"/><stop offset="55%" stop-color="#2e4052"/><stop offset="100%" stop-color="#0a1016"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#hq-bg)"/>
    <rect x="46" y="88" width="136" height="66" fill="#334155" stroke="#38bdf8" stroke-width="1.3"/>
    <line x1="114" y1="54" x2="114" y2="88" stroke="#94a3b8" stroke-width="3"/>
    <polygon points="100,56 128,46 122,64" fill="#cbd5e1"/>
    <ellipse cx="242" cy="142" rx="42" ry="12" fill="none" stroke="#38bdf8" stroke-width="2"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#38bdf8" stroke-width="1" opacity="0.45"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#7dd3fc" letter-spacing="2">HEADQUARTERS // PHG BASTION</text>
  </svg>`,

  phg_derailed_trainyard: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Derailed Freight Ravine Hunting Grounds">
    <defs>
      <linearGradient id="drl-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#20241b"/><stop offset="55%" stop-color="#484737"/><stop offset="100%" stop-color="#11130e"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#drl-bg)"/>
    <!-- Tilted Freight Car & Red Signal -->
    <polygon points="48,140 176,112 184,144 56,164" fill="#5c3a28" stroke="#ef4444" stroke-width="1.4"/>
    <line x1="242" y1="48" x2="242" y2="156" stroke="#64748b" stroke-width="4"/>
    <circle cx="242" cy="60" r="6" fill="#ef4444"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#ef4444" stroke-width="1" opacity="0.45"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fca5a5" letter-spacing="2">DERAILED // PHG FREIGHT GORGE</text>
  </svg>`,

  alpha_centauri_3_colony: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Alpha Centauri 3 Colony AvP 1993">
    <defs>
      <linearGradient id="ac3-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#150f26"/><stop offset="55%" stop-color="#302252"/><stop offset="100%" stop-color="#080612"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#ac3-bg)"/>
    <!-- Colonial Bio-Dome & Violet Fusion Core -->
    <path d="M52 148 A58 50 0 0 1 168 148 Z" fill="#3b2c63" stroke="#a78bfa" stroke-width="1.6"/>
    <rect x="218" y="68" width="34" height="82" fill="#231a3d" stroke="#c4b5fd" stroke-width="1.4"/>
    <ellipse cx="235" cy="108" rx="22" ry="6" fill="none" stroke="#a78bfa" stroke-width="2"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#a78bfa" stroke-width="1" opacity="0.48"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#ddd6fe" letter-spacing="2">ALPHA CENTAURI 3 // LAST OF HIS CLAN</text>
  </svg>`,

  wakanda_crossover_hunt: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Wakanda Crossover Hunting Grounds">
    <defs>
      <linearGradient id="wkd-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#1c1230"/><stop offset="55%" stop-color="#452b69"/><stop offset="100%" stop-color="#0d0817"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#wkd-bg)"/>
    <!-- Kinetic Vibranium Obelisks & Twilight Ridge -->
    <polygon points="62,156 76,56 98,56 112,156" fill="#261f38" stroke="#c29238" stroke-width="1.4"/>
    <line x1="87" y1="64" x2="87" y2="148" stroke="#b084fa" stroke-width="2.4"/>
    <polygon points="212,156 228,68 248,68 264,156" fill="#261f38" stroke="#c29238" stroke-width="1.4"/>
    <circle cx="238" cy="52" r="9" fill="#b084fa" opacity="0.8"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#b084fa" stroke-width="1" opacity="0.48"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#e9d5ff" letter-spacing="2">WAKANDA // CROSSOVER VIBRANIUM HUNT</text>
  </svg>`,

  human_sphere_rage_war: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Human Sphere Orbital Front Rage War">
    <defs>
      <linearGradient id="hsr-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#091324"/><stop offset="55%" stop-color="#1b304d"/><stop offset="100%" stop-color="#040912"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#hsr-bg)"/>
    <!-- Orbital Airlock Ring & Tactical Sphere Core -->
    <rect x="44" y="62" width="112" height="90" fill="#243347" stroke="#55d4ff" stroke-width="1.3"/>
    <circle cx="100" cy="107" r="24" fill="#0b1629" stroke="#55d4ff" stroke-width="2.4"/>
    <circle cx="236" cy="96" r="22" fill="#0e2942" stroke="#55d4ff" stroke-width="1.8"/>
    <ellipse cx="236" cy="96" rx="34" ry="8" fill="none" stroke="#7dd3fc" stroke-width="1.2"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#55d4ff" stroke-width="1" opacity="0.48"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#bae6fd" letter-spacing="2">HUMAN SPHERE // RAGE WAR ORBITAL</text>
  </svg>`,

  new_way_city_1930: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="New Way City 1930 Prohibition Docks">
    <defs>
      <linearGradient id="nwc30-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#161419"/><stop offset="55%" stop-color="#3b3340"/><stop offset="100%" stop-color="#0b090d"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#nwc30-bg)"/>
    <rect x="34" y="64" width="110" height="90" fill="#2a2228" stroke="#e4b048" stroke-width="1.2"/>
    <rect x="190" y="78" width="94" height="76" fill="#201d24" stroke="#9ca3af" stroke-width="1.1"/>
    <circle cx="164" cy="70" r="9" fill="#f5b942" opacity="0.85"/>
    <line x1="164" y1="79" x2="164" y2="154" stroke="#64748b" stroke-width="2.2"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#e4b048" stroke-width="1" opacity="0.48"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fde68a" letter-spacing="2">NEW WAY CITY 1930 // PROHIBITION DOCKS</text>
  </svg>`,

  cod_ghosts_mayan_ruins: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Mayan Jungle Ruins Crossover">
    <defs>
      <linearGradient id="myr-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#1a3019"/><stop offset="55%" stop-color="#416645"/><stop offset="100%" stop-color="#0d1a0d"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#myr-bg)"/>
    <polygon points="74,154 96,118 224,118 246,154" fill="#5c5b4b" stroke="#4de898" stroke-width="1.2"/>
    <polygon points="106,118 124,84 196,84 214,118" fill="#4f4f40" stroke="#4de898" stroke-width="1.2"/>
    <rect x="136" y="62" width="48" height="22" fill="#3b4d37" stroke="#86efac" stroke-width="1.2"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#4de898" stroke-width="1" opacity="0.48"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#bbf7d0" letter-spacing="2">MAYAN RUINS // JUNGLE TEMPLE</text>
  </svg>`,

  midnight_colony_world: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Forever Midnight Colony World">
    <defs>
      <linearGradient id="mdn-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#080c1f"/><stop offset="55%" stop-color="#1c2954"/><stop offset="100%" stop-color="#040712"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#mdn-bg)"/>
    <polygon points="18,154 78,76 138,154" fill="#181f38" stroke="#60a5fa" stroke-width="1.2"/>
    <rect x="214" y="54" width="16" height="100" fill="#1e293b" stroke="#60a5fa" stroke-width="1.3"/>
    <circle cx="222" cy="52" r="11" fill="#60a5fa" opacity="0.72"/>
    <circle cx="96" cy="46" r="2.2" fill="#dbeafe"/>
    <circle cx="156" cy="36" r="1.8" fill="#dbeafe"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#60a5fa" stroke-width="1" opacity="0.48"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#bfdbfe" letter-spacing="2">MIDNIGHT // FOREVER TWILIGHT COLONY</text>
  </svg>`,

  felicity_mining_outpost: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Felicity Mining Outpost Flesh and Blood">
    <defs>
      <linearGradient id="flc-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#291a12"/><stop offset="55%" stop-color="#7a4c32"/><stop offset="100%" stop-color="#170e09"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#flc-bg)"/>
    <polygon points="56,154 74,58 104,58 122,154" fill="#6b3f28" stroke="#f2b534" stroke-width="1.3"/>
    <rect x="192" y="76" width="54" height="78" rx="6" fill="#4f3222" stroke="#f2b534" stroke-width="1.4"/>
    <line x1="192" y1="96" x2="246" y2="96" stroke="#f2b534" stroke-width="3"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#f2b534" stroke-width="1" opacity="0.48"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fde68a" letter-spacing="2">FELICITY // FRONTIER MINING DERRICKS</text>
  </svg>`,

  stealthy_stronghold_island: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Stealthy Stronghold Jungle Enclosure">
    <defs>
      <linearGradient id="sth-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#123326"/><stop offset="55%" stop-color="#386652"/><stop offset="100%" stop-color="#091a12"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#sth-bg)"/>
    <rect x="26" y="88" width="268" height="66" fill="#3a443c" stroke="#34e498" stroke-width="1.2"/>
    <polygon points="88,154 104,78 134,88 124,154" fill="#232c30" stroke="#34e498" stroke-width="1.4"/>
    <circle cx="110" cy="84" r="7" fill="#34e498"/>
    <rect x="218" y="56" width="34" height="98" fill="#4b534c" stroke="#86efac" stroke-width="1.2"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#34e498" stroke-width="1" opacity="0.48"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#a7f3d0" letter-spacing="2">STEALTHY STRONGHOLD // WALLED JUNGLE</text>
  </svg>`,

  marvel_invasion_citadel: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Invasion Citadel Predator King">
    <defs>
      <linearGradient id="ivc-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#260c2e"/><stop offset="55%" stop-color="#5d2266"/><stop offset="100%" stop-color="#110516"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#ivc-bg)"/>
    <polygon points="48,154 68,52 96,52 116,154" fill="#2a1f3d" stroke="#d9a226" stroke-width="1.5"/>
    <line x1="82" y1="60" x2="82" y2="148" stroke="#c084fc" stroke-width="3"/>
    <polygon points="204,154 224,52 252,52 272,154" fill="#2a1f3d" stroke="#d9a226" stroke-width="1.5"/>
    <line x1="238" y1="60" x2="238" y2="148" stroke="#c084fc" stroke-width="3"/>
    <polygon points="140,154 160,82 180,154" fill="#d9a226" opacity="0.85"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#c084fc" stroke-width="1" opacity="0.5"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#f3e8ff" letter-spacing="2">INVASION CITADEL // PREDATOR KING</text>
  </svg>`,

  avp_jaguar_colony_decks: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Camp Golgotha Lower Decks Jaguar 1994">
    <defs>
      <linearGradient id="jgd-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#041712"/><stop offset="55%" stop-color="#0b3629"/><stop offset="100%" stop-color="#020a08"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#jgd-bg)"/>
    <rect x="34" y="42" width="66" height="114" fill="#132c24" stroke="#34d399" stroke-width="1.4"/>
    <rect x="220" y="42" width="66" height="114" fill="#132c24" stroke="#34d399" stroke-width="1.4"/>
    <line x1="112" y1="68" x2="208" y2="68" stroke="#34d399" stroke-width="2" stroke-dasharray="8 4"/>
    <polygon points="134,156 160,92 186,156" fill="#0f3d2e" stroke="#6ee7b7" stroke-width="1.5"/>
    <circle cx="160" cy="84" r="7" fill="#34d399"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#34d399" stroke-width="1" opacity="0.5"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#a7f3d0" letter-spacing="2">CAMP GOLGOTHA // LOWER DECKS 1994</text>
  </svg>`,

  last_hunt_frozen_citadel: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Frozen Citadel The Last Hunt">
    <defs>
      <linearGradient id="lhc-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#0e1b30"/><stop offset="55%" stop-color="#223a5e"/><stop offset="100%" stop-color="#070d18"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#lhc-bg)"/>
    <polygon points="24,158 76,56 118,158" fill="#1e3452" stroke="#93c5fd" stroke-width="1.4"/>
    <polygon points="202,158 244,50 296,158" fill="#1e3452" stroke="#93c5fd" stroke-width="1.4"/>
    <polygon points="134,158 160,64 186,158" fill="#2c1624" stroke="#f43f5e" stroke-width="1.6"/>
    <circle cx="160" cy="60" r="6" fill="#f43f5e"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#f43f5e" stroke-width="1" opacity="0.52"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fecdd3" letter-spacing="2">THE LAST HUNT // FROZEN CITADEL</text>
  </svg>`,

  capcom_san_drad_city: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="San Drad Streets Capcom Arcade 1994">
    <defs>
      <linearGradient id="sdr-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#1c122e"/><stop offset="55%" stop-color="#3c2263"/><stop offset="100%" stop-color="#0d0816"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#sdr-bg)"/>
    <rect x="26" y="44" width="54" height="114" fill="#1e1930" stroke="#c084fc" stroke-width="1.4"/>
    <rect x="240" y="36" width="56" height="122" fill="#1e1930" stroke="#c084fc" stroke-width="1.4"/>
    <line x1="88" y1="86" x2="232" y2="86" stroke="#c084fc" stroke-width="2.4"/>
    <polygon points="122,158 160,104 198,158" fill="#2d1947" stroke="#e9d5ff" stroke-width="1.4"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#c084fc" stroke-width="1" opacity="0.54"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#e9d5ff" letter-spacing="2">SAN DRAD // CAPCOM ARCADE 1994</text>
  </svg>`,

  lava_planet_caldera: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Lava Planet Volcanic Caldera">
    <defs>
      <linearGradient id="lvc-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#3b1208"/><stop offset="55%" stop-color="#8c2d12"/><stop offset="100%" stop-color="#170602"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#lvc-bg)"/>
    <polygon points="18,160 82,58 134,160" fill="#1f110f" stroke="#f97316" stroke-width="1.5"/>
    <polygon points="186,160 238,52 302,160" fill="#1f110f" stroke="#f97316" stroke-width="1.5"/>
    <path d="M90 160 Q160 124 230 160" stroke="#fb923c" stroke-width="4" fill="none"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#f97316" stroke-width="1" opacity="0.54"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fed7aa" letter-spacing="2">LAVA PLANET // VOLCANIC CALDERA</text>
  </svg>`,

  capcom_air_base_hangar: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Air Base Hangar Capcom Arcade 1994">
    <defs>
      <linearGradient id="cph-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#162436"/><stop offset="55%" stop-color="#2c4460"/><stop offset="100%" stop-color="#0b121c"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#cph-bg)"/>
    <rect x="28" y="42" width="264" height="116" fill="#1b2a3c" stroke="#f59e0b" stroke-width="1.4"/>
    <line x1="90" y1="42" x2="90" y2="158" stroke="#94a3b8" stroke-width="2"/>
    <line x1="230" y1="42" x2="230" y2="158" stroke="#94a3b8" stroke-width="2"/>
    <polygon points="124,158 160,96 196,158" fill="#3b2a1a" stroke="#f59e0b" stroke-width="1.6"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#f59e0b" stroke-width="1" opacity="0.52"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fde68a" letter-spacing="2">AIR BASE HANGAR // CHRYSALIS 1994</text>
  </svg>`,

  hish_prime_hunting_rift: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Hish-Qu-Ten Hunting Rift">
    <defs>
      <linearGradient id="hsh-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#2b1620"/><stop offset="55%" stop-color="#6e283b"/><stop offset="100%" stop-color="#14090e"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#hsh-bg)"/>
    <polygon points="36,158 64,46 92,158" fill="#2c1721" stroke="#f43f5e" stroke-width="1.5"/>
    <polygon points="228,158 256,46 284,158" fill="#2c1721" stroke="#f43f5e" stroke-width="1.5"/>
    <circle cx="160" cy="74" r="18" fill="#f43f5e" opacity="0.45"/>
    <rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#f43f5e" stroke-width="1" opacity="0.54"/>
    <text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fecdd3" letter-spacing="2">HISH-QU-TEN // HUNTING RIFT</text>
  </svg>`,

  borgia_tower_penthouse: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Borgia Tower Penthouse Concrete Jungle">
    <defs><linearGradient id="brg-bg" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#180f29"/><stop offset="55%" stop-color="#322254"/><stop offset="100%" stop-color="#0b0814"/></linearGradient></defs>
    <rect width="320" height="180" fill="url(#brg-bg)"/><rect x="30" y="34" width="60" height="124" fill="#1a1e30" stroke="#38bdf8" stroke-width="1.4"/><rect x="230" y="34" width="60" height="124" fill="#1a1e30" stroke="#38bdf8" stroke-width="1.4"/><polygon points="130,158 160,64 190,158" fill="#242942" stroke="#38bdf8" stroke-width="1.6"/><rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#38bdf8" stroke-width="1" opacity="0.54"/><text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#bae6fd" letter-spacing="2">BORGIA TOWER // PENTHOUSE</text>
  </svg>`,

  capcom_power_plant: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="San Drad Power Plant Capcom 1994">
    <defs><linearGradient id="cpp-bg" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#0f261e"/><stop offset="55%" stop-color="#1f4f3c"/><stop offset="100%" stop-color="#07120e"/></linearGradient></defs>
    <rect width="320" height="180" fill="url(#cpp-bg)"/><circle cx="90" cy="108" r="32" fill="#162920" stroke="#4ade80" stroke-width="1.6"/><circle cx="230" cy="108" r="32" fill="#162920" stroke="#4ade80" stroke-width="1.6"/><line x1="90" y1="108" x2="230" y2="108" stroke="#4ade80" stroke-width="2.5"/><rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#4ade80" stroke-width="1" opacity="0.54"/><text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#bbf7d0" letter-spacing="2">POWER PLANT // ARACHNOID 1994</text>
  </svg>`,

  lv742_vydrach_wastes: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="LV-742 Vydrach Wastes Extinction">
    <defs><linearGradient id="vyd-bg" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#331c0d"/><stop offset="55%" stop-color="#804724"/><stop offset="100%" stop-color="#180d06"/></linearGradient></defs>
    <rect width="320" height="180" fill="url(#vyd-bg)"/><polygon points="18,158 76,66 132,158" fill="#3d2718" stroke="#f97316" stroke-width="1.5"/><polygon points="188,158 244,58 302,158" fill="#3d2718" stroke="#f97316" stroke-width="1.5"/><rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#f97316" stroke-width="1" opacity="0.54"/><text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fed7aa" letter-spacing="2">LV-742 // VY’DRACH WASTES</text>
  </svg>`,

  widow_clan_dreadnought: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Widow Clan Dreadnought Rage War">
    <defs><linearGradient id="wdw-bg" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#1e0b1a"/><stop offset="55%" stop-color="#521d38"/><stop offset="100%" stop-color="#0d050c"/></linearGradient></defs>
    <rect width="320" height="180" fill="url(#wdw-bg)"/><polygon points="40,158 68,52 106,52 124,158" fill="#261321" stroke="#f43f5e" stroke-width="1.5"/><polygon points="196,158 214,52 252,52 280,158" fill="#261321" stroke="#f43f5e" stroke-width="1.5"/><circle cx="160" cy="94" r="22" fill="none" stroke="#fb7185" stroke-width="2"/><rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#f43f5e" stroke-width="1" opacity="0.54"/><text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fecdd3" letter-spacing="2">WIDOW CLAN // DREADNOUGHT</text>
  </svg>`,

  lv1201_primal_ruins: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="LV-1201 Primal Ruins AVP2">
    <defs><linearGradient id="lv12-bg" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#0d261a"/><stop offset="55%" stop-color="#1e4d34"/><stop offset="100%" stop-color="#06120c"/></linearGradient></defs>
    <rect width="320" height="180" fill="url(#lv12-bg)"/><polygon points="118,158 142,64 178,64 202,158" fill="#182e24" stroke="#84cc16" stroke-width="1.5"/><circle cx="160" cy="96" r="14" fill="none" stroke="#bef264" stroke-width="1.8"/><polygon points="24,158 58,86 92,158" fill="#102418"/><polygon points="228,158 262,80 296,158" fill="#102418"/><rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#84cc16" stroke-width="1" opacity="0.56"/><text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#d9f99d" letter-spacing="2">LV-1201 // PRIMAL RUINS</text>
  </svg>`,

  new_way_south_point_docks: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="New Way City South Point Docks">
    <defs><linearGradient id="nwsp-bg" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#13162b"/><stop offset="55%" stop-color="#2c355c"/><stop offset="100%" stop-color="#090b14"/></linearGradient></defs>
    <rect width="320" height="180" fill="url(#nwsp-bg)"/><rect x="26" y="64" width="54" height="94" fill="#1a1f36" stroke="#38bdf8" stroke-width="1.3"/><rect x="236" y="54" width="58" height="104" fill="#1a1f36" stroke="#f472b6" stroke-width="1.3"/><line x1="80" y1="74" x2="184" y2="74" stroke="#38bdf8" stroke-width="2.2"/><line x1="184" y1="74" x2="184" y2="132" stroke="#f472b6" stroke-width="1.5"/><rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#38bdf8" stroke-width="1" opacity="0.56"/><text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#bae6fd" letter-spacing="2">NEW WAY // SOUTH POINT DOCKS</text>
  </svg>`,

  avp_snes_waterfall_hive: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="AVP SNES Waterfall Hive">
    <defs><linearGradient id="snwf-bg" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#0b241c"/><stop offset="55%" stop-color="#17523f"/><stop offset="100%" stop-color="#05120d"/></linearGradient></defs>
    <rect width="320" height="180" fill="url(#snwf-bg)"/><rect x="132" y="34" width="56" height="126" fill="#0d9488" opacity="0.45"/><line x1="146" y1="34" x2="146" y2="160" stroke="#5eead4" stroke-width="2" stroke-dasharray="6,4"/><line x1="174" y1="34" x2="174" y2="160" stroke="#5eead4" stroke-width="2" stroke-dasharray="6,4"/><polygon points="18,160 112,56 132,160" fill="#0f2920" stroke="#22c55e" stroke-width="1.3"/><polygon points="302,160 208,56 188,160" fill="#0f2920" stroke="#22c55e" stroke-width="1.3"/><rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#22c55e" stroke-width="1" opacity="0.56"/><text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#bbf7d0" letter-spacing="2">SNES 1993 // WATERFALL HIVE</text>
  </svg>`,

  evolution_berserker_arena: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="AVP Evolution Berserker Arena">
    <defs><linearGradient id="evba-bg" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#2b0f0e"/><stop offset="55%" stop-color="#6b1d1b"/><stop offset="100%" stop-color="#120606"/></linearGradient></defs>
    <rect width="320" height="180" fill="url(#evba-bg)"/><ellipse cx="160" cy="128" rx="112" ry="26" fill="none" stroke="#f97316" stroke-width="2"/><polygon points="62,136 74,48 92,48 100,136" fill="#2e1414" stroke="#ef4444" stroke-width="1.4"/><polygon points="220,136 228,48 246,48 258,136" fill="#2e1414" stroke="#ef4444" stroke-width="1.4"/><rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#ef4444" stroke-width="1" opacity="0.56"/><text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fecaca" letter-spacing="2">EVOLUTION // SUPER CLAN PIT</text>
  </svg>`,

  gunnison_hospital_cemetery: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Gunnison Hospital and Cemetery AVPR">
    <defs><linearGradient id="gnhc-bg" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#0b1721"/><stop offset="55%" stop-color="#1c3547"/><stop offset="100%" stop-color="#050b10"/></linearGradient></defs>
    <rect width="320" height="180" fill="url(#gnhc-bg)"/><rect x="196" y="54" width="96" height="104" fill="#152430" stroke="#60a5fa" stroke-width="1.4"/><line x1="244" y1="68" x2="244" y2="92" stroke="#f43f5e" stroke-width="3"/><line x1="232" y1="80" x2="256" y2="80" stroke="#f43f5e" stroke-width="3"/><rect x="38" y="106" width="22" height="50" rx="10" fill="#1e293b" stroke="#94a3b8" stroke-width="1.2"/><rect x="82" y="114" width="20" height="42" rx="9" fill="#1e293b" stroke="#94a3b8" stroke-width="1.2"/><rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#60a5fa" stroke-width="1" opacity="0.56"/><text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#bfdbfe" letter-spacing="2">GUNNISON // HOSPITAL &amp; CEMETERY</text>
  </svg>`,

  badlands_kalisk_gorge: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="biome-miniature-svg" role="img" aria-label="Genna Kalisk Gorge Badlands 2025">
    <defs><linearGradient id="bdkg-bg" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#36130b"/><stop offset="55%" stop-color="#8a3319"/><stop offset="100%" stop-color="#1a0804"/></linearGradient></defs>
    <rect width="320" height="180" fill="url(#bdkg-bg)"/><polygon points="14,160 88,46 136,160" fill="#3a1910" stroke="#fb923c" stroke-width="1.5"/><polygon points="306,160 232,42 184,160" fill="#3a1910" stroke="#fb923c" stroke-width="1.5"/><ellipse cx="160" cy="144" rx="44" ry="12" fill="#f97316" opacity="0.35"/><rect x="8" y="8" width="304" height="164" rx="4" fill="none" stroke="#fb923c" stroke-width="1" opacity="0.58"/><text x="16" y="24" font-family="'Orbitron', sans-serif" font-size="8" fill="#fed7aa" letter-spacing="2">GENNA // KALISK GORGE</text>
  </svg>`
};

BIOME_MINIATURE_ILLUSTRATIONS.val_verde_jungle = BIOME_MINIATURE_ILLUSTRATIONS.val_verde_1987;
BIOME_MINIATURE_ILLUSTRATIONS.la_rooftops = BIOME_MINIATURE_ILLUSTRATIONS.los_angeles_1997;
BIOME_MINIATURE_ILLUSTRATIONS.game_preserve_planet = BIOME_MINIATURE_ILLUSTRATIONS.game_preserve_2010;
BIOME_MINIATURE_ILLUSTRATIONS.charon_rogue_base = BIOME_MINIATURE_ILLUSTRATIONS.charon_hive_core;
BIOME_MINIATURE_ILLUSTRATIONS.hadleys_hope_colony = BIOME_MINIATURE_ILLUSTRATIONS.lv426_colony;
BIOME_MINIATURE_ILLUSTRATIONS.gateway_station_labs = BIOME_MINIATURE_ILLUSTRATIONS.gateway_station;

/* =========================================================================
   3. DEDICATED TACTICAL ICONS (SQUARE 64x64 DIÉGÉTIQUES)
   ========================================================================= */

export const DEDICATED_TACTICAL_ICONS = {
  /* --- ARMES PRINCIPALES --- */
  wristblades: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Wristblades">
    <defs>
      <linearGradient id="ico-wb" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="50%" stop-color="#90a4ae"/>
        <stop offset="100%" stop-color="#37474f"/>
      </linearGradient>
    </defs>
    <!-- Gauntlet Base -->
    <rect x="8" y="38" width="48" height="18" rx="3" fill="#212529" stroke="#495057" stroke-width="1.5"/>
    <rect x="14" y="42" width="10" height="10" fill="#ff3333" opacity="0.8"/>
    <!-- Dual Extended Serrated Blades -->
    <polygon points="22,38 22,8 26,14 26,38" fill="url(#ico-wb)" stroke="#b0bec5" stroke-width="0.8"/>
    <polygon points="38,38 38,8 42,14 42,38" fill="url(#ico-wb)" stroke="#b0bec5" stroke-width="0.8"/>
    <!-- Targeting Laser Line -->
    <line x1="32" y1="44" x2="32" y2="4" stroke="#ff0000" stroke-width="1.5" stroke-dasharray="2 2"/>
    <circle cx="32" cy="4" r="1.5" fill="#ff0000"/>
  </svg>`,

  combistick: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Combistick">
    <!-- Telescoping Shaft -->
    <line x1="10" y1="54" x2="54" y2="10" stroke="#78909c" stroke-width="3"/>
    <line x1="26" y1="38" x2="38" y2="26" stroke="#cfd8dc" stroke-width="5"/>
    <!-- Double Spearheads -->
    <polygon points="54,10 60,4 50,14" fill="#00e5ff" stroke="#ffffff" stroke-width="0.8"/>
    <polygon points="10,54 4,60 14,50" fill="#00e5ff" stroke="#ffffff" stroke-width="0.8"/>
    <!-- Energy Spark at Tips -->
    <circle cx="58" cy="6" r="2.5" fill="#00e5ff"/>
    <circle cx="6" cy="58" r="2.5" fill="#00e5ff"/>
  </svg>`,

  katana: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Katana">
    <!-- Curved Blade -->
    <path d="M14 52 Q32 30 52 10" stroke="#ffffff" stroke-width="2.5" fill="none"/>
    <path d="M16 54 Q34 32 54 12" stroke="#b0bec5" stroke-width="1" fill="none"/>
    <!-- Tsuba & Tsuka Handle -->
    <line x1="12" y1="50" x2="16" y2="54" stroke="#ffd700" stroke-width="3"/>
    <line x1="6" y1="58" x2="13" y2="51" stroke="#b71c1c" stroke-width="4"/>
    <!-- Red Slash Glow Arc -->
    <path d="M22 42 Q40 22 58 6" stroke="#ff1a1a" stroke-width="1" stroke-dasharray="3 2" fill="none" opacity="0.7"/>
  </svg>`,

  alpha_sickle: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Alpha Sickle">
    <!-- Bone Handle -->
    <line x1="16" y1="52" x2="26" y2="34" stroke="#8d7f71" stroke-width="4.5"/>
    <!-- Curved Primitive Bone Blade -->
    <path d="M24 36 Q38 12 54 18 Q44 34 26 36 Z" fill="#f5ebe0" stroke="#a89f91" stroke-width="1.2"/>
    <!-- Serrated Teeth -->
    <polygon points="36,22 40,26 36,26" fill="#6b6357"/>
    <polygon points="44,22 48,26 44,26" fill="#6b6357"/>
  </svg>`,

  viking_axe: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Viking Axe">
    <!-- Wooden Shaft -->
    <line x1="14" y1="54" x2="44" y2="14" stroke="#6d4c41" stroke-width="4"/>
    <!-- Twin-Bearded Heavy Axe Head -->
    <path d="M38 20 Q56 8 58 24 Q48 24 40 26 Z" fill="#b0bec5" stroke="#37474f" stroke-width="1"/>
    <path d="M34 26 Q24 38 18 24 Q30 20 36 22 Z" fill="#90a4ae" stroke="#37474f" stroke-width="1"/>
    <circle cx="39" cy="21" r="2" fill="#00e5ff"/>
  </svg>`,

  broadsword: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Ceremonial Broadsword">
    <!-- Heavy Blade -->
    <polygon points="32,6 38,18 36,44 28,44 26,18" fill="#cfd8dc" stroke="#546e7a" stroke-width="1.2"/>
    <line x1="32" y1="12" x2="32" y2="42" stroke="#37474f" stroke-width="1.5"/>
    <!-- Crossguard & Pommel -->
    <rect x="20" y="44" width="24" height="4" rx="1" fill="#78909c" stroke="#37474f"/>
    <rect x="30" y="48" width="4" height="10" fill="#455a64"/>
    <circle cx="32" cy="59" r="2.5" fill="#ffd700"/>
  </svg>`,

  tri_maul: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Tri-Maul">
    <!-- Shaft -->
    <line x1="32" y1="60" x2="32" y2="22" stroke="#546e7a" stroke-width="3"/>
    <!-- Triangular Triple-Bladed Head -->
    <polygon points="32,8 46,24 18,24" fill="#90a4ae" stroke="#37474f" stroke-width="1.5"/>
    <polygon points="32,14 40,22 24,22" fill="#00e5ff" opacity="0.8"/>
  </svg>`,

  super_cleaver: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Super Cleaver">
    <!-- Heavy Cleaver Blade -->
    <path d="M12 48 L18 20 L52 14 L46 44 Z" fill="#b0bec5" stroke="#37474f" stroke-width="1.5"/>
    <path d="M22 22 L48 18" stroke="#ff3333" stroke-width="1.5"/>
    <!-- Handle -->
    <rect x="8" y="46" width="10" height="12" rx="2" fill="#212529" stroke="#495057"/>
  </svg>`,

  naru_axe: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Naru Flint Tomahawk">
    <!-- Antler / Bone Haft -->
    <line x1="16" y1="54" x2="42" y2="18" stroke="#b08968" stroke-width="4"/>
    <!-- Chipped Flint Axe Head with Sinew Wrap -->
    <polygon points="40,16 56,12 50,28 36,24" fill="#5c5552" stroke="#3d3735" stroke-width="1.2"/>
    <!-- Cord Bindings -->
    <line x1="37" y1="18" x2="43" y2="24" stroke="#d4a373" stroke-width="2"/>
    <line x1="43" y1="18" x2="37" y2="24" stroke="#d4a373" stroke-width="2"/>
  </svg>`,

  /* --- ARMES SECONDAIRES --- */
  smart_disc: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Smart-Disc">
    <!-- Circular Disc Outer Ring -->
    <circle cx="32" cy="32" r="24" fill="#212529" stroke="#78909c" stroke-width="2"/>
    <!-- Extended Perimeter Razor Blades -->
    <path d="M32 8 Q44 14 56 32 Q44 50 32 56 Q20 50 8 32 Q20 14 32 8 Z" fill="none" stroke="#00e5ff" stroke-width="1.8"/>
    <!-- Central Gripping Holes -->
    <circle cx="28" cy="28" r="3" fill="#00e5ff"/>
    <circle cx="36" cy="28" r="3" fill="#00e5ff"/>
    <circle cx="32" cy="36" r="3" fill="#00e5ff"/>
  </svg>`,

  shuriken: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="6-Blade Shuriken">
    <!-- 6 Expanding Blades -->
    <g transform="translate(32, 32)" fill="#cfd8dc" stroke="#455a64" stroke-width="1">
      <path d="M0 -6 L4 -26 L-2 -18 Z"/>
      <path d="M0 -6 L4 -26 L-2 -18 Z" transform="rotate(60)"/>
      <path d="M0 -6 L4 -26 L-2 -18 Z" transform="rotate(120)"/>
      <path d="M0 -6 L4 -26 L-2 -18 Z" transform="rotate(180)"/>
      <path d="M0 -6 L4 -26 L-2 -18 Z" transform="rotate(240)"/>
      <path d="M0 -6 L4 -26 L-2 -18 Z" transform="rotate(300)"/>
    </g>
    <!-- Center Core -->
    <circle cx="32" cy="32" r="6" fill="#ff3333" stroke="#ffffff" stroke-width="1"/>
  </svg>`,

  compound_bow: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Compound Bow">
    <!-- Bow Riser & Limbs -->
    <path d="M22 8 Q38 32 22 56" stroke="#455a64" stroke-width="4" fill="none"/>
    <!-- Pulleys / Cams -->
    <circle cx="22" cy="8" r="4" fill="#ffd700"/>
    <circle cx="22" cy="56" r="4" fill="#ffd700"/>
    <!-- Cable Strings & Arrow -->
    <line x1="22" y1="8" x2="42" y2="32" stroke="#b0bec5" stroke-width="1.2"/>
    <line x1="22" y1="56" x2="42" y2="32" stroke="#b0bec5" stroke-width="1.2"/>
    <line x1="16" y1="32" x2="54" y2="32" stroke="#00e5ff" stroke-width="2"/>
    <polygon points="54,32 48,28 48,36" fill="#00e5ff"/>
  </svg>`,

  plasma_whip: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Plasma Whip">
    <!-- Vertebrae Coiled Metallic Whip -->
    <path d="M12 52 Q28 50 32 36 Q36 20 48 18 Q54 18 56 12" stroke="#00e5ff" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="3 3"/>
    <!-- Handle -->
    <rect x="8" y="48" width="8" height="8" rx="2" fill="#37474f" stroke="#00e5ff"/>
    <!-- Plasma Sparks -->
    <circle cx="56" cy="12" r="3" fill="#ffffff"/>
    <circle cx="32" cy="36" r="2" fill="#00ffff"/>
  </svg>`,

  crossbow: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Feral Bolt Launcher Crossbow">
    <!-- Stock / Launcher Frame -->
    <rect x="28" y="16" width="8" height="40" rx="2" fill="#42281c" stroke="#7f5539"/>
    <!-- Curved Front Prods -->
    <path d="M10 24 Q32 14 54 24" stroke="#a89f91" stroke-width="3" fill="none"/>
    <!-- Tri-Laser Targeting Emitter -->
    <circle cx="32" cy="18" r="2" fill="#ff7700"/>
    <line x1="32" y1="18" x2="32" y2="6" stroke="#ff7700" stroke-width="1.5" stroke-dasharray="2 2"/>
  </svg>`,

  speargun: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Needle Speargun">
    <!-- Barrel & Stock -->
    <rect x="6" y="32" width="46" height="6" fill="#37474f" stroke="#263238"/>
    <rect x="10" y="38" width="10" height="12" fill="#212529"/>
    <!-- Optical Scope -->
    <rect x="18" y="24" width="22" height="5" fill="#78909c" stroke="#455a64"/>
    <circle cx="40" cy="26" r="1.5" fill="#ff0000"/>
    <!-- Needle Flechette Tip -->
    <line x1="52" y1="35" x2="60" y2="35" stroke="#ffffff" stroke-width="1.8"/>
  </svg>`,

  taabe_bow: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Taabe Comanche Bow">
    <!-- Traditional Curved Wooden Bow -->
    <path d="M20 10 Q42 32 20 54" stroke="#8d5b4c" stroke-width="3" fill="none"/>
    <line x1="20" y1="10" x2="20" y2="54" stroke="#d4a373" stroke-width="1.2"/>
    <!-- Obsidian Feathered Arrow -->
    <line x1="14" y1="32" x2="48" y2="32" stroke="#5c4033" stroke-width="2"/>
    <polygon points="48,32 42,29 42,35" fill="#1b120c"/>
  </svg>`,

  /* --- GADGETS --- */
  medicomp: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Medicomp Kit">
    <!-- Medical Injection Cylinder -->
    <rect x="18" y="16" width="28" height="32" rx="4" fill="#263238" stroke="#00e5ff" stroke-width="1.8"/>
    <!-- Cross Symbol -->
    <rect x="28" y="24" width="8" height="16" fill="#00e5ff"/>
    <rect x="24" y="28" width="16" height="8" fill="#00e5ff"/>
    <!-- Needle Vial / Gauge -->
    <rect x="28" y="8" width="8" height="8" fill="#90a4ae"/>
    <line x1="32" y1="8" x2="32" y2="4" stroke="#ffffff" stroke-width="1.5"/>
  </svg>`,

  bear_trap: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Steel Bear Trap">
    <!-- Circular Base & Spring -->
    <circle cx="32" cy="34" r="20" fill="none" stroke="#546e7a" stroke-width="2.5"/>
    <circle cx="32" cy="34" r="6" fill="#ff9900"/>
    <!-- Jagged Steel Jaws -->
    <path d="M14 26 L18 20 L22 26 L26 20 L30 26 L34 20 L38 26 L42 20 L46 26" stroke="#b0bec5" stroke-width="2" fill="none"/>
    <path d="M14 42 L18 48 L22 42 L26 48 L30 42 L34 48 L38 42 L42 48 L46 42" stroke="#b0bec5" stroke-width="2" fill="none"/>
  </svg>`,

  acid_solvent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Acid Solvent Flask">
    <!-- Glass Flask Body -->
    <polygon points="26,16 38,16 50,48 14,48" fill="#0d2b1d" stroke="#00ff66" stroke-width="1.8"/>
    <rect x="28" y="8" width="8" height="8" fill="#37474f" stroke="#00ff66"/>
    <!-- Glowing Neon Acid Liquid -->
    <polygon points="17,45 47,45 42,32 22,32" fill="#00ff66" opacity="0.8"/>
    <!-- Skull / Hazard Marker -->
    <circle cx="32" cy="38" r="2" fill="#000"/>
  </svg>`,

  nuke: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Wrist Computer Nuke">
    <!-- Gauntlet LCD Module -->
    <rect x="8" y="14" width="48" height="36" rx="4" fill="#1a0505" stroke="#ff1a1a" stroke-width="2"/>
    <!-- Radiation Trefoil Glyph -->
    <circle cx="32" cy="32" r="5" fill="#ff1a1a"/>
    <path d="M32 32 L22 18 A12 12 0 0 1 42 18 Z" fill="#ff1a1a"/>
    <path d="M32 32 L44 38 A12 12 0 0 1 34 50 Z" fill="#ff1a1a"/>
    <path d="M32 32 L20 38 A12 12 0 0 0 30 50 Z" fill="#ff1a1a"/>
    <circle cx="32" cy="32" r="2" fill="#000"/>
  </svg>`,

  netgun: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Razor Netgun">
    <!-- Multi-Barrel Nozzle -->
    <polygon points="12,24 28,16 28,48 12,40" fill="#37474f" stroke="#607d8b" stroke-width="1.5"/>
    <circle cx="28" cy="32" r="4" fill="#212529"/>
    <!-- Expanding Razor Diamond Mesh Net -->
    <g stroke="#00e5ff" stroke-width="1.5" fill="none">
      <polygon points="40,20 54,32 40,44 28,32"/>
      <line x1="34" y1="26" x2="48" y2="38"/>
      <line x1="48" y1="26" x2="34" y2="38"/>
    </g>
  </svg>`,

  plasma_mines: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Plasma Trip-Mines">
    <!-- Spiked Circular Mine Disc -->
    <circle cx="32" cy="32" r="14" fill="#212529" stroke="#00e5ff" stroke-width="2"/>
    <!-- 3 Triangular Anchor Spikes -->
    <polygon points="32,8 36,18 28,18" fill="#78909c"/>
    <polygon points="50,44 42,38 46,48" fill="#78909c"/>
    <polygon points="14,44 22,38 18,48" fill="#78909c"/>
    <!-- Central Laser Emitter -->
    <circle cx="32" cy="32" r="4" fill="#00e5ff"/>
  </svg>`,

  emp_mine: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="EMP Sonic Mine">
    <!-- Central Canister -->
    <circle cx="32" cy="32" r="8" fill="#263238" stroke="#38bdf8" stroke-width="2"/>
    <!-- Concentric Shockwave Rings -->
    <circle cx="32" cy="32" r="16" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 3"/>
    <circle cx="32" cy="32" r="24" fill="none" stroke="#38bdf8" stroke-width="1" stroke-dasharray="2 4"/>
  </svg>`,

  audio_lure: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Audio Lure Mimicry">
    <!-- Speaker / Resonator Core -->
    <polygon points="12,24 24,24 38,12 38,52 24,40 12,40" fill="#37474f" stroke="#00e5ff" stroke-width="1.5"/>
    <!-- Sound Waves -->
    <path d="M44 22 Q52 32 44 42" stroke="#00e5ff" stroke-width="2" fill="none"/>
    <path d="M50 16 Q62 32 50 48" stroke="#00e5ff" stroke-width="2" fill="none"/>
  </svg>`,

  falcon_drone: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Falcon Drone">
    <!-- Delta Wings Silhouette -->
    <polygon points="32,12 56,36 38,36 32,54 26,36 8,36" fill="#37474f" stroke="#00e5ff" stroke-width="1.5"/>
    <!-- Central Optic Scanner -->
    <circle cx="32" cy="24" r="3" fill="#ff0000"/>
  </svg>`,

  holo_decoy: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Holographic Decoy">
    <!-- Projector Base -->
    <rect x="22" y="46" width="20" height="8" rx="2" fill="#263238" stroke="#00e5ff"/>
    <!-- Holographic Phantom Silhouette -->
    <polygon points="32,10 40,20 36,36 28,36 24,20" fill="none" stroke="#00e5ff" stroke-width="1.5" stroke-dasharray="2 2"/>
    <!-- Projection Beams -->
    <line x1="24" y1="46" x2="28" y2="36" stroke="#00e5ff" stroke-width="1" opacity="0.6"/>
    <line x1="40" y1="46" x2="36" y2="36" stroke="#00e5ff" stroke-width="1" opacity="0.6"/>
  </svg>`,

  /* --- SOUTIENS & TACTIQUES --- */
  m577_apc: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="M577 APC">
    <!-- Armored Hull -->
    <polygon points="8,40 18,24 48,24 58,34 58,44 8,44" fill="#37474f" stroke="#78909c" stroke-width="1.5"/>
    <!-- Roof Dual Cannon Turret -->
    <polygon points="40,24 46,18 52,24" fill="#263238"/>
    <line x1="46" y1="20" x2="60" y2="18" stroke="#00e5ff" stroke-width="2"/>
    <!-- Massive All-Terrain Wheels -->
    <circle cx="18" cy="46" r="6" fill="#111" stroke="#546e7a" stroke-width="2"/>
    <circle cx="48" cy="46" r="6" fill="#111" stroke="#546e7a" stroke-width="2"/>
  </svg>`,

  cheyenne_dropship: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="UD-4L Cheyenne Dropship">
    <!-- Angular Wings & Fuselage -->
    <polygon points="32,10 42,26 60,34 44,38 38,54 26,54 20,38 4,34 22,26" fill="#2d3748" stroke="#00e5ff" stroke-width="1.5"/>
    <!-- Cockpit Canopy -->
    <polygon points="32,16 36,26 28,26" fill="#ffaa00"/>
    <!-- Rocket Pod Sponsons -->
    <rect x="10" y="32" width="6" height="10" fill="#718096"/>
    <rect x="48" y="32" width="6" height="10" fill="#718096"/>
  </svg>`,

  sentry_gun: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="UA 571-C Sentry Gun">
    <!-- Tripod Legs -->
    <line x1="32" y1="36" x2="14" y2="54" stroke="#4a5568" stroke-width="3"/>
    <line x1="32" y1="36" x2="50" y2="54" stroke="#4a5568" stroke-width="3"/>
    <line x1="32" y1="36" x2="32" y2="56" stroke="#4a5568" stroke-width="2.5"/>
    <!-- Dual Barrels & Receiver -->
    <rect x="22" y="24" width="20" height="14" rx="2" fill="#2d3748" stroke="#718096" stroke-width="1.2"/>
    <line x1="42" y1="27" x2="56" y2="27" stroke="#cbd5e0" stroke-width="2.5"/>
    <line x1="42" y1="33" x2="56" y2="33" stroke="#cbd5e0" stroke-width="2.5"/>
    <!-- Sensor Dome -->
    <circle cx="28" cy="20" r="3" fill="#ff0000"/>
  </svg>`,

  orbital_strike: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Orbital Beam Strike">
    <!-- Reticle Brackets -->
    <circle cx="32" cy="32" r="22" fill="none" stroke="#ff3333" stroke-width="1.5" stroke-dasharray="6 4"/>
    <line x1="32" y1="4" x2="32" y2="16" stroke="#ff3333" stroke-width="2"/>
    <line x1="32" y1="48" x2="32" y2="60" stroke="#ff3333" stroke-width="2"/>
    <line x1="4" y1="32" x2="16" y2="32" stroke="#ff3333" stroke-width="2"/>
    <line x1="48" y1="32" x2="60" y2="32" stroke="#ff3333" stroke-width="2"/>
    <!-- Devastating Central Ion Beam -->
    <line x1="32" y1="4" x2="32" y2="60" stroke="#ffffff" stroke-width="4"/>
    <line x1="32" y1="4" x2="32" y2="60" stroke="#00e5ff" stroke-width="8" opacity="0.4"/>
  </svg>`,

  honor_code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Yautja Honor Crest">
    <!-- Crossed Hunting Daggers -->
    <line x1="12" y1="12" x2="52" y2="52" stroke="#b0bec5" stroke-width="3"/>
    <line x1="52" y1="12" x2="12" y2="52" stroke="#b0bec5" stroke-width="3"/>
    <!-- Clan Crest Shield with Blood Mark -->
    <polygon points="32,16 46,26 42,46 32,54 22,46 18,26" fill="#1a202c" stroke="#ffb703" stroke-width="2"/>
    <circle cx="32" cy="34" r="5" fill="#ff1a1a"/>
  </svg>`,

  thermal_vision: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Thermal Multi-Vision">
    <!-- Visor Eye Frame -->
    <ellipse cx="32" cy="32" rx="24" ry="14" fill="#001133" stroke="#00e5ff" stroke-width="2"/>
    <!-- Heatmap Gradient Waves -->
    <path d="M14 32 Q24 24 32 32 T50 32" stroke="#ff0055" stroke-width="2.5" fill="none"/>
    <path d="M18 36 Q26 28 32 36 T46 36" stroke="#ffcc00" stroke-width="2" fill="none"/>
    <!-- Tri-Laser Targeting Triangle -->
    <circle cx="32" cy="24" r="2" fill="#ff0000"/>
    <circle cx="28" cy="30" r="2" fill="#ff0000"/>
    <circle cx="36" cy="30" r="2" fill="#ff0000"/>
  </svg>`,

  neuro_scan: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Neuro Scan Biomarker">
    <!-- Brain / Synaptic Grid -->
    <circle cx="32" cy="32" r="20" fill="none" stroke="#a855f7" stroke-width="1.5"/>
    <path d="M20 32 Q26 20 38 22 Q46 28 42 40 Q32 46 22 38" fill="none" stroke="#c084fc" stroke-width="2"/>
    <!-- Pulse Waves -->
    <circle cx="32" cy="30" r="3" fill="#e879f9"/>
    <circle cx="26" cy="36" r="2" fill="#38bdf8"/>
    <circle cx="38" cy="38" r="2" fill="#38bdf8"/>
  </svg>`,

  bio_mask: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Yautja Bio-Mask">
    <!-- Iconic Helmet Contour -->
    <polygon points="32,8 46,16 50,30 42,48 32,56 22,48 14,30 18,16" fill="#37474f" stroke="#90a4ae" stroke-width="2"/>
    <!-- Narrow Angled Eye Slits -->
    <polygon points="22,30 30,32 29,35 21,33" fill="#00e5ff"/>
    <polygon points="42,30 34,32 35,35 43,33" fill="#00e5ff"/>
    <!-- Triple Laser Dot Emitter -->
    <circle cx="44" cy="22" r="1" fill="#ff0000"/>
    <circle cx="47" cy="20" r="1" fill="#ff0000"/>
    <circle cx="46" cy="24" r="1" fill="#ff0000"/>
  </svg>`,

  heartbeat_ecg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Biometric ECG Pulse">
    <!-- Monitor Bezel -->
    <rect x="6" y="14" width="52" height="36" rx="4" fill="#030712" stroke="#22c55e" stroke-width="1.8"/>
    <!-- Sharp QRS Heartbeat Pulse Spike -->
    <polyline points="10,32 24,32 28,18 34,44 38,28 42,32 54,32" stroke="#22c55e" stroke-width="2.5" fill="none" stroke-linejoin="round"/>
    <!-- Heart Icon Mini -->
    <path d="M46 20 C46 18 43 17 42 19 C41 17 38 18 38 20 C38 23 42 25 42 25 C42 25 46 23 46 20 Z" fill="#ef4444"/>
  </svg>`,

  bolt_gun: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Seegson Tungsten Bolt Gun">
    <rect x="10" y="26" width="34" height="14" rx="2" fill="#78350f" stroke="#fb923c" stroke-width="1.8"/>
    <rect x="14" y="40" width="10" height="14" rx="2" fill="#292524" stroke="#78716c"/>
    <line x1="44" y1="33" x2="58" y2="33" stroke="#fef08a" stroke-width="3.2"/>
    <circle cx="24" cy="33" r="3" fill="#fb923c"/>
  </svg>`,

  smartgun: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="USCM M56 Smartgun">
    <rect x="8" y="28" width="32" height="10" rx="2" fill="#1e3a5f" stroke="#38bdf8" stroke-width="1.6"/>
    <line x1="40" y1="31" x2="58" y2="31" stroke="#cbd5e1" stroke-width="2.5"/>
    <line x1="40" y1="36" x2="56" y2="36" stroke="#94a3b8" stroke-width="2"/>
    <path d="M18 28 L24 18 L34 18" stroke="#38bdf8" stroke-width="2" fill="none"/>
    <circle cx="36" cy="18" r="2.5" fill="#22c55e"/>
  </svg>`,

  warhorn: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Yautja Ancestral Warhorn">
    <path d="M12 44 Q24 46 36 32 Q44 20 48 12 L54 18 Q48 34 34 46 Q22 54 10 50 Z" fill="#d6ccc2" stroke="#b45309" stroke-width="1.8"/>
    <path d="M50 26 Q58 32 52 40" stroke="#f59e0b" stroke-width="2" fill="none"/>
  </svg>`,

  shield: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Feral Expandable Shield">
    <polygon points="32,6 52,18 48,44 32,58 16,44 12,18" fill="#43281c" stroke="#e6ccb2" stroke-width="2"/>
    <line x1="32" y1="10" x2="32" y2="54" stroke="#f59e0b" stroke-width="2"/>
    <line x1="16" y1="26" x2="48" y2="26" stroke="#b08968" stroke-width="1.5"/>
  </svg>`,

  cloak_state: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Active Optical Camouflage">
    <polygon points="32,8 52,32 32,56 12,32" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 2"/>
    <polygon points="32,16 44,32 32,48 20,32" fill="#0ea5e9" opacity="0.28"/>
    <circle cx="32" cy="32" r="4" fill="#e0f2fe"/>
  </svg>`,

  parry_state: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Wristblade Parry & Riposte">
    <line x1="12" y1="52" x2="52" y2="12" stroke="#f8fafc" stroke-width="3.5"/>
    <line x1="12" y1="12" x2="52" y2="52" stroke="#cbd5e1" stroke-width="3.5"/>
    <circle cx="32" cy="32" r="7" fill="#f59e0b"/>
  </svg>`,

  mud_state: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Thermal Mud Camouflage">
    <path d="M32 10 C20 26 16 36 16 44 A16 16 0 0 0 48 44 C48 36 44 26 32 10 Z" fill="#78350f" stroke="#d97706" stroke-width="1.8"/>
    <path d="M24 42 Q32 48 40 42" stroke="#fcd34d" stroke-width="1.5" fill="none"/>
  </svg>`,

  acid_state: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Xenomorph Acid Corrosion">
    <circle cx="32" cy="30" r="16" fill="#14532d" stroke="#4ade80" stroke-width="2"/>
    <path d="M24 44 L22 56 M32 46 L32 58 M40 44 L42 55" stroke="#84cc16" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="27" cy="28" r="2.5" fill="#bef264"/><circle cx="37" cy="28" r="2.5" fill="#bef264"/>
  </svg>`,

  target_lock: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Tri-Laser Target Lock">
    <polygon points="32,12 50,44 14,44" fill="none" stroke="#ef4444" stroke-width="1.8" stroke-dasharray="4 2"/>
    <circle cx="32" cy="14" r="3.5" fill="#ff1a1a"/>
    <circle cx="16" cy="43" r="3.5" fill="#ff1a1a"/>
    <circle cx="48" cy="43" r="3.5" fill="#ff1a1a"/>
  </svg>`,

  period_1719: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="1719 Period Fidelity">
    <circle cx="32" cy="32" r="22" fill="#29170e" stroke="#f59e0b" stroke-width="2"/>
    <path d="M22 44 Q32 20 44 16 Q40 32 22 44 Z" fill="#fde68a"/>
  </svg>`
};

/* Aliases & Armory Completions */
DEDICATED_TACTICAL_ICONS.single_scythe = DEDICATED_TACTICAL_ICONS.super_cleaver;
DEDICATED_TACTICAL_ICONS.daggers = DEDICATED_TACTICAL_ICONS.wristblades;
DEDICATED_TACTICAL_ICONS.war_club = DEDICATED_TACTICAL_ICONS.naru_axe;
DEDICATED_TACTICAL_ICONS.feral_shield = DEDICATED_TACTICAL_ICONS.shield;
DEDICATED_TACTICAL_ICONS.pirate_hook = DEDICATED_TACTICAL_ICONS.alpha_sickle;
DEDICATED_TACTICAL_ICONS.glaive = DEDICATED_TACTICAL_ICONS.combistick;
DEDICATED_TACTICAL_ICONS.mines = DEDICATED_TACTICAL_ICONS.plasma_mines;
DEDICATED_TACTICAL_ICONS.nuke_gauntlet = DEDICATED_TACTICAL_ICONS.nuke;
DEDICATED_TACTICAL_ICONS.cloak = DEDICATED_TACTICAL_ICONS.cloak_state;
DEDICATED_TACTICAL_ICONS.thermal_mask = DEDICATED_TACTICAL_ICONS.thermal_vision;
DEDICATED_TACTICAL_ICONS.plasma_turret = DEDICATED_TACTICAL_ICONS.sentry_gun;
DEDICATED_TACTICAL_ICONS.plasma_caster = DEDICATED_TACTICAL_ICONS.orbital_strike;
DEDICATED_TACTICAL_ICONS.plasma_cannon = DEDICATED_TACTICAL_ICONS.orbital_strike;
DEDICATED_TACTICAL_ICONS.dual_caster = DEDICATED_TACTICAL_ICONS.orbital_strike;
DEDICATED_TACTICAL_ICONS.dual_plasma = DEDICATED_TACTICAL_ICONS.orbital_strike;
DEDICATED_TACTICAL_ICONS.plasma_pistol = DEDICATED_TACTICAL_ICONS.speargun;
DEDICATED_TACTICAL_ICONS.gatling_plasma = DEDICATED_TACTICAL_ICONS.sentry_gun;
DEDICATED_TACTICAL_ICONS.burner_rifle = DEDICATED_TACTICAL_ICONS.speargun;
DEDICATED_TACTICAL_ICONS.pathogen = DEDICATED_TACTICAL_ICONS.acid_solvent;
DEDICATED_TACTICAL_ICONS.musou = DEDICATED_TACTICAL_ICONS.honor_code;

/* HUD Ability Slot & Clan Forge Icon Mappings */
Object.assign(DEDICATED_TACTICAL_ICONS, {
  'slot-fps': DEDICATED_TACTICAL_ICONS.bio_mask,
  'slot-perch': DEDICATED_TACTICAL_ICONS.falcon_drone,
  'slot-shield': DEDICATED_TACTICAL_ICONS.crossbow,
  'slot-combistick': DEDICATED_TACTICAL_ICONS.combistick,
  'slot-shuriken': DEDICATED_TACTICAL_ICONS.shuriken,
  'slot-whip': DEDICATED_TACTICAL_ICONS.plasma_whip,
  'slot-pathogen': DEDICATED_TACTICAL_ICONS.acid_solvent,
  'slot-flechette': DEDICATED_TACTICAL_ICONS.speargun,
  'slot-sentry': DEDICATED_TACTICAL_ICONS.sentry_gun,
  'slot-falcon': DEDICATED_TACTICAL_ICONS.falcon_drone,
  'slot-scythe': DEDICATED_TACTICAL_ICONS.alpha_sickle,
  'slot-bow': DEDICATED_TACTICAL_ICONS.compound_bow,
  'slot-decoy': DEDICATED_TACTICAL_ICONS.holo_decoy,
  'slot-glaive': DEDICATED_TACTICAL_ICONS.combistick,
  'slot-jelly': DEDICATED_TACTICAL_ICONS.medicomp,
  'slot-emp': DEDICATED_TACTICAL_ICONS.emp_mine,
  'slot-disc': DEDICATED_TACTICAL_ICONS.smart_disc,
  'slot-netgun': DEDICATED_TACTICAL_ICONS.netgun,
  'slot-warhorn': DEDICATED_TACTICAL_ICONS.audio_lure,
  'slot-hounds': DEDICATED_TACTICAL_ICONS.honor_code,
  'slot-vision': DEDICATED_TACTICAL_ICONS.thermal_vision,
  'slot-trax': DEDICATED_TACTICAL_ICONS.neuro_scan,
  'slot-whirl': DEDICATED_TACTICAL_ICONS.smart_disc,
  'slot-tripwire': DEDICATED_TACTICAL_ICONS.plasma_mines,
  'slot-flamer': DEDICATED_TACTICAL_ICONS.orbital_strike,
  'slot-plasma-pistol': DEDICATED_TACTICAL_ICONS.speargun,
  'slot-grapple': DEDICATED_TACTICAL_ICONS.wristblades,
  'slot-exosuit': DEDICATED_TACTICAL_ICONS.bio_mask,
  'slot-neurotoxin': DEDICATED_TACTICAL_ICONS.acid_solvent,
  'slot-plasma-scythe': DEDICATED_TACTICAL_ICONS.super_cleaver,
  'slot-m41a-grenade': DEDICATED_TACTICAL_ICONS.plasma_mines,
  'slot-scout-beam': DEDICATED_TACTICAL_ICONS.orbital_strike,
  'slot-m77-gauss': DEDICATED_TACTICAL_ICONS.speargun,
  'slot-bishop-squad': DEDICATED_TACTICAL_ICONS.neuro_scan,
  'slot-biomask': DEDICATED_TACTICAL_ICONS.bio_mask,
  'slot-maul': DEDICATED_TACTICAL_ICONS.tri_maul,
  'slot-seegson-bolt': DEDICATED_TACTICAL_ICONS.speargun,
  'slot-sonic-trap': DEDICATED_TACTICAL_ICONS.emp_mine,
  'slot-shadow-dash': DEDICATED_TACTICAL_ICONS.holo_decoy,
  'slot-dropship-bombing': DEDICATED_TACTICAL_ICONS.cheyenne_dropship,
  'slot-dual-plasma': DEDICATED_TACTICAL_ICONS.orbital_strike,
  'slot-tactical-help': DEDICATED_TACTICAL_ICONS.neuro_scan,
  'slot-vault': DEDICATED_TACTICAL_ICONS.honor_code,
  'slot-forge': DEDICATED_TACTICAL_ICONS.tri_maul,
  'slot-mothership-bridge': DEDICATED_TACTICAL_ICONS.orbital_strike,
  'slot-pole-vault': DEDICATED_TACTICAL_ICONS.combistick,
  'slot-wristblade-parry': DEDICATED_TACTICAL_ICONS.wristblades,
  'slot-vocal-mimicry': DEDICATED_TACTICAL_ICONS.audio_lure,
  'slot-chest-roar': DEDICATED_TACTICAL_ICONS.honor_code,
  'slot-cyclone-whirl': DEDICATED_TACTICAL_ICONS.combistick,
  'slot-smart-disc-multi': DEDICATED_TACTICAL_ICONS.smart_disc,
  'slot-burner-cannon': DEDICATED_TACTICAL_ICONS.orbital_strike,
  'slot-sniper-mode': DEDICATED_TACTICAL_ICONS.thermal_vision,
  'slot-swap': DEDICATED_TACTICAL_ICONS.smart_disc,
  'btn-forge-combistick': DEDICATED_TACTICAL_ICONS.combistick,
  'btn-forge-smartdisc': DEDICATED_TACTICAL_ICONS.smart_disc,
  'btn-forge-plasmacaster': DEDICATED_TACTICAL_ICONS.orbital_strike,
  'btn-forge-wristblades': DEDICATED_TACTICAL_ICONS.wristblades,
  'btn-forge-enkidu': DEDICATED_TACTICAL_ICONS.honor_code,
  'btn-forge-burner-coil': DEDICATED_TACTICAL_ICONS.orbital_strike,
  'btn-forge-cauterizing': DEDICATED_TACTICAL_ICONS.wristblades,
  'btn-forge-ceramic-armor': DEDICATED_TACTICAL_ICONS.bio_mask,
  'btn-forge-dlex-targeting': DEDICATED_TACTICAL_ICONS.thermal_vision,
  'trophy_harvest': DEDICATED_TACTICAL_ICONS.super_cleaver,
  'honor_score': DEDICATED_TACTICAL_ICONS.honor_code,
  'skull_trophies': DEDICATED_TACTICAL_ICONS.super_cleaver,
  'end-ko-count': DEDICATED_TACTICAL_ICONS.super_cleaver,
  'end-honor-pts': DEDICATED_TACTICAL_ICONS.honor_code,
  'end-trophies': DEDICATED_TACTICAL_ICONS.super_cleaver,
  broadsword: DEDICATED_TACTICAL_ICONS.super_cleaver,
  nanovibronic_disc: DEDICATED_TACTICAL_ICONS.smart_disc,
  elder_sword: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Elder Sword"><rect width="64" height="64" rx="6" fill="#171207"/><polygon points="14,50 48,10 54,14 20,54" fill="#fde047" stroke="#f59e0b" stroke-width="1.4"/><line x1="12" y1="44" x2="26" y2="56" stroke="#fbbf24" stroke-width="3"/></svg>`,
  dual_swords: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Dual Swords"><rect width="64" height="64" rx="6" fill="#0f172a"/><line x1="12" y1="52" x2="52" y2="12" stroke="#38bdf8" stroke-width="3.5"/><line x1="52" y1="52" x2="12" y2="12" stroke="#bae6fd" stroke-width="3.5"/></svg>`,
  yautja_sword: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Yautja Plasma Sword"><rect width="64" height="64" rx="6" fill="#1f0d0d"/><polygon points="16,52 46,8 52,14 22,54" fill="#fb923c" stroke="#fef08a" stroke-width="1.5"/></svg>`,
  single_scythe: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Single Scythe"><rect width="64" height="64" rx="6" fill="#111827"/><path d="M14 54 L26 24 Q40 10 54 14 Q42 22 34 32 L22 54 Z" fill="#cbd5e1" stroke="#38bdf8" stroke-width="1.4"/></svg>`,
  maul: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Maul"><rect width="64" height="64" rx="6" fill="#1c1112"/><polygon points="8,32 24,22 24,42" fill="#f87171"/><polygon points="56,32 40,22 40,42" fill="#f87171"/><rect x="24" y="28" width="16" height="8" rx="2" fill="#94a3b8"/></svg>`,
  glaive: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Plasma Glaive"><rect width="64" height="64" rx="6" fill="#0d1b24"/><line x1="12" y1="54" x2="42" y2="24" stroke="#94a3b8" stroke-width="3"/><polygon points="38,28 54,8 56,22 44,32" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.3"/></svg>`,
  trident: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Trident"><rect width="64" height="64" rx="6" fill="#0c1c28"/><line x1="32" y1="56" x2="32" y2="12" stroke="#7dd3fc" stroke-width="3"/><path d="M18 14 L18 28 L46 28 L46 14" fill="none" stroke="#38bdf8" stroke-width="3"/></svg>`,
  norse_hammer: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Norse Hammer"><rect width="64" height="64" rx="6" fill="#1b1410"/><line x1="32" y1="56" x2="32" y2="24" stroke="#b45309" stroke-width="4"/><rect x="12" y="12" width="40" height="16" rx="3" fill="#cbd5e1" stroke="#f59e0b" stroke-width="1.6"/></svg>`,
  war_club: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="War Club"><rect width="64" height="64" rx="6" fill="#1f160e"/><line x1="16" y1="52" x2="36" y2="30" stroke="#a16207" stroke-width="4"/><ellipse cx="42" cy="22" rx="12" ry="9" transform="rotate(-40 42 22)" fill="#e7e5e4" stroke="#f97316" stroke-width="1.5"/></svg>`,
  shock_gauntlet: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Shock Gauntlet"><rect width="64" height="64" rx="6" fill="#0c1d2e"/><rect x="18" y="22" width="28" height="26" rx="6" fill="#334155" stroke="#38bdf8" stroke-width="2"/><circle cx="32" cy="35" r="14" fill="none" stroke="#7dd3fc" stroke-width="1.8" stroke-dasharray="4,3"/></svg>`,
  speargun: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Speargun"><rect width="64" height="64" rx="6" fill="#111827"/><rect x="10" y="28" width="32" height="10" rx="2" fill="#64748b"/><polygon points="42,30 56,33 42,36" fill="#facc15"/><rect x="16" y="38" width="8" height="12" fill="#475569"/></svg>`,
  plasma_pistol: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Plasma Pistol"><rect width="64" height="64" rx="6" fill="#091926"/><rect x="14" y="22" width="34" height="12" rx="3" fill="#334155" stroke="#00e5ff" stroke-width="1.5"/><circle cx="48" cy="28" r="5" fill="#00e5ff"/><rect x="16" y="34" width="10" height="16" rx="2" fill="#475569"/></svg>`,
  netgun: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Netgun"><rect width="64" height="64" rx="6" fill="#0c1f1a"/><path d="M14 14 L50 50 M50 14 L14 50 M32 10 L32 54 M10 32 L54 32" stroke="#34d399" stroke-width="1.8"/><rect x="14" y="14" width="36" height="36" rx="4" fill="none" stroke="#6ee7b7" stroke-width="1.8"/></svg>`,
  energy_flechette: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Energy Flechette"><rect width="64" height="64" rx="6" fill="#190e26"/><polygon points="10,20 52,16 38,24" fill="#c084fc"/><polygon points="12,34 56,32 40,38" fill="#e879f9"/><polygon points="10,48 52,46 38,52" fill="#a855f7"/></svg>`,
  eye_of_ra: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Eye of Ra"><rect width="64" height="64" rx="6" fill="#211606"/><path d="M10 32 Q32 14 54 32 Q32 50 10 32 Z" fill="none" stroke="#fbbf24" stroke-width="2.4"/><circle cx="32" cy="32" r="7" fill="#f59e0b"/></svg>`,
  engineer_gun: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Engineer Rifle"><rect width="64" height="64" rx="6" fill="#111820"/><path d="M8 36 Q24 22 56 26 L52 38 Q26 38 14 48 Z" fill="#94a3b8" stroke="#38bdf8" stroke-width="1.5"/></svg>`,
  dual_blazer: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Dual Blazer"><rect width="64" height="64" rx="6" fill="#210b12"/><line x1="10" y1="24" x2="54" y2="24" stroke="#f43f5e" stroke-width="4"/><line x1="10" y1="40" x2="54" y2="40" stroke="#fb923c" stroke-width="4"/></svg>`,
  burner_rifle: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Burner Plasma Rifle"><rect width="64" height="64" rx="6" fill="#241008"/><rect x="10" y="28" width="26" height="10" rx="2" fill="#78716c"/><path d="M36 33 Q48 16 56 28 Q52 44 36 38 Z" fill="#f97316" stroke="#fef08a" stroke-width="1.4"/></svg>`,
  laser_mines: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Laser Mines"><rect width="64" height="64" rx="6" fill="#0d1826"/><circle cx="32" cy="36" r="10" fill="#334155" stroke="#38bdf8" stroke-width="2"/><line x1="32" y1="26" x2="14" y2="10" stroke="#00e5ff" stroke-width="2"/><line x1="32" y1="26" x2="32" y2="8" stroke="#00e5ff" stroke-width="2"/><line x1="32" y1="26" x2="50" y2="10" stroke="#00e5ff" stroke-width="2"/></svg>`,
  remote_bomb: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Remote Bomb"><rect width="64" height="64" rx="6" fill="#1c0d0d"/><rect x="18" y="22" width="28" height="24" rx="4" fill="#374151" stroke="#ef4444" stroke-width="2"/><circle cx="32" cy="34" r="5" fill="#ef4444"/></svg>`,
  sonic_mine: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Sonic Mine"><rect width="64" height="64" rx="6" fill="#141029"/><circle cx="32" cy="32" r="6" fill="#a855f7"/><circle cx="32" cy="32" r="14" fill="none" stroke="#c084fc" stroke-width="1.8"/><circle cx="32" cy="32" r="22" fill="none" stroke="#818cf8" stroke-width="1.4" stroke-dasharray="4,3"/></svg>`,
  plasma_turret: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Plasma Turret"><rect width="64" height="64" rx="6" fill="#0c1b24"/><polygon points="18,52 32,34 46,52" fill="#475569"/><rect x="22" y="18" width="26" height="12" rx="3" fill="#334155" stroke="#00e5ff" stroke-width="1.8"/><circle cx="48" cy="24" r="4" fill="#00e5ff"/></svg>`,
  phoenix_armor: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="Phoenix Armor"><rect width="64" height="64" rx="6" fill="#241208"/><path d="M32 10 L50 20 L46 42 L32 54 L18 42 L14 20 Z" fill="#b45309" stroke="#fde047" stroke-width="2"/></svg>`
});

/* Biome Aliases */
const BIOME_ALIASES = {
  val_verde_jungle: 'val_verde_1987',
  la_rooftops: 'los_angeles_1997',
  game_preserve_planet: 'game_preserve_2010',
  charon_rogue_base: 'charon_hive_core',
  hadleys_hope_colony: 'lv426_colony',
  gateway_station_labs: 'gateway_station',
  comanche_camp_1719: 'prey_comanche_territory'
};

/* =========================================================================
   4. HELPER FUNCTIONS
   ========================================================================= */

/**
 * Returns a high-fidelity SVG illustration for the requested hunter.
 * @param {string} hunterId
 * @returns {string} SVG markup
 */
export function getHunterIllustration(hunterId) {
  if (typeof hunterId === 'string' && Object.hasOwn(HUNTER_MINIATURE_ILLUSTRATIONS, hunterId)) {
    return HUNTER_MINIATURE_ILLUSTRATIONS[hunterId];
  }
  return HUNTER_MINIATURE_ILLUSTRATIONS.jungle_hunter;
}

/**
 * Returns a panoramic SVG illustration for the requested biome/level.
 * @param {string} biomeId
 * @returns {string} SVG markup
 */
export function getBiomeIllustration(biomeId) {
  if (typeof biomeId === 'string') {
    if (Object.hasOwn(BIOME_MINIATURE_ILLUSTRATIONS, biomeId)) {
      return BIOME_MINIATURE_ILLUSTRATIONS[biomeId];
    }
    const mapped = BIOME_ALIASES[biomeId];
    if (mapped && Object.hasOwn(BIOME_MINIATURE_ILLUSTRATIONS, mapped)) {
      return BIOME_MINIATURE_ILLUSTRATIONS[mapped];
    }
  }
  return BIOME_MINIATURE_ILLUSTRATIONS.gunnison_forest;
}

/**
 * Returns a dedicated tactical icon SVG for the given weapon, gadget or tactic.
 * @param {string} itemId
 * @returns {string} SVG markup
 */
export function getDedicatedTacticalIcon(itemId) {
  if (typeof itemId === 'string' && Object.hasOwn(DEDICATED_TACTICAL_ICONS, itemId)) {
    return DEDICATED_TACTICAL_ICONS[itemId];
  }
  // Generic fallback diegetic tactical reticle
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="slot-icon-svg" role="img" aria-label="${itemId ?? 'Équipement'}">
    <rect x="12" y="12" width="40" height="40" rx="4" fill="#111827" stroke="#00e5ff" stroke-width="1.5"/>
    <circle cx="32" cy="32" r="8" fill="none" stroke="#ff0055" stroke-width="2"/>
    <line x1="32" y1="18" x2="32" y2="46" stroke="#00e5ff" stroke-width="1"/>
    <line x1="18" y1="32" x2="46" y2="32" stroke="#00e5ff" stroke-width="1"/>
  </svg>`;
}

export const getTacticalIcon = getDedicatedTacticalIcon;

/**
 * Renders a complete AAA modern tactical square slot with glassmorphism,
 * cyber-brackets, tier badge, scanlines, and the dedicated vector icon.
 * @param {string} itemId
 * @param {object} [options]
 * @returns {string} HTML markup
 */
export function renderModernSquareSlot(itemId, options = {}) {
  const {
    label = '',
    category = 'tactical',
    tier = 'standard',
    active = false,
    disabled = false,
    badge = '',
    subtext = '',
    size = 'medium',
    glyph = '',
    extraClasses = ''
  } = options;

  const iconSvg = getDedicatedTacticalIcon(itemId);
  const activeClass = active ? ' selected active' : '';
  const disabledClass = disabled ? ' disabled' : '';
  const customClass = extraClasses ? ` ${extraClasses}` : '';

  return `<div class="tactical-square-slot ${size} tier-${tier}${activeClass}${disabledClass}${customClass}" data-item="${itemId}" data-category="${category}">
  <div class="slot-bracket-corner top-left"></div>
  <div class="slot-bracket-corner bottom-right"></div>
  <div class="slot-scanline"></div>
  ${badge ? `<span class="slot-tier-badge ${tier}">${badge}</span>` : ''}
  <div class="slot-icon-container">
    ${iconSvg}
  </div>
  ${(label || subtext || glyph) ? `
  <div class="slot-meta">
    ${glyph ? `<span class="slot-glyph">${glyph}</span>` : ''}
    ${label ? `<span class="slot-label">${label}</span>` : ''}
    ${subtext ? `<span class="slot-subtext">${subtext}</span>` : ''}
  </div>` : ''}
</div>`;
}

/* =========================================================================
   5. AAA RASTER KEY-ART, PBR TEXTURE & SPRITE REGISTRY (v72.0)
   Source-inspired game assets (fidelity1to1Verified: false per Contract #8).
   ========================================================================= */

export const AAA_RASTER_ASSETS = Object.freeze({
  fidelity1to1Verified: false,
  keyArt: Object.freeze({
    mainMenuHero: '/menu/yautja-hero-keyart.jpg',
    antarcticPyramid: '/menu/antarctic-pyramid-keyart.jpg',
    spaceJockeyDerelict: '/menu/space-jockey-derelict.jpg',
    acidTrenchFoundry: '/menu/acid-trench-foundry.jpg',
    xenomorphPrime: '/menu/xenomorph-prime-keyart.jpg',
    yautjaPrimeArena: '/menu/yautja-prime-arena.jpg',
    forgeCitadel: '/menu/yautja-forge-citadel.jpg'
  }),
  backdrops: Object.freeze({
    forgeCitadel: '/assets/aaa/backdrops/forge-citadel.jpg',
    challengesArena: '/menu/yautja-prime-arena.jpg',
    sandboxHive: '/menu/xenomorph-prime-keyart.jpg'
  }),
  textures: Object.freeze({
    yautjaTitaniumUi: '/assets/textures/yautja-titanium-ui.jpg',
    yautjaCarbonHexUi: '/assets/textures/yautja-carbon-hex-ui.png',
    xenoHiveResinAlbedo: '/assets/textures/xeno-hive-resin-albedo.png',
    xenoHiveResinNormal: '/assets/textures/xeno-hive-resin-normal.png',
    jungleBasaltAlbedo: '/assets/textures/jungle-basalt-stone-albedo.png',
    jungleBasaltNormal: '/assets/textures/jungle-basalt-stone-normal.png',
    colonySteelAlbedo: '/assets/textures/colony-steel-grate-albedo.png',
    colonySteelNormal: '/assets/textures/colony-steel-grate-normal.png',
    volcanicAshSoilAlbedo: '/assets/textures/volcanic-ash-soil-albedo.png',
    volcanicAshSoilNormal: '/assets/textures/volcanic-ash-soil-normal.png',
    jungleAncientBarkAlbedo: '/assets/textures/jungle-ancient-bark-albedo.png',
    jungleAncientBarkNormal: '/assets/textures/jungle-ancient-bark-normal.png',
    trophyCarvedBoneAlbedo: '/assets/textures/trophy-carved-bone-albedo.png',
    trophyCarvedBoneNormal: '/assets/textures/trophy-carved-bone-normal.png',
    yautjaScaledHideAlbedo: '/assets/textures/yautja-scaled-hide-albedo.png',
    yautjaScaledHideNormal: '/assets/textures/yautja-scaled-hide-normal.png',
    sawnTimberWoodAlbedo: '/assets/textures/sawn-timber-wood-albedo.png',
    sawnTimberWoodNormal: '/assets/textures/sawn-timber-wood-normal.png',
    dermalHumanSkinAlbedo: '/assets/textures/dermal-human-skin-albedo.png',
    dermalHumanSkinNormal: '/assets/textures/dermal-human-skin-normal.png',
    tacticalWeaveFabricAlbedo: '/assets/textures/tactical-weave-fabric-albedo.png',
    tacticalWeaveFabricNormal: '/assets/textures/tactical-weave-fabric-normal.png',
    hunterHarnessLeatherAlbedo: '/assets/textures/hunter-harness-leather-albedo.png',
    hunterHarnessLeatherNormal: '/assets/textures/hunter-harness-leather-normal.png',
    jungleCanopyLeafAlbedo: '/assets/textures/jungle-canopy-leaf-albedo.png',
    jungleCanopyLeafNormal: '/assets/textures/jungle-canopy-leaf-normal.png',
    yautjaMeshNetAlbedo: '/assets/textures/yautja-mesh-net-albedo.png',
    yautjaMeshNetNormal: '/assets/textures/yautja-mesh-net-normal.png'
  }),
  sprites: Object.freeze({
    clanCrest: '/assets/aaa/sprites/yautja-clan-crest.png',
    hudCornerBracket: '/assets/aaa/sprites/hud-corner-bracket.png',
    triLaserReticle: '/assets/aaa/sprites/tri-laser-reticle.png',
    forgeCrucibleEmblem: '/assets/aaa/sprites/forge-crucible-emblem.png',
    trophySkullMedallion: '/assets/aaa/sprites/trophy-skull-medallion.png',
    codexHoloSigil: '/assets/aaa/sprites/codex-holo-sigil.png',
    bossWarningCrest: '/assets/aaa/sprites/boss-warning-crest.png',
    challengesArenaEmblem: '/assets/aaa/sprites/challenges-arena-emblem.png',
    sandboxHiveEmblem: '/assets/aaa/sprites/sandbox-hive-emblem.png',
    pauseStasisEmblem: '/assets/aaa/sprites/pause-stasis-emblem.png',
    optionsOpticsEmblem: '/assets/aaa/sprites/options-optics-emblem.png',
    mothershipBridgeEmblem: '/assets/aaa/sprites/mothership-bridge-emblem.png',
    rankYoungling: '/assets/aaa/sprites/rank-youngling.png',
    rankUnblooded: '/assets/aaa/sprites/rank-unblooded.png',
    rankYoungBlood: '/assets/aaa/sprites/rank-young_blood.png',
    rankBlooded: '/assets/aaa/sprites/rank-blooded.png',
    rankElite: '/assets/aaa/sprites/rank-elite.png',
    rankElder: '/assets/aaa/sprites/rank-elder.png',
    rankAncient: '/assets/aaa/sprites/rank-ancient.png'
  }),
  ranks: Object.freeze({
    youngling: '/assets/aaa/sprites/rank-youngling.png',
    unblooded: '/assets/aaa/sprites/rank-unblooded.png',
    young_blood: '/assets/aaa/sprites/rank-young_blood.png',
    blooded: '/assets/aaa/sprites/rank-blooded.png',
    elite: '/assets/aaa/sprites/rank-elite.png',
    elder: '/assets/aaa/sprites/rank-elder.png',
    ancient: '/assets/aaa/sprites/rank-ancient.png'
  }),
  portraits: Object.freeze({
    jungle_hunter: '/assets/aaa/portraits/jungle_hunter.png',
    classic_predator: '/assets/aaa/portraits/jungle_hunter.png'
  }),
  biomes: Object.freeze({
    val_verde_jungle: '/assets/aaa/biomes/val_verde_jungle.jpg',
    antarctic_pyramid: '/assets/aaa/biomes/antarctic_pyramid.jpg',
    bouvetoya_whaling_station: '/assets/aaa/biomes/antarctic_pyramid.jpg',
    last_hunt_frozen_citadel: '/assets/aaa/biomes/antarctic_pyramid.jpg',
    lv426_derelict: '/assets/aaa/biomes/lv426_derelict.jpg',
    lv223_engineer_structures: '/assets/aaa/biomes/lv426_derelict.jpg',
    hadleys_hope_colony: '/assets/aaa/biomes/hadleys_hope_colony.jpg',
    charon_rogue_base: '/assets/aaa/biomes/hadleys_hope_colony.jpg',
    fiorina_161_foundry: '/assets/aaa/biomes/hadleys_hope_colony.jpg',
    capcom_power_plant: '/assets/aaa/biomes/hadleys_hope_colony.jpg',
    xenomorph_prime: '/assets/aaa/biomes/xenomorph_prime.jpg',
    lv363_rift_jungle: '/assets/aaa/biomes/xenomorph_prime.jpg',
    yautja_prime_arena: '/assets/aaa/biomes/yautja_prime_arena.jpg',
    ryushi_desert_outpost: '/assets/aaa/biomes/yautja_prime_arena.jpg',
    prosperity_wells_ryushi: '/assets/aaa/biomes/yautja_prime_arena.jpg',
    lava_planet_caldera: '/assets/aaa/biomes/yautja_prime_arena.jpg',
    yautja_clan_ship: '/assets/aaa/backdrops/forge-citadel.jpg',
    widow_clan_dreadnought: '/assets/aaa/backdrops/forge-citadel.jpg'
  })
});

export function getYautjaRankBadgeUrl(rankId) {
  if (typeof rankId === 'string' && Object.hasOwn(AAA_RASTER_ASSETS.ranks, rankId)) {
    return AAA_RASTER_ASSETS.ranks[rankId];
  }
  return AAA_RASTER_ASSETS.ranks.youngling;
}

// The page policy forbids inline handlers. Image errors do not bubble, so one capturing
// listener drops a missing raster and lets the vector artwork under it show.
globalThis.document?.addEventListener?.('error', event => {
  if (event.target?.classList?.contains?.('aaa-raster-artwork')) event.target.remove();
}, true);

export function renderAaaHunterVisual(charId) {
  const svg = getHunterIllustration(charId);
  const src = Object.hasOwn(AAA_RASTER_ASSETS.portraits, charId) ? AAA_RASTER_ASSETS.portraits[charId] : null;
  if (!src) return svg;
  return `${svg}<img class="aaa-raster-artwork" src="${src}" alt="${charId}" loading="lazy" decoding="async">`;
}

export function renderAaaBiomeVisual(biomeId) {
  const svg = getBiomeIllustration(biomeId);
  const src = Object.hasOwn(AAA_RASTER_ASSETS.biomes, biomeId) ? AAA_RASTER_ASSETS.biomes[biomeId] : null;
  if (!src) return svg;
  return `${svg}<img class="aaa-raster-artwork" src="${src}" alt="${biomeId}" loading="lazy" decoding="async">`;
}
