// Guided lessons share the existing progress store. Reviews use the same Tashkent day boundary.
const coachBook=s.tutor??={skills:{},place:[0,0],active:false};
const stepKey=(i,j)=>i+'-'+j;
const lessonCount=lessons.flat().length;
const skill=(i,j)=>coachBook.skills[stepKey(i,j)];
const passes=i=>lessons[i].filter((_,j)=>skill(i,j)?.passed).length;
const pendingRules=()=>lessons.flatMap((row,i)=>row.flatMap((_,j)=>{
 const r=skill(i,j);
 return r&&r.next<=today()?[[i,j]]:[];
}));
const stepNumber=i=>Math.max(0,lessons[i].findIndex((_,j)=>!skill(i,j)?.passed));
const readAt=()=>{const [i,j]=coachBook.place;return lessons[i]?.[j]&&Number.isInteger(i)&&Number.isInteger(j)?[i,j]:[0,0]};
function tutorStart(i){
 if(coachBook.active&&readAt()[0]===i)return tutor(...readAt());
 if(s.done.includes(i)||passes(i)===lessons[i].length)return jump(i);
 tutor(i,stepNumber(i))
}
function resumeTutor(){if(coachBook.active)tutor(...readAt());else tutorStart(nextIdx())}
const panelLink=(iconName,title,sub,fn,style='')=>btn('<i>'+art(iconName)+'</i><span>'+title+'<small>'+sub+'</small></span>'+art('arrow'),fn,'studyLink '+style);
function starter(){
 let dueNow=pendingRules().length,n=lessons.reduce((sum,_,i)=>sum+passes(i),0);
 return '<div class="pathbar">'+panelLink('book','С нуля по шагам',n+' из '+lessonCount+' шагов','outline()')+panelLink('pencil','Алфавит','40 букв со звуком','alphabet()','minty')+panelLink('chat','Свои фразы','Как строить','phraseLab()','honey')+'</div>'+
 (dueNow?panelLink('time','Пора вспомнить','Шагов к повторению · '+dueNow,'ruleReview()','dueNow'):'')
}
function outline(){
 custom(0);const due=pendingRules().length;
 show('<div class=teach>'+head('С нуля','От первой буквы до разговора')+
 '<p>Сначала разбери пример, потом собери новый по памяти. Пропусти знакомые темы. Если за день успел только один шаг, завтра продолжи с него.</p>'+
 '<div class=modes>'+go('Продолжить','resumeTutor()')+btn('Как заниматься','strategy()')+(due?btn('Повторить · '+due,'ruleReview()'):'')+'</div>'+
 '<div class=pathbar>'+panelLink('pencil','Алфавит','Буквы и звуки','alphabet()','minty')+panelLink('chat','Свои фразы','Конструктор','phraseLab()','honey')+panelLink('time','После базы','Мой план TOPIK','roadmap()')+'</div>'+
 lessons.map((row,i)=>'<div class=chapter><div class=row><h3>'+(i+1)+'. '+paths[i][0]+'</h3><small>'+passes(i)+' / '+row.length+'</small></div><p>'+paths[i][1]+'</p>'+row.map(([title],j)=>btn('<b>'+(skill(i,j)?.passed?'✓':(j+1))+'</b><span>'+title+'</span>'+art('arrow'),'tutor('+i+','+j+')','substep '+(skill(i,j)?.passed?'mastered':''))).join('')+
 (i<7?'<div class=modes>'+btn('Карточки','jump('+i+')')+btn('Тест урока','jump('+i+');start(groups['+i+'],0,true)')+'</div>':'<div class=modes>'+go('К грамматике','route(3)')+'</div>')+'</div>').join('')+'</div>')
}
function strategy(){
 custom();show(`<div class=teach><button class=textbtn onclick="outline()">← К шагам</button>
 <h2>Как учиться с нуля</h2><p>За первую неделю попробуй прочитать вывеску, назвать себя и заказать напиток. Это ориентир для старта. Для экзамена понадобится больше времени.</p>
 <div class=chapter><h3>На сегодня · 30 минут</h3>
 <p><b>5 минут · Вспомни.</b> Убери подсказки и напиши вчерашние слоги по памяти. Если это первый день, сравни на слух 아 и 어.</p>
 <p><b>10 минут · Разбери.</b> Открой один шаг. Найди, что меняется в примерах. Объясни это вслух обычными словами. Например, «у ㅜ черта смотрит вниз».</p>
 <p><b>10 минут · Сделай сам.</b> Собери другой пример. Напиши его рукой, закрой образец и повтори. Для фразы поменяй предмет или место. Скажи её до включения звука.</p>
 <p><b>5 минут · Проверь.</b> Включи звук, запиши свой голос и сравни. Выбери одну конкретную ошибку. Вечером попробуй этот пример ещё раз.</p></div>
 <h3>Если пока не получается</h3>
 <p><b>Путаешь буквы?</b> Возьми одну пару, например ㅗ и ㅜ. Нарисуй обе по памяти, затем прочти 오 и 우 в случайном порядке.</p>
 <p><b>Узнаёшь, но не вспоминаешь?</b> Спрячь корейский текст. Произнеси ответ до выбора карточки, проверь себя и через пару минут напиши его.</p>
 <p><b>Знаешь слова, но фраза не получается?</b> Найди действие. Затем спроси «что?», «куда?» или «где?». Выбери частицу и поставь действие в конец. Открой «Свои фразы» и поменяй только одну часть.</p>
 <p><b>Когда идти дальше?</b> Если собрал новый пример без подсказки и на следующий день всё ещё можешь объяснить правило. На тесте урока ориентир — 80%. При ошибках повтори именно трудный шаг.</p>
 <h3>Как работает повторение</h3><p>Если пришлось взять подсказку или исправить ответ, шаг вернётся сегодня. После самостоятельного решения он появится через 1, затем через 3 и через 7 дней. Это выбранное для курса расписание. У словаря свой отдельный график.</p>
 <details><summary>Почему такая последовательность</summary>
 <p>В <a href="https://nuri.iksi.or.kr/front/cms/contents/layout2/learningcyber/detail.do?csCmsContentsType=CMS_CONTENTS_TYPE%3A%3ACMS_EBOOK&csCmsMastrSeq=15258&menuSn=647">вводном курсе института Седжона</a> от букв переходят к нижним согласным, связному чтению и приветствиям. <a href="https://www.korean.go.kr/eng_hangeul/principle/001.html">Национальный институт корейского языка</a> показывает, как буквы образуют слог.</p>
 <p><a href="https://ies.ed.gov/ncee/wwc/PracticeGuide/1">Рекомендации IES</a> предлагают чередовать готовые разборы и самостоятельные задачи. В <a href="https://pubmed.ncbi.nlm.nih.gov/18276894/">исследовании Карпике и Рёдигера</a> попытки вспомнить иностранные слова помогали удержать их в памяти. Здесь мы применяем этот принцип и к сборке фраз.</p></details>
 <div class=modes>`+go('К занятию','resumeTutor()')+btn('План курса','outline()')+'</div></div>',true)
}
let trek;
function tutor(i=0,j=0,reviewList=null){
 if(!lessons[i]?.[j])return;
 custom(i>=5?4:0);
 if(!reviewList){if(i<7)XP.here=i;coachBook.place=[i,j];coachBook.active=true;save()}
 trek={i,j,x:lessons[i][j],reviewList,help:false,order:[],phase:reviewList?'recall':'learn',picked:false};
 if(reviewList)return recall();
 drawLesson()
}
function ruleReview(){
 let a=pendingRules();if(a.length)tutor(...a[0],a.slice(1));else outline()
}
const sayTile=(k,rate=1)=>'listen('+JSON.stringify(k)+',false,'+rate+')';
function soundRow(k){return clips[k]?'<div class=listenRow>'+btn(art('sound')+'Слушать',sayTile(k),'hear')+btn('0,75×',sayTile(k,.75),'hear slower')+'</div>':''}
function tokens(spec){
 return '<div class=tutorPieces>'+spec.split('|').map((item,k)=>{
 const [piece,role]=item.split(':'),inside='<strong lang=ko>'+piece+'</strong><small>'+role+'</small>';
 return '<div class="concept c'+k+'">'+inside+'</div>'
 }).join('')+'</div>'
}
function lessonShell(content){
 let {i,j,x,phase,reviewList}=trek;
 let nav=lessons[i].map(([l],n)=>btn((skill(i,n)?.passed?'✓ ':'' )+l,'tutor('+i+','+n+')','substep '+(j===n?'selected':''))).join('');
 let page='<div class=tutorGrid><div class="paper teach lessonUnit"><div class=row>'+btn('‹ Все шаги','outline()','textbtn')+'<b class=muted>'+(reviewList?'Повторение · осталось '+(reviewList.length+1):'Урок '+(i+1)+' · шаг '+(j+1)+' из '+lessons[i].length)+'</b></div>'+meter(j+(phase==='win'?1:.4),lessons[i].length)+
 '<div class=tutPhase>'+(phase==='learn'?'Разбираем пример':phase==='recall'?'Теперь без образца':'Шаг пройден')+'</div><h2>'+x[0]+'</h2>'+(phase==='learn'?mediaStrip(i,j):'')+content+'</div>'+
 '<div class=tutorSide><section class="paper teach"><h3>'+paths[i][0]+'</h3>'+nav+(i<7?btn('Карточки урока →','cardsNow('+i+')','textbtn'):'')+'</section><section class="paper teach goalMemo"><h3>'+art('target')+'Проверь себя</h3><p>'+paths[i][1]+'</p>'+btn('Как заниматься','strategy()','textbtn')+'</section>'+panelLink(i<5?'pencil':'chat',i<5?'Алфавит':'Свои фразы',i<5?'Послушать буквы':'Конструктор',i<5?'alphabet()':'phraseLab()','minty')+'</div></div>';
 $('main').innerHTML=page;window.scrollTo(0,0)
}
function cardsNow(i){coachBook.active=false;save();jump(i)}
function drawLesson(){
 let {x,i,j}=trek;
 trek.phase='learn';trek.picked=false;stopClip();
 let related=[['아 어 이','아 어','오 우 으','아 야 어 여 오 요 우 유'],['아 나 마','가 카 다 타 바 파 자 차','사 하 라 아'],['가 고 누 미','나무 바다','우유 오이'],['산 문 물','고 공 강 방','밥 옷','집 집이 한국 한국어'],['개 네 얘 예','와 워 사과','가 카 까 살 쌀']][i]?.[j];
 let compare=related?'<div class=compare>'+related.split(' ').filter(k=>clips[k]).map(k=>btn('▷ '+k,sayTile(k),'sampleKey')).join('')+'</div>':'';
 lessonShell('<p class=explain>'+x[1]+'</p><div class=example>'+tokens(x[2])+'<div class=sampleLine><strong lang=ko>'+x[3]+'</strong>'+soundRow(x[3])+'</div><p>'+x[4]+'</p>'+compare+'</div><h3>'+x[5]+'</h3><div class=pickRule>'+shuffle(x[6].split('|').map((_,n)=>n)).map(n=>btn(x[6].split('|')[n],'chooseRule(this,'+n+')','ruleOption')).join('')+'</div><div id=why role=status></div>')
}
function showResponse(){
 let el=$('#why');if(el&&el.getBoundingClientRect().bottom>innerHeight-100)el.scrollIntoView({block:'center'})
}
function chooseRule(el,n){
 if(trek.picked)return;let good=n===0;
 el.disabled=true;el.classList.add(good?'hit':'miss');
 if(good){trek.picked=true;document.querySelectorAll('.ruleOption').forEach(b=>b.disabled=true)}else needPractice();
 $('#why').innerHTML='<div class="reason '+(good?'yes':'')+'"><b>'+(good?'Верно! ':'Попробуй ещё раз. ')+'</b>'+trek.x[7]+'</div>'+(good?go('Собрать по памяти →','recall()'):'');showResponse()
}
function recall(){
 stopClip();let a=trek,{x}=a;a.phase='recall';a.order=[];a.goal=x[9].split('|');a.tiles=shuffle([...a.goal,...x[10].split('|')]);
 lessonShell('<p class=explain>'+x[8]+'</p><div id=practiceBox></div><div class=actline>'+btn('Подсказка','helpStep()','textbtn')+btn('К объяснению','needPractice();drawLesson()','textbtn')+go('Проверить','checkStep()')+'</div><div id=why role=status></div>');paintAttempt()
}
function paintAttempt(){
 let {tiles,order,goal}=trek;
 $('#practiceBox').innerHTML='<p class=muted>Нажимай по порядку. Чтобы убрать часть, нажми на неё ещё раз.</p><div class=buildRow>'+goal.map((_,n)=>order[n]!=null?btn(tiles[order[n]].replace('/',''),'trek.order.splice('+n+',1);paintAttempt()','sampleKey used'):'<span>'+(n+1)+'</span>').join('')+'</div><div class=pickRule>'+tiles.map((v,n)=>btn(v.replace('/',''),'selectBit('+n+')','ruleOption').replace('<button',order.includes(n)?'<button disabled':'<button')).join('')+'</div>';
 $('#why').innerHTML=''
}
function selectBit(n){if(trek.order.length>=trek.goal.length){$('#why').textContent='Все места заняты. Нажми на лишнюю часть вверху, чтобы заменить её.';return}trek.order.push(n);paintAttempt()}
function needPractice(){
 let {i,j}=trek;trek.help=true;
 let r=coachBook.skills[stepKey(i,j)]??={};
 r.stage=0;r.next=today();save()
}
function helpStep(){needPractice();$('#why').innerHTML='<div class=reason>'+trek.x[11]+'</div>';showResponse()}
function checkStep(){
 let a=trek,{i,j,x,order,goal,tiles,reviewList}=a;
 if(a.phase!=='recall')return;
 if(order.length!==goal.length){$('#why').textContent='Добавь все части. Осталось мест · '+(goal.length-order.length);return}
 let pos=goal.findIndex((v,n)=>v.replace('/','')!==tiles[order[n]].replace('/',''));
 if(pos!==-1){
  needPractice();$('.buildRow').children[pos].classList.add('miss');
  $('#why').innerHTML='<div class=reason><b>Проверь часть № '+(pos+1)+' · '+tiles[order[pos]].replace('/','')+'</b><br>'+x[11]+'</div>';showResponse();return
 }
 a.phase='win';let r=skill(i,j)||{stage:0},counted=!r.passed||r.next<=today();
 if(a.help){r.stage=0;r.next=today()}
 else if(counted){r.next=dateKey(numDate(today())+[1,3,7,14,30][Math.min(r.stage,4)]*clockDay);r.stage=Math.min(r.stage+1,4)}
 r.passed=true;if(reviewList)markGoal('words');else if(i>=7||passes(i)>=lessons[i].length-1)markGoal('learn');coachBook.skills[stepKey(i,j)]=r;
 let next=j+1<lessons[i].length?j+1:lessons[i].findIndex((_,k)=>!skill(i,k)?.passed);
 if(!reviewList){coachBook.active=next!==-1;coachBook.place=[i,next===-1?j:next];if(i<7)XP.here=i}
 let xp=0;if(r.earned!==today()&&counted){xp=a.help?1:3;r.earned=today();earn(xp)}save();
 let proceed=reviewList?(reviewList.length?go('Следующее повторение','nextReview()'):go('На главную','route(0)')):next!==-1?go('Следующий шаг →','tutor('+i+','+next+')'):i<7?go('Карточки урока →','cardsNow('+i+')'):go('К грамматике','route(3)');
 lessonShell('<div class="example victory"><div class=sampleLine><strong lang=ko>'+x[12]+'</strong>'+soundRow(x[12])+'</div><p>'+x[8]+'</p></div><div class="reason yes"><b>'+(xp?'+'+xp+' XP · ':'')+'Получилось!</b> '+(a.help?'Вернись к этому шагу чуть позже сегодня и попробуй без подсказки.':'Повтори вслух. Следующая проверка '+new Date(numDate(r.next)).toLocaleDateString('ru',{day:'numeric',month:'long',timeZone:'UTC'})+'.')+'</div><div class=modes>'+proceed+btn('Ещё раз','recall()')+btn('Все шаги','outline()')+'</div>')
}
function nextReview(){let q=trek.reviewList;tutor(...q[0],q.slice(1))}

