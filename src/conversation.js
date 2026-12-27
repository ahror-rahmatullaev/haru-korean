const sceneQuestions=[
 ['Быт','Как представилась собеседница?','Юна','Мина','Суа','저는 …예요 — способ представиться. Попробуй заменить 유나 своим именем.'],
 ['Быт','Сколько стоит заказ?','3 000 вон','1 000 вон','2 000 вон','삼천 значит три тысячи, 원 — вона. При повторении сначала назови количество, потом цену.'],
 ['Кампус','Куда идут собеседники?','В библиотеку','На занятие','В столовую','도서관에 показывает направление. 같이 갈까요? — предложение пойти вместе.'],
 ['Учёба','Зачем человек учит корейский?','Хочет поехать в Корею','Нужен экзамен','Для работы','Форма 고 싶어요 выражает желание. Найди глагол прямо перед 고.'],
 ['Быт','Когда решили встретиться?','Завтра в три','Сегодня в три','Завтра в два','오늘은 못 가요 исключает сегодня. 내일 — завтра. Слушай до последней реплики.'],
 ['Поступление','Что просят сделать в конце?','Написать имя','Перевести диплом','Принести паспорт','이름 — имя. 기만 하면 돼요 означает «достаточно сделать только это».']
];
extraScenes.forEach(([row,metadata])=>{talks.push(row);sceneQuestions.push(metadata)});
const progress=s.goalStudy??={dialog:{},books:{},days:{},results:[],notes:{},exam:'2027-04-11',start:today(),minutes:60,target:140,focus:'auto',quick:{}};
let sceneGroup='Все',sceneView='both',sceneRole=-1,sceneSlow=false,sceneIndex=0;
const sceneText=(n,j)=>talks[n][j+1].split('|');
const sceneKey=(n,j)=>sceneText(n,j)[0];
const categories=['Все','Быт','Кампус','Учёба','Поступление','Экзамен'];
function dialogues(){
 custom(5);
 const rows=sceneQuestions.map((v,j)=>j).filter(j=>sceneGroup==='Все'||sceneQuestions[j][0]===sceneGroup);
 show('<div class="shelf"><div class=row><span class=tag>Практика на слух</span>'+btn('Проверить звук','audioTest()','textbtn')+'</div><h2>Диалоги на каждый день</h2><p>Сначала послушай разговор целиком, затем ответь на вопрос и сыграй одну из ролей. Ситуации и условия грантов в примерах вымышлены.</p>'+
 '<div class=segments>'+categories.map((v,i)=>btn(v,'sceneGroup=categories['+i+'];dialogues()',v===sceneGroup?'on':'')).join('')+'</div>'+
 '<div class=libraryGrid>'+rows.map(j=>btn('<div class="shelfTop">'+art(['chat','voice','book','exam','graph'][categories.indexOf(sceneQuestions[j][0])-1])+'<small>'+sceneQuestions[j][0]+' · '+String(j+1).padStart(2,'0')+'</small></div><b>'+talks[j][0]+'</b><span>'+(progress.dialog[j]?.ok?'✓ Вопрос решён':progress.dialog[j]?'Повторить вопрос':'4 реплики · 1 вопрос')+'</span>','dialogAt('+j+')','scenario')).join('')+'</div>'+
 '<details><summary>Чтение · 7 текстов по сложности</summary>'+texts.map((x,j)=>btn((j+1)+'. '+x[0],'readText('+j+')','listbtn')).join('')+'</details></div>')
}
function dialogAt(n){
 custom(5);talk=n;sceneRole=-1;sceneView='audio';sceneIndex=0;
 progress.lastTalk=n;save();
 let [theme,question,...rest]=sceneQuestions[n];
 show('<div class="shelf scene"><div class=row>'+btn('‹ Все диалоги','dialogues()','textbtn')+'<span class=tag>'+theme+' · '+(n+1)+' / '+talks.length+'</span></div><h2>'+talks[n][0]+'</h2>'+
 '<div class=audioDeck><div class=row><b id=scTitle>Послушай без подсказок</b>'+btn('1×','toggleSpeed()','paceButton')+'</div><div class=waveBar>'+Array.from({length:36},(_,m)=>'<i style="height:'+(10+(m*7%17)+(m*4%11))+'px;animation-delay:-'+(m%7)/10+'s"></i>').join('')+'</div>'+
 '<div class=row><button id=scPlay class=primary onclick="playScene()">▶ Весь диалог</button>'+btn('Проверить звук','audioTest()','textbtn')+'</div></div>'+
 '<div class=segments>'+['На слух','한국어','С переводом'].map((l,j)=>btn(l,'sceneView=[\'audio\',\'ko\',\'both\']['+j+'];renderLines()','switchScene')).join('')+'</div>'+
 '<div id=chatLines></div><div class=roleBox><b>Твоя роль</b><div class=segments>'+['Слушаю','Я — А','Я — Б'].map((l,j)=>btn(l,'changeRole('+(j-1)+')','actRole')).join('')+'</div><p id=roleHint></p></div>'+
 '<div class=sceneQuiz><small>Проверка понимания</small><h3>'+question+'</h3><div class=pickRule>'+shuffle([0,1,2]).map(z=>btn(rest[z],'sceneAnswer(this,'+z+')','ruleOption')).join('')+'</div><div id=scResult role=status></div></div>'+
 '<div class=modes>'+go('Следующий диалог →','dialogAt('+(n+1)%talks.length+')')+btn('К плану','goalPage()')+'</div></div>',true);
 renderLines();talks[n].slice(1).forEach((_,i)=>preloadVoice(sceneKey(n,i)))
}
function renderLines(){
 document.querySelectorAll('.switchScene').forEach((e,j)=>e.classList.toggle('on',sceneView===['audio','ko','both'][j]));
 document.querySelectorAll('.actRole').forEach((e,j)=>e.classList.toggle('on',sceneRole===j-1));
 $('#roleHint').textContent=sceneRole<0?'Выбери роль, чтобы делать паузу перед своими репликами.':'Скажи свою реплику вслух. Нажми «Дальше», чтобы услышать собеседника. Для записи и сравнения нажми на микрофон.';
 $('#chatLines').innerHTML=talks[talk].slice(1).map((l,j)=>{
  const [k,ru]=l.split('|');
  return '<div class="bubble '+(j%2?'right':'')+(j%2===sceneRole?' mine':'')+'" id="line'+j+'"><b>'+(j%2?'Б':'А')+'</b><div><button class=hearLine onclick="linePlay('+j+')" aria-label="Слушать реплику '+(j+1)+'">'+art('sound')+'<span lang=ko>'+(sceneView==='audio'?'Реплика '+(j+1):k)+'</span></button>'+(sceneView==='both'?'<p>'+ru+'</p>':'')+'</div>'+btn(art('voice'),'lineRecord('+j+')','lineRecord').replace('<button','<button aria-label="Повторить реплику '+(j+1)+'"')+'</div>'
 }).join('');
 if(sceneRun)$('#line'+sceneIndex)?.classList.add('speaking')
}
function changeRole(role){stopClip();sceneRole=role;sceneIndex=0;if(role>=0&&sceneView==='audio')sceneView='ko';renderLines();resetSceneButtons()}
function toggleSpeed(){sceneSlow=!sceneSlow;$('.paceButton').textContent=sceneSlow?'0,75×':'1×';player.playbackRate=sceneSlow?.75:1;if(playing)playing.playbackRate.value=player.playbackRate}
function lineRecord(j){
 const n=talk,mode=sceneView;
 studio(sceneKey(n,j));
 fromVoice=()=>{dialogAt(n);sceneView=mode;renderLines()}
}
function resetSceneButtons(){
 if(!$('#scPlay'))return;
 $('#scPlay').textContent='▶ Весь диалог';$('#scTitle').textContent='Слушай и повторяй';
 $('.audioDeck').classList.remove('playing');document.querySelectorAll('.speaking').forEach(el=>el.classList.remove('speaking'));
}
function linePlay(j){stopClip();const play={voice:j%2?'M1':'F1'};sceneRun=play;sceneIndex=j;$('#line'+j)?.classList.add('speaking');
 listen(sceneKey(talk,j),false,sceneSlow?.75:1,play).then(()=>{if(sceneRun===play){sceneRun=null;resetSceneButtons()}})}
