import { DialogueLine, DialogueTree } from '../types/game';

export const DIALOGUES: Record<string, DialogueLine[]> = {
  opening_arrival: [
    {
      speaker: 'Semih',
      text: 'Babamın anahtarı cebimde... Kırk beş kilometre boyunca yağmur dinmedi.',
      duration: 4.0,
      tone: 'internal',
    },
    {
      speaker: 'Semih',
      text: 'İçeri girip şu işi devralsam iyi olacak.',
      duration: 3.4,
      tone: 'internal',
    },
  ],
  phone_call_1: [
    {
      speaker: 'Nihat (Telefon)',
      text: 'Semih? Hattım kesilmeden dinle; bu gece üç misafir gelecek, adlarını yazıp anahtarlarını ver.',
      duration: 4.5,
      tone: 'radio',
    },
    {
      speaker: 'Nihat (Telefon)',
      text: 'Lobi çamur olmuş, temizlersin. Sakın eski arşiv kapılarını veya 17 numarayı kurcalama.',
      duration: 4.6,
      tone: 'radio',
    },
    {
      speaker: 'Semih',
      text: '17 numara mı? Babamın anahtarındaki sayı da aynıydı...',
      duration: 3.6,
      tone: 'internal',
    },
  ],
  power_restored: [
    {
      speaker: 'Semih',
      text: 'Jeneratör ve pano tuttu. Ama santral hattından tuhaf bir cızırtı geliyor.',
      duration: 4.2,
      tone: 'internal',
    },
  ],
  north_wing_whisper: [
    {
      speaker: '???',
      text: '...Adını deftere yazma Semih...',
      duration: 3.6,
      tone: 'whisper',
    },
  ],
  secret_17_discovered: [
    {
      speaker: 'Semih',
      text: 'Duvarın arkasında gerçekten bir servis geçidi varmış.',
      duration: 3.8,
      tone: 'internal',
    },
  ],
  night2_start: [
    {
      speaker: 'Semih',
      text: 'İkinci gece. O 02.17 saatini deftere ben yazmadım. Bugün gözümü açık tutacağım.',
      duration: 4.2,
      tone: 'internal',
    },
  ],
  night3_start: [
    {
      speaker: 'Semih',
      text: 'Üçüncü gece. Yağmur şiddetlendi, lambalar şimdiden titriyor.',
      duration: 4.0,
      tone: 'internal',
    },
  ],
  night4_start: [
    {
      speaker: 'Semih',
      text: 'Dördüncü gece. Ümidi’nin duydukları doğruysa, bütün cevaplar 2010 arşivinde.',
      duration: 4.2,
      tone: 'internal',
    },
  ],
  night5_start: [
    {
      speaker: 'Semih',
      text: 'Son gece. Eşref gözünü üzerimden ayırmıyor. Son sayfayı bulmadan çıkamam.',
      duration: 4.4,
      tone: 'internal',
    },
  ],
};

