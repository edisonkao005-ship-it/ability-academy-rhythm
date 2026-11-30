'use strict';
const $=s=>document.querySelector(s), canvas=$('canvas'), audio=$('audio');
let g=canvas.getContext('2d');
const names=['許一諾','孟瑤','陳序','唐小滿'], levels=['簡單','普通','困難','超難'], moods=['喜','怒','哀','樂'];
const skills=['舞台魅力','暗夜節奏','金色旋律','星光連擊'];
const bios=['異能學院的新生，以音樂與勇氣逆襲。','黑衣如夜，緊追每一個切分音。','披著金色晨光，從容敲響鼓面。','墨鏡一戴，讓鼓點帶動全場。'];
const cx=[0,392,777,1160,1536], fx=[680,909,1128,1334,1536];
let assets=[],beats=[],c=0,d=1,outfits=readOutfits(),mode='loading',notes=[],score,combo,peak,perfect,good,miss,energy,pose,face,feedback,fxEnd,pad,raf=0,sound,request=0;
const menuTheme = document.querySelector('#menuTheme');
const musicToggle = document.querySelector('#menuMusic');
let musicEnabled = true;
try { musicEnabled = localStorage.getItem('academy-menu-music') !== 'off'; } catch {}
let hasInteracted = false;
let fadeFrame = 0;
let musicGoal = null;
menuTheme.volume = 0;

const selectSoundToggle = document.querySelector('#selectSound');
const selectionCues = [
  {tones:[784,988], wave:'sine', decay:.20, gap:.056},
  {tones:[330,247], wave:'triangle', decay:.13, gap:.065},
  {tones:[587,880,1175], wave:'sine', decay:.24, gap:.044},
  {tones:[440,659,880], wave:'square', decay:.08, gap:.047}
];
let selectionAudioOn = true, selectionSerial = 0, activeCue;
try { selectionAudioOn = localStorage.getItem('academy-selection-audio') !== 'off'; } catch {}
function stopSelectionCue(){
  selectionSerial++;
  if(!activeCue)return;
  const bus=activeCue;
  activeCue=null;
  bus.gain.cancelScheduledValues(sound.currentTime);
  bus.gain.setTargetAtTime(0,sound.currentTime,.005);
}
async function playSelectionCue(index){
  stopSelectionCue();
  if(!selectionAudioOn||mode!=='menu'||document.hidden)return;
  const serial=selectionSerial;
  try{
    sound??=new (window.AudioContext||window.webkitAudioContext)();
    if(sound.state!=='running')await sound.resume();
    if(serial!==selectionSerial||mode!=='menu'||document.hidden)return;
    const cue=selectionCues[index],bus=sound.createGain();
    bus.connect(sound.destination);activeCue=bus;
    cue.tones.forEach((hz,i)=>{
      const start=sound.currentTime+.008+cue.gap*i;
      const osc=sound.createOscillator(),env=sound.createGain();
      osc.type=cue.wave;osc.frequency.value=hz;
      env.gain.setValueAtTime(.0001,start);
      env.gain.exponentialRampToValueAtTime(cue.wave==='square'?.035:.12,start+.007);
      env.gain.exponentialRampToValueAtTime(.0001,start+cue.decay);
      osc.connect(env).connect(bus);osc.start(start);osc.stop(start+cue.decay+.01);
      osc.onended=()=>{osc.disconnect();env.disconnect();if(i===cue.tones.length-1){bus.disconnect();if(activeCue===bus)activeCue=null}};
    });
  }catch{}
}
selectSoundToggle.onclick=()=>{
  selectionAudioOn=!selectionAudioOn;
  try{localStorage.setItem('academy-selection-audio',selectionAudioOn?'on':'off')}catch{}
  syncMenuMusic();
  if(selectionAudioOn)playSelectionCue(c);else stopSelectionCue();
};
function syncMenuMusic() {
  const inMenu = ['menu', 'catalog', 'setup'].includes(mode);
  selectSoundToggle.hidden = mode!=='menu' || !$('#shade').hidden;
  selectSoundToggle.setAttribute('aria-pressed',String(selectionAudioOn));
  selectSoundToggle.textContent=selectionAudioOn?'音效 開':'音效 關';
  if(!inMenu || document.hidden)stopSelectionCue();
  musicToggle.hidden = !inMenu;
  musicToggle.setAttribute('aria-pressed', String(musicEnabled));
  musicToggle.textContent = musicEnabled ? '♫ 配樂 開' : '♫ 配樂 關';
  const target = inMenu && musicEnabled && hasInteracted && !document.hidden ? 0.42 : 0;
  if (document.hidden) {
    cancelAnimationFrame(fadeFrame);
    menuTheme.pause();
    menuTheme.volume = 0;
    musicGoal = 0;
    return;
  }
  if (musicGoal === target) return;
  musicGoal = target;
  cancelAnimationFrame(fadeFrame);
  if (target > 0) menuTheme.play().catch(() => { if (musicGoal === target) musicGoal = null; });
  const from = menuTheme.volume;
  const startTime = performance.now();
  function fade(now) {
    const progress = Math.min(1, (now - startTime) / (target ? 450 : 140));
    menuTheme.volume = from + (target - from) * progress;
    if (progress < 1) fadeFrame = requestAnimationFrame(fade);
    else if (!target) menuTheme.pause();
  }
  fadeFrame = requestAnimationFrame(fade);
}
function allowMenuMusic(event) {
  if (!event.isTrusted || event.target === musicToggle) return;
  hasInteracted = true;
  syncMenuMusic();
}
document.addEventListener('click', allowMenuMusic, true);
document.addEventListener('keydown', allowMenuMusic, true);
document.addEventListener('visibilitychange', syncMenuMusic);
musicToggle.onclick = () => {
  hasInteracted = true;
  musicEnabled = !musicEnabled;
  try { localStorage.setItem('academy-menu-music', musicEnabled ? 'on' : 'off'); } catch {}
  syncMenuMusic();
};

