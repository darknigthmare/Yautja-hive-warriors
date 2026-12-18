/* Codex scoped to the works recorded in the preserved 27 October audit and
 * aligned with darknigthmare/Yautja_Base @ 32018b8 (18 Dec 2026, 1 071 entities).
 * Licensed products, creator accounts and project adaptations are explicit.
 * A reference here does not certify a rendered asset or a universal taxonomy. */
import {
  YAUTJA_BASE_AUTHORITY,
  YAUTJA_BASE_REGISTRY,
  getYautjaBaseDossierSummary,
  getYautjaBaseReviewIssues,
  resolveYautjaBaseBiomask,
  getYautjaBaseSharedArsenalCandidate
} from '../data/YautjaBaseRegistry.js';
import { BOSS_REGISTRY } from '../data/BossRegistry.js';
import { PLAYABLE_HUNTERS_DATA, ULTIMATE_YAUTJA_ARMORY, COMPLETE_YAUTJA_ARMORY } from '../data/charactersData.js';
import { hunterMusouProfile } from '../data/hunterMusouProfiles.js';
import { LEVELS_DATA } from '../data/levelsData.js';
import {
  getBiomeIllustration,
  getDedicatedTacticalIcon,
  getHunterIllustration,
  renderAaaBiomeVisual,
  renderAaaHunterVisual
} from './ModernAaaVisualAssets.js';

export const LORE_SOURCES = Object.freeze({
  "X-S01": {
    "label": "Manuel Extinction",
    "title": "Aliens versus Predator: Extinction — manuel officiel PS2",
    "url": "https://gamingalexandria.com/ps2/Aliens%20Versus%20Predator%20Extinction/Aliens%20Versus%20Predator%20Extinction%20-%20Manual.pdf",
    "type": "Manuel primaire ; copie archivée par Gaming Alexandria"
  },
  "X-S02": {
    "label": "Cold Iron · Fireteam Elite",
    "title": "Aliens: Fireteam Elite — Release Notes",
    "url": "https://www.aliensfireteamelite.com/en/releasenotes/",
    "type": "Documentation officielle du développeur"
  },
  "X-S06": {
    "label": "NECA · Covenant",
    "title": "Alien: Covenant products revealed",
    "url": "https://store.necaonline.com/blogs/news/massive-photo-gallery-alien-covenant-products-revealed-1",
    "type": "Présentation officielle de produits licenciés"
  },
  "X-S10": {
    "label": "NECA · Predalien",
    "title": "Aliens vs. Predator: Requiem — Predalien Hybrid",
    "url": "https://store.necaonline.com/blogs/news/two-beasts-packaged",
    "type": "Présentation officielle de produit licencié"
  },
  "X-S14": {
    "label": "Legacy Effects · Romulus",
    "title": "Alien: Romulus — creature production",
    "url": "https://www.legacyefx.com/alien-romulus",
    "type": "Source primaire des créateurs des effets physiques"
  },
  "Y-S01": {
    "label": "Studio · Predator",
    "title": "Predator — fiche officielle du film",
    "url": "https://www.20thcenturystudios.com/movies/predator",
    "type": "Studio / synopsis"
  },
  "Y-S02": {
    "label": "NECA · Jungle Hunter",
    "title": "Ultimate Jungle Hunter — catalogue NECA",
    "url": "https://store.necaonline.com/products/predator-ultimate-jungle-hunter-7-scale-action-figure",
    "type": "Catalogue licencié"
  },
  "Y-S03": {
    "label": "IllFonic · Hunting Grounds",
    "title": "Predator: Hunting Grounds — classes DLC officielles",
    "url": "https://predator.illfonic.com/",
    "type": "Développeur / catalogue du jeu"
  },
  "Y-S05": {
    "label": "Studio · Prey",
    "title": "Prey — fiche officielle du film",
    "url": "https://www.20thcenturystudios.com/movies/prey",
    "type": "Studio / synopsis"
  },
  "Y-S06": {
    "label": "NECA · Feral",
    "title": "Prey — ULTRAmate Feral Predator",
    "url": "https://store.necaonline.com/collections/pre-orders/products/prey-ultramate-feral-predator-7-inch-scale-action-figure",
    "type": "Catalogue licencié"
  },
  "Y-S07": {
    "label": "IllFonic · Alpha",
    "title": "July free update comes to Predator: Hunting Grounds",
    "url": "https://blog.playstation.com/?p=333379",
    "type": "Développeur / annonce"
  },
  "Y-S08": {
    "label": "IllFonic · partenariat NECA",
    "title": "Predator: Hunting Grounds August update",
    "url": "https://blog.playstation.com/2020/08/19/predator-hunting-grounds-august-update/",
    "type": "Développeur / annonce"
  },
  "Y-S10": {
    "label": "IllFonic · trio AVP",
    "title": "Hunting Party DLC Pack 3 — Patch Notes 2.47",
    "url": "https://forum.predator.illfonic.com/t/hunting-party-dlc-pack-3/29879",
    "type": "Annonce officielle du développeur, premier message uniquement"
  },
  "Y-S11": {
    "label": "NECA · Greyback",
    "title": "Predators 1/4 Scale — Elder / Greyback",
    "url": "https://store.necaonline.com/blogs/news/shipping-predators-1-4-scale-nightmare-on-elm-st-series-4-kick-ass-2-prop-replicas",
    "type": "Catalogue licencié"
  },
  "Y-S19": {
    "label": "NECA · Bad Blood et Enforcer",
    "title": "Ultimate Bad Blood & Enforcer — série Dark Horse",
    "url": "https://store.necaonline.com/blogs/news/shipping-this-week-nightmare-on-elm-street-accessory-set-ultimate-bad-blood-enforcer-predator-2-pack-1",
    "type": "Catalogue licencié"
  },
  "Y-S20": {
    "label": "NECA · Enforcer",
    "title": "Closer Look: Enforcer Predator",
    "url": "https://store.necaonline.com/blogs/behind-the-scenes/closer-look-enforcer-predator-action-figure-from-series-12",
    "type": "Catalogue licencié"
  },
  "UR-S01": {
    "label": "Emballage Alpha NECA, reproduit",
    "title": "NECA Alpha Predator — texte du dos de l’emballage, photographie de presse",
    "url": "https://toy-wizards.com/2020/05/13/neca-alpha-predator-box-images-and-pre-order-info/",
    "type": "Document primaire licencié reproduit : emballage NECA, photographie inspectée"
  },
  "RC-S01": {
    "label": "NECA · Ingénieurs",
    "title": "Prometheus Has Landed! — Engineers, Pressure Suit et Chair Suit",
    "url": "https://store.necaonline.com/blogs/news/prometheus-has-landed",
    "type": "Source primaire licenciée"
  },
  "H2-S22": {
    "label": "NECA · Bishop",
    "title": "NECA — Android Bishop, Aliens",
    "url": "https://store.necaonline.com/products/aliens-android-bishop-7-inch-scale-action-figure-series-3",
    "type": "Source primaire sous licence"
  },
  "H2-S23": {
    "label": "Créateurs · synthétiques Alien",
    "title": "MovieMaker — entretien direct avec Scott, Álvarez, Spaeny et Jonsson",
    "url": "https://www.moviemaker.com/alien-romulus-cover-story/",
    "type": "Source primaire : témoignages directs des créateurs et interprètes"
  }
});

