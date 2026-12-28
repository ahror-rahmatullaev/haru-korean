// The date is a personal target, not a registration or exam announcement.
const official='https://www.niied.go.kr/web/niied/contents/niied_topik', instructions='https://exam.topik.go.kr/nasdata/webnas/raonkeditordata/uploadId/2024/02/20240227_175504804_07236.pdf';
const areaName={listen:'Аудирование',read:'Чтение',write:'Письмо',auto:'Автоматически'};
const planLevels=[
 ['Читаю без подсказок','Свободно прочти 10 новых слогов, представься и запиши 5 слов на слух. На тестах уроков добейся 8 верных ответов из 10.'],
 ['Строю простые фразы','Пройди частицы, настоящее, прошлое и будущее. Расскажи о своей учёбе в пяти фразах. В диалоге найди время, место и просьбу.'],
 ['Понимаю речь и тексты','Слушай без перевода и выделяй причину и результат. Пиши ответы на пропуски. Раз в неделю пересказывай один сюжет.'],
 ['Решаю задания на время','Трижды в неделю тренируй письмо по графику или теме. Пройди полный бумажный вариант под таймер на 180 минут, проверь по ключам и запиши баллы.'],
 ['Повторяю перед экзаменом','Проверь две самые частые ошибки по каждой части. За несколько дней до цели проведи последний полный пробник. В последний день оставь лёгкое повторение.']
];
const shortDate=k=>new Date(numDate(k)).toLocaleDateString('ru',{day:'numeric',month:'short',timeZone:'UTC'});
const diffDays=(a,b)=>Math.round((numDate(b)-numDate(a))/clockDay);
const shiftDate=(a,n)=>dateKey(numDate(a)+n*clockDay);
function timeline(){
 let n=Math.max(1,diffDays(progress.start,progress.exam));
 let boundaries=[0,Math.min(7,Math.ceil(n*.15)),Math.ceil(n*.34),Math.ceil(n*.65),Math.max(Math.ceil(n*.85),n-12),n];
 return planLevels.map(([title,aim],i)=>({title,aim,i,a:shiftDate(progress.start,boundaries[i]),b:shiftDate(progress.start,boundaries[i+1]-1)})).filter(p=>p.b>=p.a)
}
function targets(){let w=progress.target===150?35:progress.target===140?30:25;return [Math.ceil((progress.target-w)/2),Math.floor((progress.target-w)/2),w]}
function priority(date=today()){
 if(progress.focus!=='auto')return progress.focus;
 const last=progress.results.at(-1),goal=targets();
 if(last){let gaps=last.values.map((v,i)=>goal[i]-v);return ['listen','read','write'][gaps.indexOf(Math.max(...gaps))]}
 const paper=P.papers.at(-1);
 if(paper){const correct=k=>paper.answers.slice(k,k+5).filter(x=>x===2).length;return correct(0)===correct(5)?'write':correct(0)<correct(5)?'listen':'read'}
 return ['listen','read','write'][Math.abs(diffDays(progress.start,date))%3]
}
const planRecord=(date=today())=>progress.days[date]??={};
function markGoal(key){
 const rec=planRecord();
 if(!rec[key]){rec[key]=true;save()}
}
function planTasks(date=today()){
 let block=timeline().find(b=>date>=b.a&&date<=b.b)?.i??4;
 let day=Math.max(0,diffDays(progress.start,date)),left=diffDays(date,progress.exam);
 let focus=priority(date),min=progress.minutes;
 const rec=date===today()?planRecord():{},todayList=pendingRules().length,needs=rec.lesson??nextIdx(),base=block===0&&(rec.lesson!=null||s.done.length<7);
 if(base&&date===today())rec.lesson=needs;
 const lesson=base?(date===today()?needs:Math.min(day,6)):null;
 const learned=new Set(Object.entries(progress.dialog).filter(([,r])=>r.ok).map(([j])=>+j));
 let group=block<2?[0,6,7,8,1,9,2,10,11,12,3,4]:block===2?[13,14,15,16,17,18,5,19,20,21]:[22,23,24,25,16,18,21,15];
 const rotation=group.slice(day%group.length).concat(group.slice(0,day%group.length));
 let scene=rec.scene??rotation.find(i=>!learned.has(i))??rotation[0];
 if(date===today()&&rec.scene==null){rec.scene=scene;save()}
 const gramNo=Math.min(149,(block<2?0:block===2?20:50)+day%(block<2?30:block===2?60:100));
 const book=block===0?[0,1][Math.floor(day/2)%2]:block===1?[1,2,3][day%3]:block===2?[3,4,5][day%3]:[5,6,7][day%3];
 const write=block===0?0:block<3?1+day%2:1+day%4;
 const txt=block<2?day%3:2+day%5;
 let arr=[
 ['words','Повторить слова',pending().length?'По расписанию · '+pending().length+' слов. Вспомни перевод до ответа.':'Прочти слова вслух. Закрой образец и восстанови значение.',planWords],
 ['learn',base?paths[lesson][0]:'Грамматика · '+gram[gramNo][0],base?paths[lesson][1]:'Разбери пример и собери фразу. '+gram[gramNo][3],base?()=>tutor(lesson,stepNumber(lesson)):()=>{route(3);build(gramNo)}],
 ['listen',talks[scene][0],'Послушай без текста. Ответь на вопрос и повтори роль Б.',()=>dialogAt(scene)],
 ['read',day%2?'Чтение · '+texts[txt][0]:books[book][0],day%2?'Найди опорные слова и ответь без перевода.':books[book][9],day%2?()=>{custom(5);readText(txt)}:()=>bookAt(book)],
 ['write',write?'Письмо · № '+(50+write):'Пишу хангыль',write?'Напиши сам, проверь по критериям и сохрани исправление.':'Обведи знак, спрячь образец и напиши заново.',()=>writingHub(write)]
 ];
 if(base){arr[0]=['words','Повторить слоги',todayList?'Вернись к трудным шагам · '+todayList:'Прочти пять карточек и проверь себя без образца.',todayList?ruleReview:()=>fastRun(0)];[arr[0],arr[1]]=[arr[1],arr[0]]}
 if(day%7===6&&block>=2&&min>=30&&left>1)arr[1]=['mock','Пробник · 20 минут','Пройди мини-тест. Сравни чтение и слух, выпиши причины ошибок.',()=>route(6)];
 if(min===15)arr=[arr[0],arr.find(a=>a[0]===focus)];
 let weight=arr.map(([k])=>k===focus?4:k==='learn'?3:2);
 let total=weight.reduce((a,b)=>a+b),budget=min;
 const mock=arr.findIndex(a=>a[0]==='mock');
 if(mock!==-1){total-=weight[mock];budget-=20}
 const durations=weight.map((v,i)=>i===mock?20:Math.floor(v*budget/total));
 durations[arr.findIndex(x=>x[0]===focus)]+=min-durations.reduce((a,b)=>a+b);
 return arr.map(([key,title,detail,fn],i)=>({key,title,detail,fn,min:durations[i]}))
}
function planWords(){
 route(2);let cap=Math.max(3,Math.floor(progress.minutes/4));
 let due=pending().slice(0,cap),fresh=lex.map((_,i)=>i).filter(i=>!P.cards['w'+i]).slice(0,cap-due.length);
 wordStart([...due,...fresh].length?[...due,...fresh]:shuffle(lex.map((_,i)=>i)).slice(0,cap))
}
function doneCount(list=planTasks()){let r=planRecord();return list.filter(a=>r[a.key]).length}
function homeLinks(){
 const list=planTasks(),n=doneCount(list),days=diffDays(today(),progress.exam);
 return '<div class=goalHome>'+btn(art('target')+'<span><b>TOPIK II · 3+</b><small>'+(days>0?'Дней до цели · '+days:'Обновить дату')+' · '+n+'/'+list.length+' задач</small></span>'+art('arrow'),'goalPage()','goalEntry')+btn(art('bolt')+'<span><b>Быстрая практика</b><small>3, 5 или 10 минут</small></span>','quickHub()','goalEntry')+btn(art('book')+'<span><b>Учебники</b><small>8 книг</small></span>','bookShelf()','goalEntry')+'</div>'
}
function goalPage(offset=0){
 custom(9);let when=shiftDate(today(),offset),days=diffDays(today(),progress.exam),rows=planTasks(when),count=doneCount(rows),r=planRecord(when),prior=priority(when),parts=targets(),last=progress.results.at(-1);
 let phase=timeline().find(p=>p.a<=when&&when<=p.b);
 let daysnav=Array.from({length:Math.min(7,Math.max(0,days))},(_,j)=>btn(j===0?'Сегодня':shortDate(shiftDate(today(),j)),'goalPage('+j+')',j===offset?'on':'')).join('');
 show('<div class="shelf program"><section class=programHero><div class=row><span class=tag>ЦЕЛЬ · TOPIK II PBT</span>'+btn('Настроить','planSettings()','soft')+'</div><h2>Уровень 3 и выше</h2><p>Корейский для учёбы и поступления · '+progress.exam.split('-').reverse().join('.')+'</p><div class=metrics><b>'+Math.max(0,days)+'<small>дней до цели</small></b><b>'+progress.minutes+'<small>минут в день</small></b><b>'+progress.target+'<small>цель из 300</small></b></div></section>'+
 '<p class=muted>Дата — личный ориентир. Сверь расписание и регистрацию в Узбекистане. '+outLink('https://topiktashkec.uz/announcing','Объявления центра')+'</p>'+
 videoBanner(8)+videoBanner(9)+
 '<div class=planCols><div><div class=row><h3>План на '+(offset?shortDate(when):'сегодня')+'</h3>'+btn('Быстрый раунд','quickHub()','textbtn')+'</div>'+
 (phase?'<div class=segments>'+daysnav+'</div><label class=chooseDate>Другой день <input type=date min="'+today()+'" max="'+shiftDate(progress.exam,-1)+'" value="'+when+'" onchange="if(this.value && this.validity.valid)goalPage(diffDays(today(),this.value))"></label><p>'+phase.title+' · '+(offset?'предпросмотр':'выполнено '+count+' из '+rows.length)+'</p>'+meter(count,rows.length)+
 rows.map(({key,title,detail,min},j)=>'<div class="planTask '+(r[key]?'achieved':'')+'"><button class=tickGoal aria-label="Выполнено · '+html(title)+'" aria-pressed="'+!!r[key]+'" '+(offset?'disabled':'')+' onclick="toggleTask(\''+key+'\')">'+(r[key]?'✓':j+1)+'</button>'+btn('<span><b>'+title+'</b><small>'+detail+'</small></span><strong>'+min+' мин</strong>','launchTask('+offset+','+j+')','openTask')+'</div>').join('')+
 '<small>'+(offset?'Состав плана уточнится по результатам предыдущих дней. Тренироваться можно уже сейчас.':'Нажми на название, чтобы начать. Кружок слева позволяет отметить самостоятельную работу или снять отметку.')+'</small>':'<p>Дата цели наступила. Выбери следующий срок, чтобы обновить расписание.</p>'+go('Выбрать дату','planSettings()'))+
 '<h3>Этапы подготовки</h3>'+timeline().map(p=>'<details '+(phase?.i===p.i?'open':'')+'><summary>'+shortDate(p.a)+' – '+shortDate(p.b)+' · '+p.title+'</summary><p>'+p.aim+'</p></details>').join('')+'</div>'+
 '<div><div class=targetBox><small>Приоритет занятия</small><h3>'+areaName[prior]+'</h3><p>'+(progress.focus!=='auto'?'Ты выбрал этот раздел вручную.':last?'Здесь меньше всего запаса относительно твоей цели по последнему полному пробнику.':P.papers.length?'Приоритет по мини-тесту. При равных баллах за слух и чтение сначала тренируем письмо.':'Пока нет баллов, каждый день меняем акцент между тремя навыками.')+'</p>'+btn('Изменить','planSettings()','textbtn')+'</div>'+
 '<div class=targetBox><h3>Пробный TOPIK II</h3><p>Для 3급 на бумаге нужно от 120 из 300. Ниже твои ориентиры по частям. Официальный порог относится к сумме.</p>'+
 ['Аудирование','Чтение','Письмо'].map((name,i)=>'<div class=row><b>'+name+'</b><span>'+(last?last.values[i]:'—')+' / '+parts[i]+'</span></div>'+meter(last?.values[i]||0,parts[i])).join('')+
 (last?'<p>Сумма · '+last.values.reduce((a,b)=>a+b)+' / 300</p>':'')+'<div class=modes>'+go('Внести баллы','scoreForm()')+btn('Мини-тесты','route(6)')+'</div>'+
 (progress.results.length?'<details><summary>История</summary>'+progress.results.slice(-8).reverse().map(x=>'<p>'+shortDate(x.date)+' · '+x.values.join(' + ')+' = '+x.values.reduce((a,b)=>a+b)+'</p>').join('')+'</details>':'')+outLink(official,'Шкала NIIED')+'</div>'+
 '<div class=targetBox><h3>Поступление и грант</h3><p>Для заявки на GKS подготовь минутный ответ о выборе программы. Уточни, покрывает ли грант обучение и проживание. Требования и сроки подачи проверь у выбранного вуза.</p>'+btn('Тренировать интервью','dialogAt(19)')+btn('Условия стипендии','dialogAt(17)')+'</div>'+btn('Как учиться с нуля','strategy()','textbtn')+'</div></div></div>');
}
function toggleTask(k){const r=planRecord();r[k]=!r[k];save();const pos=scrollY;goalPage();scrollTo(0,pos)}
function launchTask(offset,i){planTasks(shiftDate(today(),offset))[i]?.fn()}
function planSettings(){
 const pick=(name,title,options,value)=>'<label>'+title+'<select id="'+name+'">'+options.map(([key,label])=>'<option value="'+key+'" '+(value===key?'selected':'')+'>'+label+'</option>').join('')+'</select></label>';
 popup('Настроить план','<form id=preferences class=goalForm><label>Целевая дата<input type=date id=aimDate required min="'+shiftDate(today(),1)+'" value="'+html(progress.exam)+'"></label>'+
 pick('aimTime','Сколько есть времени в день',[15,30,60,90,120].map(n=>[n,n+' минут']),progress.minutes)+
 pick('aimScore','Цель · TOPIK II на бумаге',[[120,'120 · порог 3급'],[140,'140 · с запасом'],[150,'150 · порог 4급']],progress.target)+
 pick('aimArea','Что усилить',Object.entries(areaName),progress.focus)+'<p>15 минут — короткое повторение, если день загружен. Для старта с нуля до 3급 понадобится регулярная работа. Срок не гарантирует результат.</p><button class=primary>Сохранить</button></form>');
 $('#preferences').onsubmit=e=>{e.preventDefault();if(progress.exam<=today())progress.start=today();progress.exam=$('#aimDate').value;progress.minutes=+$('#aimTime').value;progress.target=+$('#aimScore').value;progress.focus=$('#aimArea').value;save();goalPage()}
}
function scoreForm(){
 popup('Результат полного пробника','<p>Только бумажный TOPIK II. Каждая часть оценивается из 100. Для письма используй проверенную оценку. Мини-тесты Haru в эти баллы не переводятся.</p><form class=goalForm id=scoreForm>'+['Аудирование','Чтение','Письмо'].map((a,j)=>'<label>'+a+'<input type=number required min=0 max=100 step=1 id=score'+j+'></label>').join('')+'<button class=primary>Записать и обновить план</button></form>');
 $('#scoreForm').onsubmit=e=>{e.preventDefault();progress.results.push({date:today(),values:[0,1,2].map(i=>+$('#score'+i).value)});progress.focus='auto';markGoal('mock');save();goalPage()}
}

