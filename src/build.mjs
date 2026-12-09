// Builds every profile image in assets/en and assets/ar. Run: node src/build.mjs
// The INBIQ look: graphite dark, ink text, one accent per tool, Zain type embedded in each SVG
// (GitHub shows SVGs as images, and an image cannot load outside fonts). Edit the words in COPY, run it, commit the SVGs.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const W = 1200
const C = { bg: '#111213', card: '#18191b', card2: '#1f2022', card3: '#26282a', line: '#26282a', line2: '#323436', ink: '#f4f4f3', mist: '#a1a3a6', moss: '#86898c', rose: '#e2457a', mark: '#EEF3F0' }
// the CORE tool colours, as the apps themselves use them
const TOOL = { core: '#E2457A', monitor: '#E2457A', labs: '#2EC9B4', hive: '#F2A93B', reel: '#8B7CF6' }

// ---------- type ----------
const font = (file, weight, range) => `@font-face{font-family:Zain;font-weight:${weight};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(here, 'fonts', file)).toString('base64')}) format("woff2");unicode-range:${range}}`
const LATIN = 'U+0000-05FF,U+2000-206F,U+2190-22FF', ARABIC = 'U+0600-06FF,U+FB50-FDFF,U+FE70-FEFF'
const FONTS = {
  en: [font('Zain-Regular-latin.woff2', 400, LATIN), font('Zain-Bold-latin.woff2', 700, LATIN), font('Zain-ExtraBold-latin.woff2', 800, LATIN), font('Zain-Bold-arabic.woff2', 700, ARABIC)].join(''),
  ar: [font('Zain-Regular-latin.woff2', 400, LATIN), font('Zain-Bold-latin.woff2', 700, LATIN), font('Zain-Regular-arabic.woff2', 400, ARABIC), font('Zain-Bold-arabic.woff2', 700, ARABIC), font('Zain-ExtraBold-arabic.woff2', 800, ARABIC)].join(''),
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// rough advance widths of Zain, as a share of the font size; only used to break lines, every card is checked in a render
const advance = (s, size) => [...s].reduce((w, ch) => w + size * (/[؀-ۿ]/.test(ch) ? 0.53 : ch === ' ' ? 0.24 : /[A-Z0-9]/.test(ch) ? 0.56 : 0.46), 0)
function wrap(text, max, size) {
  const out = []; let line = ''
  for (const word of text.split(' ')) {
    const next = line ? line + ' ' + word : word
    if (line && advance(next, size) > max) { out.push(line); line = word } else line = next
  }
  if (line) out.push(line)
  return out
}

// A canvas for one language: x is written for English (left to right) and mirrored for Arabic.
function canvas(lang, H, label, extraCss = '') {
  const ar = lang === 'ar'
  const X = x => (ar ? W - x : x)
  const t = (x, y, s, size, weight, fill, extra = '') =>
    `<text x="${X(x)}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}"${ar ? ' direction="rtl"' : ''} text-anchor="start"${extra}>${esc(s)}</text>`
  const open = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
<style>${FONTS[lang]}
text{font-family:Zain,'Segoe UI',Tahoma,sans-serif}
${extraCss}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="28" fill="${C.bg}" stroke="${C.line}"/>`
  return { ar, X, t, open, close: '</svg>' }
}

// ---------- marks ----------
const DROP = 'M0 0C0 0 4.6 5.4 4.6 8.1A4.8 4.8 0 0 1 -4.6 8.1C-4.6 5.4 0 0 0 0Z'
const inbiqRing = stroke => `<circle cx="22" cy="22" r="13" stroke="${stroke}" stroke-width="8" fill="none"/><path d="M35 12 V43 L40.5 48.5" stroke="${stroke}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
const tile = inner => `<rect x="1" y="1" width="62" height="62" rx="14" fill="#16181C" stroke="#2A2C2F"/>${inner}`
const MARK = {
  inbiq: `<g transform="translate(5.5 3.2) scale(.93)">${inbiqRing(C.mark)}<path transform="translate(44 51) scale(1.05)" d="${DROP}" fill="${C.rose}"/></g>`,
  core: tile(`<path d="M43.6 20.4 A16.4 16.4 0 1 0 43.6 43.6" fill="none" stroke="${C.mark}" stroke-width="6.6" stroke-linecap="round"/><circle cx="32" cy="26.2" r="3.6" fill="#E2457A"/><circle cx="26.9" cy="35.1" r="3.6" fill="#2EC9B4"/><circle cx="37.1" cy="35.1" r="3.6" fill="#F2A93B"/>`),
  monitor: tile(`<g transform="translate(9 8) scale(.7)"><g transform="translate(5.5 3.2) scale(.93)">${inbiqRing(C.mark)}<path transform="translate(44 51) scale(1.05)" d="${DROP}" fill="${TOOL.monitor}"/></g></g>`),
  labs: tile(`<g transform="translate(-4 -2)"><path d="M32 12 V26 L52 52 H20 V12" fill="none" stroke="${C.mark}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M25.5 34 H31.2 L40.8 46.5 H25.5 Z" fill="${TOOL.labs}" stroke="${TOOL.labs}" stroke-width="1.5" stroke-linejoin="round"/></g>`),
  hive: tile(`<polygon points="17,11 20.5,13.02 20.5,50.98 17,53 13.5,50.98 13.5,13.02" fill="${C.mark}"/><polygon points="47,11 50.5,13.02 50.5,50.98 47,53 43.5,50.98 43.5,13.02" fill="${C.mark}"/><polygon points="39.5,36.33 32,40.66 24.5,36.33 24.5,27.67 32,23.34 39.5,27.67" fill="${TOOL.hive}"/>`),
  reel: tile(`<path d="M19 51 V13 H33 A10.5 10.5 0 0 1 33 34 H19" fill="none" stroke="${C.mark}" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M30.5 38.2 L30.5 53.8 L46.2 46 Z" fill="${TOOL.reel}" stroke="${TOOL.reel}" stroke-width="3" stroke-linejoin="round"/>`),
}
const mark = (name, x, y, size) => `<g transform="translate(${x} ${y}) scale(${size / 64})">${MARK[name]}</g>`

// ---------- words ----------
const COPY = {
  en: {
    name: 'Abdullah Almutiri', alt: 'عبدالله المطيري', role: 'Founder of INBIQ Studio',
    l1: 'Websites, Discord bots and custom systems for creators and communities.',
    l2: 'Network Systems Management student, NOC trainee at Huawei Saudi Arabia.',
    facts: [['4', 'years of programming'], ['2,100', 'users on Harfak Sah'], ['5', 'Windows apps I built for myself'], ['8', 'live sites for clients']],
    problem: 'The problem', solution: 'The solution', app: 'Windows app',
    tools: {
      core: { tag: 'One launcher for all my tools',
        p: 'Four tools meant four windows, four installers, four update routines.',
        s: 'One app in the spirit of Steam: each tool is a tile, data is shared between them, a split-screen transition opens each one, and the app updates itself from private GitHub releases.' },
      monitor: { tag: 'Monitoring for client sites and bots',
        p: 'A client’s site or bot could go down, and I would hear it from the client before I knew.',
        s: 'Checks every app on CranL each minute from my machine, times each phase of the request, and alerts on downtime, slowness, expiring SSL and failed deploys. Read-only: it never stops or deploys anything.' },
      labs: { tag: 'Live control of resold sites',
        p: 'Every site I resell needed a code edit and a new deploy just to change a name, a colour or a section.',
        s: 'Each site exposes a secured Control API. LABS edits the identity, switches sections on and off and improves SEO live, with no deploy. The control key stays encrypted on the server.' },
      hive: { tag: 'Fleet manager for customer bots',
        p: 'Many customers run the same bot. Updating them one by one is slow, and reading their consoles must never expose a token.',
        s: 'Every bot in one place: live consoles with secrets masked, Discord connection health, and code updates rolled out safely, with a notice to every customer.' },
      reel: { tag: 'Kick clips into TikTok videos',
        p: 'Turning a Kick clip into a TikTok by hand: find the moment, write captions, bleep words, reframe to 9:16.',
        s: 'Clips arrive on their own. REEL measures sound and motion on the device to find screams and jumpscares, writes word-level captions with whisper.cpp, bleeps listed words, and exports 1080×1920 at 60 fps.' },
    },
    net: { title: 'Networks', sub: 'Cooperative training in network operations at Huawei Saudi Arabia',
      areas: ['NOC', 'FTTH / GPON', 'Transport', 'Access', '5G'],
      study: 'Studying Network Systems Management Technology, graduating January 2027',
      kit: 'TCP/IP · DNS · DHCP · VLAN · Linux · SSH · Cloudflare',
      olt: 'OLT', split: 'Splitter 1:8', ont: 'ONT', down: 'downstream', up: 'upstream' },
    studio: { title: 'INBIQ Studio', alt: 'إنبيق',
      line: 'The studio I founded and run. Every order follows the same eight stages, on its own page.',
      stages: ['Received', 'Payment', 'Requirements', 'Design', 'Development', 'Review', 'Delivery', 'Completed'],
      parts: ['Storefront with full prices', 'Payment gateways', 'Tickets', 'Client dashboard', 'Discord bot hosting', 'Roles and two-factor sign-in'] },
  },
  ar: {
    name: 'عبدالله المطيري', alt: 'Abdullah Almutiri', role: 'مؤسس استوديو إنبيق',
    l1: 'مواقع وبوتات ديسكورد وأنظمة خاصة لصنّاع المحتوى والمجتمعات.',
    l2: 'أدرس إدارة أنظمة الشبكات، ومتدرب عمليات شبكات في هواوي السعودية.',
    facts: [['4', 'سنوات في البرمجة'], ['2,100', 'مستخدم تقريبًا في حرفك صح'], ['5', 'تطبيقات ويندوز بنيتها لنفسي'], ['8', 'مواقع حية لعملاء']],
    problem: 'المشكلة', solution: 'الحل', app: 'تطبيق ويندوز',
    tools: {
      core: { tag: 'مشغّل واحد لكل أدواتي',
        p: 'أربع أدوات تعني أربع نوافذ وأربعة مثبّتات وأربع طرق تحديث.',
        s: 'تطبيق واحد بروح Steam: كل أداة مربع، والبيانات مشتركة بينها، وكل أداة تفتح بانتقال يقسم الشاشة، والتطبيق يحدّث نفسه من إصدارات GitHub الخاصة.' },
      monitor: { tag: 'مراقبة مواقع العملاء وبوتاتهم',
        p: 'ممكن يتوقف موقع عميل أو بوته، وأعرف من العميل قبل ما أعرف بنفسي.',
        s: 'يفحص كل تطبيق على CranL كل دقيقة من جهازي، ويقيس كل مرحلة من الطلب، وينبّه عند التوقف والبطء وقرب انتهاء SSL وفشل النشر. للقراءة فقط: ما يوقف شيئًا ولا ينشره.' },
      labs: { tag: 'تحكم حي في المواقع المعاد بيعها',
        p: 'كل موقع أبيعه كان يحتاج تعديل كود ونشرًا جديدًا عشان يتغير اسم أو لون أو قسم.',
        s: 'كل موقع فيه Control API محمي، وLABS يغيّر الهوية ويشغّل الأقسام ويوقفها ويحسّن SEO مباشرة بلا نشر. مفتاح التحكم محفوظ مشفّرًا في الخادم.' },
      hive: { tag: 'إدارة بوتات العملاء',
        p: 'عملاء كثير يشغّلون نفس البوت. تحديثهم واحدًا واحدًا بطيء، وقراءة الكونسل لازم ما تكشف أي توكن.',
        s: 'كل البوتات في مكان واحد: كونسل حي والأسرار محجوبة، وصحة اتصال ديسكورد، وتحديثات كود تنزل بأمان مع إشعار لكل عميل.' },
      reel: { tag: 'مقاطع Kick إلى فيديوهات تيك توك',
        p: 'تحويل مقطع Kick إلى تيك توك يدويًا: تدوّر اللحظة، وتكتب الترجمة، وتحجب الألفاظ، وتعيد القص إلى 9:16.',
        s: 'المقاطع توصل لحالها. REEL يقيس الصوت والحركة على الجهاز ليلقى الصرخات ولحظات الرعب، ويكتب ترجمة كلمة بكلمة بـ whisper.cpp، ويحجب الكلمات، ويصدّر 1080×1920 بـ 60 إطارًا.' },
    },
    net: { title: 'الشبكات', sub: 'تدريب تعاوني في عمليات الشبكات لدى هواوي السعودية',
      areas: ['NOC', 'FTTH / GPON', 'Transport', 'Access', '5G'],
      study: 'أدرس تقنية إدارة أنظمة الشبكات، والتخرج يناير 2027',
      kit: 'TCP/IP · DNS · DHCP · VLAN · Linux · SSH · Cloudflare',
      olt: 'OLT', split: 'Splitter 1:8', ont: 'ONT', down: 'للمشترك', up: 'من المشترك' },
    studio: { title: 'استوديو إنبيق', alt: 'INBIQ Studio',
      line: 'الاستوديو اللي أسسته وأديره. كل طلب يمشي بنفس المراحل الثماني، في صفحته الخاصة.',
      stages: ['الاستلام', 'الدفع', 'المتطلبات', 'التصميم', 'البرمجة', 'المراجعة', 'التسليم', 'مكتمل'],
      parts: ['متجر بأسعار كاملة', 'بوابات دفع', 'تذاكر', 'لوحة العميل', 'استضافة بوتات ديسكورد', 'صلاحيات ودخول بخطوتين'] },
  },
}

// ---------- header ----------
function header(lang) {
  const k = COPY[lang], H = 420
  const c = canvas(lang, H, `${k.name}. ${k.role}. ${k.l2}`,
    `.drop{transform-box:fill-box;transform-origin:50% 0;animation:drop 6s cubic-bezier(.45,0,.55,1) infinite}
.ripple{transform-box:fill-box;transform-origin:50% 50%;animation:ripple 6s ease-out infinite;opacity:0}
@keyframes drop{0%{transform:translateY(0) scale(0);opacity:1}22%{transform:translateY(0) scale(1)}48%{transform:translateY(0) scale(1.08,1)}52%{transform:translateY(2px) scale(.96,1.08);opacity:1}66%{transform:translateY(var(--fall)) scale(.9,1.15);opacity:1}67%,100%{transform:translateY(var(--fall)) scale(0);opacity:0}}
@keyframes ripple{0%,65%{transform:scale(.2);opacity:0}67%{transform:scale(.3);opacity:.9}90%,100%{transform:scale(1.6);opacity:0}}`)
  // the INBIQ mark sits large in quiet graphite; only its drop is rose. It forms, falls, and lands as a ripple.
  const k5 = 5.4, mx = c.ar ? 64 : 800, my = 22
  const tipX = mx + (5.5 + 44 * 0.93) * k5, tipY = my + (3.2 + 51 * 0.93) * k5
  const dropScale = k5 * 0.93 * 1.05
  const fall = (H - 30 - tipY) / dropScale - 12.9 // the drop is 12.9 mark units tall: its bottom lands on the ripple line
  const lines = c.ar
    ? [[k.name, 150, 76, 800, C.ink], [k.alt, 204, 34, 700, C.mist], [k.role, 274, 32, 700, C.ink], [k.l1, 318, 22, 400, C.mist], [k.l2, 354, 22, 400, C.moss]]
    : [[k.name, 150, 78, 800, C.ink], [k.alt, 208, 40, 700, C.mist], [k.role, 278, 30, 700, C.ink], [k.l1, 318, 23, 400, C.mist], [k.l2, 354, 23, 400, C.moss]]
  return `${c.open}
<g transform="translate(${mx} ${my}) scale(${k5})"><g transform="translate(5.5 3.2) scale(.93)">${inbiqRing(C.line2)}</g></g>
<ellipse class="ripple" cx="${tipX.toFixed(1)}" cy="${H - 30}" rx="38" ry="7" fill="none" stroke="${C.rose}" stroke-width="2"/>
<g transform="translate(${tipX.toFixed(1)} ${tipY.toFixed(1)}) scale(${dropScale.toFixed(3)})"><path class="drop" style="--fall:${fall.toFixed(2)}px" d="${DROP}" fill="${C.rose}"/></g>
${lines.map(([s, y, size, w, f]) => c.t(72, y, s, size, w, f)).join('\n')}
${c.close}`
}

// ---------- facts strip ----------
function facts(lang) {
  const k = COPY[lang], H = 150, c = canvas(lang, H, k.facts.map(f => f.join(' ')).join('. '))
  const col = (W - 2 * 56) / 4
  return `${c.open}
${k.facts.map(([n, s], i) => {
    const x = 56 + i * col
    const sep = i ? `<line x1="${c.X(x)}" y1="36" x2="${c.X(x)}" y2="${H - 36}" stroke="${C.line}"/>` : ''
    return `${sep}<g transform="translate(${c.X(x + 30) - (c.ar ? 10 : 0)} 50) scale(1.15)"><path d="${DROP}" fill="${C.rose}"/></g>${c.t(x + 50, 76, n, 46, 800, C.ink)}${c.t(x + 30, 112, s, 19, 400, C.mist)}`
  }).join('\n')}
${c.close}`
}

// ---------- problem / solution card for one EXE ----------
function toolCard(lang, id, art) {
  const k = COPY[lang], tool = k.tools[id], color = TOOL[id]
  const textW = lang === 'ar' ? 540 : 580, size = 21, lh = 30
  const pl = wrap(tool.p, textW + 60, size), sl = wrap(tool.s, textW, size)
  const yP = 186, yPl = yP + 34, yS = yPl + (pl.length - 1) * lh + 50, ySl = yS + 34
  const H = Math.max(ySl + (sl.length - 1) * lh + 48, 380)
  const name = id === 'core' ? 'INBIQ CORE' : `INBIQ ${id === 'monitor' ? 'Monitor' : id.toUpperCase()}`
  const c = canvas(lang, H, `${name}. ${k.problem}: ${tool.p} ${k.solution}: ${tool.s}`, art.css || '')
  const chipW = Math.round(advance(k.app, 15)) + 42
  const ax = c.ar ? 56 : W - 56 - 420, ay = Math.round((H - 300) / 2)
  return `${c.open}
${mark(id, c.ar ? W - 56 - 76 : 56, 44, 76)}
${c.t(152, 92, name, 40, 800, C.ink)}
${c.t(152, 126, tool.tag, 20, 400, C.moss)}
<g transform="translate(${c.ar ? 56 + 420 + 24 : W - 56 - 420 - 24 - chipW} 60)"><rect width="${chipW}" height="32" rx="16" fill="${C.card2}" stroke="${C.line2}"/><circle cx="${c.ar ? chipW - 18 : 18}" cy="16" r="4" fill="${color}"/><text x="${c.ar ? chipW - 30 : 30}" y="21.5" font-size="15" font-weight="700" fill="${C.mist}"${c.ar ? ' direction="rtl"' : ''}>${esc(k.app)}</text></g>
<line x1="${c.X(56)}" y1="156" x2="${c.X(56 + 96 + textW)}" y2="156" stroke="${C.line}"/>
${c.t(56, yP, k.problem, 17, 700, C.moss)}
${pl.map((l, i) => c.t(56, yPl + i * lh, l, size, 400, C.mist)).join('\n')}
<rect x="${c.ar ? W - 56 - 4 : 56}" y="${yS - 17}" width="4" height="${(sl.length - 1) * lh + 58}" rx="2" fill="${color}"/>
${c.t(72, yS, k.solution, 17, 700, color)}
${sl.map((l, i) => c.t(72, ySl + i * lh, l, size, 400, C.ink)).join('\n')}
<g transform="translate(${ax} ${ay})">${art.svg(lang)}</g>
${c.close}`
}

const panel = (w, h) => `<rect width="${w}" height="${h}" rx="18" fill="${C.card}" stroke="${C.line}"/>`

// CORE: four tiles, the active one moves from tile to tile, like the picker in the app
const coreArt = {
  css: `.tl{animation:tl 8s infinite}.tl1{animation-delay:0s}.tl2{animation-delay:2s}.tl3{animation-delay:4s}.tl4{animation-delay:6s}
@keyframes tl{0%,2%{stroke:${C.line2};transform:translateY(0)}6%,22%{stroke:var(--c);transform:translateY(-6px)}26%,100%{stroke:${C.line2};transform:translateY(0)}}`,
  svg: lang => {
    const tiles = [['monitor', 'Monitor'], ['labs', 'LABS'], ['hive', 'HIVE'], ['reel', 'REEL']]
    return `${panel(420, 300)}
${tiles.map(([id, n], i) => { const x = 28 + (i % 2) * 188, y = 26 + Math.floor(i / 2) * 136
      return `<g class="tl tl${i + 1}" style="--c:${TOOL[id]}" stroke="${C.line2}" stroke-width="2"><rect x="${x}" y="${y}" width="176" height="122" rx="16" fill="${C.card2}"/></g>${mark(id, x + 62, y + 14, 52)}<text x="${x + 88}" y="${y + 100}" font-size="19" font-weight="700" fill="${C.ink}" text-anchor="middle">${n}</text>` }).join('')}`
  },
}

// Monitor: a latency line that draws itself, and a status list where one app goes down and comes back
const monitorArt = {
  css: `.ln{stroke-dasharray:520;stroke-dashoffset:520;animation:ln 6s ease-in-out infinite}@keyframes ln{0%{stroke-dashoffset:520}55%,100%{stroke-dashoffset:0}}
.dn{animation:dn 6s infinite}@keyframes dn{0%,40%{fill:#3fb68b}45%,75%{fill:${TOOL.monitor}}80%,100%{fill:#3fb68b}}
.ping{transform-box:fill-box;transform-origin:center;animation:ping 6s infinite;opacity:0}@keyframes ping{0%,44%{opacity:0;transform:scale(.4)}46%{opacity:.9}70%,100%{opacity:0;transform:scale(2.6)}}`,
  svg: () => {
    const rows = [0, 1, 2, 3]
    return `${panel(420, 300)}
<path class="ln" d="M24 120 L60 104 L92 112 L124 88 L156 98 L190 70 L222 86 L254 60 L288 78 L320 52 L354 66 L396 44" fill="none" stroke="${TOOL.monitor}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<line x1="24" y1="136" x2="396" y2="136" stroke="${C.line}"/>
${rows.map(i => { const y = 164 + i * 32, bad = i === 2
      return `<circle cx="36" cy="${y}" r="6" fill="#3fb68b"${bad ? ' class="dn"' : ''}/>${bad ? `<circle class="ping" cx="36" cy="${y}" r="6" fill="none" stroke="${TOOL.monitor}" stroke-width="2"/>` : ''}<rect x="54" y="${y - 6}" width="${[150, 120, 170, 132][i]}" height="12" rx="6" fill="${C.card3}"/><rect x="${300}" y="${y - 6}" width="${[60, 84, 40, 70][i]}" height="12" rx="6" fill="${C.line2}"/>` }).join('')}`
  },
}

// LABS: a site whose accent and logo change live, and a section that a switch turns on and off
const labsArt = {
  css: `.acc{animation:acc 8s infinite}@keyframes acc{0%,20%{fill:${TOOL.labs}}25%,45%{fill:#e2457a}50%,70%{fill:#f2a93b}75%,95%{fill:#8b7cf6}100%{fill:${TOOL.labs}}}
.knob{animation:knob 4s infinite}@keyframes knob{0%,40%{transform:translateX(0)}50%,90%{transform:translateX(18px)}100%{transform:translateX(0)}}
.sw{animation:sw 4s infinite}@keyframes sw{0%,40%{fill:${C.line2}}50%,90%{fill:${TOOL.labs}}100%{fill:${C.line2}}}
.sec{animation:sec 4s infinite}@keyframes sec{0%,40%{opacity:.15}50%,90%{opacity:1}100%{opacity:.15}}`,
  svg: () => `${panel(420, 300)}
<rect x="24" y="22" width="372" height="256" rx="12" fill="${C.card2}"/>
<circle cx="42" cy="40" r="4" fill="${C.line2}"/><circle cx="56" cy="40" r="4" fill="${C.line2}"/><circle cx="70" cy="40" r="4" fill="${C.line2}"/>
<rect x="92" y="34" width="200" height="12" rx="6" fill="${C.card3}"/>
<circle class="acc" cx="60" cy="88" r="16"/><rect x="88" y="80" width="120" height="16" rx="8" fill="${C.ink}" opacity=".85"/>
<rect class="acc" x="40" y="122" width="140" height="34" rx="17"/>
<rect x="196" y="122" width="96" height="34" rx="17" fill="none" stroke="${C.line2}" stroke-width="2"/>
<g class="sec"><rect x="40" y="176" width="340" height="80" rx="12" fill="${C.card3}"/><rect x="58" y="196" width="160" height="12" rx="6" fill="${C.line2}"/><rect x="58" y="218" width="240" height="10" rx="5" fill="${C.line2}"/></g>
<rect class="sw" x="330" y="74" width="44" height="26" rx="13"/><circle class="knob" cx="343" cy="87" r="9" fill="${C.ink}"/>`,
}

// HIVE: a honeycomb of customer bots, an update wave lights them one by one; the console masks the token
const hiveArt = {
  css: `.hx{animation:hx 5s infinite;fill:${C.card3}}@keyframes hx{0%,8%{fill:${C.card3}}14%,60%{fill:${TOOL.hive}}70%,100%{fill:${C.card3}}}`,
  svg: lang => {
    const r = 26, hex = (cx, cy) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 180 * (60 * i - 30); return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}` }).join(' ')
    const cells = []
    for (let row = 0; row < 3; row++) for (let col = 0; col < 6; col++) {
      const cx = 64 + col * 46 + (row % 2) * 23, cy = 52 + row * 40
      cells.push(`<polygon class="hx" style="animation-delay:${(col * 0.18 + row * 0.08).toFixed(2)}s" points="${hex(cx, cy)}" stroke="${C.bg}" stroke-width="3"/>`)
    }
    const con = lang === 'ar' ? ['[bot-12] متصل بديسكورد', 'DISCORD_TOKEN = ••••••••••••', '[update] 2.3.0 → جاهز'] : ['[bot-12] connected to Discord', 'DISCORD_TOKEN = ••••••••••••', '[update] 2.3.0 → ready']
    return `${panel(420, 300)}${cells.join('')}
<rect x="24" y="184" width="372" height="96" rx="12" fill="${C.card2}"/>
${con.map((l, i) => `<text x="${lang === 'ar' ? 380 : 40}" y="${214 + i * 26}" font-size="16" font-weight="400" fill="${i === 1 ? TOOL.hive : C.mist}"${lang === 'ar' ? ' direction="rtl"' : ''}>${esc(l)}</text>`).join('')}`
  },
}

// REEL: a 9:16 frame with three-word captions, and the clip's sound with the scream moment found and marked
const reelArt = {
  css: `.w1,.w2,.w3{animation:w 3s infinite}.w2{animation-delay:1s}.w3{animation-delay:2s}@keyframes w{0%,30%{fill:${TOOL.reel}}34%,100%{fill:${C.ink}}}
.ph{animation:ph 6s linear infinite}@keyframes ph{0%{transform:translateX(0)}100%{transform:translateX(222px)}}
.mk{animation:mk 6s infinite}@keyframes mk{0%,48%{opacity:.25}52%,100%{opacity:1}}`,
  svg: lang => {
    const words = lang === 'ar' ? ['لا', 'لا', 'وش هذا'] : ['NO', 'WAY', 'BRO']
    const bars = Array.from({ length: 37 }, (_, i) => { const peak = i >= 21 && i <= 24; const h = peak ? [58, 82, 74, 50][i - 21] : 8 + Math.round(Math.abs(Math.sin(i * 1.7)) * 20)
      return `<rect x="${160 + i * 6}" y="${160 - h / 2}" width="3.5" height="${h}" rx="1.75" fill="${peak ? TOOL.reel : C.line2}"${peak ? ' class="mk"' : ''}/>` }).join('')
    return `${panel(420, 300)}
<rect x="24" y="22" width="120" height="256" rx="14" fill="${C.card3}"/>
<rect x="24" y="96" width="120" height="108" fill="#34303f"/>
<rect x="24" y="22" width="120" height="256" rx="14" fill="none" stroke="${C.line2}" stroke-width="2"/>
<text x="84" y="236" font-size="15" font-weight="800" text-anchor="middle"${lang === 'ar' ? ' direction="rtl"' : ''}>${lang === 'ar'
      ? `<tspan class="w3">${esc(words[2])}</tspan> <tspan class="w2">${esc(words[1])}</tspan> <tspan class="w1">${esc(words[0])}</tspan>`
      : `<tspan class="w1">${words[0]}</tspan> <tspan class="w2">${words[1]}</tspan> <tspan class="w3">${words[2]}</tspan>`}</text>
${bars}
<line x1="160" y1="214" x2="384" y2="214" stroke="${C.line2}" stroke-width="2"/>
<g class="ph"><line x1="160" y1="96" x2="160" y2="222" stroke="${C.ink}" stroke-width="2"/></g>
<rect class="mk" x="282" y="236" width="${lang === 'ar' ? 70 : 72}" height="28" rx="14" fill="${TOOL.reel}"/>
<text class="mk" x="318" y="255" font-size="15" font-weight="700" fill="#fff" text-anchor="middle">${lang === 'ar' ? 'صرخة' : 'scream'}</text>`
  },
}

// ---------- network: a GPON tree with light going down to the homes and back up ----------
function network(lang) {
  const k = COPY[lang].net, H = 400
  const c = canvas(lang, H, `${k.title}. ${k.sub}. ${k.areas.join(', ')}. ${k.study}.`,
    `.f{stroke-dasharray:6 10;animation:f 1.4s linear infinite}@keyframes f{to{stroke-dashoffset:-16}}`)
  const gx = c.ar ? 40 : W - 40 - 560 // diagram box, 560 wide, drawn left to right in both languages (light flows the same way)
  const olt = [gx + 20, 168], spl = [gx + 280, 200]
  const onts = [0, 1, 2, 3].map(i => [gx + 470, 82 + i * 78])
  const trunk = `M${olt[0] + 96} ${olt[1] + 32} L${spl[0] - 2} ${spl[1]}`
  const drops = onts.map(([x, y]) => `M${spl[0] + 40} ${spl[1]} C${spl[0] + 100} ${spl[1]} ${x - 70} ${y + 22} ${x} ${y + 22}`)
  const pulse = (d, dur, begin, fill) => `<circle r="5" fill="${fill}"><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${d}"/></circle>`
  const rev = d => { const n = d.match(/-?[\d.]+/g).map(Number); return `M${n[6]} ${n[7]} C${n[4]} ${n[5]} ${n[2]} ${n[3]} ${n[0]} ${n[1]}` }
  let chipX = 56
  const chips = k.areas.map(a => { const w = Math.round(advance(a, 17)) + 30; const x = chipX; chipX += w + 10
    return `<rect x="${c.ar ? W - x - w : x}" y="196" width="${w}" height="34" rx="17" fill="${C.card2}" stroke="${C.line2}"/><text x="${c.ar ? W - x - w / 2 : x + w / 2}" y="218" font-size="17" font-weight="700" fill="${C.ink}" text-anchor="middle">${esc(a)}</text>` }).join('')
  return `${c.open}
${c.t(56, 92, k.title, 44, 800, C.ink)}
${wrap(k.sub, 500, 22).map((l, i) => c.t(56, 134 + i * 30, l, 22, 400, C.mist)).join('\n')}
${chips}
${wrap(k.study, 500, 19).map((l, i) => c.t(56, 282 + i * 28, l, 19, 400, C.moss)).join('\n')}
<text x="${c.X(56)}" y="346" font-size="18" font-weight="700" fill="${C.mist}"${c.ar ? ' direction="ltr" text-anchor="end"' : ''}>${esc(k.kit)}</text>
<rect x="${gx}" y="40" width="560" height="320" rx="20" fill="${C.card}" stroke="${C.line}"/>
<path d="${trunk}" stroke="${C.line2}" stroke-width="3" fill="none"/><path class="f" d="${trunk}" stroke="${C.rose}" stroke-width="3" fill="none" opacity=".55"/>
${drops.map(d => `<path d="${d}" stroke="${C.line2}" stroke-width="2.5" fill="none"/>`).join('')}
<rect x="${olt[0]}" y="${olt[1]}" width="96" height="64" rx="12" fill="${C.card3}" stroke="${C.line2}"/>
${[0, 1, 2].map(i => `<rect x="${olt[0] + 14}" y="${olt[1] + 14 + i * 13}" width="68" height="7" rx="3.5" fill="${C.line2}"/><circle cx="${olt[0] + 82}" cy="${olt[1] + 17.5 + i * 13}" r="3" fill="#3fb68b"/>`).join('')}
<text x="${olt[0] + 48}" y="${olt[1] + 92}" font-size="17" font-weight="700" fill="${C.ink}" text-anchor="middle">${k.olt}</text>
<path d="M${spl[0]} ${spl[1]} L${spl[0] + 40} ${spl[1] - 24} L${spl[0] + 40} ${spl[1] + 24} Z" fill="${C.card3}" stroke="${C.line2}" stroke-width="2" stroke-linejoin="round"/>
<text x="${spl[0] + 20}" y="${spl[1] + 52}" font-size="16" font-weight="700" fill="${C.mist}" text-anchor="middle">${k.split}</text>
${onts.map(([x, y]) => `<rect x="${x}" y="${y}" width="64" height="44" rx="10" fill="${C.card3}" stroke="${C.line2}"/><circle cx="${x + 16}" cy="${y + 22}" r="4" fill="#3fb68b"/><rect x="${x + 28}" y="${y + 18}" width="24" height="8" rx="4" fill="${C.line2}"/>`).join('')}
<text x="${onts[0][0] + 32}" y="${onts[0][1] - 14}" font-size="16" font-weight="700" fill="${C.mist}" text-anchor="middle">${k.ont}</text>
${pulse(trunk, 1.6, 0, C.rose)}${pulse(trunk, 1.6, 0.8, C.rose)}
${drops.map((d, i) => pulse(d, 1.8, i * 0.3, C.rose) + pulse(rev(d), 2.4, 0.6 + i * 0.4, TOOL.labs)).join('')}
${[[k.down, C.rose], [k.up, TOOL.labs]].map(([s, f], i) => { const cx = c.ar ? gx + 130 + i * 160 : gx + 36 + i * 150
    return `<circle cx="${cx}" cy="${H - 70}" r="5" fill="${f}"/><text x="${c.ar ? cx - 12 : cx + 12}" y="${H - 64}" font-size="15" font-weight="700" fill="${C.mist}"${c.ar ? ' direction="rtl"' : ''}>${esc(s)}</text>` }).join('')}
${c.close}`
}

// ---------- studio: one drop travels through the eight order stages ----------
function studio(lang) {
  const k = COPY[lang].studio, H = 420
  const c = canvas(lang, H, `${k.title}. ${k.line} ${k.stages.join(', ')}.`,
    `.st{animation:st 9.6s infinite}@keyframes st{0%{fill:${C.card3};stroke:${C.line2}}4%,100%{fill:${C.rose};stroke:${C.rose}}}
.tr{stroke-dasharray:1000;stroke-dashoffset:1000;animation:tr 9.6s linear infinite}@keyframes tr{0%{stroke-dashoffset:1000}84%,100%{stroke-dashoffset:0}}`)
  const x0 = 110, x1 = W - 110, step = (x1 - x0) / 7, y = 236
  const sx = i => c.X(x0 + i * step)
  return `${c.open}
${mark('inbiq', c.ar ? W - 56 - 76 : 56, 42, 76)}
${c.t(150, 92, k.title, 44, 800, C.ink)}
${c.t(150, 128, k.alt, 26, 700, C.mist)}
${c.t(56, 178, k.line, 22, 400, C.mist)}
<line x1="${sx(0)}" y1="${y}" x2="${sx(7)}" y2="${y}" stroke="${C.line2}" stroke-width="3"/>
<line class="tr" x1="${sx(0)}" y1="${y}" x2="${sx(7)}" y2="${y}" stroke="${C.rose}" stroke-width="3" pathLength="1000"/>
${k.stages.map((s, i) => `<circle class="st" style="animation-delay:0s;animation-name:st${i}" cx="${sx(i)}" cy="${y}" r="11" fill="${C.card3}" stroke="${C.line2}" stroke-width="2"/><text x="${sx(i)}" y="${y + 44}" font-size="18" font-weight="700" fill="${C.mist}" text-anchor="middle">${esc(s)}</text>`).join('\n')}
<style>${k.stages.map((_, i) => { const p = (i / 7 * 84).toFixed(1); return `@keyframes st${i}{0%,${p}%{fill:${C.card3};stroke:${C.line2}}${(+p + 1.5).toFixed(1)}%,96%{fill:${C.rose};stroke:${C.rose}}100%{fill:${C.card3};stroke:${C.line2}}}` }).join('')}</style>
${(() => { let x = 56; return k.parts.map(p => { const w = Math.round(advance(p, 17)) + 32; const out = `<rect x="${c.ar ? W - x - w : x}" y="322" width="${w}" height="36" rx="18" fill="${C.card2}" stroke="${C.line2}"/><text x="${c.ar ? W - x - w / 2 : x + w / 2}" y="345" font-size="17" font-weight="700" fill="${C.ink}" text-anchor="middle"${c.ar ? ' direction="rtl"' : ''}>${esc(p)}</text>`; x += w + 10; return out }).join('') })()}
${c.close}`
}

// ---------- write ----------
for (const lang of ['en', 'ar']) {
  const dir = path.join(here, '..', 'assets', lang)
  fs.mkdirSync(dir, { recursive: true })
  const files = {
    'header.svg': header(lang), 'facts.svg': facts(lang),
    'core.svg': toolCard(lang, 'core', coreArt), 'monitor.svg': toolCard(lang, 'monitor', monitorArt),
    'labs.svg': toolCard(lang, 'labs', labsArt), 'hive.svg': toolCard(lang, 'hive', hiveArt), 'reel.svg': toolCard(lang, 'reel', reelArt),
    'network.svg': network(lang), 'studio.svg': studio(lang),
  }
  for (const [f, svg] of Object.entries(files)) fs.writeFileSync(path.join(dir, f), svg)
  console.log(lang, Object.keys(files).length, 'files')
}

// ---------- language buttons: the INBIQ font joins Arabic letters; the shields.io badges break them apart ----------
{
  const dir = path.join(here, '..', 'assets', 'lang')
  fs.mkdirSync(dir, { recursive: true })
  const btn = (label, on, lang) => {
    const w = 150, h = 44
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">
<style>${FONTS.ar}text{font-family:Zain,'Segoe UI',Tahoma,sans-serif}</style>
<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h / 2 - 1}" fill="${on ? C.rose : C.card}" stroke="${on ? C.rose : C.line2}" stroke-width="2"/>
<text x="${w / 2}" y="${h / 2 + 7}" font-size="20" font-weight="700" fill="${on ? '#fff' : C.mist}" text-anchor="middle"${lang === 'ar' ? ' direction="rtl"' : ''}>${label}</text>
</svg>`
  }
  for (const on of [true, false]) {
    fs.writeFileSync(path.join(dir, `en-${on ? 'on' : 'off'}.svg`), btn('English', on, 'en'))
    fs.writeFileSync(path.join(dir, `ar-${on ? 'on' : 'off'}.svg`), btn('العربية', on, 'ar'))
  }
  console.log('lang buttons 4 files')
}

// =====================================================================
// Lower half of the page: selected work, streamer sites, Discord bots, stack, and the closing call to action.
// Each card is its own image so each one can be its own link in the README.
// =====================================================================
const LITE = {
  en: [font('Zain-Regular-latin.woff2', 400, LATIN), font('Zain-Bold-latin.woff2', 700, LATIN), font('Zain-ExtraBold-latin.woff2', 800, LATIN), font('Zain-Bold-arabic.woff2', 700, ARABIC)].join(''),
  ar: [font('Zain-Regular-latin.woff2', 400, LATIN), font('Zain-Bold-latin.woff2', 700, LATIN), font('Zain-Regular-arabic.woff2', 400, ARABIC), font('Zain-Bold-arabic.woff2', 700, ARABIC), font('Zain-ExtraBold-arabic.woff2', 800, ARABIC)].join(''),
  latin: [font('Zain-Regular-latin.woff2', 400, LATIN), font('Zain-Bold-latin.woff2', 700, LATIN)].join(''),
}
const logo = n => {
  const svg = path.join(here, 'logos', n + '.svg'), png = path.join(here, 'logos', n + '.png')
  return fs.existsSync(svg) ? `data:image/svg+xml;base64,${fs.readFileSync(svg).toString('base64')}` : `data:image/png;base64,${fs.readFileSync(png).toString('base64')}`
}
// a small canvas of any width; x is written left to right and mirrored for Arabic
function box(lang, w, h, label, css = '', fonts = LITE[lang] || LITE.latin, rx = 24) {
  const ar = lang === 'ar'
  const X = x => (ar ? w - x : x)
  const t = (x, y, s, size, weight, fill, extra = '') => `<text x="${X(x)}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}"${ar ? ' direction="rtl"' : ''}${extra}>${esc(s)}</text>`
  const chips = (x, y, items, size = 16, gap = 8) => { let cx = x; return items.map(s => { const cw = Math.round(advance(s, size)) + 26
    const out = `<rect x="${ar ? w - cx - cw : cx}" y="${y}" width="${cw}" height="${size + 16}" rx="${(size + 16) / 2}" fill="${C.card2}" stroke="${C.line2}"/><text x="${ar ? w - cx - cw / 2 : cx + cw / 2}" y="${y + size + 3}" font-size="${size}" font-weight="700" fill="${C.mist}" text-anchor="middle"${ar ? ' direction="rtl"' : ''}>${esc(s)}</text>`
    cx += cw + gap; return out }).join('') }
  const open = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
<style>${fonts}
text{font-family:Zain,'Segoe UI',Tahoma,sans-serif}
${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${rx}" fill="${C.bg}" stroke="${C.line}"/>`
  return { ar, X, t, chips, open, close: '</svg>' }
}
const roundImg = (id, href, x, y, s, r) => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${r}"/></clipPath><rect x="${x - 1}" y="${y - 1}" width="${s + 2}" height="${s + 2}" rx="${r + 1}" fill="${C.card2}" stroke="${C.line2}"/><image href="${href}" x="${x}" y="${y}" width="${s}" height="${s}" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/>`

const WORK = {
  en: {
    harfak: { name: 'Harfak Sah', alt: 'حرفك صح', chip: 'My own product', users: 'users, approximately',
      d: 'A real-time multiplayer word game in Arabic, built on the classic game of naming a person, an animal, a plant and a thing. Rooms with friends, live rounds, and answers the players review together.',
      tags: ['React', 'WebSockets', 'Node.js', 'Real-time rooms'], url: 'harfaksah.com' },
    small: [
      { id: 'muvxn', logo: 'muvxn', name: 'Muvxn Hub', kind: 'Streamer hub', d: 'Connected to Kick and Discord: live status, clips, and an admin dashboard for tickets and applications.', tags: ['React', 'Express', 'Redis'], url: 'muvxn.live' },
      { id: 'hiddenrp', logo: 'hiddenrp', name: 'HiddenRP', kind: 'FiveM community', d: 'A site and a Discord bot that whitelist players and give them their roles automatically.', tags: ['FiveM', 'discord.js', 'MySQL'], url: 'hiddenrp.site' },
      { id: 'ultimate', logo: 'ultimate-fight', name: 'Ultimate Fight', kind: 'FiveM community', d: 'A site and a bot that show live player counts and server status from the CFX API.', tags: ['CFX API', 'discord.js', 'React'], url: '' },
    ],
    bots: { title: 'Discord bots', sub: 'Built for streamer communities and FiveM servers',
      items: [['Support tickets', 'Private channels per request, with full transcripts'], ['Audit log', 'Records role, message and member changes'], ['Suggestions', 'Community ideas with live button voting'], ['Staff activity', 'Tracks staff points and reviews on FiveM servers']] },
    stack: { title: 'Stack', rows: [['Web', ['Node.js', 'TypeScript', 'React', 'Express', 'Tailwind CSS']], ['Data', ['PostgreSQL', 'MySQL', 'Redis']], ['Desktop and media', ['Electron', 'FFmpeg', 'whisper.cpp', 'electron-updater']], ['Bots', ['discord.js', 'Kick', 'CFX API']], ['Networks and ops', ['TCP/IP', 'DNS', 'DHCP', 'VLAN', 'Linux', 'SSH', 'Cloudflare', 'Git', 'Python']]] },
    cta: { q: 'Have an idea for a site, a bot or a system?', sub: 'Tell me about it on Discord, and I will reply with what it takes.', btn: 'Message me' },
    streamersTitle: 'Streamer sites',
  },
  ar: {
    harfak: { name: 'حرفك صح', alt: 'Harfak Sah', chip: 'منتج خاص بي', users: 'مستخدم تقريبًا',
      d: 'لعبة كلمات جماعية بالعربي وبالوقت الحقيقي، مبنية على «إنسان، حيوان، نبات، جماد». غرف مع الأصدقاء، وجولات مباشرة، واللاعبين يراجعون الإجابات مع بعض.',
      tags: ['React', 'WebSockets', 'Node.js', 'غرف مباشرة'], url: 'harfaksah.com' },
    small: [
      { id: 'muvxn', logo: 'muvxn', name: 'Muvxn Hub', kind: 'منصة ستريمر', d: 'مربوطة بـ Kick وديسكورد: حالة البث، والكليبات، ولوحة إدارة للتذاكر وطلبات التقديم.', tags: ['React', 'Express', 'Redis'], url: 'muvxn.live' },
      { id: 'hiddenrp', logo: 'hiddenrp', name: 'HiddenRP', kind: 'مجتمع FiveM', d: 'موقع وبوت ديسكورد يضيفون اللاعبين للوايت لست ويعطونهم رتبهم تلقائيًا.', tags: ['FiveM', 'discord.js', 'MySQL'], url: 'hiddenrp.site' },
      { id: 'ultimate', logo: 'ultimate-fight', name: 'Ultimate Fight', kind: 'مجتمع FiveM', d: 'موقع وبوت يعرضون عدد اللاعبين وحالة السيرفر مباشرة من CFX API.', tags: ['CFX API', 'discord.js', 'React'], url: '' },
    ],
    bots: { title: 'بوتات ديسكورد', sub: 'مبنية لمجتمعات الستريمرز وسيرفرات FiveM',
      items: [['تذاكر الدعم', 'قناة خاصة لكل طلب، مع سجل المحادثة كامل'], ['سجل الرقابة', 'يوثّق تغييرات الرتب والرسائل والأعضاء'], ['الاقتراحات', 'أفكار المجتمع مع تصويت مباشر بالأزرار'], ['نشاط الإدارة', 'يتابع نقاط الإدارة وتقييمهم في سيرفرات FiveM']] },
    stack: { title: 'الأدوات والتقنيات', rows: [['الويب', ['Node.js', 'TypeScript', 'React', 'Express', 'Tailwind CSS']], ['البيانات', ['PostgreSQL', 'MySQL', 'Redis']], ['سطح المكتب والوسائط', ['Electron', 'FFmpeg', 'whisper.cpp', 'electron-updater']], ['البوتات', ['discord.js', 'Kick', 'CFX API']], ['الشبكات والتشغيل', ['TCP/IP', 'DNS', 'DHCP', 'VLAN', 'Linux', 'SSH', 'Cloudflare', 'Git', 'Python']]] },
    cta: { q: 'عندك فكرة موقع أو بوت أو نظام؟', sub: 'كلمني عنها في ديسكورد، وأرد عليك بوش تحتاج عشان تنبني.', btn: 'راسلني' },
    streamersTitle: 'مواقع ستريمرز',
  },
}

// Harfak Sah, the featured card: letter tiles light up one by one, like a round being played
function harfak(lang) {
  const k = WORK[lang].harfak, w = W, h = 344
  const tiles = ['ح', 'ر', 'ف', 'ك', 'ص', 'ح']
  const c = box(lang, w, h, `${k.name}. ${k.d}`,
    `.lt{animation:lt 6s infinite}${tiles.map((_, i) => `.lt${i}{animation-delay:${i}s}`).join('')}
@keyframes lt{0%,2%{fill:${C.card2};stroke:${C.line2}}5%,15%{fill:${C.rose};stroke:${C.rose}}19%,100%{fill:${C.card2};stroke:${C.line2}}}`, LITE.ar)
  const lx = c.ar ? w - 56 - 170 : 56
  const tx = 56 + 170 + 36, textW = 560
  const gx = c.ar ? 56 : w - 56 - 3 * 86 + 6 // tile grid
  const dl = wrap(k.d, textW, 20)
  return `${c.open}
${roundImg('hl', logo('harfaksah'), lx, 56, 170, 28)}
${c.t(tx, 92, k.name, 44, 800, C.ink)}
${c.t(tx, 128, k.alt, 26, 700, C.mist)}
${dl.map((l, i) => c.t(tx, 170 + i * 28, l, 20, 400, C.mist)).join('\n')}
${c.chips(tx, 170 + dl.length * 28 + 6, k.tags)}
<g transform="translate(${c.ar ? w - 56 - 170 : 56} 250)"><path transform="translate(${c.ar ? 160 : 10} 6) scale(1.3)" d="${DROP}" fill="${C.rose}"/>${c.ar
    ? `<text x="146" y="28" font-size="34" font-weight="800" fill="${C.ink}" direction="rtl">2,100</text><text x="146" y="54" font-size="15" font-weight="400" fill="${C.moss}" direction="rtl">${esc(k.users)}</text>`
    : `<text x="26" y="28" font-size="34" font-weight="800" fill="${C.ink}">2,100</text><text x="26" y="54" font-size="15" font-weight="400" fill="${C.moss}">${esc(k.users)}</text>`}</g>
${tiles.map((ch, i) => { const x = gx + (2 - (i % 3)) * 86, y = 70 + Math.floor(i / 3) * 86
    return `<rect class="lt lt${i}" x="${x}" y="${y}" width="74" height="74" rx="16" fill="${C.card2}" stroke="${C.line2}" stroke-width="2"/><text x="${x + 37}" y="${y + 50}" font-size="36" font-weight="800" fill="${C.ink}" text-anchor="middle">${ch}</text>` }).join('')}
<text x="${c.ar ? 56 + 3 * 86 - 12 : w - 56 - 6}" y="${h - 40}" font-size="17" font-weight="700" fill="${C.mist}" text-anchor="end">${k.url} ↗</text>
${c.close}`
}

// the three smaller project cards, shown side by side
function smallWork(lang, p) {
  const w = 400, h = 400, c = box(lang, w, h, `${p.name}. ${p.kind}. ${p.d}`)
  const dl = wrap(p.d, w - 64, 19)
  return `${c.open}
${roundImg('l' + p.id, logo(p.logo), c.ar ? w - 32 - 84 : 32, 32, 84, 20)}
${c.t(32, 160, p.name, 30, 800, C.ink)}
${c.t(32, 190, p.kind, 17, 400, C.moss)}
${dl.map((l, i) => c.t(32, 232 + i * 27, l, 19, 400, C.mist)).join('\n')}
${c.chips(32, h - 78, p.tags, 15, 6)}
<text x="${c.ar ? 32 : w - 32}" y="${66}" font-size="15" font-weight="700" fill="${C.moss}" text-anchor="${c.ar ? 'start' : 'end'}">${p.url ? p.url + " ↗" : ""}</text>
${c.close}`
}

// one tile per streamer site; names and domains are the same in both languages
function streamer(name, file, domain) {
  const w = 240, h = 250, c = box('en', w, h, `${name}, ${domain}`, '', LITE.latin)
  return `${c.open}
<clipPath id="s${name}"><circle cx="${w / 2}" cy="96" r="56"/></clipPath>
<circle cx="${w / 2}" cy="96" r="59" fill="${C.card2}" stroke="${C.line2}" stroke-width="2"/>
<image href="${logo(file)}" x="${w / 2 - 56}" y="40" width="112" height="112" clip-path="url(#s${name})" preserveAspectRatio="xMidYMid slice"/>
<text x="${w / 2}" y="190" font-size="24" font-weight="700" fill="${C.ink}" text-anchor="middle">${esc(name)}</text>
<text x="${w / 2}" y="218" font-size="16" font-weight="400" fill="${C.moss}" text-anchor="middle">${esc(domain)} ↗</text>
${c.close}`
}

// Discord bots: four line icons in the INBIQ icon manner (thin ink lines, one rose accent each)
function bots(lang) {
  const k = WORK[lang].bots, w = W, h = 372, c = box(lang, w, h, `${k.title}. ${k.items.map(i => i.join(': ')).join('. ')}`,
    `.pulse{animation:pulse 2.4s ease-in-out infinite}@keyframes pulse{0%,100%{opacity:.35}50%{opacity:1}}`)
  const S = `stroke="${C.ink}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"`
  const icons = [
    `<path d="M6 14 H50 V22 A6 6 0 0 0 50 34 V42 H6 V34 A6 6 0 0 0 6 22 Z" ${S}/><line x1="20" y1="14" x2="20" y2="42" stroke="${C.ink}" stroke-width="2.6" stroke-dasharray="3 4"/><circle class="pulse" cx="35" cy="28" r="5" fill="${C.rose}"/>`,
    `<rect x="8" y="6" width="40" height="46" rx="8" ${S}/><line x1="17" y1="20" x2="39" y2="20" ${S}/><line x1="17" y1="30" x2="33" y2="30" ${S}/><line class="pulse" x1="17" y1="40" x2="37" y2="40" stroke="${C.rose}" stroke-width="3" stroke-linecap="round"/>`,
    `<rect x="6" y="8" width="44" height="30" rx="8" ${S}/><path d="M16 38 L14 48 L26 38" ${S}/><path class="pulse" d="M21 26 L28 18 L35 26" stroke="${C.rose}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<line x1="8" y1="48" x2="48" y2="48" ${S}/><rect x="12" y="30" width="8" height="18" rx="2" ${S}/><rect x="24" y="20" width="8" height="28" rx="2" ${S}/><rect class="pulse" x="36" y="10" width="8" height="38" rx="2" fill="${C.rose}"/>`,
  ]
  const col = (w - 112) / 4
  return `${c.open}
${c.t(56, 84, k.title, 40, 800, C.ink)}
${c.t(56, 118, k.sub, 20, 400, C.moss)}
${k.items.map(([n, d], i) => { const x = 56 + i * col, cw = col - 16, ix = c.ar ? w - x - 56 - 4 : x + 4
    const dl = wrap(d, cw - 56, 17)
    return `<rect x="${c.ar ? w - x - cw : x}" y="146" width="${cw}" height="190" rx="18" fill="${C.card}" stroke="${C.line}"/><g transform="translate(${ix + (c.ar ? -14 : 14)} 162)">${icons[i]}</g>${c.t(x + 22, 250, n, 20, 700, C.ink)}${dl.map((l, j) => c.t(x + 22, 278 + j * 24, l, 16, 400, C.mist)).join('')}` }).join('\n')}
${c.close}`
}

// the stack, grouped by what each part is for
function stack(lang) {
  const k = WORK[lang].stack, rowH = 54, top = 116, w = W, h = top + k.rows.length * rowH + 30
  const c = box(lang, w, h, `${k.title}: ${k.rows.map(([g, i]) => `${g}: ${i.join(', ')}`).join('. ')}`)
  return `${c.open}
${c.t(56, 84, k.title, 40, 800, C.ink)}
${k.rows.map(([g, items], i) => { const y = top + i * rowH
    return `${i ? `<line x1="56" y1="${y - 6}" x2="${w - 56}" y2="${y - 6}" stroke="${C.line}"/>` : ''}<circle cx="${c.X(62)}" cy="${y + 22}" r="4" fill="${C.rose}"/>${c.t(78, y + 28, g, 19, 700, C.ink)}${c.chips(300, y + 6, items, 16, 8)}` }).join('\n')}
${c.close}`
}

// the closing call to action: the whole card links to Discord (the INBIQ site is not open to everyone yet)
function cta(lang) {
  const k = WORK[lang].cta, w = W, h = 210, c = box(lang, w, h, `${k.q} ${k.sub}`,
    `.cd{transform-box:fill-box;transform-origin:50% 0;animation:cd 3.2s ease-in-out infinite}@keyframes cd{0%,100%{transform:scale(1)}50%{transform:scale(1.12,1.18)}}`)
  const bw = Math.round(advance(k.btn, 22)) + 70
  const bx = c.ar ? 56 : w - 56 - bw
  return `${c.open}
${mark('inbiq', c.ar ? w - 56 - 84 : 56, 60, 84)}
${c.t(170, 96, k.q, 34, 800, C.ink)}
${wrap(k.sub, 640, 20).map((l, i) => c.t(170, 134 + i * 28, l, 20, 400, C.mist)).join('\n')}
<rect x="${bx}" y="80" width="${bw}" height="54" rx="27" fill="${C.rosefill || '#cf386b'}"/>
<text x="${bx + bw / 2}" y="114" font-size="22" font-weight="700" fill="#fff" text-anchor="middle"${c.ar ? ' direction="rtl"' : ''}>${esc(k.btn)}</text>
${c.close}`
}

for (const lang of ['en', 'ar']) {
  const dir = path.join(here, '..', 'assets', lang)
  fs.writeFileSync(path.join(dir, 'work-harfaksah.svg'), harfak(lang))
  for (const p of WORK[lang].small) fs.writeFileSync(path.join(dir, `work-${p.id}.svg`), smallWork(lang, p))
  fs.writeFileSync(path.join(dir, 'bots.svg'), bots(lang))
  fs.writeFileSync(path.join(dir, 'stack.svg'), stack(lang))
  fs.writeFileSync(path.join(dir, 'cta.svg'), cta(lang))
}
{
  const dir = path.join(here, '..', 'assets', 'streamers')
  fs.mkdirSync(dir, { recursive: true })
  for (const [n, f, d] of [['gene4al', 'gene4al', 'gene4al.live'], ['ioyazeed', 'ioyazeed', 'ioyazeed.live'], ['idiori', 'idiori', 'idiori.live'], ['labdullahh', 'labdullahh', 'labdullahh.live'], ['abuhamad0', 'abuhamad0', 'abuhamad0.com']])
    fs.writeFileSync(path.join(dir, `${n}.svg`), streamer(n, f, d))
  console.log('lower half done')
}
