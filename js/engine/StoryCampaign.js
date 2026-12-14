/* 5-Chapter Story Campaign Manager */

export const CAMPAIGN_CHAPTERS = [
  {
    chapter: 1,
    title: 'CHAPITRE I: INFILTRATION EN COLONIE',
    objective: 'Traversez la forêt de Gunnison et terrassez la Reine Prédalienne.',
    introNarrative: 'Un vaisseau éclaireur du clan s’est abîmé sous l’orage au Colorado. Effacez toute trace de la ruche et neutralisez l’hybride qui souille la forêt.',
    outroNarrative: 'La forêt de Gunnison retombe dans le silence. Le signal de détresse du vaisseau-mère pointe désormais vers une jungle plus ancienne.',
    targetKos: 30,
    levelId: 'gunnison_forest'
  },
  {
    chapter: 2,
    title: 'CHAPITRE II: LA JUNGLE MORTELLE',
    objective: 'Traversez Val Verde et remportez le duel contre le Jungle Hunter (affrontement alternatif).',
    introNarrative: 'Sous la canopée brûlante de Val Verde, un chasseur légendaire met votre maîtrise à l’épreuve au milieu d’un essaim croisé.',
    outroNarrative: 'Le duel de Val Verde est gravé sur vos lames. Les balises orbitales détectent l’ouverture cyclique d’une pyramide enfouie sous la glace.',
    targetKos: 50,
    levelId: 'val_verde_jungle'
  },
  {
    chapter: 3,
    title: 'CHAPITRE III: LES SECRETS DE LA PYRAMIDE',
    objective: 'Infiltrez la pyramide d\'Antarctique et éliminez sa Reine.',
    introNarrative: 'Les dalles coulissantes de Bouvetøya se referment toutes les quelques minutes. Franchissez les chambres sacrificielles jusqu’à la Reine enchaînée.',
    outroNarrative: 'La Reine antarctique gît sous la glace. Les coordonnées du monde-ruche d’origine s’illuminent sur votre gantelet.',
    targetKos: 80,
    levelId: 'antarctic_pyramid'
  },
  {
    chapter: 4,
    title: 'CHAPITRE IV: L\'ASSAUT DU CŒUR DE LA RUCHE',
    objective: 'Survivez aux assauts de Xenomorph Prime et abattez l\'Impératrice.',
    introNarrative: 'Xenomorph Prime pulse sous des couches de résine vivante et de tranchées acides. Brisez les lignes de la ruche jusqu’au trône de l’Impératrice.',
    outroNarrative: 'L’Impératrice matriarche s’effondre, mais une balise d’anomalie génétique résonne depuis une station humaine en orbite mourante.',
    targetKos: 120,
    levelId: 'xenomorph_prime'
  },
  {
    chapter: 5,
    title: 'CHAPITRE V: LE DUEL SACRÉ CONTRE LA REINE',
    objective: 'Sécurisez la station Renaissance et affrontez The Offspring.',
    introNarrative: 'La station Renaissance dérive vers les anneaux planétaires. Au fond des laboratoires brisés, une abomination hybride attend l’ultime jugement du clan.',
    outroNarrative: 'La station Renaissance se tait. Vos trophées rejoignent la Citadelle : le clan entier reconnaît votre nom.',
    targetKos: 200,
    levelId: 'romulus_station'
  }
];

export class StoryCampaignManager {
  constructor(uiManager) {
    this.uiManager = uiManager;
    this.currentChapterIndex = 0;
    this.isActive = false;
  }

  startCampaign() {
    this.currentChapterIndex = 0;
    this.isActive = true;
    return CAMPAIGN_CHAPTERS[0];
  }

  reset() {
    this.currentChapterIndex = 0;
    this.isActive = false;
  }

  getCurrentChapter() {
    return CAMPAIGN_CHAPTERS[this.currentChapterIndex];
  }

  checkChapterProgress(kos) {
    if (!this.isActive) return null;
    const current = this.getCurrentChapter();

    if (Number.isFinite(kos) && kos >= current.targetKos) return this.completeChapter();
    return null;
  }

  // The game calls this only after winning the current chapter's boss encounter.
  completeChapter() {
    if (!this.isActive) return null;
    if (this.currentChapterIndex < CAMPAIGN_CHAPTERS.length - 1) {
      this.currentChapterIndex++;
      return { completed: true, nextChapter: this.getCurrentChapter() };
    }
    this.isActive = false;
    return { victory: true };
  }
}