const fastNames=['Слоги на слух','Слова и фразы','TOPIK · мини-раунд'];
let sprint;
function quickHub(){
 custom(11);
 show('<div class=shelf>'+head('Короткие занятия','Сколько есть времени?')+'<p>Время примерное. В любой тренировке ошибки возвращаются в конце, а результат считается по первой попытке.</p><div class=sprintGrid>'+
 fastNames.map((name,j)=>btn('<small>'+[3,5,10][j]+' МИН</small>'+art(['sound','pair','target'][j])+'<b>'+name+'</b><span>'+['5 вопросов · текущий урок','8 вопросов · значение и звук','10 вопросов · слух и чтение'][j]+'</span><strong>'+(progress.quick[j]?'Рекорд · '+progress.quick[j].best+' / '+[5,8,10][j]:'Начать →')+'</strong>','fastRun('+j+')','fastTile v'+j)).join('')+'</div>'+
 '<h3>Отдельные навыки</h3><div class=paircols>'+tile3('time','Блиц','60 секунд','blitz()','mint')+tile3('pencil','Дописать письмо','TOPIK II · № 51','writingHub(1)','rose')+tile3('chat','Диалог дня','Вопрос на слух','dialogAt('+((Math.max(0,diffDays(progress.start,today())))%talks.length)+')','aqua')+tile3('heart','Мои ошибки','Уроки и карточки','revision()','purple')+'</div>'+btn('Мой план','goalPage()')+'</div>')
}
function fastRun(mode){
 custom(11);
 let items=[];
 if(mode<2){
  let pool=groups[nextIdx()],sample=shuffle(pool).sort((a,b)=>Number(s.wrong.includes(b.id))-Number(s.wrong.includes(a.id))).slice(0,mode?8:5);
  items=sample.map((a,j)=>{let ear=!mode||j%2===0;
   let otherWords=shuffle(pool.filter(x=>x.k!==a.k&&x.v!==a.v)),opts=shuffle([a,...otherWords.slice(0,3)]);
   return {k:a.k,prompt:ear?'Что прозвучало?':a.k,ear,answers:opts.map(x=>ear?x.k:x.v),key:opts.indexOf(a),hint:a.k+' · '+a.v,id:a.id}
  })
 }else{
  let a=shuffle(sceneQuestions.map((_,i)=>i)).slice(0,5),b=shuffle(texts.map((_,i)=>i)).slice(0,5);
  items=a.flatMap((i,j)=>{let sc=sceneQuestions[i],x=texts[b[j]],ord=shuffle([0,1,2]),z=shuffle([0,1,2]);return [
   {scene:i,ear:true,prompt:sc[1],answers:ord.map(k=>sc[2+k]),key:ord.indexOf(0),hint:sc[5]},
   {k:x[1],ear:false,prompt:x[3],text:x[1],answers:z.map(k=>x[4+k]),key:z.indexOf(0),hint:x[7]}
  ]})
 }
 sprint={mode,items,n:items.length,at:0,points:0};fastItem()
}
function fastItem(){
 stopClip();const a=sprint,item=a.items[a.at];a.lock=false;window.scrollTo(0,0);
 if(!item){
  a.lock=true;let r=progress.quick[a.mode]??={best:0,runs:0};r.best=Math.max(a.points,r.best);r.runs++;r.date=today();save();
  if(a.mode===2){markGoal('listen');markGoal('read')}else markGoal('words');
  show('<div class="shelf finish center">'+art('cup')+'<h2>'+a.points+' из '+a.n+' с первого раза</h2><p>Заданий на закрепление · '+(a.items.length-a.n)+'</p><div class=modes>'+go('Ещё раз','fastRun('+a.mode+')')+btn('Мой план','goalPage()')+btn('Другие тренировки','quickHub()')+'</div></div>',true);return
 }
 show('<div class=shelf>'+head(a.at>=a.n?'Закрепление':fastNames[a.mode],item.prompt,(a.at+1)+' / '+a.items.length)+meter(a.at,a.items.length)+(item.text?'<p class=ko lang=ko>'+item.text+'</p>':'')+
 (item.scene!=null?'<div class=audioDeck><b id=scTitle>Послушай разговор</b><div class=modes><button id=scPlay class=primary onclick="playScene()">▶ Весь диалог</button>'+btn('1×','toggleSpeed()','paceButton')+'</div><div hidden id=chatLines></div><div hidden id=roleHint></div></div>':soundRow(item.k))+
 '<div class=pickRule>'+item.answers.map((v,j)=>btn(html(v),'gradeFast('+j+')','ruleOption')).join('')+'</div><div id=quickResult role=status></div>'+btn('Завершить тренировку','quickHub()','textbtn')+'</div>',true);
 if(item.scene!=null){talk=item.scene;sceneRole=-1;sceneView='audio';sceneSlow=false;talks[talk].slice(1).forEach((_,j)=>preloadVoice(sceneKey(talk,j)))}
 else if(item.ear)listen(item.k)
}
function gradeFast(j){
 let a=sprint;if(a.lock)return;a.lock=true;let x=a.items[a.at],ok=x.key===j;
 if(!ok&&a.at<a.n)a.items.push(x);
 if(ok&&a.at<a.n)a.points++;
 if(x.id!=null){if(ok)resolveCard(x.id);schedule(x.id,ok)}else if(ok)earn(2);
 document.querySelectorAll('.pickRule .ruleOption').forEach((b,i)=>{b.disabled=true;if(i===x.key)b.classList.add('hit');else if(i===j)b.classList.add('miss')});
 $('#quickResult').innerHTML='<div class="reason '+(ok?'yes':'')+'"><b>'+(ok?'Верно! ':a.at<a.n?'Повторим в конце. ':'Разбор. ')+'</b>'+x.hint+'</div>'+go(a.at+1===a.items.length?'Результат':'Дальше →','sprint.at++;fastItem()')
}
const drills=[
 ['Пишу хангыль','Сначала спиши слово, затем закрой образец и восстанови по памяти.','학교 · 학생 · 한국어 · 이름 · 친구','Раздели слова на слоги. Проверь нижнюю согласную в 학 и 생.','학교 — школа. 학생 — ученик. 한국어 — корейский язык. 이름 — имя. 친구 — друг.'],
 ['№ 51 · Письмо преподавателю','Заполни оба пропуска. Попроси преподавателя о встрече и уточни, когда можно прийти.','교수님, 안녕하세요? 장학금에 대해 상담을 ( ① ). 이번 주에 언제 연구실로 ( ② )?','① Сформулируй своё желание. ② Попроси разрешение и сохрани вежливую форму.','① 받고 싶습니다 ② 찾아가도 되겠습니까'],
 ['№ 52 · Связный текст','Восстанови логику абзаца. Вторая фраза описывает проблему, третья предлагает решение.','많은 학생이 새로운 단어를 한 번만 읽는다. 그러나 한 번 읽은 단어는 쉽게 ( ① ). 따라서 단어를 오래 기억하려면 여러 번 ( ② ).','그러나 вводит противопоставление, 따라서 — вывод. Обрати внимание на письменный стиль.','① 잊어버린다 ② 복습해야 한다'],
 ['№ 53 · Сравнение данных','Опиши результаты учебного опроса на корейском. Сравни три значения и отметь главное изменение. Ориентир — 200–300 знаков.','도서관 이용 목적 (2022년 → 2026년)\n개인 공부 40% → 55%\n도서 대출 45% → 25%\n모임 15% → 20%','Назови тему и период, сравни доли, укажи изменение в процентных пунктах. Не придумывай причину, которой нет в данных.','Начало ответа — 개인 공부를 위해 도서관을 이용한 비율은 40%에서 55%로 증가했다. Проверь, что различаешь рост на 15 пунктов и падение на 20 пунктов.'],
 ['№ 54 · Аргументированное эссе','Напиши 600–700 знаков. Сформулируй позицию, приведи примеры и сделай вывод.','외국어를 공부할 때 혼자 공부하는 것이 좋은가, 아니면 다른 사람과 함께 공부하는 것이 좋은가?\n① 두 방법의 장점은 무엇인가?\n② 각 방법의 단점은 무엇인가?\n③ 자신에게 어떤 방법이 더 효과적인가?','Проверь, что ответил на все три пункта, связал абзацы и выдержал письменный стиль.','План ответа — позиция → преимущества обоих способов → ограничения каждого → собственный пример и вывод. Полезные связки — 반면에, 예를 들어, 따라서.']
];
function writingHub(n=1){
 custom(7);const [title,task,prompt,guide,model]=drills[n];
 show('<div class=shelf>'+btn('‹ К плану','goalPage()','textbtn')+'<h2>Письмо · TOPIK II PBT</h2><div class=segments>'+drills.map((v,i)=>btn(i?String(50+i):'Хангыль','writingHub('+i+')',n===i?'on':'')).join('')+'</div><h3>'+title+'</h3><p>'+task+'</p><div class="example promptKo" lang=ko>'+prompt+'</div>'+
 (!n?btn('Писать от руки','ci=0;route(4)'):'')+'<label for=draft>Твой ответ</label><textarea lang=ko id=draft maxlength=1600 rows=6 placeholder="Напиши здесь…"></textarea><div class=row><small id=nChar></small><small>Сохранено в браузере</small></div>'+
 '<details><summary>Как подойти к заданию</summary><p>'+guide+'</p></details><details><summary>Сверить с ориентиром</summary><p>'+model+'</p></details>'+
 '<p class=muted>Авторская практика. Другие формулировки возможны. Счётчик включает пробелы и не заменяет проверку по экзаменационной сетке. '+outLink(instructions,'Рекомендации TOPIK')+'</p><div class=modes>'+go('Я проверил ответ','draftFinished('+n+')')+btn('Следующее','writingHub('+(n+1)%drills.length+')')+'</div><p id=draftState role=status></p></div>',true);
 const area=$('#draft');area.value=progress.notes[n]||'';
 area.oninput=()=>{progress.notes[n]=area.value;$('#nChar').textContent=Array.from(area.value.normalize()).length+' знаков';save()};area.oninput()
}
function draftFinished(n){
 let val=progress.notes[n]||'';
 if(!/[가-힣]/.test(val)){$('#draftState').textContent='Сначала напиши ответ на корейском.';return}
 markGoal('write');$('#draftState').textContent='Самопроверка отмечена. Теперь попробуй написать ответ ещё раз без образца.'
}
