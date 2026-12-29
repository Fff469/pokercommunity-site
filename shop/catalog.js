// Контакты и подписи. Цены указывайте вместе с валютой.
const config = {
  brand: 'Poker Community',
  logo: 'img/logo-nashi-lyudi.jpg',
  orders: '@Poker_nlbot',
  sewing: '@Stanislav12222',
  buttons: {
    custom: 'Сделать мерч для своих', team: 'Хочу такое для своей команды',
    cart: 'Корзина', add: 'В корзину', send: 'Скопировать и открыть Telegram',
    view: 'Смотреть коллекцию', back: 'Вернуться в каталог', catalog: 'Каталог',
    open: 'Открыть Telegram', copy: 'Скопировать текст'
  }
}

// logo — путь к картинке или null для надписи. Первый слайд открывается по умолчанию.
const collections = [
  {id:'nashi-lyudi', name:'Наши Люди', logo:config.logo, accent:'#D4AF37', background:'#14634d',
    description:'Мерч для тех, кто за одним столом.'},
  {id:'rostov-papa', name:'Ростов-Папа', logo:null, accent:'#ff9973', background:'#863d30',
    description:'Городская коллекция о Ростове-на-Дону.'},
  {id:'poker-for-life', name:'Poker for Life', logo:null, accent:'#82c5ff', background:'#345282',
    description:'Покер как часть повседневного стиля.'}
]

// Это варианты эскизов и желаемые размеры для заявки. Наличие не подтверждено.
// Цвета перечислены парами [название, код]. Первый цвет виден в каталоге.
const black = ['Чёрный','#292a2e'], milk = ['Молочный','#e8e2d5']
const green = ['Зелёный','#17503e'], gray = ['Серый','#98999d']
const sizes = ['XS','S','M','L','XL','XXL']
const models = [
  ['tee','Футболка','Футболки',[black,milk,green],'Круглая горловина и короткий рукав.'],
  ['hood','Худи','Худи',[milk,black,gray],'Капюшон со шнурками и карман спереди.'],
  ['cap','Кепка','Кепки',[green,black,milk],'Изогнутый козырёк, принт спереди.'],
  ['sweat','Кофта','Кофты',[gray,black,green],'Круглый вырез и манжеты на рукавах.'],
  ['tank','Майка','Майки',[milk,black],'Открытые плечи и глубокие проймы.']
]

// Базовые эскизы создаются для каждой коллекции. Для отдельной модели
// скопируйте объект в конец products и задайте уникальный id.
// photos — пути от index.html, status — sketch, preorder или instock.
// measurements — строки [размер, ширина в см, длина в см] после утверждения.
const products = collections.flatMap(c => models.map(([model,name,type,colors,description]) => ({
  id:c.id+'-'+model, collection:c.id, model, name, type, colors,
  sizes:model==='cap' ? ['Уточнить'] : sizes, measurements:[],
  photos:[], price:null, status:'sketch', description
})))
