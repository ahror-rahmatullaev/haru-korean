const XP=s.activity??={goal:30,pairs:{},exams:[],stars:[],matchErrors:[],picks:[],xp:{},history:{}};
const pointDay=()=>XP.xp[today()]||0;
const weekLog=()=>Array.from({length:7},(_,i)=>dateKey(Date.now()+(i-((new Date(numDate(today())).getUTCDay()+6)%7))*clockDay));
const studied=k=>!!XP.xp[k]||Object.values(P.days[k]||{}).some(x=>x>0);
function streak(){let a=numDate(today()),n=0;if(!studied(today()))a-=clockDay;while(studied(dateKey(a))){n++;a-=clockDay}return n}
const menu=[
 ['home','Обучение','route(0)'],['practice','Тренировка','gym()'],['words','Словарь','route(2)'],['voice','Произношение','voiceSet(0)'],['book','Грамматика','route(3)'],['chat','Диалоги','route(5)'],['pencil','Прописи','route(4)'],['exam','Пробники','route(6)'],['graph','Прогресс','route(7)'],['target','План TOPIK','goalPage()'],['book','Учебники','bookShelf()'],['bolt','Быстро','quickHub()'],['films','Видеоуроки','films()']
];
let modal=$('#drawer'),moveMode=0,game=null,feedbackTimer=0;
const action=(l,fn,cl='act')=>btn(l,fn,cl);
const hasXP=()=>Object.values(XP.xp).reduce((a,b)=>a+b,0);
function account(){let n=streak();$('#totals').innerHTML=action(art('fire')+n,'seeWeek()','stat warm')+action(art('bolt')+hasXP()+' XP','route(7)','stat gold')+action('<span class=avatar>У</span>','prefs()','profile');$('#totals button').title='Дни подряд';$('#totals button:last-child').setAttribute('aria-label','Профиль и цель')}
function chrome(i){
 $('#rail').innerHTML=menu.map(([pic,name,fn],j)=>action(art(pic)+'<span>'+name+'</span>',fn,i===j?'sel':'')).join('');
 document.querySelectorAll('#rail button').forEach((b,j)=>{b.setAttribute('aria-label',menu[j][1]);b.title=menu[j][1]});$('#mob').innerHTML=[0,1,2,3,-1].map(j=>j===-1?action('<b>•••</b><span>Ещё</span>','more()',i>=4?'sel':''):action(art(menu[j][0])+'<span>'+['Учиться','Практика','Слова','Голос'][j]+'</span>',menu[j][2],j===i?'sel':'')).join('');
 account();$('#levelMini').innerHTML='<b>Уровень '+(1+Math.floor(hasXP()/100))+'</b><small>'+hasXP()%100+' / 100 XP</small>'+meter(hasXP()%100,100);
}
function enter(){
 if(location.protocol!=='file:'&&/^#video(?:s|-\d+)$/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);
 lessonRound=null;if(modal.open)modal.close();game=null;window.scrollTo(0,0)}
const oldDock=dock,originalRoute=route,originalTab=tab,originalMark=mark,originalStats=stats;
dock=function(i){oldDock(i);chrome(i===-1?3:i===1?[0,3,5].includes(t)?0:1:[0,0,2,4,6,5,7,8][i])}
route=function(i){enter();originalRoute(i)}
tab=function(i){enter();originalTab(i)}
let oldStudio=studio;studio=function(k){if(t!==9)enter();oldStudio(k)}
function closeSelf(){modal.close()}
function popup(title,inner){resetMic();stopClip();modal.innerHTML='<div class="row poptop"><h2>'+title+'</h2><button class=cross aria-label="Закрыть" onclick="closeSelf()">×</button></div>'+inner;if(!modal.open)modal.showModal()}
modal.addEventListener('click',e=>{if(e.target===modal&&(!modal.getBoundingClientRect().width||e.clientX<modal.getBoundingClientRect().left||e.clientX>modal.getBoundingClientRect().right||e.clientY<modal.getBoundingClientRect().top||e.clientY>modal.getBoundingClientRect().bottom))modal.close()})
function more(){popup('Все разделы','<div class=slot>'+menu.slice(4).map(([p,l,f])=>action(art(p)+l,f,'menuoption')).join('')+action(art('star')+'Избранное','saved()','menuoption')+action(art('target')+'Дневная цель','prefs()','menuoption')+action(art('target')+'С нуля по шагам','outline()','menuoption')+action(art('pencil')+'Алфавит','alphabet()','menuoption')+action(art('book')+'Методика','tab(4)','menuoption')+'</div>')}
function prefs(){popup('Мой профиль','<div class="namebox"><span class=avatar>У</span><div><b>Ученик</b><small>Уровень '+(1+Math.floor(hasXP()/100))+' · '+hasXP()+' XP</small></div></div><h3>Дневная цель</h3><p>Выбирай нагрузку под свой график. День в серии засчитывается после практики.</p><div class=modes>'+[10,20,30,50,100].map(n=>btn(n+' XP','setGoal('+n+')',n===XP.goal?'primary':'soft')).join('')+'</div><details><summary>Как получить очки</summary><p>Верный ответ в уроке даёт 3 XP. Вспомнил слово — 2 XP. Собрал новую фразу — 5 XP. За пару без подсказки получишь 2 XP, за повтор после ошибки — 1 XP. Остальные упражнения дают очки за выполнение. Каждые 100 XP открывают новый уровень.</p></details>'+btn('Статистика и копия прогресса','route(7)','soft'))}
function setGoal(n){XP.goal=n;save();closeSelf();if(section===0)route(0);flash('Цель на день · '+n+' XP')}
function seeWeek(){popup('Серия занятий',weekHTML()+'<p>Дней подряд · <b>'+streak()+'</b>. Выполни упражнение сегодня, чтобы продолжить серию. Новый день начинается в полночь по Ташкенту.</p>'+go('К тренировке','gym()'))}
function flash(x){let el=$('#snack');el.innerHTML=x;el.hidden=false;clearTimeout(feedbackTimer);feedbackTimer=setTimeout(()=>el.hidden=true,1900)}
function earn(n){if(!n)return;let old=pointDay();XP.xp[today()]=old+n;save();account();$('#levelMini b').textContent='Уровень '+(1+Math.floor(hasXP()/100));$('#levelMini small').textContent=hasXP()%100+' / 100 XP';$('#levelMini .track div').style.width=hasXP()%100+'%';flash(art('bolt')+'+'+n+' XP'+(old<XP.goal&&pointDay()>=XP.goal?' · Цель достигнута!':''))}
mark=function(kind){originalMark(kind);let c=P.days[today()][kind],g=P.logs.at(-1)?.[2];if(kind==='words'||kind==='intro'){if(g>1)earn(kind==='words'?2:3)}else if(kind==='exam')earn(15);else if(kind==='sentence'){let z='b'+buildId; if(!XP.history[z]){XP.history[z]=true;earn(5)}}else if(c<=8&&kind!=='pairs'&&kind!=='blitz')earn(1)}
function weekHTML(){return '<div class=days7>'+weekLog().map((k,i)=>'<div class="'+(k===today()?'now ':'')+(studied(k)?'studied':'')+'"><small>'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][i]+'</small><span>'+(studied(k)?art('check'):+k.slice(-2))+'</span></div>').join('')+'</div>'}
function learnIdx(){let i=titles.findIndex((x,j)=>!s.done.includes(j));return i<0?6:i}
function nextIdx(){let i=XP.here??s.day;return groups[i]&&!s.done.includes(i)?i:learnIdx()}
const origLesson=lesson;lesson=function(){XP.here=d;origLesson();save()}
function jump(i){coachBook.active=false;openLesson(i)}
function road(){
let here=nextIdx(),points=[0,1,2,3,4,5,6],heights=[17,47,74,49,17,47,74];
return '<div class=journey><svg class=roaddash viewBox="0 0 600 100" preserveAspectRatio=none><path d="M0 17C85 17 115 74 200 74S317 17 400 17 515 74 600 74" fill=none stroke="#d6dfef" stroke-width=6 stroke-linecap=round stroke-dasharray="4 15" vector-effect="non-scaling-stroke"/></svg>'+points.map((i)=>'<button title="'+titles[i]+'" aria-label="Урок '+(i+1)+' · '+titles[i]+'" style="--x:'+i*100/6+'%;--y:'+heights[i]+'%" class="step '+(s.done.includes(i)?'pass':here===i?'here':'')+'" onclick="chooseLesson('+i+')"><span>'+(s.done.includes(i)?art('check'):i==6?art('cup'):['아','ㄱ','가','산','쌀','안'][i])+'</span><small>'+(here===i&&!s.done.includes(i)?(i===0?'Старт':'Урок '+(i+1)):('Урок '+(i+1)))+'</small></button>').join('')+'</div>'}
function chooseLesson(i){let a=groups[i].filter(x=>s.seen.includes(x.id)).length;popup('Урок '+(i+1)+' · '+titles[i],'<p>'+intro[i]+'</p><p class=muted>Просмотрено '+a+' из '+groups[i].length+' карточек</p>'+meter(a,groups[i].length)+'<div class=modes>'+go('Разобрать по шагам','tutor('+i+','+stepNumber(i)+')')+btn(a?'К карточкам':'Начать','cardsNow('+i+')')+btn('Тест','jump('+i+');start(groups['+i+'],0,true)')+btn('Диктант','openLesson('+i+');begin(1)')+'</div>')}
function tile3(p,l,detail,fn,col){return action('<i class="ibox '+col+'">'+art(p)+'</i><div><b>'+l+'</b><small>'+detail+'</small></div>'+art('arrow'),fn,'miniCard')}
function quest(p,l,c,n,fn){return action('<i class="taskicon">'+art(p)+'</i><span><b>'+l+'</b>'+meter(c,n)+'</span><small>'+(c>=n?'✓':Math.min(n,c)+'/'+n)+'</small>',fn,'quest '+(c>=n?'questok':''))}
function home(){
 let active=coachBook.active, ci=readAt()[0],i=active?Math.min(6,ci):nextIdx(),done=s.done.length,opened=groups[i].filter(x=>s.seen.includes(x.id)).length,log=P.days[today()]||{},m=pointDay(),rest=new Set([...s.wrong,...XP.matchErrors,...due().map(x=>x.id)]).size+pending().length;
 let mission=active?paths[ci][0]:done===7?'Закрепи основу':titles[i];
 $('main').innerHTML='<div class=dashboard><div class=core><section class=feature>'+LANDSCAPE+CUB+'<div class=message><span>С нуля &nbsp; · &nbsp; Урок '+(active?ci+1:i+1)+'</span><h1>'+mission+'</h1><p>'+(active?'Шаг '+(readAt()[1]+1)+' · '+lessons[ci][readAt()[1]][0]:done===7?'Вспомни слова и слоги из семи уроков.':['Узнай, почему «а» пишется двумя знаками. Собери первый слог.','Различай согласные по звуку и на письме.','Соедини буквы и прочитай первые слова.','Освой конечные согласные в корейских слогах.','Потренируй похожие гласные и согласные.','Спроси имя и расскажи немного о себе.','Сделай заказ в кафе и спроси дорогу.'][i])+'</p>'+action('<i class=playTri></i>'+(active?'Продолжить':done===7?'Итоговый тест':opened?'Продолжить':'Начать с нуля'),!active&&done===7?'finalMix()':'resumeTutor()','primary launchLesson')+'</div></section>'+
 videoBanner()+homeLinks()+starter()+'<section class="paper mapbox"><div class=row><h2>Путь обучения</h2>'+action('Все уроки '+art('arrow'),'course()','textbtn')+'</div><div class=subtitle>Хангыль и первые фразы · '+done+' из 7</div>'+road()+'</section>'+
 '<div class="row fastlabel"><h2>Быстрая практика</h2>'+action('Все упражнения '+art('arrow'),'gym()','textbtn')+'</div><div class=paircols>'+tile3('pair','Найди пару','5 пар · от 5 XP','pairs()','purple')+tile3('sound','Аудирование','5 вопросов · до 15 XP','quick(2)','aqua')+(rest?tile3('heart','Повторение','Карточек к разбору · '+rest,'revision()','rose'):tile3('target','Мой раунд','8 карточек · 3 навыка','smartRound()','rose'))+tile3('pencil','Прописи','Напиши по образцу','route(4)','amber')+'</div></div>'+
 '<div class=sidepanels><section class="paper goals"><div class=row><h2>Цель на день</h2>'+action('Изменить','prefs()','textbtn')+'</div><div class=targetline><div class="ring '+(m>=XP.goal?'fullring':'')+'" style="--pc:'+Math.min(100,100*m/XP.goal)+'%"><div>'+art(m>=XP.goal?'cup':'bolt')+'</div></div><div><strong>'+m+' <em>/ '+XP.goal+' XP</em></strong><small>'+(m>=XP.goal?'Цель достигнута!':m?'Осталось '+(XP.goal-m)+' XP':'Сделай первый шаг')+'</small></div></div>'+weekHTML()+'</section>'+
 '<section class="paper tasks"><h2>Ежедневные цели</h2>'+quest('book','Дай 5 ответов',log.intro||0,5,'quick(0)')+quest('pair','Найди 5 пар',log.pairs||0,5,'pairs()')+quest('words','Повтори 5 слов',log.words||0,5,'route(2);daily()')+'</section>'+
 '<section class="paper sidegame"><div class=row><h2>Мои слова</h2>'+art('star')+'</div><p>'+(XP.stars.length?'В избранном · '+XP.stars.length:'Сохраняй слова из словаря для отдельной тренировки.')+'</p>'+action(XP.stars.length?'К избранному →':'Открыть словарь →',XP.stars.length?'saved()':'route(2)','textbtn')+'</section></div></div>'
}
function course(){popup('Курс корейского','<div class=slot>'+titles.map((l,i)=>action('<span class=number>'+(s.done.includes(i)?'✓':i+1)+'</span>'+l+art('arrow'),'chooseLesson('+i+')','menuoption')).join('')+'</div>'+btn('По шагам','outline()')+btn('Мой план TOPIK','roadmap()'))}
function roadmap(){goalPage()}
function custom(n=1){enter();resetMic();stopClip();q=null;t=-1;section=8;$('main').className='wide';chrome(n)}
function gym(){custom();show(head('Практика','Выбери тренировку')+panelLink('bolt','Есть 3, 5 или 10 минут?','Слух, слова и сборка фраз','quickHub()','honey')+starter()+'<div class=roundcta><div><b>'+art('target')+'Мой раунд</b><small>8 карточек по твоим ошибкам и пройденным урокам. Чтение, перевод и аудирование.</small></div>'+go('Начать раунд','smartRound()')+'</div>'+'<div class=paircols>'+
tile3('pair','Найди пару','Слоги и перевод','pairs()','purple')+tile3('sound','На слух','Распознай 5 записей','quick(2)','aqua')+
tile3('time','Блиц','60 секунд на ответы','blitz()','mint')+tile3('heart','Разбор ошибок','Повтори сложные карточки','revision()','rose')+
tile3('voice','Произношение','Сравни свой голос с образцом','voiceSet(0)','rose')+tile3('book','Карточки','Чтение, перевод и письмо','tab(1)','purple')+
tile3('star','Избранное',XP.stars.length+' слов','saved()','amber')+tile3('target','Проверка недели','14 вопросов','finalMix()','aqua')+'</div><div class=modes>'+btn('Диктант и задания дня','tab(5)')+btn('Чтение текстов','readText(0)')+btn('Методика','tab(4)')+'</div>')}
function quick(mode){let n=nextIdx();jump(n);start(shuffle(groups[n]).slice(0,5),mode)}
function finalMix(){tab(1);start(groups.flatMap(g=>shuffle(g).slice(0,2)),4)}
function revision(){custom();let a=[...new Set([...s.wrong,...XP.matchErrors,...due().map(x=>x.id)])];show(head('По памяти','Повторение')+'<p>Сложные карточки уроков и игры · '+a.length+'</p><div class=modes>'+go(a.length?'Начать разбор':'Повторить урок',a.length?'fixMiss()':'quick(1)')+btn('Словарь · '+pending().length+' к повторению','route(2);daily()')+'</div><div class=cards>'+cards(a.map(i=>deckItems[i]))+'</div>')}
function fixMiss(){let list=[...new Set([...s.wrong,...XP.matchErrors,...due().map(x=>x.id)])];tab(2);start(list.map(i=>deckItems[i]),1)}
function toggleStar(i){XP.stars=XP.stars.includes(i)?XP.stars.filter(v=>v!==i):XP.stars.concat(i);save();if(section===8)saved();else listWords()}
function star(i){return '<button class="starbtn '+(XP.stars.includes(i)?'yes':'')+'" aria-label="Избранное · '+lex[i][0]+'" aria-pressed="'+XP.stars.includes(i)+'" onclick="toggleStar('+i+')">'+(XP.stars.includes(i)?'★':'☆')+'</button>'}
function saved(){custom(2);show(head('Персональный набор','Мои слова',XP.stars.length+' в избранном')+'<p>Нажми на звезду рядом со словом, чтобы изменить набор.</p><div class=modes>'+(XP.stars.length?go('Тренировать','route(2);wordStart(shuffle(XP.stars))'):'')+btn('Весь словарь','route(2)')+'</div>'+XP.stars.map(i=>'<div class=lexrow>'+voiceBtn(lex[i][0])+action('<span><b>'+lex[i][0]+'</b> · '+html(lex[i][1])+'</span>','route(2);wordStart(['+i+'])','listbtn')+star(i)+'</div>').join(''))}
function pickDay(n,fn){return '<select aria-label="Выбор урока" onchange="'+fn+'(+this.value)">'+titles.map((x,i)=>'<option value="'+i+'" '+(i===n?'selected':'')+'>'+(i+1)+'. '+x+'</option>').join('')+'</select>'}
function fail(i){if(!XP.matchErrors.includes(i))XP.matchErrors.push(i);save()}
function resolveCard(i){XP.matchErrors=XP.matchErrors.filter(v=>v!==i);save()}
function pairs(n=nextIdx()){
 custom();let a=shuffle(groups[n]).slice(0,5),b=shuffle(a);if(b.every((x,i)=>x===a[i]))b.push(b.shift());
 game={kind:'pairs',n,chosen:null,found:0,wrong:[],xp:0,started:Date.now(),frozen:false};let keycard=(x,col)=>'<button class=match data-id="'+x.id+'" data-col="'+col+'" onclick="match(this)">'+html(col?x.v:x.k)+'</button>';
 show(head('Игра · 5 пар','Найди пару')+'<div class="row rule">'+pickDay(n,'pairs')+'<b id=found>0 / 5</b></div><p class=hint>Выбери карточку слева и подходящую ей справа.</p><div class=matches>'+a.map((x,j)=>keycard(x,0)+keycard(b[j],1)).join('')+'</div><div class=row>'+btn('← Тренировки','gym()')+btn('Новый набор','pairs('+n+')')+'</div>',true)}
