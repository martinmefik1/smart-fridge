(() => {
  'use strict';
  const KEY = 'svezho.smartFridge.v1';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const iso = d => { d = new Date(d.getFullYear(), d.getMonth(), d.getDate()); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); };
  const addDays = (value, n) => { const d = new Date(value); d.setDate(d.getDate()+n); return iso(d); };
  const date = s => { if (!s) return null; const a=s.split('-').map(Number); return new Date(a[0],a[1]-1,a[2]); };
  const daysLeft = s => Math.round((date(s)-new Date(new Date().getFullYear(),new Date().getMonth(),new Date().getDate()))/86400000);
  const niceDate = s => date(s)?.toLocaleDateString('ru-RU',{day:'numeric',month:'short'}).replace('.','') || 'Не указано';
  const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const id = () => crypto.randomUUID ? crypto.randomUUID() : String(Date.now())+Math.random().toString(16).slice(2);
  const categories = {dairy:'Молочные продукты',meat:'Мясо',fish:'Рыба и морепродукты',vegetables:'Овощи',fruits:'Фрукты и ягоды',bakery:'Хлеб и выпечка',drinks:'Напитки',other:'Бакалея и другое'};
  const storageNames = {fridge:'Холодильник',freezer:'Морозилка',pantry:'Шкаф'};
  const categoryEmoji = {dairy:'🥛',meat:'🥩',fish:'🐟',vegetables:'🥬',fruits:'🍎',bakery:'🍞',drinks:'🧃',other:'🫙'};
  const catalog = [
    {keys:['молоко','кефир','ряженка','простокваша','сливки','йогурт','творог','сметана','сыр','моцарелла','сулугуни'],cat:'dairy',emoji:'🥛',days:5},
    {keys:['масло сливоч'],cat:'dairy',emoji:'🧈',days:20},
    {keys:['куриц','индейк','утка','гусь','говядин','свинин','баранин','телятина','фарш','колбас','сосиск','ветчин','бекон'],cat:'meat',emoji:'🥩',days:2},
    {keys:['рыб','лосос','форел','сельд','скумбр','кревет','кальмар','мидии','краб'],cat:'fish',emoji:'🐟',days:2},
    {keys:['помидор','томат','огур','морков','картоф','лук','перец','капуст','кабач','баклаж','свекл','редис','чеснок','брокколи','салат','зелень','шпинат','гриб'],cat:'vegetables',emoji:'🥬',days:5},
    {keys:['яблок','банан','груш','апельс','мандарин','лимон','лайм','виноград','клубник','малин','черник','арбуз','дыня','киви','авокадо','персик','слив'],cat:'fruits',emoji:'🍎',days:5},
    {keys:['хлеб','батон','лаваш','булоч','пита','торт','пирог','круассан'],cat:'bakery',emoji:'🍞',days:4},
    {keys:['сок','вода','лимонад','кола','газиров','компот','морс','чай холодный'],cat:'drinks',emoji:'🧃',days:7},
    {keys:['яйц'],cat:'other',emoji:'🥚',days:20},
    {keys:['макарон','рис','гречк','овсян','мука','сахар','соль','чечевиц','фасол','горох','нут','консерв','кетчуп','майонез','соус','горчица','мёд','мед'],cat:'other',emoji:'🫙',days:180}
  ];
  const recipes = [
    {id:'omelette',name:'Омлет с овощами',emoji:'🍳',time:15,diff:'Легко',desc:'Нежный омлет с помидорами, сыром и зеленью.',bg:'#f1eadb',ing:[['Яйца',['яйц']],['Молоко',['молок']],['Помидоры',['помидор','томат']],['Сыр',['сыр']],['Зелень',['зелень','салат','шпинат']]],steps:['Взбейте яйца с небольшим количеством молока, добавьте соль и перец.','Нарежьте помидоры и слегка обжарьте их на сковороде.','Влейте яичную смесь, добавьте сыр и готовьте под крышкой на слабом огне.','Посыпьте зеленью и подавайте горячим.']},
    {id:'chicken',name:'Курица с рисом',emoji:'🍗',time:30,diff:'Средне',desc:'Сытный домашний ужин без сложных ингредиентов.',bg:'#eee9df',ing:[['Куриное филе',['куриц']],['Рис',['рис']],['Лук',['лук']],['Морковь',['морков']]],steps:['Нарежьте курицу небольшими кусочками.','Обжарьте лук и морковь, добавьте курицу и готовьте до изменения цвета.','Добавьте промытый рис и воду согласно упаковке.','Тушите под крышкой до готовности риса и курицы.']},
    {id:'salad',name:'Свежий салат',emoji:'🥗',time:10,diff:'Легко',desc:'Хрустящие овощи и простая заправка на каждый день.',bg:'#e7eee2',ing:[['Огурцы',['огур']],['Помидоры',['помидор','томат']],['Зелень',['зелень','салат']],['Сыр',['сыр']]],steps:['Вымойте и обсушите овощи.','Нарежьте огурцы и помидоры, измельчите зелень.','Добавьте сыр, оливковое масло, соль и перец.','Аккуратно перемешайте и сразу подавайте.']},
    {id:'pasta',name:'Паста в сливочном соусе',emoji:'🍝',time:20,diff:'Легко',desc:'Быстрая паста с нежным сырным соусом.',bg:'#f1eadc',ing:[['Макароны',['макарон']],['Сыр',['сыр']],['Молоко',['молок']],['Сливочное масло',['масло']]],steps:['Отварите макароны до состояния al dente.','Растопите немного сливочного масла, добавьте молоко.','Вмешайте тёртый сыр до однородного соуса.','Соедините пасту с соусом, добавьте перец по вкусу.']},
    {id:'fish',name:'Рыба с овощами',emoji:'🐟',time:25,diff:'Средне',desc:'Лёгкое блюдо с запечёнными овощами.',bg:'#e8eee8',ing:[['Рыба',['рыб','лосос','форел']],['Картофель',['картоф']],['Помидоры',['помидор','томат']],['Лук',['лук']]],steps:['Разогрейте духовку до 190 °C.','Нарежьте овощи, добавьте масло и специи.','Выложите рыбу поверх овощей и приправьте.','Запекайте до полной готовности рыбы и овощей.']},
    {id:'pancakes',name:'Домашние сырники',emoji:'🥞',time:20,diff:'Средне',desc:'Золотистые сырники на завтрак или десерт.',bg:'#f0e9dc',ing:[['Творог',['творог']],['Яйца',['яйц']],['Мука',['мука']],['Сметана',['сметан']]],steps:['Разомните творог, смешайте с яйцом и мукой.','Сформируйте небольшие сырники и слегка обваляйте в муке.','Обжарьте на умеренном огне с двух сторон до золотистой корочки.','Подавайте со сметаной.']},
    {id:'sandwich',name:'Горячие бутерброды',emoji:'🥪',time:12,diff:'Легко',desc:'Хрустящий хлеб с расплавленным сыром и томатами.',bg:'#eee9dd',ing:[['Хлеб',['хлеб']],['Сыр',['сыр']],['Помидоры',['помидор','томат']]],steps:['Нарежьте хлеб и помидоры.','Выложите на хлеб томаты и ломтики сыра.','Запекайте в духовке или готовьте на сковороде под крышкой.','Подавайте, когда сыр расплавится.']},
    {id:'smoothie',name:'Банановый смузи',emoji:'🍌',time:5,diff:'Легко',desc:'Быстрый напиток из банана и молока.',bg:'#f1eddc',ing:[['Банан',['банан']],['Молоко',['молок']],['Йогурт',['йогурт']]],steps:['Очистите банан и нарежьте кусочками.','Добавьте молоко и йогурт в блендер.','Взбейте до однородной консистенции.','Подавайте сразу после приготовления.']},
    {id:'shakshuka',name:'Шакшука',emoji:'🍅',time:25,diff:'Средне',desc:'Яйца в густом томатном соусе с пряностями.',bg:'#f3e6dc',ing:[['Яйца',['яйц']],['Помидоры',['помидор','томат']],['Перец',['перец']],['Лук',['лук']]],steps:['Нарежьте лук и перец, обжарьте до мягкости.','Добавьте помидоры и тушите 8–10 минут со специями.','Сделайте углубления и аккуратно вбейте яйца.','Накройте крышкой и готовьте до желаемой степени готовности яиц.']},
    {id:'potato',name:'Картофель по-домашнему',emoji:'🥔',time:35,diff:'Легко',desc:'Румяная картошка с луком и ароматными травами.',bg:'#eee9db',ing:[['Картофель',['картоф']],['Лук',['лук']],['Зелень',['зелень','салат']]],steps:['Нарежьте картофель дольками и обсушите.','Обжарьте на среднем огне до золотистой корочки.','Добавьте лук и готовьте до мягкости.','Посолите, добавьте зелень и подавайте.']},
    {id:'casserole',name:'Овощная запеканка',emoji:'🥘',time:40,diff:'Средне',desc:'Сытная запеканка из сезонных овощей и сыра.',bg:'#e8eee3',ing:[['Картофель',['картоф']],['Помидоры',['помидор','томат']],['Сыр',['сыр']],['Молоко',['молок']]],steps:['Нарежьте овощи тонкими ломтиками.','Выложите слоями в форму, приправьте.','Залейте небольшим количеством молока и посыпьте сыром.','Запекайте при 180 °C до мягкости овощей.']},
    {id:'coleslaw',name:'Салат с яблоком',emoji:'🥬',time:12,diff:'Легко',desc:'Свежий хрустящий салат с лёгкой кисло-сладкой заправкой.',bg:'#e5eee5',ing:[['Яблоки',['яблок']],['Морковь',['морков']],['Зелень',['зелень','салат']]],steps:['Натрите морковь и яблоко.','Мелко нашинкуйте зелень или капусту.','Смешайте йогурт или масло с лимонным соком.','Заправьте салат непосредственно перед подачей.']},
    {id:'meatballs',name:'Домашние тефтели',emoji:'🍲',time:40,diff:'Средне',desc:'Нежные тефтели в томатном соусе.',bg:'#eee5dd',ing:[['Фарш',['фарш']],['Рис',['рис']],['Лук',['лук']],['Помидоры',['помидор','томат']]],steps:['Смешайте фарш с промытым рисом и частью лука.','Сформируйте небольшие шарики.','Обжарьте оставшийся лук, добавьте томаты и немного воды.','Выложите тефтели в соус и тушите до полной готовности.']},
    {id:'fritters',name:'Кабачковые оладьи',emoji:'🥞',time:20,diff:'Легко',desc:'Нежные овощные оладьи с хрустящей корочкой.',bg:'#e9eee2',ing:[['Яйца',['яйц']],['Сыр',['сыр']],['Мука',['мука']],['Зелень',['зелень','салат']]],steps:['Натрите кабачок, слегка отожмите лишнюю жидкость.','Добавьте яйцо, муку, зелень и специи.','Выкладывайте ложкой на разогретую сковороду.','Обжарьте с двух сторон до золотистого цвета.']},
    {id:'tuna',name:'Тёплый салат с рыбой',emoji:'🥗',time:18,diff:'Легко',desc:'Тёплые овощи и нежная рыба для лёгкого ужина.',bg:'#e7eee9',ing:[['Рыба',['рыб','лосос','форел']],['Картофель',['картоф']],['Огурцы',['огур']],['Зелень',['зелень','салат']]],steps:['Отварите картофель до готовности и нарежьте.','Приготовьте рыбу на сковороде или в духовке.','Смешайте овощи и зелень.','Добавьте рыбу, масло и лимонный сок.']},
    {id:'frenchtoast',name:'Французские тосты',emoji:'🍞',time:10,diff:'Легко',desc:'Сладкий завтрак из хлеба, яйца и молока.',bg:'#f2eadc',ing:[['Хлеб',['хлеб']],['Яйца',['яйц']],['Молоко',['молок']],['Банан',['банан']]],steps:['Взбейте яйцо с молоком и щепоткой сахара.','Обмакните ломтики хлеба в смесь.','Обжарьте на сливочном масле с двух сторон.','Подавайте с бананом или ягодами.']},
    {id:'creamsoup',name:'Сливочный овощной суп',emoji:'🍵',time:30,diff:'Средне',desc:'Нежный суп-пюре из овощей и молока.',bg:'#e8eee5',ing:[['Картофель',['картоф']],['Морковь',['морков']],['Лук',['лук']],['Молоко',['молок']]],steps:['Нарежьте овощи и залейте водой.','Варите до мягкости овощей.','Слейте часть бульона, добавьте молоко.','Измельчите блендером до кремовой текстуры.']},
    {id:'greek',name:'Греческий салат',emoji:'🫒',time:12,diff:'Легко',desc:'Овощи, сыр и простая средиземноморская заправка.',bg:'#e5eee7',ing:[['Помидоры',['помидор','томат']],['Огурцы',['огур']],['Перец',['перец']],['Сыр',['сыр']]],steps:['Крупно нарежьте помидоры и огурцы.','Добавьте перец и сыр кубиками.','Заправьте оливковым маслом.','Добавьте орегано и аккуратно перемешайте.']},
    {id:'bakedchicken',name:'Курица в духовке',emoji:'🍗',time:45,diff:'Средне',desc:'Сочная курица с простыми специями и овощами.',bg:'#eee8dd',ing:[['Куриное филе',['куриц']],['Картофель',['картоф']],['Морковь',['морков']],['Лук',['лук']]],steps:['Разогрейте духовку до 200 °C.','Нарежьте овощи и курицу, смешайте со специями и маслом.','Выложите в форму одним слоем.','Запекайте до полной готовности курицы и мягкости овощей.']},
    {id:'ricepudding',name:'Молочная рисовая каша',emoji:'🥣',time:25,diff:'Легко',desc:'Тёплый сливочный завтрак из риса и молока.',bg:'#f1ecdf',ing:[['Рис',['рис']],['Молоко',['молок']],['Масло',['масло']],['Банан',['банан']]],steps:['Промойте рис и залейте водой.','Когда вода почти впитается, добавьте молоко.','Варите на слабом огне, помешивая, до мягкости.','Добавьте масло и подавайте с бананом.']},
    {id:'wrap',name:'Домашний ролл',emoji:'🌯',time:15,diff:'Легко',desc:'Быстрый ролл с курицей, овощами и соусом.',bg:'#eee9df',ing:[['Куриное филе',['куриц']],['Огурцы',['огур']],['Помидоры',['помидор','томат']],['Сыр',['сыр']]],steps:['Приготовьте курицу до полной готовности и нарежьте.','Нарежьте овощи и натрите сыр.','Выложите начинку на лаваш, добавьте соус.','Плотно сверните и слегка подрумяньте на сухой сковороде.']},
    {id:'applebake',name:'Запечённые яблоки',emoji:'🍎',time:25,diff:'Легко',desc:'Простой тёплый десерт с корицей.',bg:'#f1e8df',ing:[['Яблоки',['яблок']],['Творог',['творог']],['Мёд',['мёд']]],steps:['Разрежьте яблоки пополам и удалите сердцевину.','Наполните творогом и добавьте немного мёда.','Посыпьте корицей.','Запекайте при 180 °C около 15–20 минут до мягкости.']},
    {id:'omelettecheese',name:'Сырный завтрак',emoji:'🧀',time:12,diff:'Легко',desc:'Быстрый горячий завтрак из яиц и сыра.',bg:'#f0eadc',ing:[['Яйца',['яйц']],['Сыр',['сыр']],['Молоко',['молок']],['Зелень',['зелень','салат']]],steps:['Взбейте яйца с молоком.','Вылейте на сковороду на слабом огне.','Добавьте сыр и зелень.','Готовьте под крышкой до схватывания омлета.']}
    ,{id:'borscht',name:'Домашний борщ',emoji:'🍲',time:70,diff:'Средне',desc:'Наваристый свекольный суп с овощами.',bg:'#f0e5df',ing:[['Свёкла',['свекл']],['Капуста',['капуст']],['Картофель',['картоф']],['Морковь',['морков']],['Лук',['лук']],['Мясо',['говядин','свинин']]],steps:['Отварите мясо до мягкости, снимите пену и процедите бульон.','Нарежьте картофель и капусту, отправьте в бульон.','Натрите свёклу и морковь, нарежьте лук. Обжарьте овощи и добавьте немного томатной пасты.','Переложите заправку в кастрюлю и варите до мягкости овощей.','Посолите, добавьте чеснок и дайте настояться. Подавайте со сметаной.']},
    {id:'pilaf',name:'Плов по-домашнему',emoji:'🍛',time:55,diff:'Средне',desc:'Рис с мясом, морковью и ароматными специями.',bg:'#eee8d9',ing:[['Рис',['рис']],['Мясо',['говядин','свинин','куриц']],['Морковь',['морков']],['Лук',['лук']],['Чеснок',['чеснок']]],steps:['Нарежьте мясо кубиками, лук полукольцами, морковь соломкой.','Обжарьте мясо в глубокой посуде до румяной корочки.','Добавьте лук и морковь, готовьте до мягкости.','Всыпьте промытый рис, добавьте специи и залейте горячей водой в соответствии с рецептом риса.','Положите головку чеснока и готовьте под крышкой на слабом огне до впитывания воды.']},
    {id:'syrupasta',name:'Макароны по-флотски',emoji:'🍝',time:25,diff:'Легко',desc:'Сытная классика с мясным фаршем.',bg:'#eee8dc',ing:[['Макароны',['макарон']],['Фарш',['фарш']],['Лук',['лук']]],steps:['Отварите макароны в подсоленной воде и слейте воду.','Мелко нарежьте лук и обжарьте до прозрачности.','Добавьте фарш и готовьте, разбивая комочки, до полной готовности.','Смешайте фарш с макаронами, приправьте и прогрейте пару минут.']},
    {id:'potatochicken',name:'Картошка с курицей на сковороде',emoji:'🍗',time:35,diff:'Легко',desc:'Простой ужин из доступных продуктов.',bg:'#eee9dd',ing:[['Курица',['куриц']],['Картофель',['картоф']],['Лук',['лук']]],steps:['Нарежьте курицу небольшими кусочками, картофель — кубиками.','Обжарьте курицу до изменения цвета и лёгкой корочки.','Добавьте картофель и готовьте под крышкой, периодически помешивая.','Добавьте лук, соль и специи. Доведите курицу и картофель до полной готовности.']},
    {id:'cabbage',name:'Тушёная капуста',emoji:'🥬',time:35,diff:'Легко',desc:'Мягкая капуста с морковью и томатами.',bg:'#e7eee2',ing:[['Капуста',['капуст']],['Морковь',['морков']],['Лук',['лук']],['Помидоры',['томат','помидор']]],steps:['Нашинкуйте капусту, натрите морковь и нарежьте лук.','Обжарьте лук и морковь в глубокой сковороде.','Добавьте капусту и немного воды, перемешайте.','Добавьте томаты, соль и специи. Тушите под крышкой до мягкости.']},
    {id:'meatgravy',name:'Гуляш с подливой',emoji:'🥘',time:65,diff:'Средне',desc:'Мягкое мясо в густом домашнем соусе.',bg:'#eee5dd',ing:[['Говядина',['говядин']],['Лук',['лук']],['Морковь',['морков']],['Мука',['мука']]],steps:['Нарежьте мясо небольшими кусочками и обсушите.','Обжарьте мясо порциями до румяной корочки.','Добавьте лук и морковь, готовьте несколько минут.','Посыпьте мукой, перемешайте и постепенно влейте горячую воду или бульон.','Тушите под крышкой на слабом огне до мягкости мяса.']},
    {id:'pancakes2',name:'Тонкие блины',emoji:'🥞',time:30,diff:'Легко',desc:'Универсальные блины для сладкой и солёной начинки.',bg:'#f2eadc',ing:[['Молоко',['молок']],['Яйца',['яйц']],['Мука',['мука']],['Масло',['масло']]],steps:['Взбейте яйца с молоком, солью и небольшим количеством сахара.','Постепенно всыпьте муку, размешивая до гладкого жидкого теста.','Добавьте немного растительного масла.','Наливайте тонкий слой теста на разогретую сковороду и обжаривайте с двух сторон.']},
    {id:'potatosoup',name:'Куриный суп с картофелем',emoji:'🍜',time:45,diff:'Легко',desc:'Лёгкий суп на каждый день.',bg:'#e8eee5',ing:[['Курица',['куриц']],['Картофель',['картоф']],['Морковь',['морков']],['Лук',['лук']]],steps:['Залейте курицу водой, доведите до кипения и снимите пену.','Варите до готовности курицы, затем достаньте и нарежьте.','Добавьте нарезанный картофель в бульон.','Обжарьте лук с морковью и переложите в кастрюлю.','Верните курицу, проварите до мягкости картофеля и добавьте зелень.']},
    {id:'cheesecake',name:'Запеканка из творога',emoji:'🍰',time:45,diff:'Легко',desc:'Нежная творожная запеканка к завтраку.',bg:'#f0eadf',ing:[['Творог',['творог']],['Яйца',['яйц']],['Молоко',['молок']],['Мука',['мука']]],steps:['Разомните творог и смешайте с яйцами.','Добавьте немного молока, муку и сахар по вкусу.','Переложите массу в смазанную форму.','Выпекайте при 180 °C до золотистой корочки и плотной середины.','Дайте немного остыть перед нарезкой.']},
    {id:'grechka',name:'Гречка с грибами',emoji:'🍄',time:25,diff:'Легко',desc:'Ароматная гречка с обжаренными грибами.',bg:'#e9e9df',ing:[['Гречка',['гречк']],['Грибы',['гриб']],['Лук',['лук']]],steps:['Промойте гречку и отварите до готовности.','Нарежьте грибы и лук.','Обжарьте лук до мягкости, добавьте грибы и готовьте до испарения жидкости.','Смешайте гречку с грибами, добавьте масло и специи.']},
    {id:'vinaigrette',name:'Винегрет',emoji:'🥗',time:35,diff:'Легко',desc:'Овощной салат со свёклой и солёными огурцами.',bg:'#e8eee2',ing:[['Свёкла',['свекл']],['Картофель',['картоф']],['Морковь',['морков']],['Огурцы',['огур']],['Лук',['лук']]],steps:['Отварите свёклу, картофель и морковь до готовности, полностью остудите.','Очистите овощи и нарежьте небольшими кубиками.','Добавьте нарезанные солёные огурцы и лук.','Заправьте растительным маслом, перемешайте и охладите перед подачей.']},
    {id:'fruitdrink',name:'Ягодный морс',emoji:'🫐',time:20,diff:'Легко',desc:'Домашний напиток из ягод.',bg:'#eee8ef',ing:[['Ягоды',['ягод','клубник','малин','черник']],['Вода',['вод']],['Сахар',['сахар']]],steps:['Промойте ягоды и разомните их в миске.','Отожмите сок через сито и уберите его в холодильник.','Залейте жмых водой, доведите до кипения и проварите несколько минут.','Остудите отвар, процедите и смешайте с ягодным соком. Подсластите по вкусу.']}
  ];
  function seed() {
    const now=iso(new Date());
    return [
      {id:id(),name:'Молоко',category:'dairy',quantity:1,unit:'л',storage:'fridge',purchased:now,expiry:addDays(now,2),opened:true},
      {id:id(),name:'Куриное филе',category:'meat',quantity:600,unit:'г',storage:'fridge',purchased:now,expiry:addDays(now,1),opened:false},
      {id:id(),name:'Помидоры',category:'vegetables',quantity:4,unit:'шт.',storage:'fridge',purchased:now,expiry:addDays(now,5),opened:false},
      {id:id(),name:'Яйца',category:'other',quantity:10,unit:'шт.',storage:'fridge',purchased:now,expiry:addDays(now,9),opened:false},
      {id:id(),name:'Сыр',category:'dairy',quantity:250,unit:'г',storage:'fridge',purchased:now,expiry:addDays(now,6),opened:true},
      {id:id(),name:'Огурцы',category:'vegetables',quantity:3,unit:'шт.',storage:'fridge',purchased:now,expiry:addDays(now,3),opened:false}
    ];
  }
  function snapshotHome(s){return {products:s.products||[],shopping:s.shopping||[],used:s.used||[],family:s.family||['Я'],plan:s.plan||[],demo:!!s.demo};}
  function initHomes(){state.homes=Array.isArray(state.homes)&&state.homes.length?state.homes:[{id:'home-main',name:'Мой дом',...snapshotHome(state)}];state.activeHomeId=state.activeHomeId||state.homes[0].id;const h=state.homes.find(x=>x.id===state.activeHomeId)||state.homes[0];state.activeHomeId=h.id;Object.assign(state,snapshotHome(h));}
  function renderHomes(){const box=$('#home-switcher');if(!box)return;const active=state.homes.find(h=>h.id===state.activeHomeId)||state.homes[0];box.innerHTML='<button class="home-switch-button" id="home-switch-button" type="button"><span>⌂</span><span>'+esc(active.name)+'</span><span>⌄</span></button><div class="home-switch-menu hidden" id="home-switch-menu">'+state.homes.map(h=>'<button type="button" data-switch-home="'+esc(h.id)+'" class="'+(h.id===active.id?'selected':'')+'">'+esc(h.name)+(h.id===active.id?' ✓':'')+'</button>').join('')+'<button type="button" id="add-home-button" class="add-home-option">＋ Добавить дом <small>PRO</small></button></div>';}
  function switchHome(id){const old=state.homes.find(h=>h.id===state.activeHomeId);if(old)Object.assign(old,snapshotHome(state));const next=state.homes.find(h=>h.id===id);if(!next)return;state.activeHomeId=id;Object.assign(state,snapshotHome(next));filter='all';query='';save();render();renderHomes();showToast('Открыт холодильник: '+next.name);}
  function addHome(){if(!state.proActive){navigate('pro');showToast('Несколько домов доступны в подписке PRO');return;}const name=prompt('Как назовём новый дом?','Дача');if(!name||!name.trim())return;const h={id:id(),name:name.trim().slice(0,35),products:[],shopping:[],used:[],family:['Я'],plan:[],demo:false};state.homes.push(h);state.activeHomeId=h.id;Object.assign(state,snapshotHome(h));save();render();renderHomes();showToast('Дом «'+h.name+'» создан');}
  function enableDemoPro(){state.proActive=true;save();renderHomes();showToast('Демо-доступ PRO включён на этом устройстве');}
  async function hydrateProductImages(){const pending=state.products.filter(p=>!p.imageUrl&&!p.imageLookupDone);for(const p of pending.slice(0,8)){p.imageLookupDone=true;try{const url='https://world.openfoodfacts.org/cgi/search.pl?search_terms='+encodeURIComponent(p.name)+'&search_simple=1&action=process&json=1&page_size=1&fields=product_name,brands,image_front_url,ingredients_text,nutriments';const res=await fetch(url);if(!res.ok)continue;const d=await res.json(),item=d.products?.find(x=>x.image_front_url||x.image_url);if(item){p.imageUrl=item.image_front_url||item.image_url;p.brand=p.brand||item.brands||'';p.ingredients=p.ingredients||item.ingredients_text||'';p.nutrition=p.nutrition||{energy:item.nutriments?.['energy-kcal_100g'],protein:item.nutriments?.proteins_100g,carbs:item.nutriments?.carbohydrates_100g,fat:item.nutriments?.fat_100g};save();}}catch(e){console.warn('Фото продукта недоступно',e);}}if(pending.length)render();}
  function openProductDetails(pid){const p=state.products.find(x=>x.id===pid);if(!p)return;const n=p.nutrition||{},history=(p.history||[]).slice().reverse();$('#product-detail-title').textContent=p.name;$('#product-detail-content').innerHTML='<div class="detail-product-hero">'+(p.imageUrl?'<img src="'+esc(p.imageUrl)+'" alt="'+esc(p.name)+'">':'<span>'+emoji(p)+'</span>')+'</div><div class="detail-product-grid"><div><small>Бренд</small><strong>'+esc(p.brand||'Не указан')+'</strong></div><div><small>Категория</small><strong>'+esc(categories[p.category]||'Другое')+'</strong></div><div><small>Количество</small><strong>'+esc(p.quantity)+' '+esc(p.unit)+'</strong></div><div><small>Место хранения</small><strong>'+esc(storageNames[p.storage]||'Холодильник')+'</strong></div><div><small>Куплено</small><strong>'+niceDate(p.purchased)+'</strong></div><div><small>Годен до</small><strong>'+niceDate(p.expiry)+'</strong></div></div><h3>Состав</h3><p>'+esc(p.ingredients||'Нет данных от производителя')+'</p><h3>Пищевая ценность на 100 г</h3><div class="nutrition-grid"><span>Ккал <b>'+esc(n.energy??'—')+'</b></span><span>Белки <b>'+esc(n.protein??'—')+' г</b></span><span>Углеводы <b>'+esc(n.carbs??'—')+' г</b></span><span>Жиры <b>'+esc(n.fat??'—')+' г</b></span></div><h3>История</h3><div class="product-history">'+(history.length?history.map(x=>'<div><b>'+esc(x.action)+'</b><small>'+esc(x.at)+' · '+esc(x.note||'')+'</small></div>').join(''):'<p>История появится после изменения продукта.</p>')+'</div><div class="modal-actions"><button class="button button-outline" data-close-modal>Закрыть</button><button class="button button-primary" data-edit-product="'+esc(p.id)+'">Изменить данные</button></div>';openModal('product-detail-modal');}
  function editProductDetails(pid){const p=state.products.find(x=>x.id===pid);if(!p)return;const brand=prompt('Бренд продукта',p.brand||'');if(brand===null)return;const ingredients=prompt('Состав продукта',p.ingredients||'');if(ingredients===null)return;const q=prompt('Количество ('+p.unit+')',String(p.quantity));if(q===null)return;const before=p.quantity;p.brand=brand.trim();p.ingredients=ingredients.trim();p.quantity=Math.max(.1,Number(q)||before);p.history=p.history||[];p.history.push({action:'Изменение карточки',at:new Date().toLocaleString('ru-RU'),note:'Количество: '+before+' → '+p.quantity+' '+p.unit});save();closeModal();render();openProductDetails(pid);}
  function load() {
    try { const raw=localStorage.getItem(KEY); if(raw){const v=JSON.parse(raw);return {products:Array.isArray(v.products)?v.products:[],shopping:Array.isArray(v.shopping)?v.shopping:[],used:Array.isArray(v.used)?v.used:[],family:Array.isArray(v.family)?v.family:['Я'],plan:Array.isArray(v.plan)?v.plan:[],demo:!!v.demo};} }
    catch(e){console.warn('Storage read failed',e);}
    return {products:seed(),shopping:[],used:[],family:['Я'],plan:[],demo:true};
  }
  let state=load(), filter='all', query='', currentRecipe=null, toastTimer; state.used=state.used||[];state.family=state.family||['Я'];state.plan=state.plan||[];initHomes();
  function save(){try{if(state.homes?.length){const h=state.homes.find(x=>x.id===state.activeHomeId);if(h)Object.assign(h,snapshotHome(state));}localStorage.setItem(KEY,JSON.stringify(state));}catch(e){showToast('Не удалось сохранить данные в браузере.');}}
  function productInfo(name){const s=name.toLocaleLowerCase('ru-RU');return catalog.find(x=>x.keys.some(k=>s.includes(k)))||null;}
  function emoji(p){return productInfo(p.name)?.emoji||categoryEmoji[p.category]||'📦';}
  function expiry(p){const n=daysLeft(p.expiry);if(n<0)return {days:n,label:'Просрочен на '+Math.abs(n)+' дн.',cls:'expired'};if(n===0)return {days:n,label:'Сегодня',cls:'danger'};if(n===1)return {days:n,label:'Завтра',cls:'danger'};if(n<=3)return {days:n,label:n+' дн.',cls:'warning'};return {days:n,label:n+' дн.',cls:''};}
  function sorted(list){return [...list].sort((a,b)=>daysLeft(a.expiry)-daysLeft(b.expiry));}
  function productCard(p){const e=expiry(p);return '<article class="product-card product-card-photo" data-product-details="'+esc(p.id)+'"><div class="product-photo">'+(p.imageUrl?'<img src="'+esc(p.imageUrl)+'" alt="'+esc(p.name)+'" loading="lazy">':'<span>'+emoji(p)+'</span>')+'<button class="product-menu" data-delete-product="'+esc(p.id)+'" aria-label="Удалить">···</button></div><div class="product-card-info"><div class="product-name">'+esc(p.name)+'</div><div class="product-quantity">'+esc(p.quantity)+' '+esc(p.unit)+' · '+esc(categories[p.category]||'Другое')+'</div><div class="product-card-bottom"><span class="expiry-badge '+e.cls+'">'+esc(e.label)+'</span><button class="text-button" data-use-product="'+esc(p.id)+'">Использовано ✓</button></div><small class="product-open-hint">Открыть карточку продукта</small></div></article>';}
  function recipeMatches(){
    const available=state.products.filter(p=>daysLeft(p.expiry)>=0).map(p=>p.name.toLocaleLowerCase('ru-RU'));
    return recipes.map(r=>{
      const matches=r.ing.filter(i=>available.some(p=>i[1].some(k=>p.includes(k))));
      const missing=r.ing.filter(i=>!matches.includes(i));
      const urgent=state.products.filter(p=>daysLeft(p.expiry)>=0&&daysLeft(p.expiry)<=3&&r.ing.some(i=>i[1].some(k=>p.name.toLocaleLowerCase('ru-RU').includes(k)))).length;
      return Object.assign({},r,{matches:matches,missing:missing,ratio:matches.length/r.ing.length,score:matches.length/r.ing.length*100+urgent*9});
    }).filter(r=>r.matches.length).sort((a,b)=>b.score-a.score);
  }
  function renderDashboard(){
    const products=sorted(state.products), exp=products.filter(p=>daysLeft(p.expiry)<=3);
    $('#stat-total').textContent=state.products.length;$('#stat-expiring').textContent=exp.length;$('#stat-recipes').textContent=recipeMatches().length;
    $('#nav-product-count').textContent=state.products.length;
    $('#expiring-preview').innerHTML=exp.slice(0,3).map(p=>{const e=expiry(p);return '<article class="expiring-card"><div class="food-emoji">'+emoji(p)+'</div><div class="expiring-meta"><div class="expiring-name">'+esc(p.name)+'</div><div class="expiring-date">'+(e.days<0?'Проверьте продукт':e.days===0?'Годен до сегодня':'Осталось: '+e.label)+'</div></div></article>';}).join('')||'<div class="expiring-card"><div class="food-emoji">🌿</div><div class="expiring-meta"><div class="expiring-name">Всё спокойно</div><div class="expiring-date">Нет продуктов с близким сроком</div></div></div>';
    $('#dashboard-products').innerHTML=products.slice(0,4).map(productCard).join('');
    $('#dashboard-products').classList.toggle('hidden',!products.length);$('#dashboard-empty').classList.toggle('hidden',!!products.length);
    $('#notification-dot').style.display=exp.length?'block':'none';
  }
  function renderFridge(){
    const list=sorted(state.products).filter(p=>(filter==='all'||p.category===filter||p.storage===filter)&&p.name.toLocaleLowerCase('ru-RU').includes(query.toLocaleLowerCase('ru-RU')));
    $('#fridge-products').innerHTML=list.map(productCard).join('');
    $('#fridge-products').classList.toggle('hidden',!list.length);$('#fridge-empty').classList.toggle('hidden',!!list.length);
    $('#inventory-summary').textContent=state.demo?'Демонстрационные продукты · '+state.products.length+' позиций. Удалите примеры и добавьте свои.':state.products.length+' продуктов · '+state.products.filter(p=>daysLeft(p.expiry)<=3).length+' требуют внимания';
    $$('#category-filters .filter-chip').forEach(b=>b.classList.toggle('active',b.dataset.filter===filter));
  }
  function renderRecipes(){
    const list=recipeMatches();$('#recipe-result-count').textContent=list.length?list.length+' идей':'';
    $('#recipe-grid').innerHTML=list.map(r=>'<article class="recipe-card"><div class="recipe-visual" style="background:'+r.bg+'"><span class="match-badge">'+Math.round(r.ratio*100)+'% ингредиентов дома</span><span class="recipe-emoji">'+r.emoji+'</span></div><div class="recipe-card-body"><h3>'+r.name+'</h3><p class="recipe-description">'+r.desc+'</p><div class="recipe-card-meta"><span>◷ '+r.time+' мин</span><span>'+r.diff+'</span><span>✓ '+r.matches.length+'/'+r.ing.length+'</span></div><button class="text-button" data-open-recipe="'+r.id+'">Смотреть рецепт →</button></div></article>').join('');
    $('#recipe-grid').classList.toggle('hidden',!list.length);$('#recipes-empty').classList.toggle('hidden',!!list.length);
  }
  function renderShopping(){
    $('#shopping-items').innerHTML=state.shopping.map(x=>'<div class="shopping-row '+(x.done?'done':'')+'"><input class="shopping-check" type="checkbox" data-toggle-shopping="'+esc(x.id)+'" '+(x.done?'checked':'')+' aria-label="Отметить '+esc(x.name)+'"><span class="shopping-row-name">'+esc(x.name)+'</span><button class="shopping-delete" data-delete-shopping="'+esc(x.id)+'" aria-label="Удалить">×</button></div>').join('');
    $('#shopping-empty').classList.toggle('hidden',!!state.shopping.length);
    const done=state.shopping.filter(x=>x.done).length;
    $('#shopping-progress').textContent=done?done+' из '+state.shopping.length+' куплено':state.shopping.length+' позиций';
    $('#nav-shopping-count').textContent=state.shopping.filter(x=>!x.done).length;
  }
  function render(){renderDashboard();renderFridge();renderRecipes();renderShopping();}
  const titles={dashboard:'Обзор',fridge:'Мой холодильник',recipes:'Рецепты',shopping:'Список покупок',planner:'План питания',pro:'Свежо PRO',chef:'Умный повар',family:'Семейный холодильник',impact:'Меньше отходов',basket:'Умная корзина'};
  function navigate(v){if(!titles[v])return;$$('.view').forEach(x=>x.classList.toggle('active',x.id==='view-'+v));$$('.nav-item').forEach(x=>x.classList.toggle('active',x.dataset.nav===v));$('#page-title').textContent=titles[v];window.scrollTo({top:0,behavior:'smooth'});if(v==='fridge')renderFridge();if(v==='recipes')renderRecipes();}
  function showToast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600);}
  function openModal(id){$('#'+id).classList.remove('hidden');document.body.style.overflow='hidden';}
  function closeModal(){document.querySelectorAll('.modal-backdrop').forEach(x=>x.classList.add('hidden'));document.body.style.overflow='';if(typeof stopScanner==='function')stopScanner();}
  function suggestExpiry(){
    const name=$('#product-name').value.trim(), cat=$('#product-category').value, storage=$('#product-storage').value, purchased=$('#product-purchased').value||iso(new Date());
    let n=productInfo(name)?.days||({dairy:5,meat:2,vegetables:5,other:7}[cat]||5);
    if(storage==='freezer')n=Math.max(n,60);if(storage==='pantry')n=Math.max(n,14);
    $('#product-expiry').value=addDays(purchased,n);
    $('#expiry-hint').textContent='Ориентир: около '+n+' дн. после покупки. Реальный срок зависит от упаковки, температуры и продукта. Сверьтесь с этикеткой.';
  }
  function openAdd(){
    $('#product-form').reset();$('#product-purchased').value=iso(new Date());$('#product-quantity').value=1;suggestExpiry();$('#product-modal-title').textContent='Добавить продукт';openModal('product-modal');setTimeout(()=>$('#product-name').focus(),80);
  }
  function removeProduct(pid,used){
    const p=state.products.find(x=>x.id===pid);if(!p)return;
    if(used){state.used=state.used||[];state.used.push({name:p.name,at:iso(new Date()),quantity:p.quantity,unit:p.unit});}
    state.products=state.products.filter(x=>x.id!==pid);state.demo=false;save();render();showToast(used?'«'+p.name+'» отмечен как использованный':'Продукт удалён');
  }
  function openRecipe(rid){
    const r=recipes.find(x=>x.id===rid);if(!r)return;currentRecipe=rid;
    const enriched=recipeMatches().find(x=>x.id===rid),matches=enriched?.matches||[],missing=r.ing.filter(x=>!matches.includes(x));
    $('#recipe-modal-title').textContent=r.name;
    $('#recipe-modal-content').innerHTML='<div class="recipe-modal-hero" style="background:'+r.bg+'">'+r.emoji+'</div><div class="recipe-modal-meta"><span>◷ '+r.time+' минут</span><span>'+r.diff+'</span><span>✓ '+matches.length+' из '+r.ing.length+' ингредиентов есть</span></div><div class="recipe-modal-content"><p>'+r.desc+'</p><h3>Ингредиенты</h3><ul class="ingredient-list">'+r.ing.map(x=>'<li>'+(matches.includes(x)?'✓':'○')+' '+x[0]+(matches.includes(x)?' — есть дома':' — нужно купить')+'</li>').join('')+'</ul><h3>Приготовление</h3><ol class="steps-list">'+r.steps.map(s=>'<li>'+s+'</li>').join('')+'</ol></div><div class="recipe-modal-actions"><button class="button button-primary" data-add-missing>'+(missing.length?'Добавить недостающее в покупки':'Все ингредиенты есть!')+'</button><button class="button button-outline" data-close-modal>Закрыть</button></div>';
    const b=$('[data-add-missing]');b.disabled=!missing.length;if(!missing.length)b.style.opacity='.65';openModal('recipe-modal');
  }
  function addMissing(){
    const r=recipes.find(x=>x.id===currentRecipe),enriched=recipeMatches().find(x=>x.id===currentRecipe);if(!r)return;
    const missing=r.ing.filter(x=>!(enriched?.matches||[]).includes(x));
    missing.forEach(x=>{if(!state.shopping.some(y=>y.name.toLowerCase()===x[0].toLowerCase()&&!y.done))state.shopping.push({id:id(),name:x[0],done:false});});
    save();renderShopping();closeModal();showToast(missing.length?'Добавлено в список покупок: '+missing.length:'Все ингредиенты уже есть дома');
  }
  function addShopping(name){
    const clean=name.trim();if(!clean)return;
    if(state.shopping.some(x=>x.name.toLocaleLowerCase('ru-RU')===clean.toLocaleLowerCase('ru-RU')&&!x.done)){showToast('Этот продукт уже есть в списке');return;}
    state.shopping.push({id:id(),name:clean,done:false});save();renderShopping();$('#shopping-input').value='';showToast('Добавлено в список покупок');
  }

  let barcodeStream=null, barcodeFrame=null, scannedProduct=null;
  function openProfile(){ $('#profile-products').textContent=state.products.length;$('#profile-shopping').textContent=state.shopping.filter(x=>!x.done).length;$('#profile-recipes').textContent=recipes.length;openModal('profile-modal');}
  function guessCategory(name){return productInfo(name)?.cat||'other';}
  function addImportedProduct(name,source){
    const clean=name.trim().replace(/^[-•*\d.)\s]+/,'').replace(/\s{2,}/g,' ');
    if(clean.length<2||clean.length>65||/^\d+[.,]?\d*\s*(₽|р|руб)/i.test(clean))return false;
    const cat=guessCategory(clean),info=productInfo(clean),now=iso(new Date()),days=info?.days||({dairy:5,meat:2,fish:2,vegetables:5,fruits:5,bakery:4,drinks:7,other:14}[cat]||7);
    state.products.push({id:id(),name:clean,category:cat,quantity:1,unit:'шт.',storage:'fridge',purchased:now,expiry:addDays(now,days),opened:false,source});
    return true;
  }
  async function readReceipt(file){
    const status=$('#receipt-progress'),textarea=$('#receipt-lines');
    if(!file)return;
    if(file.type==='application/pdf'){status.textContent='PDF пока не распознаётся напрямую. Сделайте скриншот чека или загрузите фото.';return;}
    if(!window.Tesseract){status.textContent='Модуль распознавания не загрузился. Проверьте интернет и попробуйте ещё раз.';return;}
    status.textContent='Распознаём чек. Это может занять до минуты…';
    try{
      const result=await Tesseract.recognize(file,'rus+eng',{logger:m=>{if(m.status==='recognizing text')status.textContent='Распознавание: '+Math.round((m.progress||0)*100)+'%';}});
      const lines=result.data.text.split(/\r?\n/).map(x=>x.trim()).filter(x=>x.length>2);
      const ignored=/^(итого|сумма|налич|карта|сдача|скидка|ндс|кассир|чек|спасибо|покупатель|адрес|инн|телефон|дата|время|продажа|оплата|qr|руб|₽)/i;
      const candidates=lines.filter(x=>!ignored.test(x)&&/[а-яёa-z]{3,}/i.test(x)&&!/^\d+[\s.,-]*$/.test(x)).map(x=>x.replace(/\s+\d+[.,]\d{2}\s*₽?$/,'').replace(/\s{2,}/g,' ').trim()).filter(x=>x.length>2);
      textarea.value=[...new Set(candidates)].slice(0,40).join('\n');
      status.textContent='Готово. Найдено строк: '+candidates.length+'. Удалите цены, скидки и лишние строки, затем импортируйте.';
    }catch(err){status.textContent='Не удалось распознать чек. Попробуйте более чёткое фото.';console.error(err);}
  }
  async function lookupBarcode(code,detectedExpiry=null){
    const result=$('#barcode-result'),add=$('#add-barcode-product');
    result.textContent='Ищем продукт в базе…';add.classList.add('hidden');scannedProduct=null;if(detectedExpiry)$('#barcode-expiry').value=detectedExpiry;
    if(!/^\d{8,14}$/.test(code)){result.textContent='Проверьте штрихкод: обычно это 8–14 цифр.';return;}
    try{
      const response=await fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(code)+'.json');
      if(!response.ok)throw new Error('lookup failed');
      const data=await response.json(),p=data.product;
      if(data.status!==1||!p){result.textContent='В базе не найдено. Можно добавить продукт вручную по названию.';return;}
      const name=p.product_name_ru||p.product_name||p.generic_name_ru||p.generic_name||'Продукт по штрихкоду';
      scannedProduct={name,code,brand:p.brands||'',category:p.categories_tags?.[0]||''};
      result.innerHTML='<strong>'+esc(name)+'</strong>'+(p.brands?'<br>'+esc(p.brands):'')+'<br><span class="field-hint">Срок годности база обычно не возвращает. Его нужно указать по упаковке.</span>';
      add.classList.remove('hidden');
    }catch(err){result.textContent='Не получилось связаться с базой продуктов. Проверьте интернет или введите название вручную.';}
  }
  async function stopScanner(){
    if(barcodeFrame)cancelAnimationFrame(barcodeFrame);barcodeFrame=null;
    if(barcodeStream){barcodeStream.getTracks().forEach(t=>t.stop());barcodeStream=null;}
    const video=$('#barcode-video');if(video)video.srcObject=null;
  }
  async function scanFrame(){
    if(!barcodeStream)return;
    const video=$('#barcode-video');
    try{
      const codes=await window.__freshBarcodeDetector.detect(video);
      if(codes.length&&codes[0].rawValue){const raw=String(codes[0].rawValue).trim();let gtin='',expiry=null;const clean=raw.replace(/^\]d2/i,'');const match=clean.match(/(?:^|[^0-9])17(\d{2})(\d{2})(\d{2})/);if(match){const yy=Number(match[1]),mm=Number(match[2]),dd=Number(match[3]);if(mm>=1&&mm<=12&&dd>=1&&dd<=31)expiry='20'+match[1]+'-'+match[2]+'-'+match[3];}const productCode=clean.match(/(?:^|[^0-9])01(\d{14})/);if(productCode)gtin=productCode[1];else if(/^\d{8,14}$/.test(clean))gtin=clean;else{const possible=clean.match(/\b\d{14}\b/);if(possible)gtin=possible[0];}$('#barcode-input').value=gtin||clean;$('#barcode-expiry').value=expiry||'';await stopScanner();if(gtin){lookupBarcode(gtin,expiry);}else{$('#barcode-result').textContent='QR-код распознан, но в нём не удалось выделить GTIN товара. Код маркировки может содержать ссылку и криптографические данные. Проверьте упаковку или введите название вручную.';}return;}
    }catch(e){}
    barcodeFrame=requestAnimationFrame(scanFrame);
  }
  async function startScanner(){
    if(!('BarcodeDetector' in window)){showToast('Сканирование камерой не поддерживается этим браузером. Введите код вручную.');return;}
    try{
      const supported=await BarcodeDetector.getSupportedFormats();const formats=['ean_13','ean_8','upc_a','upc_e','code_128','qr_code','data_matrix'].filter(x=>supported.includes(x));if(!formats.length)throw new Error('No barcode formats');const detector=new BarcodeDetector({formats});
      window.__freshBarcodeDetector=detector;
      barcodeStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
      const video=$('#barcode-video');video.srcObject=barcodeStream;video.classList.remove('hidden');$('#barcode-placeholder').classList.add('hidden');await video.play();scanFrame();
    }catch(e){showToast('Нет доступа к камере. Разрешите камеру или введите код вручную.');await stopScanner();}
  }
  $('#profile-button').addEventListener('click',openProfile);
  $('#profile-data-button').addEventListener('click',()=>{closeModal();$('#storage-info-button').click();});
  $('#receipt-button').addEventListener('click',()=>{ $('#receipt-file').value='';$('#receipt-lines').value='';$('#receipt-progress').textContent='Поддерживаются изображения. Для PDF потребуется скриншот или фото страницы.';openModal('receipt-modal');});
  $('#receipt-file').addEventListener('change',e=>readReceipt(e.target.files[0]));
  $('#import-receipt-button').addEventListener('click',()=>{
    const lines=$('#receipt-lines').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);let count=0;
    lines.forEach(x=>{if(addImportedProduct(x,'receipt'))count++;});
    if(!count){showToast('Не нашли названий продуктов. Проверьте список.');return;}
    state.demo=false;save();render();closeModal();showToast('Добавлено продуктов: '+count);
  });
  $('#barcode-button').addEventListener('click',()=>{scannedProduct=null;$('#barcode-input').value='';$('#barcode-expiry').value='';$('#barcode-result').textContent='После распознавания попробуем найти название в открытой базе Open Food Facts.';$('#add-barcode-product').classList.add('hidden');$('#barcode-video').classList.add('hidden');$('#barcode-placeholder').classList.remove('hidden');openModal('barcode-modal');});
  $('#start-scan-button').addEventListener('click',startScanner);
  $('#stop-scan-button').addEventListener('click',stopScanner);
  $('#lookup-barcode-button').addEventListener('click',()=>lookupBarcode($('#barcode-input').value.trim()));
  $('#add-barcode-product').addEventListener('click',()=>{
    if(!scannedProduct)return;const p=scannedProduct;addImportedProduct(p.name,'barcode');const manualExpiry=$('#barcode-expiry').value;if(manualExpiry&&manualExpiry>=iso(new Date()))state.products[state.products.length-1].expiry=manualExpiry;state.demo=false;save();render();stopScanner();closeModal();showToast('Добавлен продукт: '+p.name+'. Проверьте срок годности.');
  });
  const originalClose=closeModal;

  document.addEventListener('click',e=>{
    const nav=e.target.closest('[data-nav]');if(nav){e.preventDefault();navigate(nav.dataset.nav);return;}
    const detail=e.target.closest('[data-product-details]');if(detail&&!e.target.closest('[data-delete-product]')&&!e.target.closest('[data-use-product]')){openProductDetails(detail.dataset.productDetails);return;}
    const edit=e.target.closest('[data-edit-product]');if(edit){editProductDetails(edit.dataset.editProduct);return;}
    if(e.target.closest('#home-switch-button')){$('#home-switch-menu').classList.toggle('hidden');return;}
    const sw=e.target.closest('[data-switch-home]');if(sw){switchHome(sw.dataset.switchHome);return;}
    if(e.target.closest('#add-home-button')){addHome();return;}
    if(e.target.closest('#enable-demo-pro')){enableDemoPro();return;}
    if(e.target.closest('[data-open-add]')){openAdd();return;}
    if(e.target.closest('[data-close-modal]')){closeModal();return;}
    const r=e.target.closest('[data-open-recipe]');if(r){openRecipe(r.dataset.openRecipe);return;}
    const del=e.target.closest('[data-delete-product]');if(del){const p=state.products.find(x=>x.id===del.dataset.deleteProduct);if(p&&confirm('Удалить «'+p.name+'» из холодильника?'))removeProduct(p.id,false);return;}
    const used=e.target.closest('[data-use-product]');if(used){removeProduct(used.dataset.useProduct,true);return;}
    const sd=e.target.closest('[data-delete-shopping]');if(sd){state.shopping=state.shopping.filter(x=>x.id!==sd.dataset.deleteShopping);save();renderShopping();return;}
    if(e.target.closest('[data-add-missing]')){addMissing();return;}
    const f=e.target.closest('[data-filter]');if(f){filter=f.dataset.filter;renderFridge();}
  });
  $('#quick-add-button').addEventListener('click',openAdd);
  $('#product-name').addEventListener('input',suggestExpiry);
  ['product-category','product-storage','product-purchased'].forEach(x=>$('#'+x).addEventListener('change',suggestExpiry));
  $('#product-form').addEventListener('submit',e=>{
    e.preventDefault();const name=$('#product-name').value.trim();if(!name)return;
    const info=productInfo(name),p={id:id(),name,category:info?.cat||$('#product-category').value,quantity:Number($('#product-quantity').value),unit:$('#product-unit').value,storage:$('#product-storage').value,purchased:$('#product-purchased').value,expiry:$('#product-expiry').value,opened:$('#product-opened').checked,brand:'',ingredients:'',nutrition:{},history:[{action:'Добавлен',at:new Date().toLocaleString('ru-RU'),note:'Количество: '+$('#product-quantity').value+' '+$('#product-unit').value}]};
    if(!p.purchased||!p.expiry||p.expiry<p.purchased){showToast('Проверьте даты покупки и срока годности');return;}
    state.products.push(p);state.demo=false;save();closeModal();render();hydrateProductImages();showToast('«'+name+'» добавлен в холодильник');
  });
  $('#shopping-form').addEventListener('submit',e=>{e.preventDefault();addShopping($('#shopping-input').value);});
  $('#shopping-items').addEventListener('change',e=>{const c=e.target.closest('[data-toggle-shopping]');if(!c)return;const item=state.shopping.find(x=>x.id===c.dataset.toggleShopping);if(item)item.done=c.checked;save();renderShopping();});
  $('#clear-done-button').addEventListener('click',()=>{const n=state.shopping.length;state.shopping=state.shopping.filter(x=>!x.done);save();renderShopping();showToast(n===state.shopping.length?'Нет отмеченных покупок':'Купленные продукты убраны');});
  $('#product-search').addEventListener('input',e=>{query=e.target.value;renderFridge();});
  $('#hero-recipe-button').addEventListener('click',()=>{navigate('recipes');const r=recipeMatches()[0];if(r)openRecipe(r.id);else showToast('Добавьте продукты, чтобы подобрать рецепт');});
  $('#notification-button').addEventListener('click',()=>{const n=state.products.filter(p=>daysLeft(p.expiry)<=3).length;if(!n)showToast('Срочных продуктов пока нет');else{navigate('fridge');showToast('Внимание: '+n+' продукт(а) требуют внимания');}});
  $('#subscribe-button').addEventListener('click',()=>showToast('Оплата появится после подключения сервера. Демо-доступ можно включить ниже.'));
  $('#enable-demo-pro')?.addEventListener('click',enableDemoPro);
  $('#yearly-button').addEventListener('click',()=>showToast('Годовой тариф будет доступен после запуска оплаты'));
  $('#storage-info-button').addEventListener('click',()=>alert('Сейчас данные сохраняются только в локальном хранилище этого браузера на этом устройстве. Они не синхронизируются с другими устройствами и не отправляются на сервер. Не очищайте данные сайта, если хотите сохранить список. Для аккаунтов, общей базы и оплаты потребуется серверная часть.'));
  $('#today-date').textContent=new Intl.DateTimeFormat('ru-RU',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
  $('#footer-year').textContent=new Date().getFullYear();
  document.querySelectorAll('.modal-backdrop').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)closeModal();}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
  
  function renderFamily(){const box=$('#family-members');if(!box)return;box.innerHTML=(state.family||[]).map((n,i)=>'<div class="family-member"><span class="member-avatar">'+esc(n.slice(0,1).toUpperCase())+'</span><strong>'+esc(n)+'</strong><span>'+(i===0?'Владелец':'Участник')+'</span></div>').join('');}
  function renderImpact(){const used=(state.used||[]).length,waste=state.products.filter(p=>daysLeft(p.expiry)<0).length,total=used+waste;$('#impact-used').textContent=used;$('#impact-waste').textContent=waste;$('#impact-rate').textContent=total?Math.round(used/total*100)+'%':'0%';}
  function renderBasket(){const seen=new Set(state.products.filter(p=>daysLeft(p.expiry)>=0).map(p=>p.name.toLowerCase()));const picks=recipeMatches().slice(0,5);const map=new Map();picks.forEach(r=>r.missing.forEach(i=>{const key=i[0].toLowerCase();if(!seen.has(key))map.set(key,{name:i[0],count:(map.get(key)?.count||0)+1});}));const rows=[...map.values()].sort((a,b)=>b.count-a.count);$('#basket-suggestions').innerHTML=rows.length?rows.map(x=>'<div class="basket-row"><div><strong>'+esc(x.name)+'</strong><small>Нужно для '+x.count+' подходящих рецептов</small></div><button class="button button-outline button-small" data-basket-add="'+esc(x.name)+'">В покупки</button></div>').join(''):'<div class="tool-panel">Пока нечего докупать: подходящие рецепты не требуют дополнительных ингредиентов.</div>';}
  function renderPlan(){const box=$('#weekly-plan');if(!box)return;box.innerHTML=(state.plan||[]).length?state.plan.map((p,i)=>'<article class="plan-day"><strong>День '+(i+1)+'</strong><span>'+esc(p.name)+'</span><small>'+p.time+' минут · '+esc(p.diff)+'</small></article>').join(''):'<p class="muted">Нажмите «Составить меню», чтобы получить план на неделю.</p>';}
  function makePlan(){const ranked=recipeMatches();const pool=ranked.length?ranked:recipes;state.plan=Array.from({length:7},(_,i)=>pool[i%pool.length]);save();renderPlan();showToast('Меню на 7 дней составлено');}
  function planMissing(){const names=new Set(state.products.filter(p=>daysLeft(p.expiry)>=0).map(p=>p.name.toLowerCase()));let n=0;(state.plan||[]).forEach(r=>r.ing.filter(i=>!names.has(i[0].toLowerCase())).forEach(i=>{if(!state.shopping.some(x=>!x.done&&x.name.toLowerCase()===i[0].toLowerCase())){state.shopping.push({id:id(),name:i[0],done:false});n++;}}));save();renderShopping();showToast(n?'Добавлено в покупки: '+n:'План не требует дополнительных покупок');}
  function findChefIdeas(){const q=$('#chef-query').value.trim().toLowerCase();const terms=q.split(/[\\s,.;:!?]+/).filter(x=>x.length>2);const ranked=recipeMatches().map(r=>{const text=(r.name+' '+r.desc+' '+r.ing.map(x=>x[0]).join(' ')).toLowerCase();const preference=terms.reduce((n,t)=>n+(text.includes(t)?12:0),0);return {...r,chefScore:r.score+preference};}).sort((a,b)=>b.chefScore-a.chefScore);const result=ranked.slice(0,8);$('#chef-results').innerHTML=result.length?result.map(r=>'<article class="recipe-card"><div class="recipe-visual" style="background:'+r.bg+'"><span class="recipe-emoji">'+r.emoji+'</span><span class="match-badge">'+r.matches.length+'/'+r.ing.length+' ингредиентов дома</span></div><div class="recipe-card-body"><h3>'+esc(r.name)+'</h3><p class="recipe-description">'+esc(r.desc)+'</p><button class="text-button" data-open-recipe="'+r.id+'">Открыть рецепт →</button></div></article>').join(''):'<div class="tool-panel">Пока мало продуктов для подбора. Добавьте запасы или откройте общую книгу рецептов.</div>';}
  async function enableNotifications(){if(!('Notification' in window)){showToast('Этот браузер не поддерживает уведомления');return;}const permission=await Notification.requestPermission();if(permission==='granted'){showToast('Напоминания включены');checkExpiryNotifications();}else showToast('Разрешение на уведомления не получено');}
  function checkExpiryNotifications(){if(!('Notification' in window)||Notification.permission!=='granted')return;const today=iso(new Date());if(localStorage.getItem('svezho.lastExpiryNotice')===today)return;const due=state.products.filter(p=>daysLeft(p.expiry)>=0&&daysLeft(p.expiry)<=2);if(due.length){new Notification('Свежо: проверьте продукты',{body:due.slice(0,4).map(p=>p.name).join(', ')+(due.length>4?' и ещё '+(due.length-4):'')});localStorage.setItem('svezho.lastExpiryNotice',today);}}
  
  $('#family-form').addEventListener('submit',e=>{e.preventDefault();const name=$('#family-member-name').value.trim();if(!name)return;state.family=state.family||[];if(state.family.some(x=>x.toLowerCase()===name.toLowerCase())){showToast('Этот участник уже добавлен');return;}state.family.push(name);save();$('#family-member-name').value='';renderFamily();});
  $('#generate-plan').addEventListener('click',makePlan);
  $('#plan-to-shopping').addEventListener('click',planMissing);
  $('#basket-refresh').addEventListener('click',renderBasket);
  $('#enable-notifications').addEventListener('click',enableNotifications);
  $('#basket-suggestions').addEventListener('click',e=>{const b=e.target.closest('[data-basket-add]');if(b)addShopping(b.dataset.basketAdd);});
  document.addEventListener('click',e=>{const n=e.target.closest('[data-nav]');if(n){const v=n.dataset.nav;if(v==='family')renderFamily();if(v==='impact')renderImpact();if(v==='basket')renderBasket();if(v==='planner')renderPlan();}});

  render();renderFamily();renderImpact();renderBasket();renderPlan();checkExpiryNotifications();hydrateProductImages();save();
})();