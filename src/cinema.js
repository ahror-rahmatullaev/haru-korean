// Keep playback position independent from study progress and test scores.
drawings.films='<rect x="1" y="5" width="30" height="23" rx="7" fill="#5e60dc"/><rect x="1" y="3" width="30" height="22" rx="7" fill="#8c8aff"/><path d="M13 8.5L23 14L13 20Z" stroke="white" fill="white" stroke-linejoin="round" stroke-width="2"/>';
const cinemaState=s.cinema??={at:{},finished:{},answers:{},speed:1};
const mediaRoot='assets/lessons/';
const lessonFile=(i,type)=>mediaRoot+(type!=='png'&&cinemaState.narrator==='e'?'e':'')+String(i+1).padStart(2,'0')+'.'+type+(location.hostname.endsWith('github.io')?'?v=motion2':'');
function voiceSwitch(i,sound){
 return '<div class=filmVoices><span>Голос урока</span>'+['Ксения','Евгений'].map((name,n)=>{
  let active=(cinemaState.narrator==='e')===!!n;
  return '<button aria-pressed="'+active+'" onclick="changeNarrator('+i+','+sound+','+n+')">'+(active?'✓ ':'')+name+'</button>'
 }).join('')+'</div>'
}
function changeNarrator(i,sound,n){
 const el=$('#lessonMedia'),time=el.ended?0:el.currentTime;
 cinemaState.narrator=n?'e':'k';save();
 watchFilm(i,null,sound,true,time)
}
const screenTime=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
const movieTheme=i=>'movieTheme'+(i%3);
// Times from the first edition refer to a different recording. Keep the old bookmarks.
if(!cinemaState.motion){
 cinemaState.originalAt=cinemaState.at;cinemaState.at={};cinemaState.motion=true
}
const filmPosition=i=>cinemaState.at[i]||0;
const movieTopics=['Хангыль','Речь','Поступление'];
const topicFor=i=>i<5?0:i<8?1:2;
const movieChecks=[
 ['Как записать гласную «у»?',['오','우','으'],1,'У 우 короткая черта направлена вниз. У 오 она смотрит вверх.'],
 ['Замени кружок в 아 на квадрат ㅁ. Что получится?',['마','나','하'],0,'Начальная ㅁ даёт «м», а справа остаётся ㅏ.'],
 ['Как записать «дерево»?',['바다','우유','나무'],2,'В 나 гласная справа, в 무 она внизу. Вместе 나무.'],
 ['Где кружок передаёт носовой звук?',['아','우','공'],2,'В 공 он внизу, в конце слога. В начале слога ㅇ молчит.'],
 ['В каком слове есть напряжённая согласная?',['쌀','사과','개'],0,'У 쌀 две буквы ㅅ образуют одну напряжённую ㅆ.'],
 ['Как сказать «Я студент»?',['저는 학생예요','저는 학생이에요','이름이 뭐예요?'],1,'Слово 학생 заканчивается на согласную ㅇ, поэтому нужна связка 이에요.'],
 ['Как сказать «Занимаюсь дома»?',['집에 가요','집에 공부해요','집에서 공부해요'],2,'Для места занятия выбери 에서. Частица 에 в первой фразе показывает направление.'],
 ['Как сказать «Сегодня не могу пойти»?',['오늘은 못 가요','오늘은 안 가요','내일 갈 거예요'],0,'못 указывает на невозможность. 안 просто отрицает действие.'],
 ['Интервьюер говорит быстро. Как попросить его говорить медленнее?',['다시 말씀해 주세요','천천히 말씀해 주세요','한국에서 공부하고 싶어요'],1,'천천히 значит «медленно». 다시 значит «ещё раз».'],
 ['Приём заявок идёт 월요일부터 목요일까지. Когда последний день?',['В понедельник','В пятницу','В четверг'],2,'Ищи слово перед 까지. Это 목요일, четверг. 부터 указывает начало периода.']
];
function suggestedFilm(){
 let i=cinemaState.last;
 if(i==null)return coachBook.active?readAt()[0]:nextIdx();
 if(filmPosition(i)>0||!cinemaState.finished[i])return i;
 return Math.max(0,episodes.findIndex((_,n)=>!cinemaState.finished[n]))
}
function videoBanner(i=suggestedFilm()){
 let v=episodes[i];
 return '<div class="movieBanner '+movieTheme(i)+'">'+btn('<span class="bigPlay"></span><span><small>'+(filmPosition(i)?'Продолжить с '+screenTime(filmPosition(i)):'Видеоурок '+(i+1)+' · '+screenTime(v.duration))+'</small><b>'+v.title+'</b></span>','watchFilm('+i+')','playBanner')+btn('Все видео '+art('arrow'),'films()','allFilms')+'</div>'
}
function films(group=-1){
 custom(12);
 if(location.protocol!=='file:')history.replaceState(null,'','#videos');
 let i=suggestedFilm(),v=episodes[i],done=Object.keys(cinemaState.finished).length;
 let cards=episodes.map((e,n)=>{
  if(group!==-1&&topicFor(n)!==group)return '';
  return btn('<span class="filmCover '+movieTheme(n)+'"><small>'+(cinemaState.finished[n]?'✓ ':'')+String(n+1).padStart(2,'0')+'</small><b lang=ko>'+e.cover+'</b><span class=movieTime>'+screenTime(e.duration)+'</span><i class=bigPlay></i></span>'+meter(filmPosition(n)||(cinemaState.finished[n]?e.duration:0),e.duration)+'<strong>'+e.title+'</strong><small>'+e.steps.length+(e.steps.length===5?' тем · ':' темы · ')+movieTopics[topicFor(n)]+(cinemaState.answers[n]?' · тест ✓':'')+'</small>','watchFilm('+n+')','filmCard')
 }).join('');
 show('<div class=movies><div class=row><h2>Видеоуроки</h2><b class=muted>'+done+' из '+episodes.length+'</b></div><p>36 разборов с анимацией. Пиши за карандашом, слушай и повторяй. В плеере можно выбрать голос.</p>'+videoHero(i,v)+'<div class=movieGroups>'+['Все',...movieTopics].map((a,n)=>btn(a,'films('+(n-1)+')',n===group+1?'chosen':'')).join('')+'</div><div class=filmGrid>'+cards+'</div></div>')
}
function videoHero(i,v){
 return '<div class="movieHero '+movieTheme(i)+'"><div><small>'+(filmPosition(i)?'ПРОДОЛЖИТЬ  ·  '+screenTime(filmPosition(i)):'УРОК '+(i+1)+'  ·  '+screenTime(v.duration))+'</small><h2>'+v.title+'</h2>'+btn('▶  Смотреть','watchFilm('+i+',null,false,true)','watchNow')+btn(art('sound')+' Аудио','watchFilm('+i+',null,true,true)','audioNow')+'</div><div class=movieTiles lang=ko>'+v.steps[0].parts.split('|').slice(0,2).map(x=>'<b>'+x.split(':')[0]+'</b>').join('')+'</div></div>'
}
function mediaStrip(i,j){
 return '<div class=mediaStrip>'+btn(art('films')+'Видео по шагу','watchFilm('+i+','+j+',false,true)','soft')+btn(art('sound')+'Послушать разбор','hearStep('+i+','+j+')','soft')+'<div id=stepPlayer hidden></div></div>'
}
function playLessonMedia(el){
 el.play().catch(err=>{if(err.name!=='AbortError'&&el.isConnected)flash('Нажми ▶ в плеере, чтобы начать.')})
}
function hearStep(i,j){
 const parent=$('#stepPlayer'),e=episodes[i],step=e.steps[j];
 if(!parent)return;
 stopClip();parent.hidden=false;
 parent.innerHTML='<audio controls preload="metadata" aria-label="Объяснение на русском"></audio><small>Объяснение шага · '+screenTime(step.start)+' – '+screenTime(e.steps[j+1]?.start??e.duration)+'</small>';
 const a=parent.querySelector('audio'),end=e.steps[j+1]?.start??e.duration;
 a.onplay=()=>{if(a.currentTime<step.start||a.currentTime>=end-.1)a.currentTime=step.start};
 a.ontimeupdate=()=>{if(a.currentTime>=end&&!a.paused){a.pause();a.currentTime=step.start}};
 a.onerror=()=>{parent.innerHTML='Не удалось загрузить запись. '+btn('Повторить','hearStep('+i+','+j+')','textbtn')};
 a.src=lessonFile(i,'mp3');a.currentTime=step.start;a.playbackRate=cinemaState.speed;playLessonMedia(a)
}
function seekMovie(seconds){
 const m=$('#lessonMedia');
 m.currentTime=Math.max(0,seconds);playLessonMedia(m);
 if($('.movieViewport').getBoundingClientRect().top<55)$('.movieViewport').scrollIntoView({block:'center'})
}
function watchFilm(i,j=null,sound=false,auto=false,from=null){
 const v=episodes[i];if(!v)return films();
 custom(12);
 if(location.protocol!=='file:')history.replaceState(null,'','#video-'+(i+1));
 const start=from??(j===null?filmPosition(i):v.steps[j].start);

 const media=sound?'<div class="radioBoard '+movieTheme(i)+'"><small>АУДИОУРОК · '+(i+1)+'</small><b id=currentSample lang=ko></b><p id=currentVoice></p></div><audio id=lessonMedia controls></audio>':'<video playsinline controls id=lessonMedia poster="'+lessonFile(i,'png')+'"></video><div id=filmCaption></div>';
 const chapters=v.steps.map((step,n)=>btn('<span>'+screenTime(step.start)+'</span>'+step.title,'seekMovie('+step.start+')','chapter')).join('');
 const script=v.steps.map(step=>'<h3>'+step.title+'</h3>'+step.beats.map(([tm,l],k)=>btn('<small>'+screenTime(tm)+'</small><span>'+l+(k===6?' · '+step.gloss:'')+'</span>','seekMovie('+tm+')','cue')).join('')).join('');
 show('<div class=movies><div class="row movieTop">'+btn('‹ Все видео','films()','textbtn')+'<span>Урок '+(i+1)+' из '+episodes.length+'</span></div><h2>'+v.title+'</h2>'+
 '<div class=movieLayout><div>'+voiceSwitch(i,sound)+'<div class=movieViewport>'+media+'</div><div id=movieError role=status hidden></div>'+
 '<div class=movieControls>'+btn('↺ 10 с','seekMovie(document.getElementById("lessonMedia").currentTime-10)','soft')+
 '<select id=movieSpeed aria-label="Скорость воспроизведения">'+[.65,.8,1,1.25,1.5].map(n=>'<option value="'+n+'">'+String(n).replace('.',',')+'×</option>').join('')+'</select>'+
 btn(sound?'▶ Видео':art('sound')+'Только аудио','swapMovie('+i+','+!sound+')','soft')+
 '<a download href="'+lessonFile(i,sound?'mp3':'mp4')+'">'+(sound?'MP3':'MP4')+' ↓</a></div>'+
 '<label class=waitForMe><input type=checkbox id=movieWait '+(cinemaState.wait?'checked':'')+'> Пауза перед ответом</label></div>'+
 '<div class=chapters><h3>Темы урока</h3>'+chapters+'<div id=toPractice></div></div></div>'+
 '<div class=movieQuiz><small>ПРОВЕРЬ СЕБЯ</small><h3>'+movieChecks[i][0]+'</h3><div>'+movieChecks[i][1].map((l,n)=>btn(l,'movieResponse('+i+','+n+',this)','soft')).join('')+'</div><p role=status id=answerFilm></p></div>'+
 '<div class="row afterMovie">'+btn('С начала','seekMovie(0)','textbtn')+(i<9?go('Урок '+(i+2)+' →','watchFilm('+(i+1)+')'):go('Перейти к плану TOPIK','goalPage()'))+'</div>'+
 '<details class=movieScript><summary>Текст урока с таймкодами</summary>'+script+'</details></div>');
 const a=$('#lessonMedia'),speed=$('#movieSpeed'),wait=$('#movieWait'),sub=[...document.querySelectorAll('.cue')],chap=[...document.querySelectorAll('.chapter')],lines=v.steps.flatMap(x=>x.beats);
 let atStep=-1,atLine=-1,lastSecond=-1,prev=start;
 function sync(t){
  const ix=Math.max(0,v.steps.findLastIndex(x=>x.start<=t+.025)),line=Math.max(0,lines.findLastIndex(x=>x[0]<=t+.025)),step=v.steps[ix];
  if(atStep!==ix){
   atStep=ix;chap.forEach((el,n)=>el.classList.toggle('live',n===ix));
   $('#toPractice').innerHTML=i<8?btn('Практика по теме →','tutor('+i+','+ix+')','textbtn'):i===8?btn('Практика диалогов →','dialogues()','textbtn'):btn('Практика письма →','writingHub()','textbtn')
  }
  if(line!==atLine){
   atLine=line;sub.forEach((el,n)=>el.classList.toggle('live',n===line));
   const k=line%8,spoken=lines[line][1];
   if(!sound)$('#filmCaption').textContent=k===4?'Повтори вслух · '+spoken:k===6?spoken+' · '+step.gloss:spoken;
   if(sound){
    $('#currentSample').textContent=k===5?step.hint:k===4||k===6?spoken:k===7?step.lines[4][1]:step.parts.split('|').map(x=>x.split(':')[0]).join('  ');
    $('#currentVoice').textContent=k===4?'Послушай и повтори':k===6?step.gloss:spoken
   }
  }
  const gate=step.lines[4][0]-2.4;
  if(wait.checked&&!a.paused&&prev<gate&&t>=gate&&t<gate+1){a.pause();flash('Ответь вслух и нажми ▶ для проверки.')}
  prev=t
 }
 sync(start);
 speed.value=cinemaState.speed;
 speed.onchange=()=>{a.playbackRate=cinemaState.speed=+speed.value;save()};
 wait.onchange=()=>{cinemaState.wait=wait.checked;save()};
 a.onloadedmetadata=()=>{if(start>0&&!a.currentTime)a.currentTime=start;a.playbackRate=cinemaState.speed};
 a.onseeked=()=>{if(a.isConnected)sync(a.currentTime)};
 a.ontimeupdate=()=>{
  if(!a.isConnected||!a.readyState)return;
  sync(a.currentTime);
  if(lastSecond!==Math.floor(a.currentTime)&&!a.ended&&a.currentTime>0){
   cinemaState.last=i;lastSecond=Math.floor(a.currentTime);cinemaState.at[i]=a.currentTime;save()
  }
 };
 a.onended=()=>{cinemaState.finished[i]=true;cinemaState.at[i]=0;cinemaState.last=i;save();flash('Урок завершён. Ответь на вопрос под видео.')};
 a.onerror=()=>{
  let error=$('#movieError');if(!a.isConnected||!error)return;
  error.hidden=false;error.innerHTML='Не удалось открыть запись. '+btn('Повторить','watchFilm('+i+',null,'+sound+',true)','textbtn')+btn(sound?'Открыть видео':'Послушать аудио','swapMovie('+i+','+!sound+')','textbtn')
 };
 a.preload='metadata';a.src=lessonFile(i,sound?'mp3':'mp4');if(start>0)a.currentTime=start;if(auto)playLessonMedia(a)
}
function swapMovie(i,sound){
 let a=$('#lessonMedia');watchFilm(i,null,sound,!a.paused,a.currentTime)
}
function movieResponse(i,n,b){
 const ok=movieChecks[i][2]===n;
 b.closest('.movieQuiz').querySelectorAll('button').forEach(el=>el.classList.remove('rightFilm','wrongFilm'));
 b.classList.add(ok?'rightFilm':'wrongFilm');
 $('#answerFilm').textContent=ok?'Верно! '+movieChecks[i][3]:'Попробуй ещё раз. '+movieChecks[i][3];
 if(ok){cinemaState.answers[i]=true;save()}
}
