(() => {
  'use strict';
  const API='https://www.themealdb.com/api/json/v1/1';
  const $=s=>document.querySelector(s);
  const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let meals=[];

  const titleRu={"Arrabiata":"Паста арраббиата","Chicken Handi":"Курица в сливочном соусе","Chicken Tikka Masala":"Курица тикка масала","Beef and Mustard Pie":"Пирог с говядиной","Chickpea Fajitas":"Фахитас с нутом","Apple & Blackberry Crumble":"Яблочно-ежевичный крамбл","Banana Pancakes":"Банановые оладьи","Beef stroganoff":"Бефстроганов","Fish pie":"Рыбный пирог","French Onion Soup":"Французский луковый суп","Lasagne":"Домашняя лазанья","Mushroom soup":"Грибной суп","Potato Salad":"Картофельный салат","Spaghetti Bolognese":"Спагетти болоньезе","Tomato & Basil Soup":"Томатный суп с базиликом","Classic Tiramisu":"Классический тирамису","Creamy Tomato Soup":"Сливочный томатный суп","Salmon Avocado Salad":"Салат с лососем и авокадо"};
  const wordRu={"chicken":"курица","beef":"говядина","pork":"свинина","fish":"рыба","salmon":"лосось","tuna":"тунец","shrimp":"креветки","egg":"яйцо","eggs":"яйца","milk":"молоко","cream":"сливки","cheese":"сыр","butter":"сливочное масло","yogurt":"йогурт","rice":"рис","pasta":"макароны","spaghetti":"спагетти","potato":"картофель","potatoes":"картофель","tomato":"помидор","tomatoes":"помидоры","onion":"лук","garlic":"чеснок","carrot":"морковь","pepper":"перец","salt":"соль","olive oil":"оливковое масло","flour":"мука","sugar":"сахар","lemon":"лимон","parsley":"петрушка","basil":"базилик","mushroom":"грибы","mushrooms":"грибы","bread":"хлеб","cucumber":"огурец","spinach":"шпинат","broccoli":"брокколи","beans":"фасоль","apple":"яблоко","banana":"банан","water":"вода","stock":"бульон","vegetable":"овощи","cabbage":"капуста","sour cream":"сметана"};
  function translateWords(value){let s=String(value||"");Object.keys(wordRu).sort((a,b)=>b.length-a.length).forEach(k=>{s=s.replace(new RegExp("\\b"+k+"\\b","gi"),wordRu[k]);});return s;}
  async function translateText(value){
    const source=String(value||"").trim();if(!source)return "";const phrases={"макароны по флотски":"pasta with minced meat","макароны по-флотски":"pasta with minced meat","макароны с фаршем":"pasta with minced meat","курица с картошкой":"chicken with potatoes","картошка с мясом":"potatoes with meat","гречка с курицей":"buckwheat with chicken","рыбные котлеты":"fish cakes","щи":"cabbage soup","борщ":"borscht","сырники":"cottage cheese pancakes","драники":"potato pancakes","плов":"rice pilaf","бефстроганов":"beef stroganoff","жаркое":"meat stew"};const normalized=source.toLocaleLowerCase("ru-RU").replace(/[ё]/g,"е");if(phrases[normalized])return phrases[normalized];const key="svezho.translation."+source.slice(0,120);
    try{const cached=localStorage.getItem(key);if(cached)return cached;}catch(e){}
    try{const chunks=source.match(/[\\s\\S]{1,430}/g)||[source],out=[];for(const chunk of chunks){const response=await fetch("https://api.mymemory.translated.net/get?q="+encodeURIComponent(chunk)+"&langpair=en|ru");if(!response.ok)throw new Error("translation");const data=await response.json();out.push(data.responseData?.translatedText||chunk);}const translated=out.join("");try{localStorage.setItem(key,translated);}catch(e){}return translated;}catch(e){return translateWords(source);}
  }

  function normalize(m){
    const ingredients=[];
    for(let i=1;i<=20;i++){const name=(m['strIngredient'+i]||'').trim(),measure=(m['strMeasure'+i]||'').trim();if(name)ingredients.push({name,measure});}
    return {id:String(m.idMeal),name:titleRu[m.strMeal]||m.strMeal||'Блюдо',image:m.strMealThumb||'',category:m.strCategory||'',area:m.strArea||'',instructions:m.strInstructions||'',ingredients};
  }
  function card(m){
    return '<article class="recipe-card online-recipe-card"><div class="recipe-visual image-visual"><img src="'+esc(m.image)+'" alt="'+esc(m.name)+'" loading="lazy"><span class="match-badge">Онлайн-рецепт</span></div><div class="recipe-card-body"><h3>'+esc(m.name)+'</h3><p class="recipe-description">'+esc([m.category,m.area].filter(Boolean).join(' · '))+'</p><button class="text-button" data-online-meal="'+esc(m.id)+'">Открыть рецепт →</button></div></article>';
  }
  async function request(url){
    const response=await fetch(url);if(!response.ok)throw new Error('API request failed');
    const data=await response.json();return data.meals||[];
  }
  function renderOnline(target){
    const box=$(target);if(!box)return;
    const old=box.querySelectorAll('.online-recipe-card');old.forEach(x=>x.remove());
    box.insertAdjacentHTML('afterbegin',meals.map(card).join(''));
  }
  async function search(term,random,target){
    const box=$(target);if(!box)return;
    box.querySelectorAll('.online-recipe-card,.online-loading,.online-empty,.online-error').forEach(x=>x.remove());
    const old=box.querySelector('.online-search-status');if(old)old.remove();
    const status=document.createElement('p');status.className='online-search-status online-loading';status.textContent='Ищем блюда…';box.prepend(status);
    try{
      let raw=[];
      if(random){const data=await Promise.all(Array.from({length:8},()=>request(API+'/random.php')));raw=data.flat();}
      else if(term){
        const english=await translateText(term);
        raw=await request(API+'/search.php?s='+encodeURIComponent(english));
        if(!raw.length){const words=english.toLowerCase().split(/[^a-z]+/).filter(x=>x.length>3);for(const word of words.slice(0,3)){const found=await request(API+'/search.php?s='+encodeURIComponent(word));raw.push(...found);}}
        if(!raw.length){const ingredients=english.toLowerCase().match(/chicken|beef|pork|fish|potato|pasta|rice|egg|cheese|tomato|mushroom|onion|carrot|salmon|shrimp/g)||[];for(const ing of [...new Set(ingredients)]){raw.push(...await request(API+'/filter.php?i='+encodeURIComponent(ing)));}}
      } else raw=await request(API+'/search.php?f=c');
      const unique=raw.filter((m,i,all)=>m&&m.idMeal&&all.findIndex(x=>x.idMeal===m.idMeal)===i).slice(0,24);
      meals=await Promise.all(unique.map(async m=>{const item=normalize(m);if(!titleRu[m.strMeal])item.name=await translateText(item.name);return item;}));
      status.remove();renderOnline(target);
      if(!meals.length){const empty=document.createElement('p');empty.className='muted online-empty';empty.textContent='В онлайн-каталоге ничего не найдено. Попробуйте короткое название или выберите популярные блюда.';box.prepend(empty);}
    }catch(err){status.remove();const error=document.createElement('p');error.className='muted online-error';error.textContent='Каталог временно не ответил. Проверьте соединение и повторите поиск.';box.prepend(error);}
  }
  async function detail(id){
    const backdrop=$('#recipe-modal'),title=$('#recipe-modal-title'),body=$('#recipe-modal-content');
    if(!backdrop||!title||!body)return;
    title.textContent='Загружаем рецепт…';body.innerHTML='<p>Получаем ингредиенты и способ приготовления.</p>';backdrop.classList.remove('hidden');document.body.style.overflow='hidden';
    try{
      const data=await request(API+'/lookup.php?i='+encodeURIComponent(id));if(!data[0])throw new Error('No recipe');
      const m=normalize(data[0]);if(!titleRu[data[0].strMeal])m.name=await translateText(m.name);title.textContent=m.name;body.innerHTML='<p class="online-loading">Переводим рецепт на русский…</p>';const translated=await translateText(m.instructions);const translatedIngredients=m.ingredients.map(x=>({name:translateWords(x.name),measure:translateWords(x.measure)}));
      body.innerHTML='<img class="recipe-detail-image" src="'+esc(m.image)+'" alt="'+esc(m.name)+'"><div class="recipe-modal-meta"><span>'+esc(translateWords(m.category))+'</span><span>'+esc(translateWords(m.area))+'</span><span>Источник: TheMealDB</span></div><div class="recipe-modal-content"><h3>Ингредиенты</h3><ul class="ingredient-list">'+translatedIngredients.map(x=>'<li>'+esc(x.name)+(x.measure?' — '+esc(x.measure):'')+'</li>').join('')+'</ul><h3>Приготовление</h3><div class="online-instructions">'+esc(translated)+'</div><p class="field-hint">Перевод автоматический, поэтому проверьте меры и формулировки. Источник: TheMealDB.</p></div><div class="recipe-modal-actions"><button class="button button-outline" data-close-modal>Закрыть</button></div>';
    }catch(e){body.innerHTML='<p>Не удалось загрузить рецепт. Попробуйте ещё раз.</p>';}
  }
  function toast(msg){const el=$('#toast');if(el){el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600);}}
  function getState(){try{return JSON.parse(localStorage.getItem('svezho.smartFridge.v1'))||{};}catch(e){return {};}}
  function saveState(s){localStorage.setItem('svezho.smartFridge.v1',JSON.stringify(s));}
  function inventoryNames(){return (getState().products||[]).map(p=>p.name).filter(Boolean);}
  function renderPlan(days){
    const box=$('#weekly-plan');if(!box)return;
    box.innerHTML=days.map((day,i)=>'<article class="plan-day"><strong>День '+(i+1)+'</strong>'+['Завтрак','Обед','Ужин'].map(slot=>{const m=day[slot];return '<div class="plan-meal"><small>'+slot+'</small><button class="plan-meal-link" data-online-meal="'+esc(m.id)+'">'+esc(m.name)+'</button></div>';}).join('')+'</article>').join('');
  }
  async function makePlan(){
    const button=$('#generate-plan');if(button){button.disabled=true;button.textContent='Собираем меню…';}
    try{
      let pool=meals;
      if(pool.length<7){const raw=await Promise.all(Array.from({length:8},()=>request(API+'/random.php')));pool=raw.flat().filter((m,i,a)=>a.findIndex(x=>x.idMeal===m.idMeal)===i).map(normalize);meals=pool;}
      if(pool.length<3)throw new Error('Not enough recipes');
      const goal=$('#plan-goal')?.value||'balanced';
      const focus={protein:['chicken','beef','fish','seafood','egg','pork'],carbs:['pasta','rice','potato','bread','noodle'],lowcarb:['salad','seafood','fish','chicken','vegetable'],lean:['salad','seafood','fish','chicken','vegetable'],gain:['beef','pasta','rice','chicken','potato']}[goal]||[];
      const ranked=pool.slice().sort((a,b)=>{const score=m=>{const t=(m.name+' '+m.category+' '+m.ingredients.map(x=>x.name).join(' ')).toLowerCase();return focus.reduce((n,k)=>n+(t.includes(k)?1:0),0);};return score(b)-score(a);});
      const slotTerms={'Завтрак':['breakfast','egg','omelette','pancake','toast','porridge'],'Обед':['soup','salad','pasta','rice','curry','vegetarian'],'Ужин':['chicken','beef','fish','seafood','roast','pork','lamb']};
      const slotPools={};Object.keys(slotTerms).forEach(slot=>{slotPools[slot]=ranked.slice().sort((a,b)=>{const score=m=>{const t=(m.name+' '+m.category+' '+m.ingredients.map(x=>x.name).join(' ')).toLowerCase();return slotTerms[slot].reduce((n,k)=>n+(t.includes(k)?1:0),0)+(slot==='Завтрак'&&m.category.toLowerCase()==='breakfast'?5:0);};return score(b)-score(a);});});
      const days=Array.from({length:7},(_,i)=>({'Завтрак':slotPools['Завтрак'][i%slotPools['Завтрак'].length],'Обед':slotPools['Обед'][(i+1)%slotPools['Обед'].length],'Ужин':slotPools['Ужин'][(i+2)%slotPools['Ужин'].length]}));
      const state=getState();state.plan=days.map(d=>({meals:{Завтрак:d['Завтрак'],Обед:d['Обед'],Ужин:d['Ужин']},goal:$('#plan-goal')?.value||'balanced',calories:Number($('#plan-calories')?.value)||2000,servings:Number($('#plan-servings')?.value)||2}));saveState(state);renderPlan(days);toast('Составлено меню: 7 дней, 21 приём пищи');
    }catch(e){toast('Не удалось составить меню. Попробуйте ещё раз.');}
    finally{if(button){button.disabled=false;button.textContent='Составить меню на 7 дней';}}
  }
  async function addPlanShopping(){
    const state=getState(),days=state.plan||[];if(!days.length){toast('Сначала составьте меню');return;}
    const ids=[...new Set(days.flatMap(d=>Object.values(d.meals||{}).map(m=>m.id).filter(Boolean)))];
    let added=0;const have=(state.products||[]).map(p=>p.name.toLowerCase());
    for(const id of ids){
      try{const rows=await request(API+'/lookup.php?i='+encodeURIComponent(id));if(!rows[0])continue;
        const m=normalize(rows[0]);for(const item of m.ingredients){const key=item.name.toLowerCase();if(!have.some(x=>x.includes(key)||key.includes(x))) {
          if(!(state.shopping||[]).some(x=>!x.done&&x.name.toLowerCase()===key)){state.shopping=state.shopping||[];state.shopping.push({id:'plan-'+id+'-'+added,name:item.name,done:false});added++;}
        }}
      }catch(e){}
    }
    saveState(state);toast(added?'Добавлено в список покупок: '+added:'Не удалось найти недостающие ингредиенты');
    document.querySelector('[data-nav="shopping"]')?.click();
  }
  async function chefSearch(){
    const query=$('#chef-query')?.value.trim(),inventory=$('#chef-use-inventory')?.checked,products=inventoryNames();
    let term=query;
    if(!term&&inventory&&products.length)term=products[0];
    if(!term){toast('Напишите блюдо или добавьте продукты в холодильник');return;}
    await search(term,false,'#chef-results');
  }
  document.addEventListener('click',e=>{
    const recipe=e.target.closest('[data-online-meal]');if(recipe){e.preventDefault();e.stopImmediatePropagation();detail(recipe.dataset.onlineMeal);return;}
    if(e.target.closest('#generate-plan')){e.preventDefault();e.stopImmediatePropagation();makePlan();return;}
    if(e.target.closest('#plan-to-shopping')){e.preventDefault();e.stopImmediatePropagation();addPlanShopping();return;}
    if(e.target.closest('#chef-find')){e.preventDefault();e.stopImmediatePropagation();chefSearch();return;}
    if(e.target.closest('#chef-online')){e.preventDefault();e.stopImmediatePropagation();const q=$('#chef-query')?.value.trim()||inventoryNames()[0]||'';search(q,false,'#chef-results');return;}
    if(e.target.closest('#online-recipe-find')){e.preventDefault();const q=$('#online-recipe-search')?.value.trim()||'';search(q,false,'#recipe-grid');return;}
    if(e.target.closest('#online-recipe-popular')){search('',true,'#recipe-grid');return;}
    if(e.target.closest('[data-nav="recipes"]'))setTimeout(()=>{const q=$('#online-recipe-search')?.value.trim()||'';if(q)search(q,false,'#recipe-grid');},50);
    if(e.target.closest('[data-nav="planner"]'))setTimeout(()=>{const s=getState();if(s.plan?.length)renderPlan(s.plan.map(d=>d.meals||{}));},50);
  },true);
  // Не запускаем фоновый поиск при загрузке: он затирал результаты и показывал дубли.
})();