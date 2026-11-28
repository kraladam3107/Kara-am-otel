import {
  DialogueChoice,
  EndingSummary,
  EndingType,
  GuestId,
  NarrativeState,
} from '../../types/game';

export const INITIAL_NARRATIVE_STATE: NarrativeState = {
  esrefSuphesi: 0,
  emreGuveni: 20,
  berkGuveni: 20,
  musaSuphesi: 10,
  muyitdinSuphesi: 10,
  adavGuveni: 15,
  foundEvidence: [],
  ledgerPages: 0,
  ruleCompliance: 50,
  semihFear: 10,
  guestRelations: 50,
  nightProgress: 1,
};

export class NarrativeSystem {
  private state: NarrativeState;

  constructor() {
    this.state = { ...INITIAL_NARRATIVE_STATE, foundEvidence: [] };
  }

  public reset(): void {
    this.state = { ...INITIAL_NARRATIVE_STATE, foundEvidence: [] };
  }

  public load(saved?: NarrativeState): void {
    if (!saved) {
      this.reset();
      return;
    }
    this.state = {
      ...INITIAL_NARRATIVE_STATE,
      ...saved,
      foundEvidence: [...(saved.foundEvidence ?? [])],
    };
  }

  public getState(): NarrativeState {
    return {
      ...this.state,
      foundEvidence: [...this.state.foundEvidence],
    };
  }

  public setNight(night: number): void {
    this.state.nightProgress = night;
  }

  public addEvidence(evidenceId: string): boolean {
    if (!this.state.foundEvidence.includes(evidenceId)) {
      this.state.foundEvidence.push(evidenceId);
      if (
        evidenceId === 'cop_defter_sayfasi' ||
        evidenceId === 'son_sayfa' ||
        evidenceId === 'kayit_defteri_gece1'
      ) {
        this.state.ledgerPages += 1;
      }
      return true;
    }
    return false;
  }

  public adjustFear(delta: number): void {
    this.state.semihFear = Math.max(0, Math.min(100, this.state.semihFear + delta));
  }

  public applyEffects(effects?: DialogueChoice['effects']): void {
    if (!effects) return;
    if (effects.esrefSuphesi !== undefined) {
      this.state.esrefSuphesi = Math.max(0, Math.min(100, this.state.esrefSuphesi + effects.esrefSuphesi));
    }
    if (effects.emreGuveni !== undefined) {
      this.state.emreGuveni = Math.max(0, Math.min(100, this.state.emreGuveni + effects.emreGuveni));
    }
    if (effects.berkGuveni !== undefined) {
      this.state.berkGuveni = Math.max(0, Math.min(100, this.state.berkGuveni + effects.berkGuveni));
    }
    if (effects.musaSuphesi !== undefined) {
      this.state.musaSuphesi = Math.max(0, Math.min(100, this.state.musaSuphesi + effects.musaSuphesi));
    }
    if (effects.muyitdinSuphesi !== undefined) {
      this.state.muyitdinSuphesi = Math.max(0, Math.min(100, this.state.muyitdinSuphesi + effects.muyitdinSuphesi));
    }
    if (effects.adavGuveni !== undefined) {
      this.state.adavGuveni = Math.max(0, Math.min(100, this.state.adavGuveni + effects.adavGuveni));
    }
    if (effects.ruleCompliance !== undefined) {
      this.state.ruleCompliance = Math.max(0, Math.min(100, this.state.ruleCompliance + effects.ruleCompliance));
    }
    if (effects.semihFear !== undefined) {
      this.adjustFear(effects.semihFear);
    }
    if (effects.guestRelations !== undefined) {
      this.state.guestRelations = Math.max(0, Math.min(100, this.state.guestRelations + effects.guestRelations));
    }
  }

