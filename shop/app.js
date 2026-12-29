const $ = s => document.querySelector(s)
const params = new URLSearchParams(location.search)
const embed = params.get('embed') === '1'
const b = config.buttons
const dialog = $('dialog')
const group = p => collections.find(c => c.id === p.collection)
const product = id => products.find(p => p.id === id)
const price = p => p.price ?? 'Цена по запросу'
const icon = path => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`
const bag = icon('M4 7H20L21 21H3ZM8 10V6A4 4 0 0 1 16 6V10')
const arrow = icon('M4 12H20M13 5L20 12 13 19')
const scissors = icon('M9 6A3 3 0 1 1 3 6A3 3 0 1 1 9 6M9 18A3 3 0 1 1 3 18A3 3 0 1 1 9 18M8 8L21 21M8 16L21 3')
const custom = `<button class="custom" data-action="custom">${scissors}${b.custom}</button>`
const cartButton = `<button class="cart" data-action="cart" aria-label="${b.cart}">${bag}<span>${b.cart}</span><strong></strong></button>`
function read(key) {
  try { return JSON.parse(localStorage.getItem('merch:'+key)) } catch { return null }
}
function save(key,value) {
  try { localStorage.setItem('merch:'+key, JSON.stringify(value)) } catch {}
}
const validSource = v => ['tg','insta','site'].includes(v)
const source = [params.get('from'),read('source')].find(validSource) || 'site'
save('source',source)
const stored = read('cart')
let cart = Array.isArray(stored) ? stored.filter(i => {
  const p = product(i?.id)
  return p?.sizes.includes(i.size) && p.colors.some(([name])=>name===i.color) && Number.isSafeInteger(i.qty) && i.qty>0
}) : []
function count() {
  save('cart',cart)
  document.querySelectorAll('.cart strong').forEach(el => el.textContent = cart.reduce((n,i)=>n+i.qty,0))
}
const brand = `<button class="brand" data-action="home"><i style="background-image:url('${config.logo}')"></i>${config.brand}</button>`
$('header').innerHTML = brand + `<button class="menu" data-action="catalog">${b.catalog}</button>` + custom + cartButton
$('footer').innerHTML = brand + `<a href="https://t.me/${config.orders.slice(1)}" target="_blank" rel="noopener">${config.orders}</a>`
$('aside').innerHTML = `<div><small>SHIBE</small><h2>${b.custom}</h2><p>Для клуба, команды, компании или бренда</p></div>${custom}`
if (embed) {
  document.body.classList.add('embed')
  $('main').insertAdjacentHTML('afterbegin','<div class="bar">'+custom+cartButton+'</div>')
  new ResizeObserver(()=>parent.postMessage({type:'shop:height',height:Math.ceil(document.body.getBoundingClientRect().height)},location.origin)).observe(document.body)
}
count()
const picker = $('#collection')
picker.add(new Option('Все коллекции',''))
collections.forEach(c=>picker.add(new Option(c.name,c.id)))
picker.value = collections.some(c=>c.id===params.get('c')) ? params.get('c') : ''
let slide = Math.max(0,collections.findIndex(c=>c.id===picker.value))
let type = ''
const sketch = '<span class="tag">Эскиз</span>'
function media(p, index=0, color=p.colors[0][1]) {
  const label = p.status==='sketch'||!p.photos.length ? sketch : ''
  return label + (p.photos.length ? `<img src="${p.photos[index]}" alt="${p.name} · ${group(p).name}, фото ${index+1}">` : garment(p,color,index===1))
}
function hero() {
  const c = collections[slide]
  const items = products.filter(p=>p.collection===c.id)
  const el = $('#hero')
  el.style.setProperty('--bg',c.background)
  el.style.setProperty('--accent',c.accent)
  el.innerHTML = `<div class="copy"><small>Коллекция &nbsp; 0${slide+1} / 0${collections.length}</small>
    <h1>${c.name}</h1><p>${c.description}</p>
    <button class="primary" data-action="view">${b.view}${arrow}</button></div>
    <div class="art">${items.slice(0,2).map(p=>'<div>'+media(p)+'</div>').join('')}</div>
    ${items.slice(0,2).some(p=>!p.photos.length||p.status==='sketch')?sketch:''}
    <div class="dots">${collections.map((v,i)=>`<button aria-label="${v.name}" aria-pressed="${i===slide}" data-slide="${i}"></button>`).join('')}</div>
    <div class="arrows"><button data-step="-1" aria-label="Предыдущая коллекция">${arrow}</button><button data-step="1" aria-label="Следующая коллекция">${arrow}</button></div>`
}
function grid() {
  const list = products.filter(p=>!picker.value||p.collection===picker.value)
  const types = ['',...new Set(list.map(p=>p.type))]
  if (!types.includes(type)) type=''
  $('nav').innerHTML = types.map(t=>`<button data-type="${t}" aria-pressed="${type===t}">${t||'Все'}</button>`).join('')
  $('#grid').innerHTML = list.filter(p=>!type||type===p.type).map(p=>`
    <button class="card" data-id="${p.id}">
      <div class="image">${media(p)}</div>
      <small style="color:${group(p).accent}">${group(p).name}</small>
      <b>${p.name}</b><span>${price(p)}</span>
      <div class="swatches">${p.colors.map(([name,color])=>`<i title="${name}" style="background:${color}"></i>`).join('')}</div>
    </button>`).join('')
}
function filter() {
  const url = new URL(location.href)
  if (picker.value) {
    slide=collections.findIndex(c=>c.id===picker.value)
    url.searchParams.set('c',picker.value)
    hero()
  } else url.searchParams.delete('c')
  history.replaceState(null,'',url)
  grid()
}
picker.onchange=filter
hero()
grid()
function swipe(el,move) {
  let x,y
  el.ontouchstart=e=>{ x=e.touches[0].clientX; y=e.touches[0].clientY }
  el.ontouchend=e=>{
    const dx=x-e.changedTouches[0].clientX
    if(Math.abs(dx)>Math.max(45,Math.abs(y-e.changedTouches[0].clientY))) move(Math.sign(dx))
  }
}
function step(n) {
  slide=(slide+n+collections.length)%collections.length
  hero()
}
swipe($('#hero'),step)

let previousScroll=0
function panel(title,body) {
  dialog.innerHTML=`<div class="row"><h2 id="heading">${title}</h2><button aria-label="Закрыть" data-action="close">×</button></div>${body}`
  if(!dialog.open) {
    if(embed) {
      previousScroll = window.frameElement?.getBoundingClientRect().top || 0
      dialog.show()
    } else dialog.showModal()
  }
  dialog.scrollTop=0
  if(embed) dialog.scrollIntoView()
}
function closePanel() {
  dialog.close()
  if(embed && window.frameElement) {
    const frame=window.frameElement
    requestAnimationFrame(()=>parent.scrollBy(0,frame.getBoundingClientRect().top-previousScroll))
  }
}
function details(p) {
  const c=group(p)
  const total=p.photos.length||2
  panel(p.name,`<div class="details"><div class="gallery">
    <div class="image"></div>
    <div class="row"><button aria-label="Назад">${arrow}</button><span></span><button aria-label="Вперёд">${arrow}</button></div></div>
    <div><small style="color:${c.accent}">${c.name}</small><h3>${price(p)}</h3><p>${p.description}</p>
    <form><label>Желаемый цвет<select name="color">${p.colors.map(([name])=>'<option>'+name+'</option>').join('')}</select></label>
    <label>Размер<select name="size">${p.sizes.map(s=>'<option>'+s+'</option>').join('')}</select></label>
    <details><summary>Таблица размеров</summary>${p.measurements?.length?
      '<table><tr><th>Размер</th><th>Ширина, см</th><th>Длина, см</th></tr>'+p.measurements.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table>':
      '<p>Замеры уточняются. Менеджер поможет подобрать размер в Telegram.</p>'}</details>
    <label>Количество<input required name="qty" type="number" min="1" max="9999" value="1"></label>
    <button class="primary">${bag}${b.add}</button></form></div></div>
    <div class="pitch">${b.team}${custom}</div>`)
  let index=0
  const form=$('form')
  function show(n) {
    index=(index+n+total)%total
    $('.gallery .image').innerHTML=media(p,index,p.colors[form.elements.color.selectedIndex][1])
    $('.gallery .row span').textContent=p.photos.length ? (index+1)+' / '+total : index?'Сзади':'Спереди'
  }
  if(total===1) $('.gallery .row').hidden=true
  $('.gallery button').onclick=()=>show(-1)
  $('.gallery button:last-child').onclick=()=>show(1)
  swipe($('.gallery'),show)
  form.elements.color.onchange=()=>show(0)
  show(0)
  form.onsubmit=e=>{
    e.preventDefault()
    const {color,size,qty}=Object.fromEntries(new FormData(form))
    const same=cart.find(i=>i.id===p.id&&i.color===color&&i.size===size)
    if(same) same.qty+=Number(qty)
    else cart.push({id:p.id,color,size,qty:Number(qty)})
    count()
    basket()
  }
}
let note=''
const send = `<p>Вставьте текст в чат Telegram и отправьте его сами. Цена и срок согласуются с менеджером. Оплаты на сайте нет.</p><button class="primary">${b.send}</button>`
const back = `<button data-action="close">${b.back}</button>`
function basket() {
  if(!cart.length) return panel('Корзина пуста',back)
  panel(b.cart, cart.map(({id,color,size,qty},k)=>{
    const p=product(id)
    return `<div class="line"><div class="image">${media(p,0,p.colors.find(c=>c[0]===color)[1])}</div>
    <div><b>${p.name} · ${group(p).name}</b><br>${color}, ${size}<br>${price(p)}</div>
    <div class="controls"><button data-minus="${k}" aria-label="Уменьшить">−</button>${qty}<button data-plus="${k}" aria-label="Увеличить">+</button>
    <button data-remove="${k}" aria-label="Удалить">×</button></div></div>`
  }).join('')+`<form><label>Комментарий<textarea maxlength="500" placeholder="Например, уточнить размер"></textarea></label>${send}</form>${back}`)
  $('textarea').value=note
  $('textarea').oninput=e=>note=e.target.value
  $('form').onsubmit=e=>{
    e.preventDefault()
    const lines=cart.map(({id,color,size,qty})=>{
      const p=product(id)
      return `${group(p).name} · ${p.name}, ${color}, ${size} — ${qty} шт. · ${price(p)}`
    })
    telegram(['Заказ из магазина · '+source,...lines,note.trim() && 'Комментарий: '+note.trim()].filter(Boolean).join('\n'),config.orders)
  }
}
function sewing() {
  panel(b.custom,`<small>SHIBE · Адлер</small>
  <p>Шьём мерч, форму для команд и персонала, подшлемники с логотипом. Тираж обсудим, мерч выгоднее от 35 штук.</p>
  <details><summary>Как проходит заказ</summary><p>Обсуждаем задачу, подбираем ткань и рассчитываем цену. Готовим лекала и образец. После согласования шьём, наносим DTF или DTG печать, вышивку или нашивки. Упаковываем и отправляем по России.</p></details>
  <form><label>Кто вы<select name="Заказчик"><option>Клуб</option><option>Команда</option><option>Компания</option><option>Бренд</option></select></label>
  <label>Что нужно<input required pattern=".*\\S.*" maxlength="300" name="Изделия" placeholder="Например, худи с вышивкой"></label>
  <label>Сколько штук<input required type="number" min="1" name="Тираж"></label>
  <label>Есть ли логотип<select name="Логотип"><option>Есть</option><option>Нет</option><option>В разработке</option></select></label>
  <label>К какой дате (необязательно)<input type="date" name="К дате"></label>${send}</form>`)
  $('form').onsubmit=e=>{
    e.preventDefault()
    const lines=Array.from(new FormData(e.target),([k,v])=>k+': '+(v||'обсудим'))
    telegram(['Заявка на пошив · '+source,...lines].join('\n'),config.sewing)
  }
}
function telegram(message,handle) {
  const url='https://t.me/'+handle.slice(1)
  panel('Текст готов',`<p>Вставьте текст в чат ${handle} и отправьте. Если чат не открылся, воспользуйтесь ссылкой ниже.</p>
    <textarea aria-label="Текст сообщения" readonly rows="6"></textarea><p role="status"></p>
    <button class="retry">${b.copy}</button> <a class="primary" href="${url}" target="_blank" rel="noopener">${b.open}</a><div class="pitch">${custom}</div>`)
  const field=$('textarea'), status=$('[role=status]')
  field.value=message
  async function copy() {
    try {
      await navigator.clipboard.writeText(message)
      status.textContent='Текст скопирован'
    } catch {
      field.select()
      status.textContent='Скопируйте текст вручную из поля выше.'
    }
  }
  $('.retry').onclick=copy
  copy()
  window.open(url,'_blank','noopener')
}
document.addEventListener('click',event=>{
  const btn=event.target.closest('button')
  if(!btn) return
  const d=btn.dataset
  if('slide' in d) { slide=Number(d.slide); hero() }
  if('step' in d) step(Number(d.step))
  if('type' in d) { type=d.type; grid(); $('nav [aria-pressed=true]').focus() }
  if(d.id) details(product(d.id))
  if('plus' in d||'minus' in d||'remove' in d) {
    const k=Number(d.plus??d.minus??d.remove)
    if('remove' in d|| (cart[k].qty+=('plus' in d?1:-1))===0) cart.splice(k,1)
    count()
    basket()
  }
  switch(d.action) {
    case 'view': picker.value=collections[slide].id; type=''; filter(); $('#catalog').scrollIntoView(); break
    case 'home': picker.value=''; type=''; slide=0; hero(); filter(); window.scrollTo(0,0); break
    case 'catalog': $('#catalog').scrollIntoView(); break
    case 'close': closePanel(); break
    case 'cart': basket(); break
    case 'custom': sewing(); break
  }
})