async function playScene(){
 if(sceneRun&&!sceneRun.waiting){stopClip();return}
 let start=sceneRun?.waiting?sceneIndex+1:0;stopClip();
 const n=talk,run=sceneRun={};
 for(let j=start;j<4;j++){
  if(sceneRun!==run)return;
  sceneIndex=j;run.voice=j%2?'M1':'F1';renderLines();
  if(j%2===sceneRole){run.waiting=true;$('#scPlay').textContent='Дальше →';$('#scTitle').textContent='Твоя реплика · '+(j+1);$('.audioDeck').classList.remove('playing');return}
  $('#scPlay').textContent='■ Стоп';$('#scTitle').textContent='Слушаем · '+(j+1)+' / 4';$('.audioDeck').classList.add('playing');
  let ok=await listen(sceneKey(n,j),false,sceneSlow?.75:1,run);
  if(!ok||sceneRun!==run){if(sceneRun===run)stopClip();return}
  await new Promise(r=>setTimeout(r,350))
 }
 if(sceneRun===run){sceneRun=null;resetSceneButtons();$('#scTitle').textContent='Теперь ответь на вопрос';P.read[n]=1;save()}
}
function sceneAnswer(el,j){
 const hit=!j,rec=progress.dialog[talk]??={tries:0,first:hit};
 rec.tries++;el.classList.add(hit?'hit':'miss');el.disabled=true;
 if(hit){
  document.querySelectorAll('.sceneQuiz .ruleOption').forEach(x=>x.disabled=true);
  if(!rec.ok){rec.ok=true;earn(rec.tries===1?4:2)}
  P.read[talk]=1;rec.when=today();markGoal('listen')
 }
 save();
 $('#scResult').innerHTML='<div class="reason '+(hit?'yes':'')+'"><b>'+(hit?'Верно! ':'Послушай ещё раз. ')+'</b>'+sceneQuestions[talk][5]+'</div>'
}
