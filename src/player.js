// Static pages and unpacked file:// copies can load the same small, local sound banks.
const pendingAudio=new Map(), deviceClips=new Map();
let liveStop=null,sceneRun=null,deviceUtterance=null,mediaURL='';
function stopClip(){
 document.querySelectorAll('#lessonMedia,#stepPlayer audio').forEach(el=>el.pause());
 seq++;
 if(sceneRun){sceneRun.cancelled=true;sceneRun=null;resetSceneButtons()}
 if(netAbort)netAbort.abort();
 if(liveStop)liveStop();
 if(deviceUtterance){speechSynthesis.cancel();deviceUtterance=null}
 player.onended=player.onerror=null;player.pause();
 if(mediaURL){URL.revokeObjectURL(mediaURL);mediaURL=''}
 if(playing){playing.onended=null;try{playing.stop()}catch{}playing=null}
 audioEnd();voiceState('');
}
function packLoad(tag,retry=false){
 if(speechPacks[tag])return Promise.resolve(speechPacks[tag]);
 if(pendingAudio.has(tag))return pendingAudio.get(tag);
 const job=new Promise((ok,no)=>{
  const script=document.createElement('script');script.async=true;
  script.src='assets/speech/ko-'+tag+'.js'+(retry?'?retry=1':'');
  const done=()=>{clearTimeout(timer);script.remove();pendingAudio.delete(tag);speechPacks[tag]?ok(speechPacks[tag]):no(Error('pack missing'))};
  const timer=setTimeout(done,8000);
  script.onload=script.onerror=done;document.head.append(script)
 });pendingAudio.set(tag,job);return job
}
function preloadVoice(k){const tag=soundFiles[soundIds.get(k)];if(tag)packLoad(tag).catch(()=>{})}
function getLocal(v,n,id){
 let key=v+n;
 if(deviceClips.has(key))return Promise.resolve(deviceClips.get(key));
 if(offlineUntil>Date.now())return Promise.resolve(null);
 let ctrl=netAbort=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),7000);
 return fetch(localBase+'/audio/'+v+'/'+n,{headers:{'X-Haru':'voice'},signal:ctrl.signal,credentials:'omit',cache:'no-store'}).then(r=>{
  if(!r.ok||!r.headers.get('Content-Type')?.startsWith('audio/mpeg'))throw Error();
  return r.arrayBuffer()
 }).then(b=>{
  if(b.byteLength<900)throw Error();
  let val=encClip(b);deviceClips.set(key,val);return val
 }).catch(()=>{if(id===seq)offlineUntil=Date.now()+15000;return null}).finally(()=>{clearTimeout(timeout);if(netAbort===ctrl)netAbort=null})
}
function awaitAudio(setup,timeout=18000){
 return new Promise(resolve=>{
  let ended=false;
  const done=result=>{if(ended)return;ended=true;clearTimeout(timer);liveStop=null;resolve(result)};
  const timer=setTimeout(()=>done(false),timeout);liveStop=()=>done(false);
  try{setup(done)}catch{done(false)}
 })
}
function byteClip(data){return Uint8Array.from(atob(data),c=>c.charCodeAt(0))}
async function playMedia(data,speed,id,ctx){
 let bytes=byteClip(data);
 if(mediaURL)URL.revokeObjectURL(mediaURL);
 mediaURL=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));
 let ok=await awaitAudio(finish=>{
  player.onerror=()=>finish(false);player.onended=()=>finish(true);
  player.src=mediaURL;player.playsInline=true;player.playbackRate=speed;player.preservesPitch=true;
  player.play().then(()=>{if(id===seq){voiceState('')}}).catch(()=>finish(false))
 },Math.max(12000,bytes.length/3/speed+3000));
 if(id!==seq)return false;
 player.onended=player.onerror=null;
 if(ok)return true;
 player.pause();
 if(!ctx)return false;
 try{
  if(ctx.state!=='running')await ctx.resume();
  const buf=await ctx.decodeAudioData(bytes.buffer);
  if(id!==seq||ctx.state!=='running')return false;
  voiceState('');
  return await awaitAudio(done=>{
   playing=ctx.createBufferSource();playing.buffer=buf;playing.playbackRate.value=speed;
   playing.connect(ctx.destination);playing.onended=()=>{playing=null;done(true)};playing.start()
  },buf.duration/speed*1000+2500)
 }catch{return false}
}
async function fallbackKorean(k,speed){
 if(!window.speechSynthesis)return false;
 const voice=speechSynthesis.getVoices().find(v=>v.localService&&/^ko[-_]/i.test(v.lang));
 if(!voice)return false;
 voiceState('Резервный корейский голос устройства',2400);
 return awaitAudio(done=>{
  let msg=deviceUtterance=new SpeechSynthesisUtterance(k);msg.voice=voice;msg.lang='ko-KR';msg.rate=speed;
  msg.onend=()=>{deviceUtterance=null;done(true)};msg.onerror=()=>done(false);
  speechSynthesis.speak(msg)
 })
}
// A sequence ticket prevents delayed requests from speaking after a new click.
async function listen(k,second=false,rate=slow?.75:1,scene=null){
 if(vocal?.state==='recording')stopRec();
 $('#myRecording')?.pause();
 if(scene&&sceneRun===scene)sceneRun=null;
 stopClip();if(scene)sceneRun=scene;
 const id=seq,ctx=activeAudio(),n=soundIds.get(k),tag=soundFiles[n];
 const v=scene?scene.voice:(speaker!==Number(!!second)?'M1':'F1');
 const channel=v==='M1'?1:0;
 const el=window.event?.target?.closest?.('button')||document.activeElement;
 if(!scene&&el?.tagName==='BUTTON'&&el.isConnected){playBtn=el;el.classList.add('voicing');el.setAttribute('aria-busy','true')}
 $('#soundError').hidden=true;
 const local=localVoiceEnabled&&n>=0&&n<2474&&!(channel?neuralM:neuralF).has(n);
 let spin=setTimeout(()=>{if(id===seq)voiceState(local?'Готовлю голос на Mac…':'Загружаю запись…')},350);
 let ok=false;
 try{
  const packJob=tag?packLoad(tag).catch(()=>id===seq?packLoad(tag,true).catch(()=>null):null):null;
  let sample=local?await getLocal(v,n,id):null;
  const pair=sample?null:(await packJob)?.[n];
  clearTimeout(spin);
  if(id!==seq)return false;
  voiceState('');
  if(sample||pair)ok=await playMedia(sample||pair[channel]||pair[0],rate,id,ctx);
  if(!ok&&id===seq&&pair?.[1])ok=await playMedia(pair[1-channel],rate,id,ctx);
  if(!ok&&id===seq&&k)ok=await fallbackKorean(k,rate)
 }catch{ok=false}
 finally{
  clearTimeout(spin);
  if(id===seq){
   audioEnd();voiceState('');
   if(!ok)errSound('Не удалось воспроизвести. Проверь интернет и разрешение звука для сайта, затем нажми ещё раз.')
  }
 }
 return ok&&id===seq
}
function audioTest(){
 popup('Проверка звука','<p>После нажатия должно прозвучать 안녕하세요 («Здравствуйте»). Проверь громкость и выбранные наушники.</p><div class=modes>'+go('Проверить','testGreeting()')+btn('Медленно','testGreeting(.75)')+'</div><p id=hearCheck role=status></p><p class=muted>Если индикатор движется, а звука нет, проверь, не отключён ли звук вкладки. На телефоне попробуй открыть сайт в Safari или Chrome. Микрофон для прослушивания не нужен.</p>')
}
async function testGreeting(speed=1){
 let msg=$('#hearCheck');msg.textContent='Проверяю запись…';let ok=await listen('안녕하세요',false,speed);
 if(msg.isConnected)msg.textContent=ok?'Браузер воспроизвёл запись до конца.':'Запись прервана. Попробуй ещё раз.'
}
window.addEventListener('load',()=>{preloadVoice('아');preloadVoice('안녕하세요')},{once:true});
