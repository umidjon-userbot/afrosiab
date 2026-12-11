import type { Hotspot, RoomInfo, TimelineEntry, WallInfo, WallId } from './types'

export const SRC = {
  iranica: 'Encyclopaedia Iranica, “Afrāsiāb ii. Wall paintings” (M. Compareti)',
  smithsonian: 'Smithsonian, “Sogdians: Influencers on the Silk Roads” — Afrasiab mural paintings',
  albaum: 'L. I. Al’baum, Zhivopis’ Afrasiaba (Tashkent, 1975) — first full publication',
  grenet: 'F. Grenet & F. Ory, restitution essay for the Afrasiab paintings (ENS / 1998 mission with A. Barbet)',
  halle: 'M. Mode, “Court art of Sogdian Samarqand in the 7th century AD” (Univ. Halle)',
  hse: '“The history of the study of the Afrasiab wall paintings” (members of the 1978 tracing expedition)',
  uza: 'UzA news agency, completion of the “Hall of Ambassadors” restoration (Sept 2017)',
  wiki: 'Wikipedia, “Afrasiab murals” (secondary overview)',
  museum: 'Afrasiab Museum of Samarkand (opened 24 Oct 1970)',
}

export const WALLS: Record<WallId, WallInfo> = {
  west: {
    id: 'west',
    name: 'West wall',
    theme: 'The reception of the embassies',
    summary:
      'The main wall, facing the entrance. Delegations from many lands — escorted by Turkic officers — move towards a central figure at the top of the wall, which is lost. Gift-bearers include Chinese envoys with silk and Korean (Goguryeo) envoys with feathered headgear.',
    preservation:
      'Lower registers survive well; the upper part, including the focus of the whole composition, is lost. A plastered clay bench (sufa) projects at the centre of the wall.',
    sources: [SRC.iranica, SRC.smithsonian, SRC.hse],
  },
  south: {
    id: 'south',
    name: 'South wall',
    theme: 'Samarkand and its royal ancestors',
    summary:
      'A ceremonial procession usually read as part of the Iranian New Year (Nowruz) rites. A white elephant leads it, followed by mounted ladies, a camel carrying two men with sacrificial maces, a riderless horse and four geese led by men wearing the padām mask of Zoroastrian priests, and a larger-than-life rider — generally identified as King Varkhuman.',
    preservation:
      'Partly preserved. The upper parts of the riders are largely lost. The schematic rendering simplifies the order of the groups and does not draw the white elephant; switch on the photograph to see it.',
    sources: [SRC.iranica, SRC.smithsonian],
  },
  north: {
    id: 'north',
    name: 'North wall',
    theme: 'A Chinese scene',
    summary:
      'Everyone here wears Chinese dress. On the left, a pleasure boat with a bird-headed prow carries musicians and a larger lady, often identified as the Chinese empress; on the right, riders hunt leopards, the largest perhaps the emperor.',
    preservation:
      'Only the lowest register survives; higher registers certainly existed but are lost.',
    sources: [SRC.iranica, SRC.smithsonian, SRC.halle],
  },
  east: {
    id: 'east',
    name: 'East wall',
    theme: 'India — the most damaged wall',
    summary:
      'The wall with the entrance. Two fragments survive, with figures in Indian dress and hairstyles: a caravan with a horseman and two men around a round object (possibly an armillary sphere), and a water scene with a kneeling figure over a turtle.',
    preservation:
      'In an extremely bad state; the scene as a whole cannot be interpreted. Most of this rendering is deliberately left as bare plaster.',
    sources: [SRC.iranica, SRC.smithsonian],
  },
}

const H = (h: Hotspot) => h

