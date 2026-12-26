/* Special outfits a player may give any playable hunter. All are original colourways made for this game:
 * none is a film, comic or game variant, so the reference mode always keeps the hunter's own look.
 *
 * Roles: skin, armor, mask, leather, dreads, bone, metal -> [colour, strength 0-1, roughness, metalness].
 * marks: a drawn pattern on the skin or on the plates -> { kind, color, scale, glow }. */
export const DEFAULT_HUNTER_SKIN = 'original';
export const HUNTER_SKIN_STORE_KEY = 'yautja-hunter-skin-v1';
export const SKIN_MARKS = Object.freeze(['none', 'cracks', 'stripes', 'blotches', 'runes', 'spots', 'smears']);
const freeze = value => { for (const item of Object.values(value)) if (item && typeof item === 'object') freeze(item); return Object.freeze(value); };

export const HUNTER_SKINS = freeze([
  { id: 'original', label: 'Tenue d’origine', note: 'Couleurs propres au chasseur.', swatch: ['#6d675c', '#a8adb0'] },
  { id: 'obsidian', label: 'Obsidienne', note: 'Verre volcanique noir, veines grises.', swatch: ['#0b0c10', '#8d93a6'],
    skin: [0x1b1d24, .92], armor: [0x0a0b0f, 1, .14, .35], leather: [0x0e0e12, .9], dreads: [0x08080b, .9], metal: [0x3a3e4a, .9, .18, .9], bone: [0x4a4d57, .8], plasma: 0xaab4ff,
    marks: { armor: { kind: 'cracks', color: 0x8d93a6, scale: 5 }, skin: { kind: 'cracks', color: 0x3c404e, scale: 3.4 } } },
  { id: 'bone_trophy', label: 'Trophée d’os', note: 'Plaques d’ivoire gravées sur peau sombre.', swatch: ['#e2d3ab', '#3a2b20'],
    skin: [0x5a4634, .8], armor: [0xe6d8b2, 1, .7, .02], leather: [0x4a2f1f, .8], dreads: [0x2a1c14, .8], metal: [0xcdbf98, .85, .6, .1], bone: [0xf2e8cb, 1],
    marks: { armor: { kind: 'runes', color: 0x5a3820, scale: 7 } } },
  { id: 'blood_ceremony', label: 'Cérémonie du sang', note: 'Armure noire, peintures rouges rituelles.', swatch: ['#8d0f14', '#1d1516'],
    skin: [0x74583f, .55], armor: [0x1c1416, 1, .42, .55], leather: [0x3a0e10, .9], dreads: [0x240c0d, .85], metal: [0xb08a55, .85, .35, .85], plasma: 0xff2a1a,
    marks: { armor: { kind: 'smears', color: 0xa50d12, scale: 2.2 }, skin: { kind: 'smears', color: 0x8d0f14, scale: 1.7 } } },
  { id: 'snow', label: 'Chasse blanche', note: 'Peau de givre et plaques pâles.', swatch: ['#e9f1f5', '#7f97a6'],
    skin: [0xc4cfd4, .88], armor: [0xeef4f7, 1, .55, .15], leather: [0x8b98a0, .9], dreads: [0x9fb0ba, .85], metal: [0xd5e2ea, .8, .3, .8], bone: [0xf6f8f4, .9], plasma: 0x9fe4ff,
    marks: { armor: { kind: 'blotches', color: 0x8ba3b1, scale: 2.6 }, skin: { kind: 'blotches', color: 0x7b919e, scale: 2.2 } } },
  { id: 'jungle', label: 'Canopée', note: 'Rayures vert sombre du sous-bois.', swatch: ['#5f8a2f', '#1a2a12'],
    skin: [0x7c9a45, .88], armor: [0x3c5a2a, 1, .72, .15], leather: [0x3b3418, .85], dreads: [0x1d2a12, .85], metal: [0x7d8a5e, .8, .5, .5], plasma: 0xc8ff4a,
    marks: { armor: { kind: 'blotches', color: 0x16240f, scale: 2.4 }, skin: { kind: 'stripes', color: 0x17240e, scale: 2.4 } } },
  { id: 'ember', label: 'Braise', note: 'Charbon fendu par la lave.', swatch: ['#ff6a14', '#1a1110'],
    skin: [0x3a2a26, .9], armor: [0x17100f, 1, .8, .2], leather: [0x1e1210, .9], dreads: [0x160d0c, .9], metal: [0x5c4438, .85, .55, .7], plasma: 0xff7a1e,
    marks: { armor: { kind: 'cracks', color: 0xff5a0c, scale: 3.6, glow: 1.9 }, skin: { kind: 'cracks', color: 0xff3d08, scale: 2.8, glow: 1.2 } } },
  { id: 'abyss', label: 'Abysses', note: 'Bleu nuit et points bioluminescents.', swatch: ['#12d8e6', '#07182e'],
    skin: [0x14365a, .92], armor: [0x0a2036, 1, .3, .4], leather: [0x0b1626, .9], dreads: [0x0c2c48, .9], metal: [0x2f6f8c, .85, .3, .8], plasma: 0x2af0ff,
    marks: { armor: { kind: 'spots', color: 0x16e0f0, scale: 7, glow: 1.8 }, skin: { kind: 'spots', color: 0x1ff5d2, scale: 8, glow: 2.2 } } },
  { id: 'ancient_bronze', label: 'Bronze ancien', note: 'Bronze patiné de vert-de-gris.', swatch: ['#a8672c', '#3f8c78'],
    skin: [0x7a5a3c, .5], armor: [0xa8672c, 1, .42, .85], leather: [0x4a2c18, .85], dreads: [0x2b1a10, .8], metal: [0xc98a42, .95, .34, .9], bone: [0xc9a56a, .8], plasma: 0x6cffd0,
    marks: { armor: { kind: 'blotches', color: 0x3f8c78, scale: 3.4 } } },
  { id: 'spectral', label: 'Spectral', note: 'Pâleur de revenant, glyphes bleus.', swatch: ['#bfe4ff', '#39557a'],
    skin: [0x9db6cc, .92], armor: [0x5e7894, 1, .35, .35], leather: [0x3f5168, .9], dreads: [0xb8d3e8, .9], metal: [0xbfd8ea, .9, .22, .85], bone: [0xdcecf6, .9], plasma: 0x8fd0ff,
    marks: { armor: { kind: 'runes', color: 0x7cc8ff, scale: 6.5, glow: 1.7 }, skin: { kind: 'smears', color: 0x50739a, scale: 1.6 } } },
  { id: 'emerald_runes', label: 'Runes émeraude', note: 'Acier noirci gravé de runes vertes.', swatch: ['#22e07a', '#20282a'],
    skin: [0x55604a, .6], armor: [0x20282a, 1, .34, .75], leather: [0x1c2420, .85], dreads: [0x121a16, .85], metal: [0x7d9088, .85, .28, .9], plasma: 0x3dff8c,
    marks: { armor: { kind: 'runes', color: 0x1fe87a, scale: 7, glow: 2.2 } } },
  { id: 'red_desert', label: 'Désert rouge', note: 'Ocre, sable et zébrures brûlées.', swatch: ['#c8743a', '#e6c48c'],
    skin: [0xb8733f, .88], armor: [0xd9b27a, 1, .82, .06], leather: [0x6b3a20, .85], dreads: [0x4a2414, .85], metal: [0xb58a5a, .8, .5, .6], bone: [0xf0dcae, .9], plasma: 0xffc04a,
    marks: { armor: { kind: 'smears', color: 0x8c4322, scale: 2.4 }, skin: { kind: 'stripes', color: 0x5a2614, scale: 2 } } },
  { id: 'storm', label: 'Tempête', note: 'Violet d’orage traversé d’éclairs.', swatch: ['#b184ff', '#221a38'],
    skin: [0x4a3d6b, .9], armor: [0x221a38, 1, .3, .6], leather: [0x1d1730, .9], dreads: [0x2f2350, .9], metal: [0x8d86b8, .85, .25, .9], plasma: 0xc79bff,
    marks: { armor: { kind: 'cracks', color: 0xb98cff, scale: 3.2, glow: 1.9 }, skin: { kind: 'stripes', color: 0x241a42, scale: 1.8 } } }
]);
const BY_ID = new Map(HUNTER_SKINS.map(skin => [skin.id, skin]));
export const hunterSkin = id => BY_ID.get(id) ?? BY_ID.get(DEFAULT_HUNTER_SKIN);
/** Unknown, missing or old saved values fall back to the hunter's own look; so does the reference mode. */
export const resolveHunterSkin = (id, fidelityMode) => fidelityMode === 'faithful' ? DEFAULT_HUNTER_SKIN : hunterSkin(id).id;