function match(el){let g=game;if(!g||g.frozen||el.disabled)return;let id=+el.dataset.id,prev=g.chosen;if(el.dataset.col==='0')play(id);
 if(prev===el){prev.classList.remove('chosen');g.chosen=null;return}
 if(!prev||el.dataset.col===prev.dataset.col){prev?.classList.remove('chosen');g.chosen=el;el.classList.add('chosen');return}
 g.frozen=true;g.chosen=null;let ok=id===+prev.dataset.id;prev.classList.remove('chosen');[prev,el].forEach(x=>{x.classList.add(ok?'right':'oops');if(ok)x.disabled=true});
 if(ok){let pts=g.wrong.includes(id)?1:2;g.found++;g.xp+=pts;mark('pairs');earn(pts);$('#found').textContent=g.found+' / 5'}else{g.wrong.push(id,+prev.dataset.id);fail(id);fail(+prev.dataset.id)}
 setTimeout(()=>{if(game!==g)return;g.frozen=false;if(!ok)[prev,el].forEach(x=>x.classList.remove('oops'));if(g.found===5){let seconds=Math.round((Date.now()-g.started)/1000);XP.pairs[g.n]=Math.min(XP.pairs[g.n]||Infinity,seconds);save();gameResult('Все пары найдены!',seconds+' с · Ошибок '+g.wrong.length/2+' · Рекорд урока '+XP.pairs[g.n]+' с',g.xp,'pairs('+g.n+')')}},ok?330:620)}
