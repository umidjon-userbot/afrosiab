import { useState, useEffect, useRef } from 'react'
import { useStore, type Era } from '../store'
import { useI18n } from '../i18n'
import { HOTSPOTS, ROOMS } from '../data/content'
import { ListenButton } from './Guide'
import { stop, play } from '../audio/guide'
import {usePhotos,wallPhoto} from '../data/photos'
import { PHOTO_SPOTS } from '../data/photoSpots'
import { startXR } from '../three/xr'
import './journey.css'

const words = [
  ['丝绸之路', 'Sīchóu zhī Lù', 'Ipak yo‘li|Silk Road|Шёлковый путь|丝绸之路', 'e-caravan'],
  ['使者', 'shǐzhě', 'Elchi|Envoy|Посол|使者', 'w-koreans'],
  ['壁画', 'bìhuà', 'Devoriy surat|Mural|Роспись|壁画', 'w-roundels'],
  ['宫殿', 'gōngdiàn', 'Saroy|Palace|Дворец|宫殿', 'e-door'],
  ['撒马尔罕', 'Sāmǎ’ěrhǎn', 'Samarqand|Samarkand|Самарканд|撒马尔罕', 's-king'],
  ['丝绸', 'sīchóu', 'Ipak|Silk|Шёлк|丝绸', 'w-chinese'],
  ['骆驼', 'luòtuo', 'Tuya|Camel|Верблюд|骆驼', 's-camel'],
  ['船', 'chuán', 'Qayiq|Boat|Лодка|船', 'n-boat'],
  ['马', 'mǎ', 'Ot|Horse|Лошадь|马', 'n-horses'],
  ['文字', 'wénzì', 'Yozuv|Script|Письмо|文字', 'w-inscription'],
]
const routes = [
  ['Xitoy|China|Китай|中国', 'w-chinese', 322, 112],
  ['Koguryo|Goguryeo|Когурё|高句丽', 'w-koreans', 414, 60],
  ['Hindiston|India|Индия|印度', 'e-turtle', 205, 190],
  ['Eron|Iran|Иран|伊朗', 'w-iranian', 45, 128],
  ['Samarqand|Samarkand|Самарканд|撒马尔罕', 'w-inscription', 147, 83],
] as const
const labels = [
  'Davr|Time|Эпоха|时光',
  'Xarita|Map|Карта|地图',
  'Gid|Guide|Гид|导览',
  'Sinov|Quest|Квест|挑战',
  'Lug‘at|Words|Слова|词汇',
  'Sozlash|Options|Опции|设置',
]
const icons = [
  'M3 12a9 9 0 1 0 3-7L3 8m0-5v5h5m4-1v6l4 2',
  'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',
  'M3 18V11a9 9 0 0 1 18 0v7m-18 0h4v-7H3m18 7h-4v-7h4m0 7q0 4-8 4',
  'M7 3h10v7a5 5 0 0 1-10 0zM7 5H2q0 7 5 7m10-7h5q0 7-5 7M12 15v6m-5 0h10',
  'M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15',
  'M2 7h5m5 0h10M2 17h10m5 0h5M7 4h5v6H7zm5 10h5v6h-5z',
]
function saved<T>(key: string, initial: T) {
  const [v, set] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? 'null') ?? initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v))
    } catch {}
  }, [v, key])
  return [v, set] as const
}
const api = import.meta.env.VITE_GUIDE_URL as string | undefined
const norm = (v: string) =>
  v
    .toLowerCase()
    .replace(/['’‘ʻʼ`]/g, '')
    .replace(/[^\p{L}\d]+/gu, ' ')
    .trim()
export default function Journey() {
  const s = useStore(),
    { P, t, lang } = useI18n()
  const tr = (v: string) => {
    const a = v.split('|')
    return lang === 'zhuz' ? a[3] + ' · ' + a[0] : a[['uz', 'en', 'ru', 'zh'].indexOf(lang)]
  }
  const [page, set] = useState(-1),
    dialog = useRef<HTMLDialogElement>(null)
  const [route, choose] = useState(0),
    [query, type] = useState(''),
    [id, pick] = useState('w-chinese'),
    [answer, reply] = useState(''),
    [busy, wait] = useState(false)
  const [stars, save] = saved<number[]>('afr-book', []),
    [seen, visit] = saved<string[]>('afr-rooms', []),
    [done, mark] = saved<number[]>('afr-tasks', [])
  const [wrong, miss] = useState(false),
    [name, sign] = useState(''),
    [pieces, swap] = useState([2, 0, 3, 1]),
    [piece, select] = useState(-1)
  const [error, warn] = useState(''),
    [only, filter] = useState(false)

  const active = s.tour === null && !s.panel && !s.viewer && !s.lightbox
  const request = useRef<AbortController | null>(null)
  useEffect(() => {
    if (!seen.includes(s.room)) visit([...seen, s.room])
  }, [s.room])
  useEffect(() => {
    if (!active) set(-1)
  }, [active])
  useEffect(() => {
    const d = dialog.current
    wait(false)
    if (page >= 0 && d) {
      d.showModal()
      d.scrollTop = 0
      stop()
    }
    return () => {
      d?.close()
      request.current?.abort()
      if (page >= 0) stop()
    }
  }, [page])
  const titles = [
    'Vaqt mashinasi|Time machine|Машина времени|时光机',
    'Buyuk Ipak yo‘li|Silk Roads|Шёлковый путь|丝绸之路',
    'So‘g‘d elchisi|Sogdian envoy|Согдийский посол|粟特使者',
    'Afrosiyob tadqiqotchisi|Afrasiab explorer|Исследователь Афрасиаба|阿夫拉西阿卜探索者',
    'Xitoycha lug‘at|Chinese vocabulary|Китайский словарь|汉语词汇',
    'Muzey sozlamalari|Museum settings|Настройки музея|展厅设置',
  ]
  const eras = [
    'Bugun|Today|Сегодня|今天',
    '1965 · Kashfiyot|1965 · Discovery|1965 · Открытие|1965 · 发现',
    'VII asr · Saroy|7th century · Court|VII век · Дворец|七世纪 · 宫廷',
  ]
  const modes: Era[] = ['now', 'dig', 'court']
  const note = tr(
    'Davrni tanlasangiz, yorug‘lik va jihozlar o‘zgaradi. Devoriy suratlar o‘zgarmaydi. Jihozlar taxminiy.|Only the setting and lighting change. The murals stay the same. Furnishings are conjectural.|Меняются свет и условная обстановка. Росписи остаются прежними.|仅改变灯光与假想陈设，壁画保持不变。',
  )
  function travel(e: Era) {
    s.setEra(e)
    s.setLampMode(e === 'court')
    s.setRoom('ambassadors')
    set(-1)
  }
  function show(key: string, detail = true) {
    const h = HOTSPOTS.find((v) => v.id === key)!
    s.setRoom(h.wall === 'west' ? 'ambassadors' : h.wall === 'east' ? 'restoration' : 'royal')
    if (h.wall === 'north' || h.wall === 'south') s.setRoyalSide(h.wall)
    if (detail) s.openViewer({ wall: h.wall, hotspot: key })
    else if(PHOTO_SPOTS[h.wall].some(v=>v.link===key))s.setFocus(key)
    set(-1)
  }
  const card = (key: string) => {
    const h = HOTSPOTS.find((v) => v.id === key)!,
      data = P.hs[key]
    return (
      <article>
        <small>
          {P.walls[h.wall].name} · {P.ev[h.evidence].label}
        </small>
        <h3>{data.title}</h3>

        <p>{answer && page === 2 ? answer : data.context}</p>
        <div className="jr-row">
          <button className="chosen" onClick={() => show(key)}>
            {t('hotspots')} ↗
          </button>
          <button onClick={() => show(key, false)}>3D ↗</button>
          <ListenButton nkey={key} />
        </div>
        <details>
          <summary>{t('sources')}</summary>
          {h.sources.map((x) => (
            <p key={x}>{x}</p>
          ))}
        </details>
      </article>
    )
  }
  function chooseId(key: string) {
    request.current?.abort()
    pick(key)
    reply('')
    wait(false)
    warn('')
  }
  async function ask() {
    const q = norm(query)
    if (!q) return
    const aliases: Record<string, RegExp> = {
      'w-chinese': /xitoy|ipak|silk|chin|китай|шёлк|中国|丝绸/,
      'w-inscription': /yozuv|satr|inscri|надпис|文字|铭文/,
      'w-koreans': /kore|kogur|коре|高句丽/,
      'w-iranian': /eron|iran|иран|伊朗/,
      's-king': /shoh|king|царь|国王/,
      'n-boat': /qayiq|boat|лодк|船/,
      's-camel': /tuya|camel|верблюд|骆驼/,
      'w-center': /elchi|envoy|посл|使者/,
    }
    const ranked = HOTSPOTS.map((h) => {
      const a = P.hs[h.id],
        title = norm(a.title),
        body = norm(a.context)
      const score =
        (aliases[h.id]?.test(q) ? 15 : 0) +
        q
          .split(' ')
          .filter((w) => w.length > 2 && !/^(kim|nima|qanday|what|the|who|are|как|что|uchun|bor|haqida)$/.test(w))
          .reduce((n, w) => n + (title.includes(w) ? 5 : body.includes(w) ? 1 : 0), 0)
      return { score, h, ...a }
    }).sort((a, b) => b.score - a.score)
    chooseId(ranked[0].score ? ranked[0].h.id : '')
    if (!api) return
    const c = new AbortController()
    request.current = c
    wait(true)
    const timer = setTimeout(() => c.abort('timeout'), 15000)
    try {
      const res = await fetch(api, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: query,
          language: lang,
          exhibits: ranked
            .slice(0, 5)
            .map(({ h, title, visible, context }) => ({ id: h.id, title, visible, context, sources: h.sources })),
        }),
        signal: c.signal,
        credentials: 'omit',
      })
      const a = await res.json()
      if (
        !res.ok ||
        !ranked.slice(0, 5).some((v) => v.h.id === a.id) ||
        typeof a.answer !== 'string' ||
        !a.answer.trim()
      )
        throw Error()
      if (!c.signal.aborted) {
        pick(a.id)
        reply(a.answer.slice(0, 1800))
      }
    } catch {
      if (!c.signal.aborted || c.signal.reason === 'timeout')
        warn(
          tr(
            'Server javob bermadi. Mahalliy qidiruv.|Server unavailable. Local results.|Сервер недоступен. Локальный поиск.|服务器不可用，显示本地结果。',
          ),
        )
    } finally {
      clearTimeout(timer)
      if (request.current === c) wait(false)
    }
  }
  const tasks = [
    [
      tr(
        'Xitoy elchilari nima ko‘targan?|What did the Chinese envoys bring?|Что принесли послы Китая?|中国使者带来了什么？',
      ),
      [8, 5, 7],
      5,
    ],
    [tr('使者 so‘zining ma’nosi?|What does 使者 mean?|Что значит 使者?|使者的拼音？'), [1, 3, 2], 1],
    [
      tr('So‘g‘d yozuvini toping|Identify the Sogdian inscription|Найдите согдийскую надпись|找出粟特文题记'),
      ['s-geese', 'n-horses', 'w-inscription'],
      'w-inscription',
    ],
    [
      tr(
        'Yo‘qolgan qismlar qaysi ko‘rinishda taxminan to‘ldiriladi?|Which view proposes missing details?|Где предположительно восполнены утраты?|哪种视图推测缺失部分？',
      ),
      ['surviving', 'reconstruction', 'documentation'],
      'reconstruction',
    ],
  ] as const
  const step = [0, 1, 2, 3, 4].find((i) => !done.includes(i)) ?? 5
  const complete = () => {
    mark([...done, step])
    miss(false)
  }
  function certificate() {
    const cv = document.createElement('canvas')
    cv.width = 1600
    cv.height = 1050
    const g = cv.getContext('2d')!
    g.fillStyle = '#142e35'
    g.fillRect(0, 0, 1600, 1050)
    g.strokeStyle = '#d7af6e'
    g.lineWidth = 3
    for (const i of [36, 49, 74]) g.strokeRect(i, i, 1600 - i * 2, 1050 - i * 2)
    g.textAlign = 'center'
    g.fillStyle = '#e5be7e'
    function line(v: string, y: number, size: number) {
      g.font = size + 'px Georgia, serif'
      g.fillText(v, 800, y, 1370)
    }
    line('✧   A F R O S I Y O B   ✧', 198, 42)
    line(tr(titles[3]), 333, 70)
    g.fillStyle = '#fff1d6'
    line(name.trim(), 540, 100)
    g.fillRect(345, 600, 910, 1)
    line(
      tr('5 xona  ·  5 topshiriq|5 rooms  ·  5 challenges|5 залов  ·  5 заданий|5 个展厅  ·  5 项挑战'),
      724,
      44,
    )
    line('SAMARQAND   /   ' + new Date().toISOString().slice(0, 10), 874, 31)
    const a = document.createElement('a')
    a.href = cv.toDataURL()
    a.download = 'Afrosiyob.png'
    a.click()
  }
  return (
    <>
      {active && (
        <nav className="jr-dock" aria-label="Afrosiyob">
          {labels.map((l, i) => (
            <button
              key={l}
              onClick={() => {
                warn('')
                set(i)
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d={icons[i]} />
              </svg>
              {tr(l).split(' · ')[0]}
            </button>
          ))}
        </nav>
      )}
      {active && s.focus && (
        <button className="jr-focus" onClick={() => s.setFocus(null)}>
          × {t('recentre')}
        </button>
      )}
      {active && s.era !== 'now' && (
        <button className="jr-era" onClick={() => set(0)}>
          {tr(eras[modes.indexOf(s.era)])} · {tr('Taxmin|Hypothesis|Гипотеза|推测')}
        </button>
      )}
      <div className="era-fade" key={s.era} aria-hidden />
      <dialog
        className="journey scroll-thin"
        ref={dialog}
        aria-labelledby="jr-title"
        onCancel={() => set(-1)}
        onClick={(e) => {
          if (e.target === dialog.current) set(-1)
        }}
      >
        {page >= 0 && (
          <div>
            <header>
              <h2 id="jr-title">{tr(titles[page])}</h2>
              <button aria-label={t('close')} onClick={() => set(-1)}>
                ×
              </button>
            </header>
            {page === 0 && (
              <>
                <p>{note}</p>
                {modes.map((e, i) => (
                  <button className="era-tile" key={e} aria-pressed={s.era === e} onClick={() => travel(e)}>
                    <span>{tr(eras[i])}</span>
                    <small>
                      {i===2?t('lampOn'):t('originalPhotos')}
                      ↗
                    </small>
                  </button>
                ))}
                <div className="jr-row">
                  <button
                    onClick={() => {
                      s.openCompare('west')
                      set(-1)
                    }}
                  >
                    {t('cmpOpen')}
                  </button>
                  <button onClick={() => s.setPanel('timeline')}>{t('timeline')}</button>
                </div>
              </>
            )}
            {page === 1 && (
              <>
                <svg className="floorplan" viewBox="0 0 338 140">
                  <path d="M120 12h108v44h94v29h-94v43H120Z" stroke="#dcac68" fill="#211a13" strokeWidth="3" />
                  <path d="M133 70H305" stroke="#be945b" strokeDasharray="3 4" />
                  {ROOMS.map((r, i) => (
                    <g
                      key={r.id}
                      transform={
                        'translate(' + [281, 135, 174, 174, 213][i] + ' ' + [70, 70, 28, 107, 70][i] + ')'
                      }
                      onClick={() => {
                        s.setRoom(r.id)
                        set(-1)
                      }}
                    >
                      <circle r="13" fill={s.room === r.id ? '#edc482' : '#315655'} />
                      <text textAnchor="middle" y="5" fill={s.room === r.id ? '#271c10' : 'white'}>
                        {r.num}
                      </text>
                    </g>
                  ))}
                  <text x="6" y="62" fill="#d4b37e">
                    {t('room')} {ROOMS.find((r) => r.id === s.room)?.num}
                  </text>
                  <text x="6" y="84" fill="white" fontSize="12">
                    {P.rooms[s.room].title}
                  </text>
                </svg>
                <div className="jr-row">
                  {ROOMS.map((r) => (
                    <button
                      key={r.id}
                      aria-pressed={s.room === r.id}
                      onClick={() => {
                        s.setRoom(r.id)
                        set(-1)
                      }}
                    >
                      {r.num} · {P.rooms[r.id].title} {seen.includes(r.id) ? '✓' : ''}
                    </button>
                  ))}
                </div>
                <svg className="route" viewBox="0 0 470 226">
                  <path
                    fill="#3b504a"
                    d="M0 0H470V27L420 36 440 85 409 70 391 119 350 157 336 195 299 160 270 163 240 181 204 222 169 170 120 159 89 187 50 161 0 183Z"
                  />
                  {routes.slice(0, 4).map(([, key, x, y], i) => (
                    <path
                      key={key}
                      d={'M' + x + ' ' + y + ' Q' + (x + 147) / 2 + ' ' + (y - 60) + ' 147 83'}
                      className={i === route ? 'trail' : ''}
                      fill="none"
                      stroke={i === route ? '#ffce7a' : '#a0ab90'}
                    />
                  ))}
                  {routes.map(([l, k, x, y], i) => (
                    <g key={k} onClick={() => choose(i)}>
                      <circle cx={x} cy={y} r="6" fill={i === route ? '#ffbd55' : '#f6e6c2'} />
                      <text x={x} y={y - 13} textAnchor="middle">
                        {tr(l).split(' · ')[0]}
                      </text>
                    </g>
                  ))}
                </svg>
                <small>
                  {tr(
                    'Sxematik yo‘nalishlar. Kiyim elchining kelib chiqishini isbotlamaydi.|Illustrative routes. Dress alone cannot establish origin.|Маршруты условны. Одежда не доказывает происхождение.|路线为示意，服饰不能证明籍贯。',
                  )}
                </small>
                <div className="jr-row">
                  {routes.map(([l, k], i) => (
                    <button key={k} aria-pressed={i === route} onClick={() => choose(i)}>
                      {tr(l)}
                    </button>
                  ))}
                </div>
                {card(routes[route][1])}
              </>
            )}
            {page === 2 && (
              <>
                <small>
                  {api
                    ? tr(
                        'Savol gid serveriga yuboriladi.|Questions go to the guide server.|Вопрос отправляется на сервер.|问题发送至服务器。',
                      )
                    : tr(
                        'Muzey matnlari bo‘yicha mahalliy qidiruv|Local museum search|Поиск по материалам музея|本地展品搜索',
                      )}
                </small>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    void ask()
                  }}
                >
                  <input
                    required
                    maxLength={400}
                    value={query}
                    onChange={(e) => type(e.target.value)}
                    placeholder={tr(
                      'Xitoy elchilari nima olib kelgan?|What did the Chinese bring?|Что принесли послы Китая?|中国使者带来了什么？',
                    )}
                  />
                  <button disabled={busy} aria-label={tr(labels[2])}>
                    {busy ? '…' : '→'}
                  </button>
                </form>
                <div className="jr-row">
                  {['w-chinese', 'w-koreans', 'w-inscription', 's-king'].map((k) => (
                    <button
                      key={k}
                      onClick={() => {
                        type(P.hs[k].title)
                        chooseId(k)
                      }}
                    >
                      {P.hs[k].title}
                    </button>
                  ))}
                </div>
                {id ? (
                  card(id)
                ) : (
                  <p>{tr('Mos eksponat topilmadi.|No matching exhibit.|Экспонат не найден.|未找到展品。')}</p>
                )}
              </>
            )}
            {page === 3 && (
              <>
                <small>
                  {t('room')} {seen.length}/5　·　{tr(labels[3])} {step}/5
                </small>
                <progress value={step + seen.length} max="10" />
                <div className="jr-row">
                  {ROOMS.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => {
                        s.setRoom(r.id)
                        set(-1)
                      }}
                    >
                      {seen.includes(r.id) ? '✓ ' : ''}
                      {P.rooms[r.id].title}
                    </button>
                  ))}
                </div>
                {step < 4 &&
                  tasks.map(
                    ([q, opts, right], i) =>
                      step === i && (
                        <article key={i}>
                          <h3>{q}</h3>
                          {i === 2 && <Mural puzzle={false} />}
                          <div className="jr-row">
                            {opts.map((o) => (
                              <button
                                key={o}
                                onClick={() => {
                                  if (o === right) complete()
                                  else miss(true)
                                }}
                              >
                                {typeof o === 'number'
                                  ? lang === 'zh'
                                    ? words[o][1]
                                    : tr(words[o][2])
                                  : o in P.modes
                                    ? P.modes[o as keyof typeof P.modes].short
                                    : P.hs[o].title}
                              </button>
                            ))}
                          </div>
                          {wrong && <p>{tr('Yana urinib ko‘ring|Try again|Попробуйте ещё|请再试')}</p>}
                        </article>
                      ),
                  )}
                {step === 4 && (
                  <>
                    <p>
                      {tr(
                        'Rasmni tiklash uchun ikkita bo‘lakni ketma-ket bosing.|Tap two pieces to swap them and restore the picture.|Меняйте фрагменты местами попарно.|依次选择两块交换位置。',
                      )}
                    </p>
                    <Mural
                      puzzle
                      pieces={pieces}
                      selected={piece}
                      tap={(i) => {
                        if (piece < 0) {
                          select(i)
                          return
                        }
                        const a = [...pieces]
                        a[i] = pieces[piece]
                        a[piece] = pieces[i]
                        select(-1)
                        swap(a)
                        if (a.every((v, k) => v === k)) complete()
                      }}
                    />
                  </>
                )}
                {step === 5 &&
                  (seen.length < 5 ? (
                    <p>
                      {tr(
                        'Sertifikat uchun qolgan xonalarga kiring.|Visit remaining rooms for your certificate.|Посетите остальные залы для сертификата.|参观其余展厅领取证书。',
                      )}
                    </p>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        if (name.trim()) certificate()
                      }}
                    >
                      <input
                        required
                        maxLength={50}
                        placeholder={tr('Ismingiz|Your name|Ваше имя|姓名')}
                        value={name}
                        onChange={(e) => sign(e.target.value)}
                      />
                      <button>PNG ↓</button>
                    </form>
                  ))}
                <div className="jr-row">
                  <button onClick={() => s.openCompare('west')}>{t('cmpOpen')}</button>
                  <button onClick={() => s.setPanel('sogdian')}>{t('sgOpen')}</button>
                  <button onClick={() => s.setPanel('frame')}>{t('frOpen')}</button>
                  {step === 5 && (
                    <button
                      onClick={() => {
                        mark([])
                        swap([2, 0, 3, 1])
                      }}
                    >
                      ↻ {tr(labels[3])}
                    </button>
                  )}
                </div>
              </>
            )}
            {page === 4 && (
              <>
                <button aria-pressed={only} onClick={() => filter(!only)}>
                  ★ {stars.length} / {words.length}
                </button>
                {words.map(([zh, py, l, k], i) =>
                  only && !stars.includes(i) ? null : (
                    <div className="word" key={zh}>
                      <button
                        aria-label={zh + ' ★'}
                        aria-pressed={stars.includes(i)}
                        onClick={() => save(stars.includes(i) ? stars.filter((x) => x !== i) : [...stars, i])}
                      >
                        {stars.includes(i) ? '★' : '☆'}
                      </button>
                      <div>
                        <b>{zh}</b>　{py}
                        <br />
                        {lang.startsWith('zh') ? l.split('|')[0] : tr(l)}
                      </div>
                      <button
                        aria-label={t('listen') + ' ' + zh}
                        onClick={() => {
                          if (!window.speechSynthesis?.getVoices().some((v) => v.lang.startsWith('zh'))) {
                            warn(
                              tr(
                                'Xitoycha ovoz qurilmada topilmadi.|No Chinese voice installed.|Нет китайского голоса.|未安装中文语音。',
                              ),
                            )
                            return
                          }
                          warn('')
                          void play('word-' + i, 'zh', zh)
                        }}
                      >
                        ▷
                      </button>
                      <button aria-label={P.hs[k].title} onClick={() => show(k)}>
                        ↗
                      </button>
                    </div>
                  ),
                )}
                <button onClick={() => set(3)}>{tr(labels[3])} →</button>
              </>
            )}
            {page === 5 && (
              <>
                <div className="jr-row">
                  <button aria-pressed={s.lite} onClick={() => s.setLite(!s.lite)}>
                    {tr('Yengil grafika|Light graphics|Лёгкая графика|轻量模式')} {s.lite ? '✓' : '○'}
                  </button>
                  <button onClick={() => s.setPanel('pano')}>{t('panoOpen')}</button>
                </div>
                <p>
                  {tr(
                    'VR — zal. AR — g‘arbiy devor maketi. WebXR qurilmasi talab etiladi.|VR hall and AR west wall model require WebXR.|VR-зал и AR-модель западной стены требуют WebXR.|VR 展厅与 AR 西墙模型需要 WebXR。',
                  )}
                </p>
                <div className="jr-row">
                  {(['VR', 'AR'] as const).map((v) => (
                    <button
                      key={v}
                      onClick={() => {
                        void startXR(v)
                          .then(() => set(-1))
                          .catch(() =>
                            warn(
                              tr(
                                'WebXR ochilmadi. 360° ko‘rinishdan foydalaning.|WebXR unavailable. Try 360°.|WebXR недоступен. Откройте 360°.|无法开启 WebXR，请使用全景。',
                              ),
                            ),
                          )
                      }}
                    >
                      {v} ↗
                    </button>
                  ))}
                </div>
                <p>{t('notePhoto')}</p>
              </>
            )}
            {error && <p role="status">{error}</p>}
          </div>
        )}
      </dialog>
    </>
  )
}
function Mural({
  puzzle,
  pieces = [],
  tap,
  selected,
}: {
  puzzle: boolean
  pieces?: number[]
  tap?: (i: number) => void
  selected?: number
}) {
  const photo=wallPhoto(usePhotos(),'west')
  const {t}=useI18n()
  if(!photo)return <p>{t('cmpMissing')}</p>
  const src=photo.src
  return puzzle ? (
    <div className="puzzle">
      {pieces.map((p, i) => (
        <button
          key={i}
          aria-label={String(i + 1)}
          aria-pressed={i === selected}
          style={{
            backgroundImage: 'url(' + src + ')',
            backgroundPosition: (p % 2) * 100 + '% ' + Math.floor(p / 2) * 100 + '%',
          }}
          onClick={() => tap?.(i)}
        />
      ))}
    </div>
  ) : (
    <img alt={photo.title} src={src || undefined} />
  )
}