function pic(img,sx,sy,sw,sh,x,y,w,h){g.drawImage(img,sx,sy,sw,sh,x,y,w,h)}
function panel(x,y,w,h){let grad=g.createLinearGradient(x,y,x+w,y+h);grad.addColorStop(0,'#4c2845');grad.addColorStop(.55,'#21162a');grad.addColorStop(1,'#402039');g.fillStyle=grad;g.fillRect(x,y,w,h);g.strokeStyle='#dbad70';g.lineWidth=3;g.strokeRect(x+2,y+2,w-4,h-4)}
function label(s,x,y,size=32,color='#fff0ce',align='center'){g.font='bold '+size+'px system-ui';g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.shadowColor='#180818';g.shadowBlur=5;g.fillText(s,x,y);g.shadowBlur=0}
const uniformNames=['雙馬尾・學院正裝','緋色側辮・學院正裝','金髮・夏季制服','雙丸子・學院背心'];
function readOutfits(){try{const saved=JSON.parse(localStorage.getItem('academy-outfits'));return [0,1,2,3].map(i=>saved?.[i]===1?1:0)}catch{return [0,0,0,0]}}
function sheet(who,variant=outfits[who]){return assets[(variant?8:2)+who]}
function tile(who,type,i,variant=outfits[who]){if(variant)return [i*360,({view:0,face:1,pose:2}[type])*360,360,360];if(type==='pose')return [cx[i],464,cx[i+1]-cx[i],386];if(type==='face')return [fx[i],0,fx[i+1]-fx[i],249];const edges=who===0?[0,272,460,678]:[0,248,453,672];return [edges[i],0,edges[i+1]-edges[i],430]}
function actor(who,type,i,x,y,w,h){const box=tile(who,type,i);const k=Math.min(w/box[2],h/box[3]);g.save();pic(sheet(who),...box,x+(w-box[2]*k)/2,y+(h-box[3]*k)/2,box[2]*k,box[3]*k);g.restore()}
const accents=['#ff93bc','#ff687e','#ffd16b','#72cfff'];
const attributes=[[62,77,60,65],[90,82,68,95],[84,70,94,88],[80,96,74,85]];
const effects=['連段時，舞台能量加速提升','完美擊中，額外獲得 120 分','穩定節奏，失誤扣除較少能量','每十連段，額外獲得 800 分'];
const story=[['異能學院的新生，','用音樂與勇氣逆襲。'],['沉著的黑衣演奏者，','最擅長精準的切分音。'],['披著金色晨光登場，','每一拍都從容而穩定。'],['戴上墨鏡，舉起鼓棒，','讓連擊點亮整個舞台。']];
function rounded(x,y,w,h,r,fill,stroke,line=2){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=line;g.stroke()}}
function gold(x,y,w,h,r){rounded(x,y,w,h,r,null,'#965527',8);rounded(x,y,w,h,r,null,'#ffdd8b',4);rounded(x+5,y+5,w-10,h-10,r-4,null,'#bb7f57',1)}
function plate(x,y,w,h,caption,color='#ffe8b8',size=32){const a=g.createLinearGradient(x,y,x,y+h);a.addColorStop(0,'#793f48');a.addColorStop(.48,'#4a2134');a.addColorStop(1,'#27152a');rounded(x,y,w,h,h/2,a,'#ffcc81',3);label(caption,x+w/2,y+h/2,size,color)}
function stageLight(x,y,width,color){g.save();g.translate(x,y);g.scale(1,.13);let glow=g.createRadialGradient(0,0,0,0,0,width);glow.addColorStop(0,'#fff2cd');glow.addColorStop(.45,color);glow.addColorStop(1,'transparent');g.fillStyle=glow;g.beginPath();g.arc(0,0,width,0,Math.PI*2);g.fill();g.restore()}
function meter(x,y,w,value,color){rounded(x,y,w,18,9,'#27192e','#c99570',2);const a=g.createLinearGradient(x,y,x,y+17);a.addColorStop(0,'#fff1dd');a.addColorStop(.27,color);a.addColorStop(1,color);g.save();g.shadowBlur=8;g.shadowColor=color;rounded(x+2,y+2,(w-4)*value/100,14,7,a);g.restore()}
function menuArt(){
 g.drawImage(assets[6],0,0);label('選擇你喜歡的角色，一起敲響節奏！',768,125,23);
 for(let i=0;i<4;i++){
  const x=84+i*341,selected=c===i;
  if(selected){g.save();g.shadowColor='#ffbb37';g.shadowBlur=19;rounded(x+2,150,334,363,44,'#ffcf6418','#ffdf92',5);g.restore()}
  stageLight(x+169,478,177,accents[i]);actor(i,'pose',selected?2:3,x-4,selected?147:159,347,329);
  plate(x+65,468,210,49,names[i],selected?'#fff6bf':'#fff0da',32);
  if(selected)plate(x+200,141,130,37,'♛ 選中','#ffdf73',24);
 }
 label('❮',45,358,65);label('❯',1492,358,65);
 gold(21,539,1494,169,32);
 actor(c,'face',0,36,545,233,154);label(names[c],273,576,40,'#ffdd91','left');
 story[c].forEach((line,i)=>label(line,274,625+i*31,23,'#fff1e9','left'));
 for(const x of [600,966]){g.fillStyle='#dba85f';g.fillRect(x,557,2,130)}
 ['♫  節奏','ϟ  連擊','♥  穩定','☆  技巧'].forEach((name,i)=>{const y=567+i*35;
 label(name,626,y+3,22,'#fff1de','left');meter(742,y-7,157,attributes[c][i],['#ff68cd','#ffb42d','#46d8ff','#c771ff'][i]);
 label(attributes[c][i],930,y+2,19,'#ffdeaa')});
 label('✧ 專屬技能',999,570,25,'#ffde9c','left');label(skills[c],999,615,36,accents[c],'left');
 label(effects[c],999,671,19,'#fff2e5','left');actor(c,'pose',3,1282,543,211,154);
 canvas.setAttribute('aria-label',names[c]+' 已選中，'+skills[c]+'，能力值 '+attributes[c].join('、'));
}
function button(text,x,y,w,h,click,visible=false,down=false){const b=document.createElement('button');b.className='hot'+(visible?' small':'');b.setAttribute('aria-label',text);if(visible)b.textContent=text;Object.assign(b.style,{left:x/15.36+'%',top:y/8.64+'%',width:w/15.36+'%',height:h/8.64+'%'});if(down){b.onpointerdown=e=>{e.preventDefault();click()};b.onclick=e=>{if(e.detail===0)click()}}else b.onclick=click;$('#controls').append(b)}
function resetControls(){ $('#controls').replaceChildren() }
function modal(title,content,actions){$('#controls').inert=true;$('#shade').hidden=false;syncMenuMusic();$('#heading').textContent=title;$('#body').innerHTML=content;$('#actions').replaceChildren();actions.forEach(([s,fn],i)=>{let b=document.createElement('button');b.textContent=s;b.onclick=fn;if(i===actions.length-1)b.className='primary';$('#actions').append(b)});$('#actions button:last-child')?.focus({preventScroll:true})}
function hide(){$('#shade').hidden=true;syncMenuMusic();$('#controls').inert=false }
function menu(){request++;audio.pause();cancelAnimationFrame(raf);mode='menu';hide();menuArt();resetControls();names.forEach((n,i)=>button(n,84+i*341,140,335,385,()=>select(i)));button('上一位',0,282,81,145,()=>select((c+3)%4));button('下一位',1453,282,83,145,()=>select((c+1)%4));button('返回曲目',15,726,218,121,songs);button('角色詳細',242,726,220,121,()=>gallery('view'));button('確認選擇',475,712,530,139,songs);button('服裝切換',1027,726,235,121,wardrobe);button('表情預覽',1269,726,259,121,()=>gallery('face'));select(c,false)}
function select(i,audible=true){c=i;if(audible)playSelectionCue(i);menuArt();document.querySelectorAll('#controls button').forEach((b,j)=>{if(j<4)b.setAttribute('aria-pressed',String(j===c))})}
function gallery(type){modal(names[c]+'・'+(type==='face'?'表情預覽':'角色詳細'),'<div class="strip"></div><p>'+bios[c]+'</p>',[['返回選角',menu]]);let count=type==='face'?4:3;for(let i=0;i<count;i++){let el=document.createElement('canvas'),box=tile(c,type,i);el.width=box[2];el.height=box[3]+45;const p=el.getContext('2d');p.drawImage(sheet(c),...box,0,0,box[2],box[3]);p.textAlign='center';p.font='24px serif';p.fillStyle='#ffdfa3';p.fillText(type==='face'?moods[i]:['正面','側面','背面'][i],box[2]/2,box[3]+31);$('.strip').append(el)}}
function wardrobe(){
 modal(names[c]+'・服裝切換','<div class="outfit-options"></div>',[['返回選角',menu]]);
 const group=$('.outfit-options');
 ['原版舞台服',uniformNames[c]].forEach((name,index)=>{
  const item=document.createElement('button'),preview=document.createElement('canvas'),caption=document.createElement('span');
  item.setAttribute('aria-label',name);item.setAttribute('aria-pressed',String(outfits[c]===index));preview.width=250;preview.height=280;
  const box=tile(c,'view',0,index),k=Math.min(240/box[2],270/box[3]);
  preview.getContext('2d').drawImage(sheet(c,index),...box,(250-box[2]*k)/2,(280-box[3]*k)/2,box[2]*k,box[3]*k);
  caption.textContent=(outfits[c]===index?'✓ ':'')+name;item.append(preview,caption);group.append(item);
  item.onclick=()=>{outfits[c]=index;try{localStorage.setItem('academy-outfits',JSON.stringify(outfits))}catch{}menu()};
 });
}
const originalAudio=audio.getAttribute('src');
const librarySongs=new Map();
let currentSong='original', originalBeats=[], objectUrl='', dbPromise, importing=false, storageNotice='';
function scoreKey(){return currentSong==='original'?'academy-best-'+d:'academy-song-'+currentSong+'-'+d}
function database(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
  const op=indexedDB.open('academy-music',1);
  op.onupgradeneeded=()=>op.result.createObjectStore('songs',{keyPath:'id'});
  op.onsuccess=()=>resolve(op.result);op.onerror=()=>reject(op.error);op.onblocked=()=>reject(Error('曲庫暫時無法開啟'));
 });
 return dbPromise;
}
async function storedSongs(write){
 const db=await database();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('songs',write?'readwrite':'readonly'),s=tx.objectStore('songs');
  const op=write?s.put(write):s.getAll();
  tx.oncomplete=()=>resolve(op.result);tx.onabort=tx.onerror=()=>reject(tx.error);
 });
}
async function restoreSongs(){
 try{for(const track of await storedSongs())librarySongs.set(track.id,track)}
 catch{storageNotice='此瀏覽器目前無法保存自選歌曲，加入的歌曲仍可在本次遊玩。'}
}
function onsetChart(buffer){
 const samples=buffer.getChannelData(0),rate=buffer.sampleRate,hop=Math.max(1,Math.round(rate*.02));
 const power=[],change=[];let previous=0;
 for(let pos=0;pos<samples.length;pos+=hop){
  let sum=0,count=0;for(let j=pos;j<Math.min(pos+hop,samples.length);j+=4){sum+=samples[j]*samples[j];count++}
  const level=Math.sqrt(sum/Math.max(1,count));power.push(level);change.push(Math.max(0,level-previous));previous=level;
 }
 const notes=[];let floor=0;
 for(let j=2;j<change.length-1;j++){
  floor=floor*.93+change[j]*.07;const t=j*hop/rate;
  if(change[j]>=change[j-1]&&change[j]>change[j+1]&&change[j]>Math.max(.002,1.55*floor)&&t>.25&&t<buffer.duration-.15&&t-(notes.at(-1)??-1)>.16)notes.push(+t.toFixed(3));
 }
 if(notes.length<Math.min(8,buffer.duration/2)){
  const start=power.findIndex(v=>v>.002);if(start<0)throw Error('這個音檔沒有可辨識的聲音。');
  notes.length=0;for(let t=Math.max(.3,start*hop/rate);t<buffer.duration-.12;t+=.5)notes.push(+t.toFixed(3));
 }
 if(!notes.length)throw Error('音檔太短，無法建立譜面。');return notes;
}
function useSong(id){
 const track=librarySongs.get(id);if(id!=='original'&&!track)return;
 if(id!==currentSong){audio.pause();const old=objectUrl;objectUrl=track?URL.createObjectURL(track.file):'';audio.src=objectUrl||originalAudio;if(old)URL.revokeObjectURL(old)}
 currentSong=id;beats=track?track.beats:originalBeats;song();
}
function pickSong(){
 const input=document.createElement('input');input.type='file';input.accept='audio/*,.mp3,.wav,.m4a,.aac,.ogg,.flac';
 input.onchange=()=>{const file=input.files[0];if(file)importSong(file)};input.click();
}
async function importSong(file){
 if(importing)return;importing=true;
 modal('正在建立譜面','<p id="importStatus"></p>',[]);$('#importStatus').textContent=file.name;
 let decoder;
 try{
  const id='local-'+file.name+'-'+file.size+'-'+file.lastModified;
  if(!librarySongs.has(id)){
   decoder=new (window.AudioContext||window.webkitAudioContext)();
   const buffer=await decoder.decodeAudioData(await file.arrayBuffer());
   const track={id,title:file.name.replace(/\.[^.]+$/,'')||file.name,duration:buffer.duration,beats:onsetChart(buffer),file};
   try{await storedSongs(track);storageNotice=''}catch{storageNotice='這首歌可在本次遊玩。瀏覽器未能保存音檔，下次開啟需重新加入。'}
   librarySongs.set(id,track);
  }
  useSong(id);
 }catch(err){modal('無法加入歌曲','<p>請選擇可播放的音樂檔，例如 MP3 或 WAV。</p><p id="importError"></p>',[['返回曲目',songs],['重新選檔',pickSong]]);$('#importError').textContent=err.message||''}
 finally{importing=false;if(decoder)decoder.close().catch(()=>{})}
}
function durationLabel(v){const seconds=Math.floor(v);return Math.floor(seconds/60)+' 分 '+String(seconds%60).padStart(2,'0')+' 秒'}
function songs(){
 mode='catalog';modal('選擇歌曲','<div id="songList"></div><p id="storageNote"></p>',[['返回選角',menu],['＋ 加入新歌',pickSong]]);
 $('#storageNote').textContent=storageNotice;
 for(const t of [{id:'original',title:'Girls Help Girls',duration:168},...librarySongs.values()]){
  const b=document.createElement('button');b.type='button';b.className='songRow';
  const title=document.createElement('strong'),time=document.createElement('span');title.textContent=t.title;time.textContent=durationLabel(t.duration);
  b.append(title,time);b.onclick=()=>useSong(t.id);$('#songList').append(b);
 }
}
function best(){try{return Number(localStorage.getItem(scoreKey()))||0}catch{return 0}}
function song(){mode='setup';modal(librarySongs.get(currentSong)?.title||'Girls Help Girls','<p>'+names[c]+'　·　'+durationLabel(librarySongs.get(currentSong)?.duration||168)+'</p><p>音符抵達金圈時擊鼓。藍色「咔」按 D／K，紅色「咚」按 F／J。</p><p>'+storageNotice+'</p><div class="levels"></div><p>此難度最高分　'+best().toLocaleString()+'</p>',[['更換歌曲',songs],['開始演奏',start]]);levels.forEach((level,i)=>{let b=document.createElement('button');b.textContent=level;b.className=i===d?'chosen':'';b.onclick=()=>{d=i;song()};$('.levels').append(b)})}
function makeChart(){const gaps=[.84,.42,.20,0];let last=-2;return beats.filter(t=>{if(t-last<gaps[d])return false;last=t;return true}).map((t,i)=>({t,k:[1,1,0,1,0,0,1,0,1,1,0][i%11],big:(i+1)%12===0,done:false}))}
function playControls(){resetControls();button('咔・藍鼓',0,505,575,359,()=>hit(0),false,true);button('咚・紅鼓',960,505,576,359,()=>hit(1),false,true);button('暫停',1376,144,125,46,pause,true)}
async function start(){if(mode==='starting')return;notes=makeChart();score=combo=peak=perfect=good=miss=energy=pose=face=fxEnd=0;feedback='';pad=-1;audio.currentTime=0;try{sound??=new AudioContext();sound.resume().catch(()=>{})}catch{}await begin()}
async function begin(){const token=++request;mode='starting';hide();playControls();draw();try{await audio.play();if(token!==request)return;mode='play';loop()}catch{if(token!==request)return;mode='paused';modal('音樂尚未開始','點一下重試即可繼續。',[['返回選角',menu],['重試',begin]])}}
function pause(){if(mode!=='play'&&mode!=='starting')return;request++;mode='paused';audio.pause();cancelAnimationFrame(raf);modal('演奏暫停',names[c]+'　·　'+levels[d]+'　·　'+score.toLocaleString()+' 分',[['返回選角',menu],['重新演奏',start],['繼續',begin]])}
function drum(k){if(!sound||sound.state!=='running')return;const o=sound.createOscillator(),v=sound.createGain(),t=sound.currentTime;o.type=k?'sine':'triangle';o.frequency.setValueAtTime(k?165:590,t);o.frequency.exponentialRampToValueAtTime(k?51:255,t+.09);v.gain.setValueAtTime(k?.42:.19,t);v.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(v).connect(sound.destination);o.start(t);o.stop(t+.16)}
function fail(){combo=0;energy=Math.max(0,energy-(c===2?4:8));miss++;feedback='錯過';pose=0;face=2;fxEnd=performance.now()+220}
function hit(k){if(mode!=='play')return;drum(k);pad=k;const t=audio.currentTime;expire(t);const n=notes.find(v=>!v.done&&v.k===k&&Math.abs(v.t-t)<=.145);if(!n){pose=1;face=1;feedback='';fxEnd=performance.now()+120;return}n.done=true;let p=Math.abs(n.t-t)<=.075;combo++;peak=Math.max(peak,combo);if(p)perfect++;else good++;energy=Math.min(100,energy+(c===0?8:6));score+=(p?1000:550)*(n.big?2:1)+(energy===100?100:0)+(c===1&&p?120:0)+(c===3&&combo%10===0?800:0);pose=combo%10===0?3:p?2:1;face=combo>=10?3:0;feedback=p?'完美':'良好';fxEnd=performance.now()+195;if(navigator.vibrate)navigator.vibrate(10)}
function expire(t){for(const n of notes){if(n.t>=t-.145)break;if(!n.done){n.done=true;pad=-1;fail()}}}
let backdrop,backdropKey='';
function medallion(index,x,y,r){
 const colors=['#4fd7ff','#ffc44b','#ff536c','#b772ff'],col=colors[index];
 const center=[655,835,1009,1187][index];
 g.save();g.shadowColor=col;g.shadowBlur=15;
 g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle='#452342';g.fill();g.strokeStyle=col;g.lineWidth=7;g.stroke();g.shadowBlur=0;g.clip();
 if(outfits[c]){actor(c,'face',[3,0,1,2][index],x-r,y-r,r*2,r*2)}else pic(assets[c+2],center-76,862,152,150,x-r,y-r,r*2,r*2);g.restore();
}
function scenery(){
 const key=c+'/'+outfits[c];if(backdropKey===key&&backdrop)return;
 const visible=g;backdrop=document.createElement('canvas');backdrop.width=1536;backdrop.height=864;g=backdrop.getContext('2d');
 g.drawImage(assets[7],0,0);
 for(let i=0;i<4;i++){medallion(i,548+i*213,113,87);if(i<3)label('›',655+i*213,120,49,'#fff1b2')}
 // Restore the original gold judgement ring and lane textures, omitting printed demonstration notes.
 pic(assets[1],351,297,180,187,351,297,180,187);
 pic(assets[1],1078,297,98,187,531,297,1005,187);
 stageLight(220,267,200,accents[c]);plate(115,239,206,38,names[c], '#fff0c6',24);
 g.save();g.shadowColor='#ffbf46';g.shadowBlur=24;
 const orb=g.createRadialGradient(766,657,70,766,657,156);orb.addColorStop(0,'#a84869');orb.addColorStop(.85,'#60223d');orb.addColorStop(1,'#ffc66d');
 g.beginPath();g.arc(766,657,148,0,Math.PI*2);g.fillStyle=orb;g.fill();g.strokeStyle='#ffdb92';g.lineWidth=5;g.stroke();g.restore();
 g=visible;backdropKey=key;
}
function draw(){
 const t=audio.currentTime,now=performance.now(),active=now<fxEnd,pulse=(1+Math.cos(t*2*Math.PI/.45))/2;
 scenery();g.drawImage(backdrop,0,0);
 actor(c,'pose',active?pose:0,11,1+3*pulse,421,247);
 const expression=active?face:(combo>=10?3:0);
 actor(c,'face',expression,615,513+3*pulse,300,269);
 plate(657,784,217,54,moods[expression],'#ffe6a5',37);
 const orbIndex=active&&feedback==='錯過'?3:energy>=72?2:combo>0?1:0;
 g.save();g.strokeStyle='#ffe6af';g.globalAlpha=.5+.45*pulse;g.lineWidth=4;g.beginPath();g.arc(548+orbIndex*213,113,94,0,Math.PI*2);g.stroke();g.restore();
 rounded(482,224,746,46,12,'#211c2c');
 for(let j=0;j<26;j++){
   const x=489+j*28;g.save();g.translate(x,230);g.transform(1,0,-.22,1,0,0);const on=j<Math.ceil(energy*.26);
   let grad=g.createLinearGradient(0,0,0,33);grad.addColorStop(0,on?'#fff1ce':'#51425c');grad.addColorStop(.35,on?'hsl('+(193-j*7.8)+',95%,65%)':'#392f46');grad.addColorStop(1,on?'hsl('+(193-j*7.8)+',90%,43%)':'#252334');rounded(0,0,23,33,4,grad);g.restore()
 }
 plate(1265,204,237,66,'連段 '+combo,'#ffe18a',39);
 rounded(4,289,233,43,12,'#451629');label('✧  '+score.toLocaleString(),120,311,33);
 g.save();g.beginPath();g.rect(350,298,1186,183);g.clip();
 for(const n of notes){if(n.done)continue;const x=442+(n.t-t)*[470,535,600,665][d];if(x>1610)break;
  const r=n.big?61:43;const box=n.k?(n.big?[927,302,141,140]:[568,326,96,96]):[731,326,98,98];
  g.save();g.beginPath();g.arc(x,374,r,0,Math.PI*2);g.clip();pic(assets[1],...box,x-r,374-r,r*2,r*2);g.restore();
  label((n.k?'咚':'咔')+(n.big?'（大）':''),x,462,24)}
 g.restore();
 if(active&&pad>=0){
  const x=pad?1225:301,elapsed=1-Math.min(1,(fxEnd-now)/195);g.save();g.globalAlpha=1-elapsed*.8;g.strokeStyle=pad?'#ffbe8f':'#a2faff';g.lineWidth=9-6*elapsed;g.shadowColor=g.strokeStyle;g.shadowBlur=18;
  g.beginPath();g.ellipse(x,681,135+elapsed*52,124+elapsed*42,0,0,Math.PI*2);g.stroke();
  if(feedback){for(let i=0;i<10;i++){const a=i*.628;const radius=55+elapsed*65;g.fillStyle=i%2?'#fff6dd':'#ffc75b';g.beginPath();g.arc(442+Math.cos(a)*radius,374+Math.sin(a)*radius,4*(1-elapsed)+1,0,7);g.fill()}}
  g.restore()
 }
 if(active&&feedback)label(feedback,442,318,34,feedback==='錯過'?'#f4c7e9':'#ffe382');
 const progress=Number.isFinite(audio.duration)?t/audio.duration:0;g.fillStyle='#ffd17b';g.fillRect(0,858,1536*progress,5)
}
function loop(){if(mode!=='play')return;expire(audio.currentTime);draw();raf=requestAnimationFrame(loop)}
audio.onended=()=>{if(mode!=='play')return;mode='result';cancelAnimationFrame(raf);expire(Infinity);try{localStorage.setItem(scoreKey(),Math.max(best(),score))}catch{}modal('演奏結算','<p>'+names[c]+'　·　'+levels[d]+'</p><div class="summary"><span>總分<b>'+score.toLocaleString()+'</b></span><span>最大連段<b>'+peak+'</b></span><span>命中率<b>'+Math.round((perfect+good)/notes.length*100)+'%</b></span></div><p>完美 '+perfect+'　良好 '+good+'　錯過 '+miss+'</p>',[['更換歌曲',songs],['再玩一次',start]])};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});document.addEventListener('keydown',e=>{if(e.repeat)return;const key=e.key.toLowerCase();if(mode==='play'){if(key==='escape'||key===' ')pause();else if(['d','k'].includes(key))hit(0);else if(['f','j'].includes(key))hit(1);else return;e.preventDefault()}else if(mode==='menu'&&$('#shade').hidden){if(key==='arrowleft')select((c+3)%4);if(key==='arrowright')select((c+1)%4)}});
async function load(){try{[assets,beats]=await Promise.all([Promise.all(['select','play','char0','char1','char2','char3','menu-stage','play-stage','uniform0','uniform1','uniform2','uniform3'].map(name=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=name+'.webp?v=2'}))),fetch('beats.json').then(r=>r.json())]);originalBeats=beats;await restoreSongs();menu()}catch{modal('舞台載入失敗','請重新載入素材。',[['重新載入',load]])}}
const full=$('#full');full.hidden=!document.documentElement.requestFullscreen;full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{full.hidden=true}};load();