export const HOTSPOTS: Hotspot[] = [
  // ───────────── WEST ─────────────
  H({
    id: 'w-center', wall: 'west', x: 0.36, y: 0.02, w: 0.28, h: 0.72,
    title: 'The lost centre', categories: ['architecture'], evidence: 'lost',
    visible: 'Bare plaster. The figures on both sides turn towards this area, which no longer survives.',
    context:
      'The procession was directed towards a central figure at the top of the wall. Proposals include King Varkhuman (receiving envoys, at Nowruz or at his coronation), Varkhuman together with the Western Turkic ruler, the Turkic khagan, a seated deity such as Nana, or a divine couple. All remain hypotheses, so this museum shows the area empty.',
    sources: [SRC.iranica, SRC.smithsonian],
  }),
  H({
    id: 'w-sufa', wall: 'west', x: 0.40, y: 0.80, w: 0.20, h: 0.19,
    title: 'The sufa (clay bench)', categories: ['architecture'], evidence: 'surviving',
    visible: 'A raised plaster bench at the foot of the wall, shown here in pale clay.',
    context:
      'A plaster-covered clay bench projects from the centre of the west wall, under the lost focal point. It emphasised the place of honour in the hall. In the 3D hall it is modelled as a physical block.',
    sources: [SRC.smithsonian],
  }),
  H({
    id: 'w-turks-l', wall: 'west', x: 0.03, y: 0.33, w: 0.12, h: 0.60,
    title: 'Turkic escorts', categories: ['people', 'clothing'], evidence: 'surviving',
    visible: 'Officers with long braided hair and plain, ankle-length coats.',
    context:
      'Turkic soldiers appear between the groups of envoys, seated or guiding the embassies. Their long plaits and monochrome coats with two lapels make them easy to recognise. Samarkand was then within the sphere of the Western Turkic Khaganate.',
    sources: [SRC.iranica, SRC.wiki],
  }),
  H({
    id: 'w-chinese', wall: 'west', x: 0.155, y: 0.38, w: 0.085, h: 0.55,
    title: 'Chinese envoys with silk', categories: ['people', 'objects', 'clothing'], evidence: 'surviving',
    visible: 'Envoys in Chinese caps carrying folded bolts of silk and a string of cocoons.',
    context:
      'The Chinese delegation is identified by its clothing and its gifts: plain silk and, as often noted, a string of silkworm cocoons. Between 650 and 655 the Tang emperor Gaozong recognised Varkhuman as governor of Samarkand and Sogdiana.',
    sources: [SRC.iranica, SRC.wiki],
  }),
  H({
    id: 'w-iranian', wall: 'west', x: 0.285, y: 0.36, w: 0.085, h: 0.58,
    title: 'Envoys in Iranian dress', categories: ['people', 'clothing', 'objects'], evidence: 'debated',
    visible: 'Envoys in patterned kaftans carrying necklaces.',
    context:
      'Envoys bearing necklaces and embroidered silks wear Iranian-style garments. Representatives of Chaghaniyan and Chach (the Tashkent oasis) may be among them, as the inscription names their officials — but which painted figure is which remains debated.',
    sources: [SRC.iranica, SRC.smithsonian],
  }),
  H({
    id: 'w-inscription', wall: 'west', x: 0.24, y: 0.42, w: 0.05, h: 0.40,
    title: 'The Sogdian inscription', categories: ['inscription', 'clothing'], evidence: 'surviving',
    visible: 'Columns of script painted across a pale robe. In this rendering the strokes are abstract and NOT legible Sogdian.',
    context:
      'A Sogdian inscription on the wall names King Varkhuman. A widely cited translation begins: “When King Varkhuman Unash came to him, [the ambassador] opened his mouth…”, and speaks of Pukarzate, chancellor (dapirpat) of Chaghaniyan, and of the chancellor of Chach. How exactly the text relates to the painted scene is disputed.',
    sources: [SRC.iranica, SRC.smithsonian, SRC.wiki],
  }),
  H({
    id: 'w-roundels', wall: 'west', x: 0.295, y: 0.50, w: 0.04, h: 0.18,
    title: 'Pearl-roundel silks', categories: ['clothing'], evidence: 'surviving',
    visible: 'Roundels framed by rings of pearls, repeated across a kaftan.',
    context:
      'Several figures wear silks with motifs set in pearl-bordered roundels; published details include a boar-head motif and a winged creature often called a simurgh. Such textiles were a luxury traded across Eurasia.',
    sources: [SRC.wiki],
  }),
  H({
    id: 'w-koreans', wall: 'west', x: 0.625, y: 0.34, w: 0.085, h: 0.60,
    title: 'Envoys from Goguryeo (Korea)', categories: ['people', 'clothing'], evidence: 'surviving',
    visible: 'Two envoys whose caps are topped by two upright feathers. They carry no gifts.',
    context:
      'The pair of feathers on the headgear identifies these men as envoys of the Korean kingdom of Goguryeo, the most distant delegation in the procession. Their presence is often linked to Goguryeo’s search for allies against Tang China in these years.',
    sources: [SRC.iranica, SRC.smithsonian],
  }),
  H({
    id: 'w-tibetans', wall: 'west', x: 0.715, y: 0.36, w: 0.085, h: 0.58,
    title: 'Men with yak tails', categories: ['people', 'objects', 'clothing'], evidence: 'debated',
    visible: 'Figures in spotted leopard-skin garments carrying yak-tail standards.',
    context:
      'These “mountain men” carry yak tails as gifts. Another inscription has led some scholars to propose that they are Tibetans; the identification is not certain.',
    sources: [SRC.iranica, SRC.smithsonian],
  }),
  H({
    id: 'w-turks-r', wall: 'west', x: 0.82, y: 0.48, w: 0.16, h: 0.48,
    title: 'Seated Turkic officers', categories: ['people', 'clothing', 'objects'], evidence: 'surviving',
    visible: 'Turkic officers seated cross-legged, braids down their backs, gold bracelets at the wrist.',
    context:
      'Turkic dignitaries are shown with three or five long plaits, ankle-length coats and gold bracelets set with lapis lazuli or pearls. Their number on the wall reflects Turkic political weight in Sogdiana around 650.',
    sources: [SRC.iranica, SRC.wiki],
  }),

  // ───────────── SOUTH ─────────────
  H({
    id: 's-temple', wall: 'south', x: 0.02, y: 0.30, w: 0.14, h: 0.66,
    title: 'The temple', categories: ['architecture', 'ritual', 'people'], evidence: 'debated',
    visible: 'A pavilion with three standing men; a man in armour waits outside.',
    context:
      'At one end of the procession, three men inside a building may be priests; a man in armour outside it may be a guard. The building is generally understood as the destination of the procession — a sanctuary connected with the cult of the royal ancestors.',
    sources: [SRC.iranica, SRC.smithsonian],
  }),
  H({
    id: 's-women', wall: 'south', x: 0.18, y: 0.20, w: 0.22, h: 0.76,
    title: 'Mounted ladies', categories: ['people', 'animals', 'clothing'], evidence: 'fragmentary',
    visible: 'Women riding side by side in long robes; their upper bodies are completed here hypothetically.',
    context:
      'The king’s wives ride ahead of him in the procession. Their upper parts are badly damaged, so faces, headdresses and colours of this group are reconstruction.',
    sources: [SRC.smithsonian],
  }),
  H({
    id: 's-camel', wall: 'south', x: 0.41, y: 0.20, w: 0.10, h: 0.76,
    title: 'Camel with two mace-bearers', categories: ['animals', 'ritual', 'objects'], evidence: 'surviving',
    visible: 'A two-humped camel carrying two seated men holding maces.',
    context:
      'Two men with sacrificial maces sit atop a camel. Bactrian camels were the workhorses of Sogdian caravans, and here they take part in a ritual.',
    sources: [SRC.iranica],
  }),
  H({
    id: 's-padam', wall: 'south', x: 0.52, y: 0.22, w: 0.14, h: 0.74,
    title: 'Priests with the padām', categories: ['people', 'ritual', 'clothing', 'animals'], evidence: 'surviving',
    visible: 'Men whose mouths are covered by a cloth mask, leading a saddled horse without a rider.',
    context:
      'The padām is the mouth-veil worn by Zoroastrian (Mazdean) priests so that their breath does not pollute the sacred fire. The riderless horse is one of the sacrificial animals of the procession.',
    sources: [SRC.iranica, SRC.smithsonian],
  }),
  H({
    id: 's-geese', wall: 'south', x: 0.665, y: 0.62, w: 0.11, h: 0.32,
    title: 'Four sacrificial geese', categories: ['animals', 'ritual'], evidence: 'surviving',
    visible: 'Four geese walking in file, almost identical in outline.',
    context:
      'The four geese are among the best-preserved details of the wall. Their near-identical outlines suggest that the painters used stencils or cartoons for repeated elements such as geese, horses and hands.',
    sources: [SRC.smithsonian, SRC.grenet],
  }),
  H({
    id: 's-king', wall: 'south', x: 0.79, y: 0.05, w: 0.20, h: 0.91,
    title: 'The great rider — King Varkhuman?', categories: ['people', 'animals'], evidence: 'fragmentary',
    visible: 'A more-than-life-size rider on a large horse. The rider’s upper body is completed here hypothetically.',
    context:
      'A larger horse with a large rider closes the procession. This figure is generally identified as Varkhuman, the king of Samarkand named in the west-wall inscription; his scale marks his rank.',
    sources: [SRC.iranica, SRC.smithsonian],
  }),

  // ───────────── NORTH ─────────────
  H({
    id: 'n-boat', wall: 'north', x: 0.13, y: 0.25, w: 0.26, h: 0.47,
    title: 'The pleasure boat', categories: ['people', 'objects', 'clothing'], evidence: 'surviving',
    visible: 'A boat with a bird-headed prow carrying women in Chinese dress; a larger lady leans over the side.',
    context:
      'The larger lady, who appears to feed fish, is often identified as the Chinese empress — possibly Wu Zetian — with her retinue. Al’baum read the scene as a Chinese princess on a wedding journey. The garments resemble those of Chinese funerary paintings.',
    sources: [SRC.iranica, SRC.smithsonian, SRC.halle],
  }),
  H({
    id: 'n-musicians', wall: 'north', x: 0.22, y: 0.42, w: 0.12, h: 0.20,
    title: 'Musicians in the boat', categories: ['music', 'people'], evidence: 'surviving',
    visible: 'Seated figures playing instruments. The exact instruments are drawn generically here.',
    context:
      'Musicians and singers sit in the boat. Court music was part of how both Chinese and Sogdian elites displayed refinement; Sogdian musicians and dancers were famous at the Tang court.',
    sources: [SRC.iranica],
  }),
  H({
    id: 'n-monster', wall: 'north', x: 0.12, y: 0.74, w: 0.24, h: 0.22,
    title: 'Creature beneath the boat', categories: ['animals'], evidence: 'debated',
    visible: 'A winged, composite creature in the water under the hull.',
    context:
      'A composite winged monster lies beneath the boat, possibly a dragon. The pond is crowded with aquatic creatures. The reading of the whole scene as a festival — perhaps the Chinese Duanwu festival — is a scholarly proposal.',
    sources: [SRC.iranica],
  }),
  H({
    id: 'n-horses', wall: 'north', x: 0.40, y: 0.42, w: 0.12, h: 0.54,
    title: 'Horses led to the water', categories: ['animals', 'people'], evidence: 'surviving',
    visible: 'A groom leading two horses down to drink; nearby a half-naked man wades with a stick.',
    context:
      'Small everyday actions — a man leading two horses to water, another wading in with a stick — frame the courtly boat scene.',
    sources: [SRC.iranica],
  }),
  H({
    id: 'n-hunt', wall: 'north', x: 0.62, y: 0.20, w: 0.20, h: 0.76,
    title: 'The leopard hunt', categories: ['people', 'animals'], evidence: 'debated',
    visible: 'A large mounted hunter spears a leaping leopard; other riders follow.',
    context:
      'Riders hunt wild cats. The larger hunter spearing a leopard may be the Tang emperor Gaozong; others identify him as Taizong. The identification is debated. Hunting was a classic image of royal power across Eurasia.',
    sources: [SRC.iranica, SRC.smithsonian],
  }),
  H({
    id: 'n-riders', wall: 'north', x: 0.84, y: 0.24, w: 0.15, h: 0.72,
    title: 'Hunting party', categories: ['people', 'animals', 'clothing'], evidence: 'fragmentary',
    visible: 'Riders in Chinese dress; their heads are completed hypothetically.',
    context:
      'Further riders accompany the hunt. As elsewhere on this wall, only the lowest register survives — riders’ heads are largely reconstruction.',
    sources: [SRC.halle, SRC.smithsonian],
  }),

  // ───────────── EAST ─────────────
  H({
    id: 'e-caravan', wall: 'east', x: 0.04, y: 0.38, w: 0.14, h: 0.58,
    title: 'Horseman of the caravan', categories: ['people', 'animals'], evidence: 'fragmentary',
    visible: 'A rider on horseback in the northern fragment.',
    context:
      'The northern fragment of the east wall appears to show part of a caravan, with figures in Indian dress and hairstyles.',
    sources: [SRC.smithsonian, SRC.iranica],
  }),
  H({
    id: 'e-sphere', wall: 'east', x: 0.19, y: 0.40, w: 0.18, h: 0.56,
    title: 'Two men and a round object', categories: ['people', 'objects'], evidence: 'debated',
    visible: 'Two men, one perhaps teaching the other, beside a ringed sphere.',
    context:
      'Frantz Grenet suggested the round object may be an armillary sphere, with a teacher and pupil — fitting the image of India as the land of astrologers. This is an interpretation, not a certainty.',
    sources: [SRC.iranica, SRC.wiki],
  }),
  H({
    id: 'e-legs', wall: 'east', x: 0.42, y: 0.03, w: 0.16, h: 0.22,
    title: 'Legs of a man and an animal', categories: ['people', 'animals'], evidence: 'debated',
    visible: 'Only legs survive, above the doorway.',
    context:
      'Readings range from Krishna fighting demons (Grenet), to an Indian horse sacrifice (aśvamedha, Compareti), to Turkic origin myths with a wolf (Mode). Three interpretations for one pair of legs — a fair picture of how much is lost.',
    sources: [SRC.iranica],
  }),
  H({
    id: 'e-door', wall: 'east', x: 0.42, y: 0.28, w: 0.16, h: 0.72,
    title: 'The entrance', categories: ['architecture'], evidence: 'surviving',
    visible: 'The doorway of the hall.',
    context:
      'The east wall contains the entrance, so a visitor entering faced the west wall with its embassies — the main wall of the hall.',
    sources: [SRC.iranica],
  }),
  H({
    id: 'e-turtle', wall: 'east', x: 0.66, y: 0.52, w: 0.14, h: 0.44,
    title: 'Figure kneeling over a turtle', categories: ['people', 'animals', 'ritual'], evidence: 'debated',
    visible: 'In a water scene, a kneeling person bends over a turtle.',
    context:
      'This water scene, with a kneeling person over a turtle and another holding an ox tail, has been connected with a funerary ritual described in the Śatapatha Brāhmaṇa, an ancient Indian text.',
    sources: [SRC.iranica],
  }),
  H({
    id: 'e-oxtail', wall: 'east', x: 0.82, y: 0.40, w: 0.12, h: 0.56,
    title: 'Man holding an ox tail', categories: ['people', 'ritual', 'objects'], evidence: 'debated',
    visible: 'A standing figure holding an ox tail.',
    context: 'Part of the same water scene and of the same proposed ritual reading.',
    sources: [SRC.iranica],
  }),
]

