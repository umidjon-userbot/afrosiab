// Spoken scripts for the audio guide. Uzbek and Chinese are voiced by AI (ElevenLabs) and
// stored as MP3 files in public/audio/. English and Russian are read by the browser's own voice
// from the room introductions and hotspot texts.

export const NARRATION: Record<string, { uz: string; zh: string }> = {
  'room-discovery': {
    uz: "Afrosiyob — qadimgi Samarqandning tepaligi. 1965-yilda bu yerdan yo'l o'tkazilayotganda, devorlarida rasmlar saqlangan xona topildi. Keyinchalik uni «Elchilar zali» deb atashdi. Rasmlar yettinchi asr o'rtalarida, Samarqand podshosi Varxuman davrida chizilgan. Eshikdan o'ting: sizni to'rt devor va to'rt dunyo kutmoqda.",
    zh: '阿弗拉西阿卜是撒马尔罕古城的遗址。1965年修路时，人们发现了一个满是壁画的房间，后来称为“使节大厅”。壁画绘于七世纪中叶国王拂呼缦时期。请穿过大门：四面墙，四个世界，正在等着你。',
  },
  'room-ambassadors': {
    uz: "Bu g'arbiy devor — zalning asosiy devori. Xitoy, Koreya, tog'li o'lkalar, Chag'oniyon va Choch elchilari turk sarkardalari hamrohligida markazga qarab yurishadi. Ammo o'sha markaz saqlanmagan: u yerda kim tasvirlangani hamon bahsli.",
    zh: '这是西墙，大厅的主墙。来自中国、高句丽、山地之国、石汗那和石国的使节，在突厥武士护送下走向中心。可惜中心画面没有保存下来，画的是谁至今仍有争议。',
  },
  'room-royal': {
    uz: "Janubiy devorda Samarqand podshosi Varxuman Navro'z marosimida ajdodlar ibodatxonasiga yo'l oladi: otliq xonimlar, tuya, chavandozsiz ot va to'rt g'oz. Ro'parada, shimoliy devorda esa Xitoy saroyi: qayiqdagi imperator rafiqasi va qoplon ovi.",
    zh: '南墙上，撒马尔罕国王拂呼缦在诺鲁孜节前往祖庙：有骑马的贵妇、骆驼、无人骑的马和四只鹅。对面的北墙是中国宫廷：船上的皇后和猎豹的场面。',
  },
  'room-daily': {
    uz: "Endi podshohlardan ko'zni olib, mayda detallarga qarang: marvarid hoshiyali medalyonli ipak to'nlar, turklarning uzun o'rimlari, koreys elchilarining patli qalpoqlari, tuya, g'ozlar va qayiqdagi sozandalar. Bular o'sha davr hayotining tirik guvohlari.",
    zh: '现在看看细节：联珠纹丝袍、突厥人的长辫、高句丽使节的羽冠、骆驼、鹅和船上的乐师。它们是那个时代生活的鲜活见证。',
  },
  'room-restoration': {
    uz: "Bu xonada uch narsani ajrating: bugun saqlangan holat, arxeologlar chizgan hujjat va olimlarning rekonstruksiyasi. Sharqiy devorga qarang: undan faqat bir necha parcha qolgan. Bilmagan narsamizni bo'sh qoldirish — tarixga nisbatan halollik.",
    zh: '请区分三件事：今天留存的样子、考古学家的记录和学者的复原。看看东墙：只剩下几块残片。不知道的地方就留白，这是对历史的诚实。',
  },
  'w-center': { uz: "Devorning markazi yo'qolgan. Elchilar kimga qarab yurishgani noma'lum: podsho Varxumanmi, turk xoqonimi yoki ilohmi — bular faqat taxmin.", zh: '墙的中心已经失去。使节们走向的是国王拂呼缦、突厥可汗还是神祇，都只是推测。' },
  'w-sufa': { uz: "Devor tagidagi bu loy supa zaldagi eng sharafli joyni belgilagan.", zh: '墙脚下的泥土台座标出了大厅里最尊贵的位置。' },
  'w-turks-l': { uz: "Uzun o'rimli bu askarlar — turklar. Ular elchilarni kuzatib boradi va Samarqandning G'arbiy turk xoqonligiga yaqinligini eslatadi.", zh: '留着长辫的是突厥武士。他们护送使节，也提醒人们撒马尔罕与西突厥的紧密关系。' },
  'w-chinese': { uz: "Xitoy elchilari ipak to'plari va bir shoda pilla ko'tarib kelmoqda. O'sha yillarda Tan imperatori Varxumanni hokim deb tan olgan.", zh: '中国使节捧着丝绸和一串蚕茧。那些年，唐高宗承认拂呼缦为撒马尔罕的统治者。' },
  'w-iranian': { uz: "Naqshli to'ndagi bu elchilar marjon keltirmoqda. Ular Chag'oniyon yoki Chochdan bo'lishi mumkin, lekin bu aniq emas.", zh: '身穿花纹长袍的使节献上项链。他们可能来自石汗那或石国，但并不确定。' },
  'w-inscription': { uz: "To'n ustidagi so'g'd yozuvi podsho Varxuman nomini tilga oladi va Chag'oniyon elchisining so'zlarini keltiradi.", zh: '长袍上的粟特文题记提到国王拂呼缦，并记下石汗那使节的话。' },
  'w-roundels': { uz: "Marvarid hoshiyali medalyonlar — so'g'd ipagining mashhur naqshi. Bunday matolar butun Yevrosiyoda qadrlangan.", zh: '联珠圈纹是粟特丝绸的著名纹样，这种织物在整个欧亚大陆都备受珍视。' },
  'w-koreans': { uz: "Qalpog'ida ikki pat bor bu ikki kishi — qadimgi Koreya davlati Koguryo elchilari, eng uzoqdan kelgan mehmonlar.", zh: '帽上插着两根羽毛的是高句丽使节，他们是来自最远方的客人。' },
  'w-tibetans': { uz: "Qoplon terisidagi bu tog'liklar qo'tos dumini sovg'a qilmoqda. Ba'zi olimlar ularni tibetliklar deb hisoblaydi.", zh: '身披豹皮的山地人献上牦牛尾。有学者认为他们是吐蕃人。' },
  'w-turks-r': { uz: "Chordana qurib o'tirgan turk zodagonlari oltin bilaguzuk taqqan. Ularning ko'pligi turklarning kuchini ko'rsatadi.", zh: '盘腿而坐的突厥贵族戴着金镯，人数之多显示出突厥的势力。' },
  's-temple': { uz: "Yurish shu ibodatxona tomon boradi. Ichidagi uch kishi kohinlar, tashqaridagi sovutli kishi qo'riqchi bo'lishi mumkin.", zh: '仪仗走向这座神庙。里面三人可能是祭司，外面穿铠甲的人可能是守卫。' },
  's-women': { uz: "Podshoning xotinlari ot minib uning oldida boradi. Ularning yuqori qismi saqlanmagan.", zh: '国王的妻子们骑马走在前面，她们的上半身没有保存下来。' },
  's-camel': { uz: "Tuya ustida qurbonlik gurzisini tutgan ikki kishi o'tiribdi. Tuya so'g'd karvonlarining asosiy ulovi edi.", zh: '骆驼上坐着两个手持祭祀权杖的人。骆驼是粟特商队的主要驮畜。' },
  's-padam': { uz: "Og'zini niqob bilan yopgan kishilar zardushtiy kohinlar: ularning nafasi muqaddas olovni bulg'amasligi kerak.", zh: '用口罩遮住嘴的是琐罗亚斯德教祭司，他们的呼吸不能玷污圣火。' },
  's-geese': { uz: "Mana bu to'rt g'oz deyarli bir xil chizilgan — rassomlar trafaretdan foydalangan bo'lishi mumkin.", zh: '这四只鹅画得几乎一模一样，画家可能用了模板。' },
  's-king': { uz: "Eng katta otliq odatda podsho Varxuman deb hisoblanadi. Uning kattaligi martabasini bildiradi.", zh: '最大的骑者一般被认为是国王拂呼缦，他的体型表明了地位。' },
  'n-boat': { uz: "Qush boshli qayiqdagi katta ayol ko'pincha Xitoy imperatorining rafiqasi deb hisoblanadi; u baliqlarga yem berayotganga o'xshaydi.", zh: '鸟首船上那位较大的女子常被认为是中国皇后，她似乎在喂鱼。' },
  'n-musicians': { uz: "Qayiqda sozandalar o'tiribdi. So'g'd sozandalari Tan saroyida ham mashhur bo'lgan.", zh: '船上坐着乐师。粟特乐师在唐朝宫廷也很有名。' },
  'n-monster': { uz: "Qayiq ostida qanotli maxluq bor, ehtimol ajdaho. Hovuz suv jonivorlariga to'la.", zh: '船下有一只有翼的神兽，可能是龙。池中满是水生动物。' },
  'n-horses': { uz: "Otboqar ikki otni suvga olib bormoqda — saroy sahnasi yonidagi oddiy hayot lavhasi.", zh: '马夫牵着两匹马去饮水，这是宫廷场景旁的日常一幕。' },
  'n-hunt': { uz: "Katta ovchi sakrayotgan qoplonga nayza sanchmoqda. U Tan imperatori bo'lishi mumkin, ammo bu bahsli.", zh: '高大的猎手用长矛刺向跃起的豹子。他可能是唐朝皇帝，但有争议。' },
  'n-riders': { uz: "Ovga boshqa otliqlar ham qo'shilgan. Ularning boshlari saqlanmagan.", zh: '其他骑手也加入了狩猎，他们的头部没有保存下来。' },
  'e-caravan': { uz: "Sharqiy devorning shimoliy parchasida hindcha kiyimdagi karvon otlig'i ko'rinadi.", zh: '东墙北侧残片上可以看到身着印度服饰的商队骑者。' },
  'e-sphere': { uz: "Ikki kishi halqali shar yonida turibdi. Bu armillyar sfera bo'lishi mumkin — Hindiston munajjimlar yurti sifatida tanilgan.", zh: '两个人站在带环的球体旁，那可能是浑仪，这与印度作为占星家之国的形象相符。' },
  'e-legs': { uz: "Eshik ustida faqat oyoqlar qolgan. Olimlar ularni uch xil talqin qiladi.", zh: '门上方只剩下几条腿，学者们对此有三种解读。' },
  'e-door': { uz: "Zalga shu eshikdan kirilgan. Kirgan kishi darhol elchilar devoriga ro'para bo'lgan.", zh: '人们从这扇门进入大厅，一进门就面对使节之墙。' },
  'e-turtle': { uz: "Suv bo'yida tiz cho'kkan kishi toshbaqa ustiga engashgan. Bu qadimgi hind dafn marosimi bilan bog'lanadi.", zh: '水边一人跪着俯身向龟，这被认为与古印度的丧葬仪式有关。' },
  'e-oxtail': { uz: "Bu kishi ho'kiz dumini tutib turibdi — xuddi shu marosimning bir qismi.", zh: '这个人手持牛尾，也是同一仪式的一部分。' },
}
