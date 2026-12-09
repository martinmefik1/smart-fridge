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
  const categories = {dairy:'Молочное',meat:'Мясо и рыба',vegetables:'Овощи и фрукты',other:'Другое'};
  const storageNames = {fridge:'Холодильник',freezer:'Морозилка',pantry:'Шкаф'};
  const categoryEmoji = {dairy:'🥛',meat:'🍗',vegetables:'🥬',other:'🫙'};
  const catalog = [
    {keys:['молоко','кефир','ряженка'],cat:'dairy',emoji:'🥛',days:5},
    {keys:['йогурт','творог','сметана'],cat:'dairy',emoji:'🥣',days:5},
    {keys:['сыр'],cat:'dairy',emoji:'🧀',days:14},{keys:['масло'],cat:'dairy',emoji:'🧈',days:20},
    {keys:['яйц'],cat:'other',emoji:'🥚',days:20},{keys:['куриц','индейк'],cat:'meat',emoji:'🍗',days:2},
    {keys:['говядин','свинин','мясо'],cat:'meat',emoji:'🥩',days:2},{keys:['фарш'],cat:'meat',emoji:'🥩',days:1},
    {keys:['рыб','лосос','форел'],cat:'meat',emoji:'🐟',days:2},{keys:['помидор','томат'],cat:'vegetables',emoji:'🍅',days:5},
    {keys:['огур'],cat:'vegetables',emoji:'🥒',days:5},{keys:['яблок'],cat:'vegetables',emoji:'🍎',days:14},
    {keys:['банан'],cat:'vegetables',emoji:'🍌',days:5},{keys:['морков'],cat:'vegetables',emoji:'🥕',days:14},
    {keys:['картоф'],cat:'vegetables',emoji:'🥔',days:21},{keys:['лук'],cat:'vegetables',emoji:'🧅',days:14},
    {keys:['перец'],cat:'vegetables',emoji:'🫑',days:6},{keys:['салат','зелень','шпинат'],cat:'vegetables',emoji:'🥬',days:4},
    {keys:['хлеб'],cat:'other',emoji:'🍞',days:4},{keys:['сок'],cat:'other',emoji:'🧃',days:6},
    {keys:['макарон','рис','гречк'],cat:'other',emoji:'🍚',days:180}
  ];
  const recipes = [
    {id:'omelette',name:'Омлет с овощами',emoji:'🍳',time:15,diff:'Легко',desc:'Нежный омлет с помидорами, сыром и зеленью.',bg:'#f1eadb',ing:[['Яйца',['яйц']],['Молоко',['молок']],['Помидоры',['помидор','томат']],['Сыр',['сыр']],['Зелень',['зелень','салат','шпинат']]],steps:['Взбейте яйца с небольшим количеством молока, добавьте соль и перец.','Нарежьте помидоры и слегка обжарьте их на сковороде.','Влейте яичную смесь, добавьте сыр и готовьте под крышкой на слабом огне.','Посыпьте зеленью и подавайте горячим.']},
    {id:'chicken',name:'Курица с рисом',emoji:'🍗',time:30,diff:'Средне',desc:'Сытный домашний ужин без сложных ингредиентов.',bg:'#eee9df',ing:[['Куриное филе',['куриц']],['Рис',['рис']],['Лук',['лук']],['Морковь',['морков']]],steps:['Нарежьте курицу небольшими кусочками.','Обжарьте лук и морковь, добавьте курицу и готовьте до изменения цвета.','Добавьте промытый рис и воду согласно упаковке.','Тушите под крышкой до готовности риса и курицы.']},
    {id:'salad',name:'Свежий салат',emoji:'🥗',time:10,diff:'Легко',desc:'Хрустящие овощи и простая заправка на каждый день.',bg:'#e7eee2',ing:[['Огурцы',['огур']],['Помидоры',['помидор','томат']],['Зелень',['зелень','салат']],['Сыр',['сыр']]],steps:['Вымойте и обсушите овощи.','Нарежьте огурцы и помидоры, измельчите зелень.','Добавьте сыр, оливковое масло, соль и перец.','Аккуратно перемешайте и сразу подавайте.']},
    {id:'pasta',name:'Паста в сливочном соусе',emoji:'🍝',time:20,diff:'Легко',desc:'Быстрая паста с нежным сырным соусом.',bg:'#f1eadc',ing:[['Макароны',['макарон']],['Сыр',['сыр']],['Молоко',['молок']],['Сливочное масло',['масло']]],steps:['Отварите макароны до состояния al dente.','Растопите немного сливочного масла, добавьте молоко.','Вмешайте тёртый сыр до однородного соуса.','Соедините пасту с соусом, добавьте перец по вкусу.']},
    {id:'fish',name:'Рыба с овощами',emoji:'🐟',time:25,diff:'Средне',desc:'Лёгкое блюдо с запечёнными овощами.',bg:'#e8eee8',ing:[['Рыба',['рыб','лосос','форел']],['Картофель',['картоф']],['Помидоры',['помидор','томат']],['Лук',['лук']]],steps:['Разогрейте духовку до 190 °C.','Нарежьте овощи, добавьте масло и специи.','Выложите рыбу поверх овощей и приправьте.','Запекайте до полной готовности рыбы и овощей.']},
    {id:'pancakes',name:'Домашние сырники',emoji:'🥞',time:20,diff:'Средне',desc:'Золотистые сырники на завтрак или десерт.',bg:'#f0e9dc',ing:[['Творог',['творог']],['Яйца',['яйц']],['Мука',['мука']],['Сметана',['сметан']]],steps:['Разомните творог, смешайте с яйцом и мукой.','Сформируйте небольшие сырники и слегка обваляйте в муке.','Обжарьте на умеренном огне с двух сторон до золотистой корочки.','Подавайте со сметаной.']},
    {id:'sandwich',name:'Горячие бутерброды',emoji:'🥪',time:12,diff:'Легко',desc:'Хрустящий хлеб с расплавленным сыром и томатами.',bg:'#eee9dd',ing:[['Хлеб',['хлеб']],['Сыр',['сыр']],['Помидоры',['помидор','томат']]],steps:['Нарежьте хлеб и помидоры.','Выложите на хлеб томаты и ломтики сыра.','Запекайте в духовке или готовьте на сковороде под крышкой.','Подавайте, когда сыр расплавится.']},
    {id:'smoothie',name:'Банановый смузи',emoji:'🍌',time:5,diff:'Легко',desc:'Быстрый напиток из банана и молока.',bg:'#f1eddc',ing:[['Банан',['банан']],['Молоко',['молок']],['Йогурт',['йогурт']]],steps:['Очистите банан и нарежьте кусочками.','Добавьте молоко и йогурт в блендер.','Взбейте до однородной консистенции.','Подавайте сразу после приготовления.']}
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
  function load() {
    try { const raw=localStorage.getItem(KEY); if(raw){const v=JSON.parse(raw);return {products:Array.isArray(v.products)?v.products:[],shopping:Array.isArray(v.shopping)?v.shopping:[],demo:!!v.demo};} }
    catch(e){console.warn('Storage read failed',e);}
    return {products:seed(),shopping:[],demo:true};
  }
  let state=load(), filter='all', query='', currentRecipe=null, toastTimer;
  function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){showToast('Не удалось сохранить данные в браузере.');}}
  function productInfo(name){const s=name.toLocaleLowerCase('ru-RU');return catalog.find(x=>x.keys.some(k=>s.includes(k)))||null;}
  function emoji(p){return productInfo(p.name)?.emoji||categoryEmoji[p.category]||'📦';}
  function expiry(p){const n=daysLeft(p.expiry);if(n<0)return {days:n,label:'Просрочен на '+Math.abs(n)+' дн.',cls:'expired'};if(n===0)return {days:n,label:'Сегодня',cls:'danger'};if(n===1)return {days:n,label:'Завтра',cls:'danger'};if(n<=3)return {days:n,label:n+' дн.',cls:'warning'};return {days:n,label:n+' дн.',cls:''};}
  function sorted(list){return [...list].sort((a,b)=>daysLeft(a.expiry)-daysLeft(b.expiry));}
  function productCard(p){
    const e=expiry(p);
    return '<article class="product-card"><div class="product-card-top"><div class="product-emoji">'+emoji(p)+'</div><button class="product-menu" data-delete-product="'+esc(p.id)+'" aria-label="Удалить" title="Удалить">···</button></div><div class="product-name" title="'+esc(p.name)+'">'+esc(p.name)+'</div><div class="product-quantity">'+esc(p.quantity)+' '+esc(p.unit)+' · '+esc(categories[p.category]||'Другое')+'</div><div class="product-card-bottom"><span class="expiry-badge '+e.cls+'">'+esc(e.label)+'</span><button class="text-button" data-use-product="'+esc(p.id)+'">Использовано ✓</button></div></article>';
  }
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
    const list=sorted(state.products).filter(p=>(filter==='all'||p.category===filter)&&p.name.toLocaleLowerCase('ru-RU').includes(query.toLocaleLowerCase('ru-RU')));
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
  const titles={dashboard:'Обзор',fridge:'Мой холодильник',recipes:'Рецепты',shopping:'Список покупок',planner:'План питания',pro:'Свежо PRO'};
  function navigate(v){if(!titles[v])return;$$('.view').forEach(x=>x.classList.toggle('active',x.id==='view-'+v));$$('.nav-item').forEach(x=>x.classList.toggle('active',x.dataset.nav===v));$('#page-title').textContent=titles[v];window.scrollTo({top:0,behavior:'smooth'});if(v==='fridge')renderFridge();if(v==='recipes')renderRecipes();}
  function showToast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600);}
  function openModal(id){$('#'+id).classList.remove('hidden');document.body.style.overflow='hidden';}
  function closeModal(){$$('.modal-backdrop').forEach(x=>x.classList.add('hidden'));document.body.style.overflow='';}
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
  document.addEventListener('click',e=>{
    const nav=e.target.closest('[data-nav]');if(nav){e.preventDefault();navigate(nav.dataset.nav);return;}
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
    const info=productInfo(name),p={id:id(),name,category:info?.cat||$('#product-category').value,quantity:Number($('#product-quantity').value),unit:$('#product-unit').value,storage:$('#product-storage').value,purchased:$('#product-purchased').value,expiry:$('#product-expiry').value,opened:$('#product-opened').checked};
    if(!p.purchased||!p.expiry||p.expiry<p.purchased){showToast('Проверьте даты покупки и срока годности');return;}
    state.products.push(p);state.demo=false;save();closeModal();render();showToast('«'+name+'» добавлен в холодильник');
  });
  $('#shopping-form').addEventListener('submit',e=>{e.preventDefault();addShopping($('#shopping-input').value);});
  $('#shopping-items').addEventListener('change',e=>{const c=e.target.closest('[data-toggle-shopping]');if(!c)return;const item=state.shopping.find(x=>x.id===c.dataset.toggleShopping);if(item)item.done=c.checked;save();renderShopping();});
  $('#clear-done-button').addEventListener('click',()=>{const n=state.shopping.length;state.shopping=state.shopping.filter(x=>!x.done);save();renderShopping();showToast(n===state.shopping.length?'Нет отмеченных покупок':'Купленные продукты убраны');});
  $('#product-search').addEventListener('input',e=>{query=e.target.value;renderFridge();});
  $('#hero-recipe-button').addEventListener('click',()=>{navigate('recipes');const r=recipeMatches()[0];if(r)openRecipe(r.id);else showToast('Добавьте продукты, чтобы подобрать рецепт');});
  $('#notification-button').addEventListener('click',()=>{const n=state.products.filter(p=>daysLeft(p.expiry)<=3).length;if(!n)showToast('Срочных продуктов пока нет');else{navigate('fridge');showToast('Внимание: '+n+' продукт(а) требуют внимания');}});
  $('#subscribe-button').addEventListener('click',()=>showToast('Подписка появится после подключения сервера и оплаты'));
  $('#yearly-button').addEventListener('click',()=>showToast('Годовой тариф будет доступен после запуска оплаты'));
  $('#storage-info-button').addEventListener('click',()=>alert('Сейчас данные сохраняются только в локальном хранилище этого браузера на этом устройстве. Они не синхронизируются с другими устройствами и не отправляются на сервер. Не очищайте данные сайта, если хотите сохранить список. Для аккаунтов, общей базы и оплаты потребуется серверная часть.'));
  $('#today-date').textContent=new Intl.DateTimeFormat('ru-RU',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
  $('#footer-year').textContent=new Date().getFullYear();
  $$('.modal-backdrop').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)closeModal();}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
  render();save();
})();