export const DIALOGUE_TREES: Record<string, DialogueTree> = {
  // =========================================================================
  // GECE 1 — EMRE, BERK, EŞREF
  // =========================================================================
  emre_n1: {
    id: 'emre_n1',
    startNodeId: 'n1_start',
    nodes: {
      n1_start: {
        id: 'n1_start',
        speaker: 'Emre',
        text: 'İyi geceler. Yalnızca bir gece için 101 numaralı odayı ayırtmıştım.',
        choices: [
          {
            id: 'c1',
            text: 'Hoş geldiniz, kimliğinizi ve defteri imzalayabilir misiniz?',
            nextNodeId: 'n1_polite',
            effects: { emreGuveni: 10, ruleCompliance: 5, guestRelations: 5 },
          },
          {
            id: 'c2',
            text: 'Bu fırtınada buraya neden geldiniz, tatil için pek uygun değil.',
            nextNodeId: 'n1_suspicious',
            effects: { emreGuveni: -5, guestRelations: -3 },
          },
        ],
      },
      n1_polite: {
        id: 'n1_polite',
        speaker: 'Emre',
        text: 'Tabii. Eskiden burada çalışan bir akrabam vardı, sadece binayı görmek istedim.',
        nextNodeId: 'n1_end',
      },
      n1_suspicious: {
        id: 'n1_suspicious',
        speaker: 'Emre',
        text: 'Yolum düştü diyelim. Odama geçsem iyi olacak.',
        nextNodeId: 'n1_end',
      },
      n1_end: {
        id: 'n1_end',
        speaker: 'Semih',
        text: 'Anahtarınız burada, koridorun sonundaki ilk oda.',
        tone: 'internal',
        onEnterFlag: 'checkedin_emre',
      },
    },
  },

  emre_n1_hall: {
    id: 'emre_n1_hall',
    startNodeId: 'hall_1',
    nodes: {
      hall_1: {
        id: 'hall_1',
        speaker: 'Semih',
        text: 'Emre Bey? Saat ikiyi geçti, koridorda bir şey mi arıyordunuz?',
        choices: [
          {
            id: 'c1',
            text: 'Eğer yardım edebileceğim bir şey varsa söyleyin.',
            nextNodeId: 'hall_trust',
            effects: { emreGuveni: 15, guestRelations: 5 },
          },
          {
            id: 'c2',
            text: 'Gece odalardan çıkmamanız gerekiyor, kurallar gereği.',
            nextNodeId: 'hall_strict',
            effects: { emreGuveni: -10, ruleCompliance: 10 },
          },
        ],
      },
      hall_trust: {
        id: 'hall_trust',
        speaker: 'Emre',
        text: 'Dayım Rauf 2010’da burada öldü. Resmî rapora hiç inanmadım, defterlere bakıyordum.',
        onEnterEvidence: 'rauf_ismi',
      },
      hall_strict: {
        id: 'hall_strict',
        speaker: 'Emre',
        text: 'Merak etme, sadece su içmeye çıkmıştım. Ama deftere baktıysan saatim yanlış yazılmış.',
      },
    },
  },

  berk_n1: {
    id: 'berk_n1',
    startNodeId: 'b_start',
    nodes: {
      b_start: {
        id: 'b_start',
        speaker: 'Berk',
        text: 'Selam dostum. 201’i tutmuştum; otel yıkılmadan önce birkaç kare çekeceğim.',
        choices: [
          {
            id: 'c1',
            text: 'İzinliyse sorun yok, ama misafirleri rahatsız etmeyin lütfen.',
            nextNodeId: 'b_ok',
            effects: { berkGuveni: 10, guestRelations: 5 },
          },
          {
            id: 'c2',
            text: 'Kamerayı lobide açık tutmasanız iyi olur, müdür kızıyor.',
            nextNodeId: 'b_warn',
            effects: { berkGuveni: -8, ruleCompliance: 8 },
          },
        ],
      },
      b_ok: {
        id: 'b_ok',
        speaker: 'Berk',
        text: 'Merak etme, sadece eski ahşap koridorları çekiyorum. Şu yaşlı adam benden önce gelmiş sanırım.',
        onEnterFlag: 'checkedin_berk',
      },
      b_warn: {
        id: 'b_warn',
        speaker: 'Berk',
        text: 'Anladım, kuralcı bir gece olacak demek. Yukarı çıkıyorum.',
        onEnterFlag: 'checkedin_berk',
      },
    },
  },

  berk_n1_food: {
    id: 'berk_n1_food',
    startNodeId: 'bf_1',
    nodes: {
      bf_1: {
        id: 'bf_1',
        speaker: 'Berk',
        text: 'Oh, nefis kokuyor Semih! Mutfaktan benim tepsiyi mi getirdin?',
        choices: [
          {
            id: 'c1',
            text: 'Buyur Berk abi, kaşarlı kulüp sandviçin ve demli çayın.',
            nextNodeId: 'bf_done',
            completeFoodOrder: true,
          },
          {
            id: 'c2',
            text: 'Afiyet olsun, soğumadan masaya bırakayım.',
            nextNodeId: 'bf_done',
            completeFoodOrder: true,
          },
        ],
      },
      bf_done: {
        id: 'bf_done',
        speaker: 'Berk',
        text: 'Ellerine sağlık dostum, tam zamanında yetişti. Çayı içince koridorda yakaladığım kaset kaydını anlatacağım, az sonra tekrar uğra.',
      },
    },
  },

  berk_n1_tape: {
    id: 'berk_n1_tape',
    startNodeId: 'bt_1',
    nodes: {
      bt_1: {
        id: 'bt_1',
        speaker: 'Berk',
        text: 'Hey Semih, az önce merdiven başında bir gölge gördüm. Kameraya yakalandı ama yüzü seçilmiyor.',
        choices: [
          {
            id: 'c1',
            text: 'Kaydı bana gösterebilir misin? Defterde de tuhaf bir saat var.',
            nextNodeId: 'bt_share',
            effects: { berkGuveni: 15, semihFear: 5 },
            addEvidence: 'berk_kaset_kaydi',
          },
          {
            id: 'c2',
            text: 'Belki sadece rüzgâr ya da Emre’dir, odana dön.',
            nextNodeId: 'bt_hide',
            effects: { berkGuveni: -10 },
          },
        ],
      },
      bt_share: {
        id: 'bt_share',
        speaker: 'Berk',
        text: 'Al kopyasını tut. Ama bunu benden aldığını kimseye söyleme, özellikle 102’deki adama.',
        onEnterDoc: 'berk_kaset_kaydi',
      },
      bt_hide: {
        id: 'bt_hide',
        speaker: 'Berk',
        text: 'Nasıl istersen. Kaydı şimdilik kendime saklıyorum.',
      },
    },
  },

  esref_n1: {
    id: 'esref_n1',
    startNodeId: 'e_start',
    nodes: {
      e_start: {
        id: 'e_start',
        speaker: 'Eşref',
        text: 'İyi akşamlar evlat. Fırtınada nöbet zordur, 102 numarayı alayım. Yeni mi başladın?',
        choices: [
          {
            id: 'c1',
            text: 'Evet ilk gecem. Siz burayı daha önceden biliyor gibisiniz?',
            nextNodeId: 'e_calm',
            effects: { esrefSuphesi: 10, guestRelations: 5 },
          },
          {
            id: 'c2',
            text: 'Evet, adım Semih. Buyurun 102 numaralı odanın anahtarı.',
            nextNodeId: 'e_name',
            effects: { esrefSuphesi: -5, ruleCompliance: 5 },
          },
        ],
      },
      e_calm: {
        id: 'e_calm',
        speaker: 'Eşref',
        text: 'Gençliğimde bu dağ yolundan çok geçtim. Eski binaların dili aynıdır, sakin ol.',
        onEnterFlag: 'checkedin_esref',
      },
      e_name: {
        id: 'e_name',
        speaker: 'Eşref',
        text: 'Semih... Güzel isim. Babanı tanıyor olabilirim, soyadını deftere düzgün yazmayı unutma.',
        onEnterFlag: 'checkedin_esref',
      },
    },
  },

  // =========================================================================
  // GECE 2 — ARAPKAVUNCU & MUSA
  // =========================================================================
  arapkavuncu_n2: {
    id: 'arapkavuncu_n2',
    startNodeId: 'ak_1',
    nodes: {
      ak_1: {
        id: 'ak_1',
        speaker: 'ArapKavuncu',
        text: 'Selamun aleyküm yeğenim. Telsizden ArapKavuncu derler, yol kapandı, 202’ye sığınalım dedik.',
        choices: [
          {
            id: 'c1',
            text: 'Hoş geldin abi. Dışarıda plakasız siyah bir araba gördün mü?',
            nextNodeId: 'ak_car',
            effects: { guestRelations: 8, semihFear: 5 },
          },
          {
            id: 'c2',
            text: 'Bu oteli eskiden tanıyor musun? 2010’daki tadilatı hatırlıyor musun?',
            nextNodeId: 'ak_2010',
            effects: { guestRelations: 5 },
          },
        ],
      },
      ak_car: {
        id: 'ak_car',
        speaker: 'ArapKavuncu',
        text: 'Gördüm ya, farları sönük bekliyor. 2010’da gece malzeme indirdiğimde de aynı köşede dururdu.',
        onEnterFlag: 'talked_arapkavuncu',
      },
      ak_2010: {
        id: 'ak_2010',
        speaker: 'ArapKavuncu',
        text: 'O zamanlar arka servis kapısından içeri harç taşımıstım. Sonra bir gece o kapıyı örüp kapattılar.',
        onEnterFlag: 'talked_arapkavuncu',
      },
    },
  },

  arap_n2_food: {
    id: 'arap_n2_food',
    startNodeId: 'akf_1',
    nodes: {
      akf_1: {
        id: 'akf_1',
        speaker: 'ArapKavuncu',
        text: 'Yeğenim, elindeki tepsinin kokusu koridorun başından geldi. Benim tostla çay mı?',
        choices: [
          {
            id: 'c1',
            text: 'Evet abi, sıcak peynirli tostun ve demli çayın hazır.',
            nextNodeId: 'akf_done',
            completeFoodOrder: true,
          },
        ],
      },
      akf_done: {
        id: 'akf_done',
        speaker: 'ArapKavuncu',
        text: 'Allah razı olsun yeğenim, fırtınada ilaç gibi geldi. Dikkatli ol bu katta.',
      },
    },
  },

  musa_n2: {
    id: 'musa_n2',
    startNodeId: 'm_1',
    nodes: {
      m_1: {
        id: 'm_1',
        speaker: 'Musa',
        text: 'Kolay gelsin. Nihat Bey kilit bakımı için çağırdı, 101’de kalacağım. Şu eski anahtarlar başıma dert.',
        choices: [
          {
            id: 'c1',
            text: 'Elindeki listede olmayan o paslı anahtar nereyi açıyor?',
            nextNodeId: 'm_key',
            effects: { musaSuphesi: 15, semihFear: 5 },
          },
          {
            id: 'c2',
            text: 'Nihat Bey bodrumdaki kilitlerden bahsetti mi?',
            nextNodeId: 'm_nihat',
            effects: { musaSuphesi: 5, ruleCompliance: 5 },
          },
        ],
      },
      m_key: {
        id: 'm_key',
        speaker: 'Musa',
        text: 'Bunu kapının eşiğinde buldum, benim değil. İstersen al, belki eski arşivin veya arka deponundur.',
        onEnterEvidence: 'liste_disi_anahtar',
        onEnterFlag: 'talked_musa',
      },
      m_nihat: {
        id: 'm_nihat',
        speaker: 'Musa',
        text: 'Sadece "arşiv kilidini kimse açmadan değiştir" dedi. Al şu yedek anahtarı, işine yararsa tut.',
        onEnterEvidence: 'liste_disi_anahtar',
        onEnterFlag: 'talked_musa',
      },
    },
  },

  // =========================================================================
  // GECE 3 — MUYİTDİN & ÜMİDİ
  // =========================================================================
  muyitdin_n3: {
    id: 'muyitdin_n3',
    startNodeId: 'muy_1',
    nodes: {
      muy_1: {
        id: 'muy_1',
        speaker: 'Muyitdin',
        text: 'Bu otelin kazanı hâlâ aynı hırıltıyı çıkarıyor. Işıklar giderse şaşırma evlat.',
        choices: [
          {
            id: 'c1',
            text: 'Muyitdin Usta, babam Kadir’i ve 2010 gecesini hatırlıyor musun?',
            nextNodeId: 'muy_kadir',
            effects: { muyitdinSuphesi: 12, semihFear: 8 },
          },
          {
            id: 'c2',
            text: 'Şu an elektrik gittiğinde bodrumda tam olarak neye bakmalıyım?',
            nextNodeId: 'muy_tech',
            effects: { muyitdinSuphesi: -5, ruleCompliance: 5 },
          },
        ],
      },
      muy_kadir: {
        id: 'muy_kadir',
        speaker: 'Muyitdin',
        text: 'Kadir iyi adamdı... O gece Eşref sigortayı bilerek indirdiğinde ikimiz de sustuk. Şimdi sorma.',
        onEnterFlag: 'talked_muyitdin',
      },
      muy_tech: {
        id: 'muy_tech',
        speaker: 'Muyitdin',
        text: 'Depodan 30 amperlik sigortayı al, jeneratör kolunu indir, sonra panoyu kaldır. Dikkatli ol.',
        onEnterFlag: 'talked_muyitdin',
      },
    },
  },

  umidi_n3: {
    id: 'umidi_n3',
    startNodeId: 'u_1',
    nodes: {
      u_1: {
        id: 'u_1',
        speaker: 'Ümidi',
        text: 'Selam. Eski santraliniz hâlâ boş bir hatta sinyal gönderiyor, frekansı yakalamaya çalışıyorum.',
        choices: [
          {
            id: 'c1',
            text: 'Nasıl bir sinyal bu? Birileri içeriden mi arıyor?',
            nextNodeId: 'u_signal',
            effects: { guestRelations: 8, semihFear: 6 },
          },
          {
            id: 'c2',
            text: 'Gece cihazlarla bodruma inme, tehlikeli olabilir.',
            nextNodeId: 'u_warn',
            effects: { ruleCompliance: 5 },
          },
        ],
      },
      u_signal: {
        id: 'u_signal',
        speaker: 'Ümidi',
        text: 'Hat bodrum duvarının arkasına gidiyor. Birazdan resepsiyon santralini kontrol edeceğim.',
        onEnterFlag: 'talked_umidi',
      },
      u_warn: {
        id: 'u_warn',
        speaker: 'Ümidi',
        text: 'Söz veremem, kayıt cihazım boşuna ötmez. 203’teyim.',
        onEnterFlag: 'talked_umidi',
      },
    },
  },

  umidi_n3_food: {
    id: 'umidi_n3_food',
    startNodeId: 'uf_1',
    nodes: {
      uf_1: {
        id: 'uf_1',
        speaker: 'Ümidi',
        text: 'Semih? Tepsiyi getirmişsin, kesintiden sonra mutfakta işin zordu herhâlde.',
        choices: [
          {
            id: 'c1',
            text: 'Sıcak mercimek çorban ve Türk kahven hazır, buyur.',
            nextNodeId: 'uf_done',
            completeFoodOrder: true,
          },
        ],
      },
      uf_done: {
        id: 'uf_done',
        speaker: 'Ümidi',
        text: 'Eline sağlık, kahve tam ihtiyacım olan şeydi. Az sonra resepsiyondaki eski santral hattına bakacağım.',
      },
    },
  },

  umidi_rescue_n3: {
    id: 'umidi_rescue_n3',
    startNodeId: 'ur_1',
    nodes: {
      ur_1: {
        id: 'ur_1',
        speaker: 'Ümidi',
        text: 'Semih! İyi ki geldin... Biri rafı arkamdan itti, bacağım takıldı. Geçidin ucunda kilitli bir oda var!',
        choices: [
          {
            id: 'c1',
            text: 'Seni buradan çıkarayım, kim itti gördün mü?',
            nextNodeId: 'ur_2',
            effects: { guestRelations: 15, semihFear: 10 },
            addEvidence: 'umidi_radyo_kaseti',
            completeObjective: 'obj_find_umidi',
          },
        ],
      },
      ur_2: {
        id: 'ur_2',
        speaker: 'Ümidi',
        text: 'Yüzünü seçemedim ama kasetimi düşürmeden yakaladım. Bu bina düşündüğümüzden çok daha karanlık.',
      },
    },
  },

  // =========================================================================
  // GECE 4 — MEMUD & ADAV (AYSEL)
  // =========================================================================
  memud_n4: {
    id: 'memud_n4',
    startNodeId: 'mem_1',
    nodes: {
      mem_1: {
        id: 'mem_1',
        speaker: 'Memud',
        text: 'Eski defterleri devir öncesi incelemek için geldim. Adım Memud, 201 numaralı oda.',
        choices: [
          {
            id: 'c1',
            text: '2010 defterlerinde eksik sayfalar ve sahte saatler varmış, biliyor muydunuz?',
            nextNodeId: 'mem_truth',
            effects: { semihFear: 6, guestRelations: 5 },
          },
          {
            id: 'c2',
            text: 'Hoş geldiniz. Defterlere sadece yönetim bakabiliyor.',
            nextNodeId: 'mem_quiet',
            effects: { ruleCompliance: 5 },
          },
        ],
      },
      mem_truth: {
        id: 'mem_truth',
        speaker: 'Memud',
        text: 'Korkumdan yıllarca sustum... Ama Eşref’in sildiği satırların kopyası hâlâ Eski Arşiv’dedir.',
        onEnterFlag: 'talked_memud',
      },
      mem_quiet: {
        id: 'mem_quiet',
        speaker: 'Memud',
        text: 'Nihat beni çağırdı zaten. Arşivdeki kutulara dokunmasan senin için daha iyi olur evlat.',
        onEnterFlag: 'talked_memud',
      },
    },
  },

  adav_n4_first: {
    id: 'adav_n4_first',
    startNodeId: 'ad_1',
    nodes: {
      ad_1: {
        id: 'ad_1',
        speaker: 'Adav',
        text: 'İyi akşamlar. 202 numaralı oda lütfen. Dışarısı buz gibi, çayın sıcak mı?',
        choices: [
          {
            id: 'c1',
            text: 'Şimdi demlerim hanımefendi. Daha önce bu otelde kaldınız mı?',
            nextNodeId: 'ad_warm',
            effects: { adavGuveni: 15, guestRelations: 10 },
          },
          {
            id: 'c2',
            text: 'Kimlik bilgilerinizi tam yazabilir misiniz, sadece Adav görünüyor.',
            nextNodeId: 'ad_cold',
            effects: { adavGuveni: 5, ruleCompliance: 8 },
          },
        ],
      },
      ad_warm: {
        id: 'ad_warm',
        speaker: 'Adav',
        text: 'Bileğindeki eski yanık izi... Hayır, çok yıllar önce bir geceliğine geçmiştim. Adını deftere yazma.',
        onEnterFlag: 'talked_adav_1',
      },
      ad_cold: {
        id: 'ad_cold',
        speaker: 'Adav',
        text: 'Yalnızca Adav yazman yeterli. Kadir de eskiden kurallara böyle takılırdı... Yani, iyi geceler.',
        onEnterFlag: 'talked_adav_1',
      },
    },
  },

  adav_n4_food: {
    id: 'adav_n4_food',
    startNodeId: 'adf_1',
    nodes: {
      adf_1: {
        id: 'adf_1',
        speaker: 'Adav',
        text: 'Tepsiyi kendin mi hazırladın? Çayın kokusu ta koridordan duyuluyor...',
        choices: [
          {
            id: 'c1',
            text: 'Sıcak demli çayınız ve sütlaç tatlınız hazır efendim.',
            nextNodeId: 'adf_done',
            completeFoodOrder: true,
          },
        ],
      },
      adf_done: {
        id: 'adf_done',
        speaker: 'Adav',
        text: 'Tıpkı babanın demlediği gibi kokuyor... Teşekkür ederim Semih. Arşivdeki belgeleri incelemeyi unutma.',
      },
    },
  },

  adav_n4_reveal: {
    id: 'adav_n4_reveal',
    startNodeId: 'adr_1',
    nodes: {
      adr_1: {
        id: 'adr_1',
        speaker: 'Semih',
        text: 'Arşiv tutanağında Aysel adı geçiyor. Çay alışkanlığımı, bileğimdeki izi... Sen annemsin, değil mi?',
        choices: [
          {
            id: 'c1',
            text: 'Neden yıllarca beni terk etmiş gibi davrandın? Babam bile yalan söyledi!',
            nextNodeId: 'adr_truth',
            effects: { adavGuveni: 25, semihFear: 10 },
          },
          {
            id: 'c2',
            text: 'Eşref hâlâ burada. Neden şimdi geri döndün?',
            nextNodeId: 'adr_truth',
            effects: { adavGuveni: 20, esrefSuphesi: 15 },
          },
        ],
      },
      adr_truth: {
        id: 'adr_truth',
        speaker: 'Aysel (Adav)',
        text: 'Seni bırakmadım Semih. Rauf’u Eşref’in öldürdüğünü gördüm; baban ikimizi yaşatmak için beni kaçırdı.',
        nextNodeId: 'adr_2',
      },
      adr_2: {
        id: 'adr_2',
        speaker: 'Aysel (Adav)',
        text: 'Orijinal son sayfayı 17 numaralı duvarın arkasına sakladım. Yarın gece Eşref durmayacak, onu birlikte bitireceğiz.',
        onEnterFlag: 'knows_adav_is_aysel',
        onEnterObjective: 'obj_night4_adav_talk',
      },
    },
  },

  // =========================================================================
  // GECE 5 — FİNAL YÜZLEŞMESİ
  // =========================================================================
  final_confrontation: {
    id: 'final_confrontation',
    startNodeId: 'fc_1',
    nodes: {
      fc_1: {
        id: 'fc_1',
        speaker: 'Eşref',
        text: 'Kayıt defterinin son sayfasını almışsın Semih. Tıpkı baban Kadir gibi inatçısın. Bırak o kâğıdı.',
        choices: [
          {
            id: 'c_esref',
            text: '[SUÇLA] Katil sensin Eşref! 2010’da Rauf’u merdivenden sen ittin, kanıtlar elimde!',
            nextNodeId: 'fc_judge_esref',
            triggerEndingCheck: 'esref',
          },
          {
            id: 'c_musa',
            text: '[SUÇLA] Liste dışı anahtarlar Musa’daydı! Her şeyin sorumlusu o!',
            nextNodeId: 'fc_judge_wrong',
            triggerEndingCheck: 'musa',
          },
          {
            id: 'c_escape',
            text: '[KAÇ] Arabama koşup fırtınada buradan kurtulacağım!',
            nextNodeId: 'fc_escape',
            triggerEndingCheck: 'escape',
          },
        ],
      },
      fc_judge_esref: {
        id: 'fc_judge_esref',
        speaker: 'Semih',
        text: 'Gerçek artık saklanamaz!',
      },
      fc_judge_wrong: {
        id: 'fc_judge_wrong',
        speaker: 'Eşref',
        text: 'Yazık... Yanlış kapıyı çaldın evlat. Bu kâğıtlar burada yanacak.',
      },
      fc_escape: {
        id: 'fc_escape',
        speaker: 'Semih',
        text: 'Geriye bakmayacağım!',
      },
    },
  },

  car_escape_n5: {
    id: 'car_escape_n5',
    startNodeId: 'ce_1',
    nodes: {
      ce_1: {
        id: 'ce_1',
        speaker: 'Semih',
        text: 'Fırtına giderek şiddetleniyor. Kontakta anahtar var ama henüz 17. Kayıt’ı ve Son Sayfa’yı tamamlamadın.',
        tone: 'internal',
        choices: [
          {
            id: 'c_flee',
            text: '[KAÇ] Arabayı çalıştırıp bu lanetli otelden uzaklaş (Final C).',
            triggerEndingCheck: 'escape',
          },
          {
            id: 'c_stay',
            text: '[GERİ DÖN] Hayır, gerçeği öğrenmeden gidemem.',
          },
        ],
      },
    },
  },

  car_escape_with_page: {
    id: 'car_escape_with_page',
    startNodeId: 'cew_1',
    nodes: {
      cew_1: {
        id: 'cew_1',
        speaker: 'Semih',
        text: 'Son sayfa elimde... İstersem hemen arabamla fırtınaya çıkabilirim ya da lobiye dönüp Eşref ile yüzleşebilirim.',
        tone: 'internal',
        choices: [
          {
            id: 'c_flee',
            text: '[KAÇ] Arabaya bin ve kanıtlarla ormandan uzaklaş.',
            triggerEndingCheck: 'escape',
          },
          {
            id: 'c_confront',
            text: '[GERİ DÖN] Lobide Eşref ile yüzleşeceğim.',
          },
        ],
      },
    },
  },
};