function gameResult(title,line,points,fn){game=null;show('<div class="center finish">'+art('cup')+'<h2>'+title+'</h2><p>'+line+'</p><h3>+'+points+' XP</h3><div class=modes>'+go('Ещё раунд',fn)+(XP.matchErrors.length?btn('Разобрать ошибки','revision()'):'')+btn('На главную','route(0)')+'</div></div>',true)}
function blitz(n=nextIdx()){custom();show(head('Блиц','Сколько вспомнишь за минуту?')+'<p>Найди значение или состав слога. За верный ответ получишь 2 XP. Ошибки попадут в повторение.</p>'+pickDay(n,'blitz')+'<div class=modes>'+go('Запустить минуту','blitzNow('+n+')')+btn('К тренировкам','gym()')+'</div>',true)}
function blitzNow(n){let g=game={kind:'blitz',n,count:0,tries:0,end:Date.now()+60000,frozen:false};round();function countdown(){if(game!==g)return;let left=Math.ceil((g.end-Date.now())/1000);if(left<=0){endBlitz();return}$('#left').textContent=left+' с';setTimeout(countdown,150)}countdown()}
function endBlitz(){let g=game;if(!g)return;XP.best=Math.max(XP.best||0,g.count);save();gameResult('Минута прошла',g.count+' верных из '+g.tries+' · Лучший результат '+XP.best,2*g.count,'blitz('+g.n+')')}
function round(){let g=game,l=groups[g.n];if(!g.queue?.length)g.queue=shuffle(l);g.a=g.queue.shift();g.frozen=false;let a=g.a;g.opts=shuffle([a,...shuffle(l.filter(x=>x!==a)).slice(0,3)]);
show('<div class=row><strong id=left>'+Math.ceil((g.end-Date.now())/1000)+' с</strong><b>Верно · '+g.count+'</b></div><div class=center>'+glyph(a.k)+'</div><div class=choices>'+g.opts.map((x,i)=>btn(html(x.v),'speedAnswer('+i+')','choice')).join('')+'</div>'+btn('Выйти из раунда','gym()'),true)}
function speedAnswer(i){let g=game;if(!g||g.frozen)return;if(Date.now()>=g.end){endBlitz();return}g.frozen=true;g.tries++;let ok=g.opts[i]===g.a;if(ok)g.count++;else fail(g.a.id);mark('blitz');if(ok)earn(2);
 document.querySelectorAll('.choice').forEach((el,j)=>{if(g.opts[j]===g.a)el.classList.add('good');else if(j===i)el.classList.add('bad')});
 setTimeout(()=>{if(game===g)round()},ok?280:820)}
