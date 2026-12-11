/**
 * The 16-line Sogdian inscription on the robe of the Chaganian envoy (west wall, figure 27).
 * Meaning given line-group by line-group in our own words, following the edition of V. A. Livshits
 * (as presented by the Samarkand State Museum-Reserve, inv. KP-6251/1, and the Halle Afrasiab project).
 * Lines 8–12 are damaged and are read differently by different scholars.
 */
export interface InscGroup { lines: [number, number]; uz: string; ru: string; en: string; zh: string; debated?: boolean }

export const INSCRIPTION: InscGroup[] = [
  {
    lines: [1, 2],
    uz: 'Unash urug‘idan bo‘lgan podsho Varxuman uning yoniga kelganda, elchi og‘iz ochib shunday dedi:',
    ru: 'Когда царь Вархуман из рода Унаш подошёл к нему, посол открыл уста и сказал:',
    en: 'When King Varxuman of the Unash family came up to him, the envoy opened his mouth and said:',
    zh: '当乌纳什家族的拂呼缦王走到他面前时，使节开口说道：',
  },
  {
    lines: [2, 3],
    uz: '«Men Chag‘oniyon dabirpati (devonxona boshlig‘i) Pukarzodaman.',
    ru: '«Я — Пукарзате, дапирпат (глава канцелярии) Чаганиана.',
    en: '“I am Pukarzate, the dapirpat (head of the chancery) of Chaganian.',
    zh: '“我是石汗那的书记长（dapirpat）普卡尔扎特。',
  },
  {
    lines: [3, 7],
    uz: 'Chag‘oniyon hukmdori Turantash huzuridan bu yerga, Samarqandga, podsho huzuriga hurmat bildirish uchun keldim va hozir podsho huzurida hurmat bilan turibman.',
    ru: 'От Туранташа, владыки Чаганиана, я прибыл сюда, в Самарканд, к царю, чтобы выразить почтение, и теперь с почтением пребываю у царя.',
    en: 'From Turantash, the ruler of Chaganian, I have come here to Samarkand, to the king, to show respect, and now I stand before the king in respect.',
    zh: '我奉石汗那之主图兰塔什之命来到撒马尔罕，向国王致敬，如今恭敬地站在国王面前。',
  },
  {
    lines: [8, 12],
    debated: true,
    uz: 'Mendan shubhalanmang: Samarqand xudolarini ham, Samarqand yozuvini ham yaxshi bilaman va podshoga hech qanday zarar yetkazganim yo‘q.',
    ru: 'Не сомневайтесь во мне: я хорошо знаю и богов Самарканда, и самаркандское письмо, и не причинил царю никакого вреда.',
    en: 'Have no doubt about me: I know well both the gods of Samarkand and its writing, and I have done the king no harm.',
    zh: '请不要怀疑我：我熟知撒马尔罕的神祇和文字，也从未对国王有所冒犯。',
  },
  {
    lines: [13, 13],
    uz: 'Siz, ey podsho, to‘la omonlikda bo‘ling!»',
    ru: 'Будь же ты, царь, в полном благополучии!»',
    en: 'May you, O king, remain in full well-being!”',
    zh: '愿国王您安康无恙！”',
  },
  {
    lines: [14, 14],
    uz: 'Unash urug‘idan bo‘lgan podsho Varxuman uni qabuldan qo‘yib yubordi.',
    ru: 'И царь Вархуман из рода Унаш отпустил его.',
    en: 'And King Varxuman of the Unash family dismissed him.',
    zh: '乌纳什家族的拂呼缦王随即让他退下。',
  },
  {
    lines: [15, 16],
    uz: 'So‘ng Choch (Toshkent) dabirpati og‘iz ochdi…',
    ru: 'И затем открыл уста дапирпат Чача (Ташкента)…',
    en: 'And then the dapirpat of Chach (Tashkent) opened his mouth…',
    zh: '随后，石国（塔什干）的书记长开口说话……',
  },
]

export const INSC_PHOTO = 'ambassadors-from-chaganian-central-figure-inscription-of-the'