export const LORE_ENTRIES = {
  "ranks": [
    {
      "id": "unblooded",
      "title": "UNBLOODED — AVANT L’ÉPREUVE",
      "desc": "Le projet emploie ce statut pour un chasseur avant son épreuve. Le rite de référence est celui du trio Celtic, Chopper et Scar, présenté comme Young Blood dans le cadre d’AVP.",
      "scope": "Cadre AVP (2004) / présentation Hunting Grounds",
      "provenance": "reference-and-adaptation",
      "sourceIds": [
        "Y-S10"
      ]
    },
    {
      "id": "young_blood",
      "title": "YOUNG BLOOD — LE TRIO D’AVP",
      "desc": "Celtic, Chopper et Scar sont envoyés chasser des xénomorphes lors d’une épreuve. Ce repère concerne cette incarnation du trio.",
      "scope": "AVP (2004) / présentation Hunting Grounds",
      "sourceIds": [
        "Y-S10"
      ],
      "provenance": "reference"
    },
    {
      "id": "blooded",
      "title": "BLOODED — LE STATUT DE SCAR",
      "desc": "Scar est présenté comme devenu Blooded après avoir tué un xénomorphe. L’arsenal disponible dans nos missions se choisit selon le personnage, l’œuvre et le mode de jeu.",
      "scope": "AVP (2004) / présentation Hunting Grounds",
      "provenance": "reference-and-adaptation",
      "sourceIds": [
        "Y-S10"
      ]
    },
    {
      "id": "veteran_wolf",
      "title": "VÉTÉRAN — WOLF",
      "desc": "Wolf est un chasseur vétéran envoyé contenir une infestation au Colorado. Son rôle de nettoyeur et son équipement appartiennent à cette mission.",
      "scope": "AVP: Requiem / incarnation Hunting Grounds",
      "sourceIds": [
        "Y-S03"
      ],
      "provenance": "reference"
    },
    {
      "id": "elder_greyback",
      "title": "ELDER ET CHEF — GREYBACK",
      "desc": "Greyback est identifié comme Elder et chef du groupe de chasseurs de Predator 2. L’ancienneté, la fonction de chef et une classe jouable sont des informations distinctes.",
      "scope": "Predator 2 · notice du personnage",
      "sourceIds": [
        "Y-S11"
      ],
      "provenance": "reference"
    },
    {
      "id": "bad_blood",
      "title": "BAD BLOOD — L’INDIVIDU DU COMIC",
      "desc": "Bad Blood et le chasseur Enforcer sont deux individus du récit Predator: Bad Blood. Leur confrontation sert de référence aux traques adaptées du projet.",
      "scope": "Predator: Bad Blood · Dark Horse / notice NECA",
      "provenance": "reference-and-adaptation",
      "sourceIds": [
        "Y-S19",
        "Y-S20"
      ]
    },
    {
      "id": "alpha_incarnations",
      "title": "ALPHA — HUNTING GROUNDS ET RÉCIT NECA",
      "desc": "Hunting Grounds présente une classe Alpha avec sa faucille. Le récit de l’emballage NECA décrit les Hish-qu-Ten, les Amengi et la révolte menée par Alpha. Ces deux provenances restent identifiées séparément.",
      "scope": "Hunting Grounds / récit licencié de l’emballage Alpha NECA",
      "sourceIds": [
        "Y-S07",
        "Y-S08",
        "UR-S01"
      ],
      "provenance": "reference"
    },
    {
      "id": "seven_ranks_tradition",
      "title": "LES SEPT RANGS DU PROJET — DISTINCTION RANGS, FONCTIONS ET STATUT",
      "desc": "Pour la cohérence avec Yautja : La Longue Chasse, le projet distingue sept rangs ordonnés (Youngling, Unblooded, Young Blood, Blooded, Elite, Elder, Ancient), des fonctions situées (Adjutant, Enforcer, Mentor) et le statut de renégat (Bad Blood). Dans Yautja_Base (yautja-culture-ranks, statut to_verify), aucune échelle universelle inter-œuvres n’est établie.",
      "scope": "Convention éditoriale du projet (HW-CAN-02) · Yautja_Base to_verify",
      "provenance": "adaptation",
      "sourceIds": []
    }
  ],
  "code": [
    {
      "id": "situated_traditions",
      "title": "TRADITIONS SITUÉES — AUCUN CODE UNIVERSEL CERTIFIÉ",
      "desc": "Les chroniques rapportent des règles d’engagement situées : lire la capacité de riposte de la proie, épargner un non-combattant désarmé, respecter l’épreuve d’initiation. Conformément à Yautja_Base (yautja-culture-honor-code, statut to_verify), ces pratiques sont documentées œuvre par œuvre sans affirmer une loi biologique universelle.",
      "scope": "Tradition des chroniques (HW-CAN-03) · Yautja_Base to_verify",
      "provenance": "reference-and-adaptation",
      "sourceIds": [
        "Y-S01",
        "Y-S05"
      ]
    },
    {
      "id": "lex_and_cantrell",
      "title": "RECONNAISSANCE DE COMBATTANTE (LEX WOODS) ET PROIE ÉPARGNÉE (LEONA CANTRELL)",
      "desc": "Dans Alien vs. Predator (2004), Alexa « Lex » Woods reçoit une lance d’un Ancien en reconnaissance de son parcours de combattante face à la Reine (yautja-film-lex-recognition), et non pour grossesse. Le cas d’une adversaire épargnée parce qu’elle porte un enfant appartient à Leona Cantrell dans Predator 2 (1990).",
      "scope": "AVP (2004) et Predator 2 (1990) · distinction factuelle (HW-CAN-12)",
      "provenance": "reference",
      "sourceIds": [
        "Y-S10"
      ]
    },
    {
      "id": "jungle_hunt",
      "title": "LA CHASSE — JUNGLE HUNTER",
      "desc": "Dans Predator, le chasseur poursuit une équipe humaine dans la jungle et utilise le camouflage. Cette situation inspire les approches de chasse du jeu.",
      "scope": "Predator (1987)",
      "provenance": "reference-and-adaptation",
      "sourceIds": [
        "Y-S01",
        "Y-S02"
      ]
    },
    {
      "id": "avp_alliance",
      "title": "UNE ALLIANCE DANS AVP",
      "desc": "La présentation officielle de Scar mentionne sa victoire contre un xénomorphe et l’aide d’une humaine face à une Reine. Cette alliance appartient à ce récit.",
      "scope": "AVP (2004) / présentation Hunting Grounds",
      "sourceIds": [
        "Y-S10"
      ],
      "provenance": "reference"
    },
    {
      "id": "game_honor",
      "title": "HONNEUR ET TROPHÉES",
      "desc": "Le jeu conserve l’honneur acquis, les dépenses et les trophées. Une récompense déjà enregistrée ne se gagne qu’une fois ; ce registre sert aux achats de la forge.",
      "scope": "Règles de progression de Hive Warriors",
      "provenance": "adaptation",
      "sourceIds": []
    },
    {
      "id": "game_self_destruct",
      "title": "AUTO-DESTRUCTION — TOUCHE N",
      "desc": "Les profils qui disposent de l’autodestruction peuvent l’activer avec N. Son accès dépend du kit du chasseur et du mode sélectionné.",
      "scope": "Commandes et arsenal de Hive Warriors",
      "provenance": "adaptation",
      "sourceIds": []
    },
    {
      "id": "enforcer_hunt",
      "title": "LA TRAQUE D’ENFORCER",
      "desc": "La notice licenciée rattache Enforcer au comic Predator: Bad Blood et à la chasse des Bad Bloods. Les clans et les raisons d’une traque sont précisés par le scénario choisi.",
      "scope": "Predator: Bad Blood · notice du personnage",
      "provenance": "reference-and-adaptation",
      "sourceIds": [
        "Y-S19",
        "Y-S20"
      ]
    }
  ],
  "xenomorphs": [
    {
      "id": "ovomorph",
      "title": "ŒUF / OVOMORPHE",
      "desc": "Dans le cycle présenté par Extinction, l’œuf libère un Facehugger. Les œufs sont des structures reproductrices ; les combattants adultes disposent de leurs propres effectifs.",
      "scope": "Aliens versus Predator: Extinction",
      "sourceIds": [
        "X-S01"
      ],
      "provenance": "reference"
    },
    {
      "id": "facehugger",
      "title": "FACEHUGGER",
      "desc": "Le Facehugger implante le Chestburster dans le cycle Alien. Les variantes et leurs capacités se définissent selon l’œuvre concernée.",
      "scope": "Cycle Extinction / représentation Covenant",
      "sourceIds": [
        "X-S01",
        "X-S06"
      ],
      "provenance": "reference"
    },
    {
      "id": "chestburster",
      "title": "CHESTBURSTER",
      "desc": "Le Chestburster est un stade du cycle Alien, distinct de l’adulte. Les temps de maturation utilisés dans une mission sont des paramètres de son adaptation.",
      "scope": "Cycle Extinction / représentation Covenant",
      "provenance": "reference-and-adaptation",
      "sourceIds": [
        "X-S01",
        "X-S06"
      ]
    },
    {
      "id": "warrior_drone",
      "title": "WARRIOR ET DRONE — RÔLES PAR JEU",
      "desc": "Extinction distingue les rôles de Drone et de Warrior. Dans notre adaptation de LV-742, les Drones peuvent construire des nodules avec une ressource finie ; les profils des autres œuvres conservent leur propre périmètre.",
      "scope": "Aliens versus Predator: Extinction / adaptation LV-742",
      "provenance": "reference-and-adaptation",
      "sourceIds": [
        "X-S01"
      ]
    },
    {
      "id": "praetorian",
      "title": "PRAETORIAN — PROFIL DE JEU",
      "desc": "Extinction inclut le Praetorian et ses métamorphoses. Le rôle, l’échelle et les capacités d’une rencontre sont définis par l’incarnation choisie.",
      "scope": "Aliens versus Predator: Extinction",
      "sourceIds": [
        "X-S01"
      ],
      "provenance": "reference"
    },
    {
      "id": "predalien",
      "title": "PREDALIEN — REQUIEM",
      "desc": "La notice de Requiem identifie le Predalien Hybrid. Les rencontres agrandies et leurs phases de combat dans Hive Warriors sont des adaptations du projet.",
      "scope": "AVP: Requiem / rencontres adaptées",
      "provenance": "reference-and-adaptation",
      "sourceIds": [
        "X-S10"
      ]
    },
    {
      "id": "offspring",
      "title": "THE OFFSPRING — ROMULUS",
      "desc": "Legacy Effects présente le design et le maquillage de l’Offspring pour Alien: Romulus. Le modèle, la taille et les attaques de notre rencontre restent une interprétation de jeu.",
      "scope": "Alien: Romulus (2024) / rencontre adaptée",
      "provenance": "reference-and-adaptation",
      "sourceIds": [
        "X-S14"
      ]
    },
    {
      "id": "queen",
      "title": "REINE XÉNOMORPHE",
      "desc": "Extinction inclut une Reine dans son cycle et ses unités. Chaque mission du projet précise l’identité de sa Reine ; les titres et capacités des autres œuvres gardent leur propre provenance.",
      "scope": "Aliens versus Predator: Extinction / missions adaptées",
      "provenance": "reference-and-adaptation",
      "sourceIds": [
        "X-S01"
      ]
    }
  ],
  "engineers": [
    {
      "id": "engineer",
      "title": "INGÉNIEUR — PROMETHEUS",
      "desc": "La notice licenciée de Prometheus présente l’Engineer en Pressure Suit et en Chair Suit. Le bouclier de phase et le vortex de notre boss sont des mécanismes créés pour Hive Warriors.",
      "scope": "Prometheus / rencontre adaptée",
      "provenance": "reference-and-adaptation",
      "sourceIds": [
        "RC-S01"
      ]
    },
    {
      "id": "synthetic_affiliation",
      "title": "SYNTHÉTIQUES — PERSONNAGES ET AFFILIATIONS",
      "desc": "Ash, Bishop et Andy sont des personnages synthétiques avec des rôles et des relations propres à leur récit. Les alliances des unités du jeu dépendent de la mission et de leur affiliation.",
      "scope": "Alien, Aliens et Romulus / affiliations de mission",
      "provenance": "reference-and-adaptation",
      "sourceIds": [
        "H2-S22",
        "H2-S23"
      ]
    },
    {
      "id": "feral_arsenal",
      "title": "FERAL — MASQUE, BOLT GUN ET BOUCLIER",
      "desc": "Prey présente un adversaire doté d’un arsenal avancé. La notice Feral réunit masque osseux, lance-projectiles guidés, bouclier et Combistick. Cet équipement est rattaché à son incarnation de Prey.",
      "scope": "Prey (2022) · film et notice licenciée",
      "sourceIds": [
        "Y-S05",
        "Y-S06"
      ],
      "provenance": "reference"
    }
  ]
};