// Korean letter names are not the syllables used to demonstrate sounds.
const letterNotes=[
 'а · короткая черта вправо','й + а · две черты вправо','открытый звук между «о» и «а» · губы расслаблены','й + ㅓ · две черты влево','о · губы округлены, черта вверх','й + о · две черты вверх','у · черта вниз','й + у · две черты вниз','произнеси «у» без округления губ','и · одна вертикаль',
 'киёк · близко к «к», между гласными часто «г»','ниын · н','тигыт · т, между гласными часто д','риыль · короткий удар языком, в конце близко к л','миым · м','пиып · п, между гласными часто б','сиот · с, перед ㅣ звук мягче, ближе к щ','иын · в начале молчит, в конце носовой звук ng','чиыт · близко к ч, между гласными звонче','чхиыт · ч с выдохом','кхиык · к с выдохом','тхиыт · т с выдохом','пхиып · п с выдохом','хиыт · лёгкий выдох',
 'похоже на э · перемычка между линиями','похоже на э · черта слева','й + ㅐ','й + ㅔ','ㅗ + ㅏ · слитно, примерно «уа»','ㅗ + ㅐ · близко к «уэ»','ㅗ + ㅣ · часто похоже на ㅞ','ㅜ + ㅓ · слитно','ㅜ + ㅔ · близко к «уэ»','ㅜ + ㅣ · слитно','ㅡ + ㅣ · скольжение к и, звучание зависит от позиции',
 'напряжённая ㄱ','напряжённая ㄷ','напряжённая ㅂ','напряжённая ㅅ','напряжённая ㅈ'
];
function alphabet(n=0){
 custom(0);
 show('<div class=teach><div class=row>'+btn('‹ Все шаги','outline()','textbtn')+btn('Как учить','strategy()','textbtn')+'</div><h2>Хангыль по буквам</h2><p>Сначала выучи 10 гласных и 14 согласных. Остальные 16 оставь на пятый урок. Нажми на букву, чтобы услышать её в слоге. Русские звуки служат ориентиром.</p><div class=alphaGrid><div>'+[[0,10,'Гласные'],[10,24,'Согласные'],[24,35,'Дополнительные гласные'],[35,40,'Напряжённые согласные']].map(([a,b,t])=>'<h3>'+t+'</h3><div class=letterKeys>'+chars.slice(a,b).map((c,j)=>btn(c,'letterAt('+(j+a)+',true)','sampleKey')).join('')+'</div>').join('')+'</div><div id=alphaInfo></div></div></div>');letterAt(n,false)
}
function letterAt(n,playNow){
 let vowel=n<10||n>=24&&n<35,k=charAudio[n],c=chars[n],i=n<10?0:n<24?1:4;
 document.querySelectorAll('.letterKeys button').forEach((b,j)=>b.setAttribute('aria-pressed',j===n));
 $('#alphaInfo').innerHTML='<div class=example><div class=sampleLine><strong>'+c+' → '+k+'</strong>'+soundRow(k)+'</div><p>'+letterNotes[n]+'</p><p>'+(vowel?'Поставь немой ㅇ и добавь эту гласную.':'Послушай начало слога с ㅏ. Пример показывает звук в слоге.')+'</p><div class=modes>'+btn('Написать','ci='+n+';route(4)')+go('Разобрать','tutor('+i+','+(i===0?[0,3,1,3,2,3,2,3,2,0][n]:i===1?([11,14].includes(n)?0:[13,16,17,23].includes(n)?2:1):n<28?0:n<35?1:2)+')')+'</div></div>';
 if(playNow)listen(k)
}
function splitBlock(c){
 let v=c.charCodeAt(0)-44032;
 if(v<0||v>=11172)return [];
 return ['ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor(v/588)],'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'[Math.floor(v/28)%21],' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'[v%28].trim()].filter(Boolean)
}
function explainBlocks(k){
 let blocks=[...k].filter(c=>splitBlock(c).length);
 return '<div class=compare>'+blocks.map((c,i)=>btn(c,'readBlock('+i+')','sampleKey')).join('')+'</div><div id=blockInfo></div><div class=muted>Выбери слог выше. Запись слова поможет услышать, как буквы звучат вместе.</div>'+soundRow(k)
}
let currentBlocks;
function openBlocks(k){currentBlocks=[...k].filter(c=>splitBlock(c).length);popup('Читаем по слогам',explainBlocks(k));readBlock(0)}
function readBlock(p){
 let c=currentBlocks[p],[a,v,f]=splitBlock(c);
 document.querySelectorAll('#drawer .compare button').forEach((b,i)=>b.setAttribute('aria-pressed',p===i));
 $('#blockInfo').innerHTML=tokens(a+':начало|'+v+':гласная'+(f?'|'+f+':конец':''))+'<p>'+(a==='ㅇ'?'В начале ㅇ молчит. ':'Начни с '+a+'. ')+('ㅗㅛㅜㅠㅡ'.includes(v)?'Поставь '+v+' снизу. ':'ㅘㅙㅚㅝㅞㅟㅢ'.includes(v)?'Гласная '+v+' занимает низ и правую часть. ':'Напиши '+v+' справа. ')+(f?'Под всем блоком стоит '+f+'. Это патчим.':'После гласной согласной нет.')+'</p>'+btn('Как собрать слог','tutor('+(f?'3,0':'2,0')+')','textbtn')
}
const labExamples=[
 ['Кто я?',5,0,'Тема + кто я + связка. Выбери имя или профессию. Проверь последнюю букву перед связкой.',[
 ['Юна','저는:я|유나:Юна|예요:связка','저는 유나예요','Я Юна. В 나 нет нижней согласной.'],
 ['Студент','저는:я|학생:студент|이에요:связка','저는 학생이에요','Я студент. В 학생 есть конечная ㅇ.'],
 ['Учитель','저는:я|선생님:учитель|이에요:связка','저는 선생님이에요','Я учитель. Последний звук в 님 обозначен ㅁ.']]],
 ['Что делаю?',6,1,'Предмет + частица объекта + действие. Меняй предмет и следи, какая частица нужна. Тему «я» здесь подразумеваем.',[
 ['Вода','물:вода|을:что?|마셔요:пью','물을 마셔요','Пью воду. После ㄹ нужна 을. Слышится [무를].'],
 ['Кофе','커피:кофе|를:что?|마셔요:пью','커피를 마셔요','Пью кофе. После ㅣ нужна 를.'],
 ['Рис','밥:рис|을:что?|먹어요:ем','밥을 먹어요','Ем рис. После ㅂ нужна 을. Действие тоже изменилось.'],
 ['Корейский','한국어:корейский|를:что?|공부해요:учу','한국어를 공부해요','Учу корейский. 어 заканчивается гласной.']]],
 ['Где или куда?',6,3,'Назови место. Для направления возьми 에. Для действия в этом месте — 에서. Для местонахождения предмета — 에 с 있어요.',[
 ['Домой','집:дом|에:куда|가요:иду','집에 가요','Иду домой. Дом — цель движения.'],
 ['Дома','집:дом|에서:где|공부해요:учусь','집에서 공부해요','Учусь дома. Учёба происходит в этом месте.'],
 ['В школу','학교:школа|에:куда|가요:иду','학교에 가요','Иду в школу. Снова направление.'],
 ['В комнате','책이:книга|방에:в комнате|있어요:находится','책이 방에 있어요','Книга в комнате. Мы описываем её местонахождение.']]],
 ['Как попросить?',6,4,'Предмет + количество по желанию + 주세요. При заказе можно опустить частицу объекта.',[
 ['Вода','물:вода|주세요:дайте','물 주세요','Воды, пожалуйста.'],
 ['Кофе','커피:кофе|주세요:дайте','커피 주세요','Кофе, пожалуйста.'],
 ['Стакан воды','물:вода|한:один|잔:стакан|주세요:дайте','물 한 잔 주세요','Дайте один стакан воды. Количество идёт после предмета.']]],
 ['Когда?',7,1,'Начни с указания времени. Окончание глагола подбирай по смыслу. Сравни три готовых примера.',[
 ['Вчера','어제:вчера|영화를:фильм|봤어요:смотрел','어제 영화를 봤어요','Вчера смотрел фильм. Прошлое видно по ㅆ в 봤.'],
 ['Сейчас','지금:сейчас|책을:книгу|읽고 있어요:читаю','지금 책을 읽고 있어요','Сейчас читаю книгу. 고 있어요 показывает процесс.'],
 ['Завтра','내일:завтра|서울에:в Сеул|갈 거예요:поеду','내일 서울에 갈 거예요','Завтра поеду в Сеул. Форма 갈 거예요 передаёт план.']]]
];
function phraseLab(n=1){
 custom(4);
 show('<div class=teach>'+btn('‹ Все шаги','outline()','textbtn')+'<h2>Собери свою фразу</h2>'+btn('Подставить своё слово','nounPractice()')+'<p>Начни с того, что хочешь сказать. Нажимай на варианты и наблюдай, как меняются слова и окончания. Прочти фразу до включения записи.</p><div class=labGrid><div class=labMenu>'+labExamples.map(([title],j)=>btn('<b>'+(j+1)+'</b>'+title,'phraseLab('+j+')','substep '+(n===j?'selected':''))).join('')+'</div><div><p>'+labExamples[n][3]+'</p><div id=labResult></div></div></div></div>');labPick(n,0)
}
function labPick(n,j){
 stopClip();let [,i,h,,rows]=labExamples[n],[,parts,k,why]=rows[j];
 $('#labResult').innerHTML='<div class=compare>'+rows.map(([l],z)=>btn(l,'labPick('+n+','+z+')',z===j?'primary':'soft')).join('')+'</div><div class=example>'+tokens(parts)+'<div class=sampleLine><strong lang=ko>'+k+'</strong>'+soundRow(k)+'</div><p>'+why+'</p></div><div class=modes>'+go('Попробовать самому','tutor('+i+','+(n===4&&j===2?2:h)+')')+btn('Разобрать слоги','openBlocks('+JSON.stringify(k)+')')+'</div>'
}
function ruleBox(i){
 return '<div class=ruleDetail><b>Как построить</b><br>'+grammarNotes[i]+'<div class=modes>'+btn('По слогам','openBlocks('+JSON.stringify(gram[i][2])+')','textbtn')+btn('Порядок слов','tutor(6,0)','textbtn')+'</div></div>'
}
function explainMistake(){
 let {a}=q;let unitNo=groups.findIndex(g=>g.includes(a));
 let chosen=q.opts[q.choice],other=chosen&&chosen!==a?'<div class=reason>Твой выбор · '+chosen.k+' — '+chosen.v+soundRow(chosen.k)+'</div>':'';
 let desc=[...a.k].filter(c=>splitBlock(c).length).map(c=>c+' = '+splitBlock(c).join(' + ')).join(' · ');
 let note=grammarNotes[gram.findIndex(g=>g[2]===a.k)]||rules[unitNo];
 popup('Почему '+a.k+'?', '<b>'+a.v+'</b>'+soundRow(a.k)+other+'<div class=ruleDetail>'+desc+'</div><p class=lines>'+note+'</p>'+btn('Вернуться к тесту','closeSelf()'))
}

// Apply a frame to a learner's own noun without sending the text anywhere.
function nounPractice(){
 popup('Подставь своё слово','<p>Впиши имя или предмет хангылем без частиц. Можно нажать на готовое слово.</p><div class=compare>'+['유나','학생','책','물','커피','친구','한국어'].map(k=>btn(k,'nounInput("'+k+'")','sampleKey')).join('')+'</div><input id=myNoun placeholder="Например, 물" lang=ko maxlength=24 aria-label="Слово на корейском" autocomplete=off><div id=nounAnswer aria-live=polite></div>');
 $('#myNoun').oninput=e=>nounInput(e.target.value,false);nounInput('물')
}
function nounInput(k,set=true){
 if(set)$('#myNoun').value=k;
 k=k.normalize('NFC').trim();
 if(!/^[가-힣]{1,24}$/.test(k)){$('#nounAnswer').textContent='Нужны целые корейские слоги без пробелов. Например, 학교.';return}
 let c=k.at(-1),f=splitBlock(c)[2],names=['Тема','Кто или что?','Объект действия','Это…'],endings=f?['은','이','을','이에요']:['는','가','를','예요'];
 $('#nounAnswer').innerHTML='<div class=ruleDetail>Последний слог <b>'+c+'</b> '+(f?'заканчивается согласной <b>'+f+'</b>.':'заканчивается гласной.')+'</div>'+endings.map((a,j)=>'<div class="row attach"><span>'+names[j]+'</span><strong>'+k+'<em>'+a+'</em></strong></div>').join('')+'<p>Выбирай одну строку по роли слова. Для «пью воду» нужен объект 물을. Для «это вода» нужна связка 물이에요.</p>'+btn('Разобрать по слогам','openBlocks(document.getElementById("myNoun").value.trim().normalize())')
}
function deepLink(){
 const filmMatch=/^#video-([1-9]|10)$/.exec(location.hash);
 if(filmMatch){watchFilm(+filmMatch[1]-1);return}
 switch(location.hash){
  case '#videos':films();return;
  case '#start':tutor(0,0);break;
  case '#steps':outline();break;
  case '#letters':alphabet();break;
  case '#phrases':phraseLab();break;
  case '#plan':case '#topik':goalPage();break;
  case '#books':bookShelf();break;
  case '#dialogs':dialogues();break;
  case '#quick':quickHub();break;
  case '#write':writingHub();break;
  case '#sound':voiceSet(0);break;
  case '#grammar':route(3);break;
  default:route(0);return
 }
 if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+location.search)
}
window.addEventListener('hashchange',deepLink);
