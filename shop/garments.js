// Векторные эскизы. Координаты общие для витрины и галереи.
const shapes = {
  tee:'M151 36L113 47 67 67 13 169 79 201 104 156 96 374Q203 390 304 374L296 156 321 201 387 169 333 67 287 47 249 36Z',
  tank:'M136 30L101 38Q119 162 80 179L91 373Q200 390 309 373L320 179Q281 162 299 38L264 30Q254 129 200 129T136 30Z',
  sweat:'M154 38L79 65Q59 70 52 112L13 330 65 344 102 193 94 352 105 376Q200 385 295 376L306 352 298 193 335 344 387 330 348 112Q341 70 321 65L246 38Z',
  hood:'M143 72L84 91Q62 99 53 131L14 331 65 345 103 205 94 354 104 377Q200 385 296 377L306 354 297 205 335 345 386 331 347 131Q338 99 316 91L257 72Z',
  cap:'M57 239Q55 63 201 66Q348 67 343 239Q200 275 57 239Z'
}
let drawing = 0
function garment(p, color, back=false) {
  const c = group(p), m = p.model, hood = m==='hood', cap = m==='cap'
  const id = 'draw'+drawing++
  const fill = 'url(#'+id+')', shade = 'url(#s'+id+')'
  const mark = c.logo
    ? `<clipPath id="logo${id}"><circle r="49"/></clipPath><image clip-path="url(#logo${id})" href="${c.logo}" x="-87.7" y="-62" width="175.4" height="175.4"/>`
    : '<text text-anchor="middle" y="6" fill="'+(color===milk[1]?'#222':c.accent)+'" font-size="16" font-family="Unbounded" font-weight="700">'+c.name+'</text>'
  const size = cap ? .78 : hood ? .92 : m==='tank' ? .72 : 1.06
  return `<svg viewBox="0 0 400 400" role="img" aria-label="${p.name}, ${c.name}, вид ${back?'сзади':'спереди'}">
  <defs>
    <linearGradient id="${id}">
    ${[.35,.04,.16,.03,.38,.04,.13,.01,.09,.19,.04,.35,.08,.23,.02,.4].map((a,i)=>`<stop offset="${i/15}" stop-color="${i===5||i===8||i===12?'white':'black'}" stop-opacity="${a}"/>`).join('')}
    </linearGradient>
    <linearGradient id="s${id}" x2=".35" y2="1">
      <stop stop-color="#fff" stop-opacity=".17"/><stop offset=".55" stop-opacity="0"/><stop offset="1" stop-opacity=".29"/>
    </linearGradient>
  </defs>
  <g fill="${color}" stroke="#0002" stroke-width="1.5">
    <path d="${shapes[m]}"/><path fill="${fill}" d="${shapes[m]}"/><path fill="${shade}" d="${shapes[m]}"/>
    ${cap ? `<ellipse cx="200" cy="66" rx="14" ry="6"/>
      <path d="M66 239Q198 186 334 239L371 295Q363 332 299 320Q200 293 101 320Q37 332 29 295Z"/>
      <path fill="${shade}" d="M66 239Q198 186 334 239L371 295Q363 332 299 320Q200 293 101 320Q37 332 29 295Z"/>
      <path fill="none" stroke="#0004" d="M86 230Q98 98 200 68Q302 98 314 230M200 68V210M34 290Q50 324 100 310Q200 281 300 310Q350 324 366 290"/>
      <circle cx="148" cy="110" r="4" fill="#0007"/><circle cx="252" cy="110" r="4" fill="#0007"/>` :
    `<path fill="#0002" stroke="none" d="M103 166L125 321 102 266 106 354 94 353ZM298 166L277 302 296 262 292 353 306 353ZM100 350L193 338 130 351 165 354ZM300 351L220 324 300 343Z"/>
    <path fill="none" d="M99 364Q200 378 301 364M99 368Q200 382 301 368"/>
    ${m==='tee' ? '<path fill="none" d="M19 159L83 191M381 159L317 191M67 67Q105 110 104 156M333 67Q295 110 296 156"/>' : ''}
    ${hood||m==='sweat' ? `<path d="M18 331L12 361 54 373 64 343ZM382 331L388 361 346 373 336 343ZM97 352Q200 363 303 352L296 379Q200 389 104 379Z"/>
    <path fill="${fill}" d="M97 352Q200 363 303 352L296 379Q200 389 104 379Z"/>
    <path fill="none" d="M78 99Q104 143 103 205M322 99Q296 143 297 205"/>` : ''}
    ${hood ? `<path d="M200 111Q93 77 135 38Q148 7 200 10Q252 7 265 38Q307 77 200 111Z"/>
    <path fill="${fill}" d="M200 111Q93 77 135 38Q148 7 200 10Q252 7 265 38Q307 77 200 111Z"/>
    ${back?'':`<path fill="#0009" d="M200 103Q85 38 200 31Q315 38 200 103"/>
    <path fill="#0001" d="M149 260H251Q254 290 280 302V338H120V302Q146 290 149 260Z"/>
    <path stroke="#0006" stroke-width="6" fill="none" d="M169 96L158 184M231 96L241 195"/>
    <path stroke="${color}" stroke-width="4" fill="none" d="M168 96L157 184M230 96L240 195"/>`}` :
    m==='tank'?'':`<path d="M145 38Q200 50 255 38C244 99 156 99 145 38Z"/>
    <path fill="#0008" d="M154 37Q200 47 246 37C237 84 163 84 154 37Z"/>`}
    `}</g>
    ${back?'':`<g transform="translate(200 ${cap?157:hood?185:165}) scale(${size})">${mark}</g>`}
  </svg>`
}