export const hotspotsFor = (wall: WallId) => HOTSPOTS.filter(h => h.wall === wall)

export const EVIDENCE_LABEL: Record<string, { label: string; note: string; color: string }> = {
  surviving: { label: 'Surviving', note: 'Survives on the plaster; reading broadly agreed', color: '#7fb3a6' },
  debated: { label: 'Survives · reading debated', note: 'Survives, but scholars disagree on what it shows', color: '#d6a44f' },
  fragmentary: { label: 'Fragmentary · completed here', note: 'Partly lost; this rendering completes it hypothetically', color: '#d97c4f' },
  lost: { label: 'Lost', note: 'Destroyed; content unknown', color: '#a7998a' },
}

export const ROOMS: RoomInfo[] = [
  {
    id: 'discovery', num: '01', title: 'The Discovery', kicker: 'Afrasiab, Samarkand · 1965',
    intro:
      'Afrasiab is the mound of pre-Mongol Samarkand. In 1965, a road cut through it exposed the painted walls of a reception hall — Room 1 of Sector 23, which scholars named the Hall of the Ambassadors. Walk the entrance gallery, then step through the doorway into the hall.',
  },
  {
    id: 'ambassadors', num: '02', title: 'The Ambassadors', kicker: 'West wall · mid-7th century',
    intro:
      'Facing the door: delegations from China, Goguryeo, the mountains, Chaghaniyan and Chach, escorted by Turkic officers, converge on a centre that no longer exists. Click a figure to study it.',
  },
  {
    id: 'royal', num: '03', title: 'The Royal World', kicker: 'South and north walls',
    intro:
      'Two courts face each other across the hall. On the south, Samarkand’s king rides in a New Year procession to honour the royal ancestors. On the north, a Chinese court boats and hunts.',
  },
  {
    id: 'daily', num: '04', title: 'Daily Life', kicker: 'Clothing · music · animals',
    intro:
      'Look past the kings: silk roundels, braids and feathered caps, a camel and four geese, musicians in a boat. Details gathered from all four walls.',
  },
  {
    id: 'restoration', num: '05', title: 'The Restoration', kicker: 'Evidence and reconstruction',
    intro:
      'What survives, what was recorded, and what is imagined are three different things. Compare them side by side — starting with the east wall, where almost everything is lost.',
  },
]