const PROVENANCE_LABELS = Object.freeze({
  reference: 'Repère d’œuvre',
  adaptation: 'Règle du jeu',
  'reference-and-adaptation': 'Œuvre et adaptation du jeu'
});

export class LoreCodexManager {
  constructor() {
    this.modal = document.getElementById('codex-modal');
    this.contentBox = document.getElementById('codex-content-container');
    this.searchInput = document.getElementById('codex-search-input');
    this.searchQuery = '';
    this.activeTab = 'ranks';
    this.setupListeners();
  }

  _normalizeQuery(text) {
    return String(text ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
  }

  matchesSearch(...fields) {
    const q = this._normalizeQuery(this.searchQuery);
    if (!q) return true;
    return this._normalizeQuery(fields.filter(Boolean).join(' ')).includes(q);
  }

  setupListeners() {
    const btnOpen = document.getElementById('btn-open-codex');
    if (btnOpen) {
      btnOpen.addEventListener('click', () => this.open());
    }

    const btnClose = document.getElementById('btn-close-codex');
    if (btnClose) {
      btnClose.addEventListener('click', () => this.close());
    }

    if (this.searchInput) {
      this.searchInput.addEventListener('input', () => {
        this.searchQuery = this.searchInput.value ?? '';
        this.renderTabContent();
      });
    }

    document.querySelectorAll('.codex-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.codex-tab-btn').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        this.activeTab = btn.dataset.tab;
        this.renderTabContent();
      });
    });
  }

  open() {
    this.renderTabContent();
    if (this.modal) {
      if (window.game?.ui) window.game.ui.showScreen(this.modal);
      else this.modal.classList.remove('hidden');
    }
  }

  close() {
    if (window.game?.ui) window.game.ui.showScreen(window.game.ui.mainMenu);
    else if (this.modal) this.modal.classList.add('hidden');
  }

  renderTabContent() {
    if (!this.contentBox) return;
    this.contentBox.innerHTML = '';

    if (this.activeTab === 'yautja_base') {
      this.renderYautjaBaseTab();
      return;
    }
    if (this.activeTab === 'hunters') {
      this.renderHuntersTab();
      return;
    }
    if (this.activeTab === 'bosses') {
      this.renderBossesTab();
      return;
    }
    if (this.activeTab === 'armory') {
      this.renderArmoryTab();
      return;
    }
    if (this.activeTab === 'atlas') {
      this.renderAtlasTab();
      return;
    }

    const list = (LORE_ENTRIES[this.activeTab] || []).filter(item =>
      this.matchesSearch(item.title, item.desc, item.scope, item.id)
    );
    list.forEach(item => {
      const card = document.createElement('div');
      card.className = 'codex-entry-card tactical-square-slot';

      const cornerTL = document.createElement('span');
      cornerTL.className = 'slot-bracket-corner top-left';
      const cornerBR = document.createElement('span');
      cornerBR.className = 'slot-bracket-corner bottom-right';
      card.appendChild(cornerTL);
      card.appendChild(cornerBR);

      const title = document.createElement('h3');
      title.innerText = item.title;
      card.appendChild(title);

      const context = document.createElement('p');
      context.className = 'codex-entry-context';
      context.textContent = `${PROVENANCE_LABELS[item.provenance]} · ${item.scope}`;
      card.appendChild(context);

      const desc = document.createElement('p');
      desc.innerText = item.desc;
      card.appendChild(desc);

      if (item.sourceIds?.length) {
        const references = document.createElement('p');
        references.className = 'codex-entry-sources';
        references.appendChild(document.createTextNode('Sources : '));
        item.sourceIds.forEach((sourceId, index) => {
          const source = LORE_SOURCES[sourceId];
          if (index) references.appendChild(document.createTextNode(' · '));
          const link = document.createElement('a');
          link.href = source.url;
          link.textContent = source.label;
          link.title = `${source.title} — ${source.type}`;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          references.appendChild(link);
        });
        card.appendChild(references);
      }

      this.contentBox.appendChild(card);
    });
  }

  renderYautjaBaseTab() {
    const featuredIds = [
      'yautja-film-jungle-hunter',
      'yautja-film-city-hunter',
      'yautja-film-wolf',
      'yautja-film-feral',
      'yautja-game-phg-class-alpha',
      'yautja-game-phg-class-samurai',
      'yautja-game-phg-class-viking',
      'yautja-film-scar',
      'yautja-film-celtic',
      'yautja-film-chopper',
      'yautja-film-berserker',
      'yautja-film-tracker',
      'yautja-film-falconer',
      'yautja-print-ahab',
      'yautja-game-concrete-scarface',
      'yautja-film-dek',
      'yautja-film-classic',
      'yautja-film-fugitive',
      'yautja-film-elder',
      'yautja-print-golden-angel',
      'yautja-film-elder-avp',
      'yautja-game-2010-dark',
      'yautja-film-killer-pilot',
      'yautja-print-broken-tusk',
      'yautja-print-dachande',
      'yautja-print-enforcer',
      'yautja-print-bad-blood',
      'yautja-game-avp2-prince',
      'yautja-film-upgrade',
      'yautja-film-killer-viking',
      'yautja-film-killer-samurai',
      'yautja-print-stalker',
      'yautja-film-grendel-king',
      'yautja-film-kalisk',
      'yautja-game-jaguar-camp-golgotha',
      'yautja-game-snes-new-shanghai',
      'yautja-print-prosperity',
      'yautja-print-lv363',
      'yautja-game-phg-class-cleopatra',
      'yautja-game-phg-class-anubis',
      'yautja-game-phg-class-valkyrie',
      'yautja-game-phg-class-pirate',
      'yautja-game-2010-lord',
      'yautja-print-big-mama',
      'yautja-game-phg-map-overgrowth',
      'yautja-game-phg-map-backwater',
      'yautja-game-phg-map-excavation',
      'yautja-print-bloodshed-arena',
      'yautja-game-phg-class-bionic',
      'yautja-game-phg-class-emissary',
      'yautja-game-phg-class-oni',
      'yautja-print-hornhead',
      'yautja-print-lasershot',
      'yautja-game-capcom-warrior',
      'yautja-game-capcom-mad-predator',
      'yautja-game-phg-map-airstrip',
      'yautja-game-phg-map-headquarters',
      'yautja-game-phg-map-derailed',
      'yautja-game-gb-alpha-centauri3',
      'yautja-game-primal-ancient',
      'yautja-game-extinction-vanguard',
      'yautja-game-extinction-military-blazer',
      'yautja-game-extinction-military-hydra',
      'yautja-game-phg-class-amazon',
      'yautja-game-phg-class-witch',
      'yautja-print-hybrid-king',
      'yautja-print-wakanda',
      'yautja-print-human-sphere',
      'yautja-game-2010-spartan',
      'yautja-print-smiley',
      'yautja-print-top-knot',
      'yautja-game-phg-class-exiled',
      'yautja-game-phg-class-jotun',
      'yautja-print-hive-wars',
      'yautja-game-concrete-stone-heart',
      'yautja-game-concrete-new-way-city',
      'yautja-game-ghosts-ruins',
      'yautja-print-midnight',
      'yautja-print-felicity',
      'yautja-game-concrete-long-spear',
      'yautja-game-concrete-swift-knife',
      'yautja-game-phg-class-gladiator',
      'yautja-game-capcom-hunter',
      'yautja-print-nightstorm',
      'yautja-game-extinction-spear-master',
      'yautja-print-marvel-king',
      'yautja-game-fortnite-stronghold',
      'yautja-game-extinction-brawler',
      'yautja-game-extinction-disc-master',
      'yautja-game-extinction-stalker',
      'yautja-game-phg-class-exalted',
      'yautja-game-phg-class-captured',
      'yautja-game-phg-class-father',
      'yautja-game-gb-last-predator',
      'yautja-game-jaguar-young-warrior',
      'yautja-print-super-last',
      'yautja-print-theta',
      'yautja-game-mkx-guest',
      'yautja-film-kwei',
      'yautja-print-lava-planet',
      'yautja-print-viper',
      'yautja-game-capcom-razor-claws',
      'yautja-print-cracked-tusk',
      'yautja-print-ghost',
      'yautja-print-scavage',
      'yautja-print-spiked-tail',
      'yautja-game-capcom-chrysalis',
      'yautja-print-hish',
      'yautja-game-extinction-hunter',
      'yautja-print-hashori',
      'yautja-print-widow-clan',
      'yautja-print-renegade',
      'yautja-print-shesh-kuk',
      'yautja-print-shorty-war',
      'yautja-print-shorty-hunters-planet',
      'yautja-print-skinner',
      'yautja-print-tichinde',
      'yautja-print-predator-archie',
      'yautja-game-concrete-hunter-borgia',
      'yautja-game-capcom-arachnoid',
      'yautja-game-extinction-vydrach',
      'yautja-print-machiko',
      'yautja-game-concrete-borgia-industries',
      'yautja-print-chigusa',
      'yautja-film-lost-tribe',
      'yautja-film-dek-clan',
      'yautja-game-capcom-linn',
      'yautja-game-capcom-dutch',
      'yautja-film-sewers-avpr',
      'yautja-game-2010-lord-sarcophagus',
      'yautja-print-caparis',
      'yautja-film-initiation-avp',
      'yautja-film-lex-recognition',
      'yautja-film-earned-equipment',
      'yautja-print-kalakta',
      'yautja-print-yaquita',
      'yautja-print-ny-ytap',
      'yautja-print-candidate-wakanda-prince',
      'yautja-reference-lost-tribe-guardian',
      'yautja-reference-lost-tribe-shaman',
      'yautja-film-badlands25-skiff',
      'yautja-film-avp04-grid',
      'yautja-game-2010-character-specimen-6',
      'yautja-film-predators10-river-ghost',
      'yautja-game-location-avp2-primal-hunt-lv-1201',
      'yautja-culture-honor-code',
      'yautja-culture-ranks'
    ];
    const verificationLabels = {
      verified: 'VERIFIED · Borné aux sources citées',
      partial: 'PARTIAL · En cours d’instruction',
      to_verify: 'TO_VERIFY · Lacune documentaire suivie'
    };

    const banner = document.createElement('div');
    banner.className = 'codex-entry-card tactical-square-slot';
    const bTL = document.createElement('span'); bTL.className = 'slot-bracket-corner top-left';
    const bBR = document.createElement('span'); bBR.className = 'slot-bracket-corner bottom-right';
    banner.appendChild(bTL); banner.appendChild(bBR);
    const bTitle = document.createElement('h3');
    bTitle.innerText = `PONT HORS LIGNE YAUTJA_BASE v${YAUTJA_BASE_AUTHORITY.version} (${YAUTJA_BASE_REGISTRY.size} FICHES)`;
    banner.appendChild(bTitle);
    const bCtx = document.createElement('p');
    bCtx.className = 'codex-entry-context';
    bCtx.textContent = `Commit épinglé ${YAUTJA_BASE_AUTHORITY.commit.slice(0, 7)} · ${YAUTJA_BASE_REGISTRY.worksCount} œuvres · ${YAUTJA_BASE_REGISTRY.sourcesCount} sources · ${YAUTJA_BASE_REGISTRY.bindingsCount} liaisons locales · Fidélité visuelle 1:1 : non certifiée`;
    banner.appendChild(bCtx);
    const bDesc = document.createElement('p');
    bDesc.innerText = 'Ce référentiel hors ligne relie les identifiants du jeu aux notices documentées par œuvre sans écraser les statistiques, sauvegardes ou adaptations de gameplay.';
    banner.appendChild(bDesc);
    this.contentBox.appendChild(banner);

    for (const id of featuredIds) {
      const dossier = getYautjaBaseDossierSummary(id);
      if (!dossier) continue;
      if (!this.matchesSearch(dossier.name, dossier.id, dossier.summary, dossier.notes, dossier.continuity)) continue;
      const card = document.createElement('div');
      card.className = 'codex-entry-card tactical-square-slot';
      const cTL = document.createElement('span'); cTL.className = 'slot-bracket-corner top-left';
      const cBR = document.createElement('span'); cBR.className = 'slot-bracket-corner bottom-right';
      card.appendChild(cTL); card.appendChild(cBR);

      const title = document.createElement('h3');
      title.innerText = `${dossier.name.toUpperCase()} [${dossier.id}]`;
      card.appendChild(title);

      const context = document.createElement('p');
      context.className = 'codex-entry-context';
      const workTitles = dossier.works.map(w => w.title).join(' · ') || dossier.continuity;
      context.textContent = `${verificationLabels[dossier.verification] ?? dossier.verification} · ${workTitles}`;
      card.appendChild(context);

      const desc = document.createElement('p');
      desc.innerText = dossier.notes ? `${dossier.summary} ${dossier.notes}` : dossier.summary;
      card.appendChild(desc);

      if (dossier.sources.length) {
        const references = document.createElement('p');
        references.className = 'codex-entry-sources';
        references.appendChild(document.createTextNode('Sources Yautja_Base : '));
        dossier.sources.forEach((source, index) => {
          if (index) references.appendChild(document.createTextNode(' · '));
          if (source.url) {
            const link = document.createElement('a');
            link.href = source.url;
            link.textContent = source.title;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            references.appendChild(link);
          } else {
            references.appendChild(document.createTextNode(source.title));
          }
        });
        card.appendChild(references);
      }

      this.contentBox.appendChild(card);
    }

    const caveats = [
      ...getYautjaBaseReviewIssues({ collection: 'hive-characters' }),
      ...getYautjaBaseReviewIssues({ collection: 'hive-armory' })
    ];
    const seenIssues = new Set();
    for (const issue of caveats) {
      if (seenIssues.has(issue.id)) continue;
      seenIssues.add(issue.id);
      const card = document.createElement('div');
      card.className = 'codex-entry-card tactical-square-slot';
      const cTL = document.createElement('span'); cTL.className = 'slot-bracket-corner top-left';
      const cBR = document.createElement('span'); cBR.className = 'slot-bracket-corner bottom-right';
      card.appendChild(cTL); card.appendChild(cBR);
      const title = document.createElement('h3');
      title.innerText = `RÉSERVE DOCUMENTAIRE — ${issue.id.toUpperCase()}`;
      card.appendChild(title);
      const context = document.createElement('p');
      context.className = 'codex-entry-context';
      context.textContent = `Audit Yautja_Base · Collections : ${(issue.collections ?? []).join(', ')}`;
      card.appendChild(context);
      const desc = document.createElement('p');
      desc.innerText = `${issue.observation} Règle : ${issue.resolution_rule}`;
      card.appendChild(desc);
      this.contentBox.appendChild(card);
    }
  }

  renderHuntersTab() {
    for (const hunter of PLAYABLE_HUNTERS_DATA) {
      const musou = hunterMusouProfile(hunter.id);
      const ybRef = hunter.yautjaBaseRefs?.[0] ?? null;
      const sourceLabel = hunter.reference?.continuity ?? hunter.reference?.sourceWork ?? 'Chroniques Yautja';
      if (!this.matchesSearch(hunter.name, hunter.id, hunter.classTag, hunter.lore, sourceLabel, musou?.name, ybRef?.id)) continue;

      const card = document.createElement('div');
      card.className = 'codex-entry-card tactical-square-slot codex-hunter-card';
      const cTL = document.createElement('span'); cTL.className = 'slot-bracket-corner top-left';
      const cBR = document.createElement('span'); cBR.className = 'slot-bracket-corner bottom-right';
      card.appendChild(cTL); card.appendChild(cBR);

      const portrait = document.createElement('div');
      portrait.className = 'codex-hunter-portrait miniature-illustration-frame';
      portrait.innerHTML = renderAaaHunterVisual(hunter.id);
      card.appendChild(portrait);

      const body = document.createElement('div');
      const title = document.createElement('h3');
      title.innerText = `${hunter.name.toUpperCase()} — ${hunter.classTag}`;
      body.appendChild(title);

      const context = document.createElement('p');
      context.className = 'codex-entry-context';
      const ybInfo = ybRef ? `Yautja_Base : ${ybRef.id} (${ybRef.verification})` : 'Adaptation de jeu';
      const maskRef = resolveYautjaBaseBiomask(hunter.id);
      const maskInfo = maskRef ? ` · Bio-Mask : ${maskRef.name}` : '';
      context.textContent = `${sourceLabel} · Musou : ${musou?.name ?? 'Surcharge'} · ${ybInfo}${maskInfo} · Non certifié 1:1`;
      body.appendChild(context);

      const desc = document.createElement('p');
      desc.innerText = `${hunter.lore} Arsenal : ${hunter.weapons?.primary ?? 'Lames'} · ${hunter.weapons?.special ?? 'Canon plasma'}.`;
      body.appendChild(desc);

      card.appendChild(body);
      this.contentBox.appendChild(card);
    }
  }

  renderBossesTab() {
    const speciesLabels = {
      xenomorph: 'XÉNOMORPHE',
      hybrid: 'HYBRIDE',
      neomorph: 'NÉOMORPHE',
      engineer: 'INGÉNIEUR',
      organism: 'MACRO-ORGANISME',
      yautja: 'YAUTJA',
      fauna: 'GRANDE PROIE (ASCENSION)'
    };
    for (const boss of Object.values(BOSS_REGISTRY)) {
      if (!this.matchesSearch(boss.label, boss.id, boss.species, boss.source, (boss.levels ?? []).join(' '))) continue;
      const card = document.createElement('div');
      card.className = 'codex-entry-card tactical-square-slot';
      const cTL = document.createElement('span'); cTL.className = 'slot-bracket-corner top-left';
      const cBR = document.createElement('span'); cBR.className = 'slot-bracket-corner bottom-right';
      card.appendChild(cTL); card.appendChild(cBR);

      const title = document.createElement('h3');
      title.innerText = `${(boss.label ?? boss.id).toUpperCase()} — ${boss.hp} PV`;
      card.appendChild(title);

      const context = document.createElement('p');
      context.className = 'codex-entry-context';
      context.textContent = `${speciesLabels[boss.species] ?? boss.species.toUpperCase()} · Gabarit ${boss.height} u · Attaques : ${(boss.attacks ?? []).join(', ')} · Modèle non certifié 1:1`;
      card.appendChild(context);

      const desc = document.createElement('p');
      const arenas = (boss.levels ?? []).length ? `Terrains associés : ${boss.levels.join(', ')}.` : (boss.ascension ? 'Rencontre finale dédiée du mode Ascension.' : 'Rencontre d’arène ou de survie.');
      desc.innerText = `Provenance : ${boss.source}. ${arenas}`;
      card.appendChild(desc);

      this.contentBox.appendChild(card);
    }
  }

  renderArmoryTab() {
    for (const item of COMPLETE_YAUTJA_ARMORY) {
      if (!this.matchesSearch(item.name, item.id, item.origin, item.category, item.yautjaBaseStatus)) continue;
      const card = document.createElement('div');
      card.className = 'codex-entry-card tactical-square-slot codex-armory-card';
      const cTL = document.createElement('span'); cTL.className = 'slot-bracket-corner top-left';
      const cBR = document.createElement('span'); cBR.className = 'slot-bracket-corner bottom-right';
      card.appendChild(cTL); card.appendChild(cBR);

      const iconWrap = document.createElement('div');
      iconWrap.className = 'slot-icon-container codex-armory-icon';
      iconWrap.innerHTML = getDedicatedTacticalIcon(item.id);
      card.appendChild(iconWrap);

      const title = document.createElement('h3');
      title.innerText = `${item.name.toUpperCase()} [${item.id}]`;
      card.appendChild(title);

      const ybRefs = item.yautjaBaseRefs ?? [];
      const sharedCand = !ybRefs.length ? getYautjaBaseSharedArsenalCandidate(item.id) : null;
      const ybLabel = ybRefs.length
        ? `Yautja_Base : ${ybRefs[0].name ?? ybRefs[0].canonicalName} (${ybRefs[0].verification})`
        : sharedCand?.entity
          ? `Candidat Yautja_Base : ${sharedCand.entity.name} (${sharedCand.entity.verification})`
          : `Statut Yautja_Base : ${item.yautjaBaseStatus ?? 'suivi'}`;
      const context = document.createElement('p');
      context.className = 'codex-entry-context';
      context.textContent = `Origine documentée : ${item.origin} · ${ybLabel}`;
      card.appendChild(context);

      const desc = document.createElement('p');
      desc.innerText = ybRefs[0]?.summary ?? sharedCand?.entity?.summary ?? 'Équipement répertorié dans l’index cross-média du jeu ; ses dégâts et temps de recharge constituent une adaptation de gameplay.';
      card.appendChild(desc);

      this.contentBox.appendChild(card);
    }
  }

  renderAtlasTab() {
    for (const lvl of LEVELS_DATA) {
      if (!this.matchesSearch(lvl.name, lvl.id, lvl.sourceWork, lvl.continuity, lvl.era, lvl.bossType, lvl.desc)) continue;
      const card = document.createElement('div');
      card.className = 'codex-entry-card tactical-square-slot codex-atlas-card';
      const cTL = document.createElement('span'); cTL.className = 'slot-bracket-corner top-left';
      const cBR = document.createElement('span'); cBR.className = 'slot-bracket-corner bottom-right';
      card.appendChild(cTL); card.appendChild(cBR);

      const preview = document.createElement('div');
      preview.className = 'codex-atlas-preview miniature-illustration-frame';
      preview.innerHTML = renderAaaBiomeVisual(lvl.id);
      card.appendChild(preview);

      const title = document.createElement('h3');
      title.innerText = lvl.name;
      card.appendChild(title);

      const context = document.createElement('p');
      context.className = 'codex-entry-context';
      context.textContent = `${lvl.sourceWork ?? 'Création'} · Époque : ${lvl.era ?? 'n/d'} · Continuité : ${lvl.continuity ?? 'adaptation'} · Boss : ${lvl.bossType}`;
      card.appendChild(context);

      const desc = document.createElement('p');
      desc.innerText = lvl.description ?? lvl.desc ?? '';
      card.appendChild(desc);

      this.contentBox.appendChild(card);
    }
  }
}