stats=function(){originalStats();$('main .page').insertAdjacentHTML('afterbegin',badges()+panelLink('book','Уроки с объяснениями',lessons.reduce((sum,_,i)=>sum+passes(i),0)+' из '+lessonCount+' шагов · повторить '+pendingRules().length,'outline()'))}
function mainSetup(){
 $('#wordmark').innerHTML=maskTiger+'Haru';
 $('#lang').innerHTML=art('flag')+'Корейский <small>С нуля</small>';
 $('#railEnd').innerHTML=action(art('target')+'Цель и профиль','prefs()','bottomlink')+action(art('star')+'Избранное','saved()','bottomlink')
}
let lessonRound=null;
function smartRound(){
 const focus=[...new Set([...XP.matchErrors,...s.wrong,...due().map(x=>x.id)])];
 const extras=shuffle([...new Set([...s.seen,...groups[nextIdx()].map(x=>x.id)])]).filter(i=>!focus.includes(i));
 const pool=[...focus,...extras].slice(0,8);
 tab(1);lessonRound={n:pool.length,start:pointDay(),priority:Math.min(focus.length,pool.length),hits:0,combo:0,max:0,failed:[]};
 q={list:pool.map(i=>deckItems[i]),mode:4,n:0,miss:[],locked:false};nextQ()
}
const originalQuestion=question,originalGuess=guess,originalFinish=finish;
question=function(){
 originalQuestion();
 if(!lessonRound)return;
 let a=lessonRound,n=q.n;
 $('article').insertAdjacentHTML('afterbegin','<div class=smartmeta><span>'+art('target')+'Мой раунд</span><span>'+art('fire')+a.combo+' подряд</span></div>');
 $('article .tag').textContent=n>=a.n?'Закрепление':n<a.priority?'Повторение':'Практика';
}
guess=function(j){
 let a=lessonRound;if(!a||!q||q.locked){originalGuess(j);return}
 let good=q.opts[j]===q.a;
 if(good){a.combo++;a.max=Math.max(a.combo,a.max);if(q.n<a.n)a.hits++}
 else{a.combo=0;if(q.n<a.n){a.failed.push(q.a);q.list.push(q.a)}}
 originalGuess(j);
 if($('#fb .note b'))$('#fb .note b').textContent=good?(a.combo>1?a.combo+' подряд!':'Верно!'):q.n<a.n?'Вернёмся к этой карточке в конце':'Карточка в повторении';
}
finish=function(){if(!lessonRound){originalFinish();return}
 let a=lessonRound;lessonRound=null;q=null;
 XP.exams.push({day:today(),hits:a.hits,n:a.n,max:a.max});save();
 custom();show('<div class="finish center">'+art(a.hits===a.n?'cup':'star')+'<h2>'+a.hits+' из '+a.n+' с первой попытки</h2><p>Лучшая серия · '+a.max+' подряд</p><h3>+'+(pointDay()-a.start)+' XP</h3><div class=modes>'+go('Ещё раунд','smartRound()')+btn('На главную','route(0)')+'</div></div>'+(a.failed.length?'<h3>Над чем поработать</h3><div class=cards>'+cards(a.failed)+'</div>':''),true)
}
function badges(){let best=XP.exams.reduce((max,a)=>Math.max(max,a.max),0);return '<div class=badgerow>'+[['fire',streak(),'дней подряд'],['bolt',hasXP(),'очков опыта'],['time',XP.best||0,'рекорд блица'],['target',best,'ответов подряд']].map(([p,n,l])=>'<div>'+art(p)+'<b>'+n+'</b><small>'+l+'</small></div>').join('')+'</div>'}

mainSetup();deepLink();