export const TIMELINE: TimelineEntry[] = [
  { id: 't1', date: 'c. 7th–6th c. BCE', sortYear: -650, certainty: 'approximate', era: 'ancient',
    title: 'A fortified town on the mound', text: 'The earliest fortified settlement on Afrasiab — ancient Marakanda — is usually placed in this period. The precise founding date is debated.', source: 'Archaeological consensus; dates vary' },
  { id: 't2', date: '329 BCE', sortYear: -329, certainty: 'established', era: 'ancient',
    title: 'Alexander at Marakanda', text: 'Alexander the Great takes Marakanda during his campaign in Sogdiana, as recorded by classical historians.', source: 'Arrian, Anabasis' },
  { id: 't3', date: 'c. 5th–8th c. CE', sortYear: 500, certainty: 'approximate', era: 'sogdian',
    title: 'Sogdian city-states', text: 'Sogdian merchants act as key intermediaries of the Silk Roads between China, Iran and the steppe. Samarkand is the leading Sogdian city.', source: SRC.smithsonian },
  { id: 't4', date: '650–655 CE', sortYear: 652, certainty: 'established', era: 'sogdian',
    title: 'Varkhuman recognised by Tang China', text: 'The Tang emperor Gaozong recognises Varkhuman as governor of Samarkand and Sogdiana; in 658 he sends an envoy for an investiture.', source: SRC.iranica },
  { id: 't5', date: 'Mid-7th c. CE', sortYear: 655, certainty: 'debated', era: 'sogdian',
    title: 'The hall is painted', text: 'The murals are dated to Varkhuman’s reign. Proposals cluster around 648–651 or around 660 — hence “mid-7th century”.', source: `${SRC.smithsonian}; ${SRC.wiki}` },
  { id: 't6', date: '712 CE', sortYear: 712, certainty: 'established', era: 'medieval',
    title: 'Arab conquest of Samarkand', text: 'Samarkand falls to the Umayyad general Qutayba ibn Muslim. Sogdiana gradually enters the Islamic world.', source: 'Standard histories of Central Asia' },
  { id: 't7', date: 'c. 10th–11th c.', sortYear: 1000, certainty: 'approximate', era: 'medieval',
    title: 'The upper walls are destroyed', text: 'The upper portion of the paintings was already destroyed around this time — which is why the upper parts cannot be reconstructed.', source: SRC.iranica },
  { id: 't8', date: '1220', sortYear: 1220, certainty: 'established', era: 'medieval',
    title: 'Mongol destruction', text: 'Samarkand is sacked by the Mongols. The old city on Afrasiab is abandoned and later life moves to the south.', source: 'Standard histories of Central Asia' },
  { id: 't9', date: 'Early 20th c.', sortYear: 1910, certainty: 'approximate', era: 'discovery',
    title: 'First painted fragments', text: 'Fragments of wall painting are found on the site decades before the main discovery.', source: SRC.iranica },
  { id: 't10', date: '1965', sortYear: 1965, certainty: 'established', era: 'discovery',
    title: 'The road cut', text: 'Construction of a road through the middle of the mound uncovers the murals of Sector 23; some parts are destroyed in the process. L. I. Al’baum excavates the site; with V. A. Shishkin he proposes the name “Hall of the Ambassadors” for Room 1.', source: SRC.iranica },
  { id: 't11', date: '24 Oct 1970', sortYear: 1970, certainty: 'established', era: 'museum',
    title: 'The Afrasiab Museum opens', text: 'A museum by architect Bagdasar Arzumanyan opens on the mound for Samarkand’s 2,500th anniversary; the detached and restored paintings are displayed there.', source: SRC.museum },
  { id: 't12', date: '1975', sortYear: 1975, certainty: 'established', era: 'discovery',
    title: 'First full publication', text: 'Al’baum publishes the first study of the paintings.', source: SRC.albaum },
  { id: 't13', date: '1978', sortYear: 1978, certainty: 'established', era: 'discovery',
    title: 'Tracing the west wall', text: 'An expedition traces the west wall at full scale, revealing new figures and details.', source: SRC.hse },
  { id: 't14', date: '1998', sortYear: 1998, certainty: 'established', era: 'museum',
    title: 'Restitution drawings', text: 'A mission led by Frantz Grenet and Alix Barbet studies the paintings and drafts restitutions of the missing parts — clearly presented as hypotheses.', source: SRC.grenet },
  { id: 't15', date: '2017', sortYear: 2017, certainty: 'established', era: 'museum',
    title: 'Restoration completed', text: 'The completion of the restoration of the Hall of Ambassadors paintings, carried out with French support, is presented at the museum.', source: SRC.uza },
]