  public resolveEnding(
    accused: GuestId | 'escape',
    flags: Record<string, boolean>,
  ): EndingSummary {
    const evCount = this.state.foundEvidence.length;
    const knowsAysel = Boolean(flags.knows_adav_is_aysel);
    const hasLastPage = this.state.foundEvidence.includes('son_sayfa');
    const hasTape17 = this.state.foundEvidence.includes('onyedinci_kayit_kaseti');

    let type: EndingType = 'C';

    if (accused === 'escape') {
      type = 'C';
    } else if (accused !== 'esref') {
      type = 'B';
    } else if (
      knowsAysel &&
      hasLastPage &&
      hasTape17 &&
      this.state.adavGuveni >= 30 &&
      evCount >= 5
    ) {
      type = 'D';
    } else if (hasLastPage || evCount >= 3) {
      type = 'A';
    } else {
      type = 'B';
    }

    if (type === 'D') {
      return {
        type: 'D',
        title: 'FİNAL D — 17. KAYIT',
        subtitle: 'Gerçek Kanıtlandı · Aile Sırrı Çözüldü',
        narrative: this.getState(),
        epilogue: [
          'Sabahın ilk ışıkları Karaçam’ın yağmurdan kararmış camlarına vurduğunda, Eşref’in elleri jandarma gelene kadar bağlandı.',
          '17. Kayıt kaseti, 2010 olay tutanağı ve kayıt defterinin son sayfası Rauf’un ölümünün kaza olmadığını kesin olarak kanıtladı.',
          'Lobinin ortasında Semih, yıllardır kendisini terk ettiğini sandığı annesi Aysel’in elini ilk kez korkmadan tuttu.',
          'Babası Kadir’in kaseti artık acı bir sır değil; ikisini yaşatmak için verilmiş bir veda mesajıydı.',
        ],
      };
    }

    if (type === 'A') {
      return {
        type: 'A',
        title: 'FİNAL A — KAYIT TAMAMLANDI',
        subtitle: 'Katil Ortaya Çıktı · Semih Hayatta Kaldı',
        narrative: this.getState(),
        epilogue: [
          'Semih topladığı kayıtlar ve tanıklıklarla Eşref’i köşeye sıkıştırdı. Nihat bile artık gerçeği gizleyemedi.',
          '2010 yılında Rauf’u susturan el kelepçelendi; Karaçam Oteli’nin satışı savcılık kararıyla durduruldu.',
          'Semih hayatta kaldı ve babasının son isteğini yerine getirdi. Ancak Adav’ın sessiz bakışlarının ardındaki gerçek hâlâ yarım kaldı.',
        ],
      };
    }

    if (type === 'B') {
      return {
        type: 'B',
        title: 'FİNAL B — YANLIŞ İSİM',
        subtitle: 'Kanıtlar Yok Edildi · Gerçek Örtbas Edildi',
        narrative: this.getState(),
        epilogue: [
          'Semih elindeki eksik parçalarla yanlış kişiyi suçladığında, Eşref yüzündeki sakin gülümsemeyi hiç bozmadı.',
          'Karışıklıktan yararlanan Eşref kazan dairesine inip 2010 arşiv kutularını ve son sayfayı küle çevirdi.',
          'Sabah olduğunda otelin devir imzaları atıldı. Semih işten ayrıldı, fakat kasetin sırrı yanmış duvarların arasında kaldı.',
        ],
      };
    }

    return {
      type: 'C',
      title: 'FİNAL C — SON ÇIKIŞ',
      subtitle: 'Otelden Kaçış · Çözülmemiş Geçmiş',
      narrative: this.getState(),
      epilogue: [
        'Semih fırtınanın ortasında arabasına atlayıp Karaçam Oteli’ni dikiz aynasında bıraktı.',
        'Hayatta kaldı; sabah şehre ulaştığında elleri hâlâ direksiyonda titriyordu.',
        'Ancak 17 numaralı anahtar cebinde kaldı. Ailesinin geçmişi ve otelin içindekiler ormanın karanlığında cevapsız kaldı.',
      ],
    };
  }
}
