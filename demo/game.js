'use strict';
const $=s=>document.querySelector(s), canvas=$('canvas'), audio=$('audio');
let g=canvas.getContext('2d');
const names=['許一諾','孟瑤','陳序','唐小滿','Bella'], levels=['簡單','普通','困難','超難'], moods=['喜','怒','哀','樂'];
const skills=['舞台魅力','暗夜節奏','金色旋律','星光連擊','粉櫻重奏'];
const bios=['異能學院的新生，以音樂與勇氣逆襲。','黑衣如夜，緊追每一個切分音。','披著金色晨光，從容敲響鼓面。','墨鏡一戴，讓鼓點帶動全場。','粉銀短髮搭配金色髮夾，穿著學院制服的 Bella。'];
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

function syncMenuMusic() {
  const inMenu = ['menu', 'catalog', 'setup'].includes(mode);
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
function readOutfits(){try{const saved=JSON.parse(localStorage.getItem('academy-outfits'));return names.map((_,i)=>i<4&&saved?.[i]===1?1:0)}catch{return [0,0,0,0,0]}}
const bellaFrames={
 view:[[15,3,233,425],[250,5,200,423],[450,4,207,424]],
 face:[[658,5,226,250],[885,5,219,250],[1105,5,209,250],[1316,5,219,250]],
 pose:[[10,470,374,380],[392,470,369,380],[775,470,377,380],[1165,470,370,380]]
};
function sheet(who,variant=outfits[who]){return who===4?assets[12]:assets[(variant?8:2)+who]}
function tile(who,type,i,variant=outfits[who]){if(who===4){const frames=bellaFrames[type];return frames[i]}if(variant)return [i*360,({view:0,face:1,pose:2}[type])*360,360,360];if(type==='pose')return [cx[i],464,cx[i+1]-cx[i],386];if(type==='face')return [fx[i],0,fx[i+1]-fx[i],249];const edges=who===0?[0,272,460,678]:[0,248,453,672];return [edges[i],0,edges[i+1]-edges[i],430]}
function actor(who,type,i,x,y,w,h){const box=tile(who,type,i);const k=Math.min(w/box[2],h/box[3]);g.save();pic(sheet(who),...box,x+(w-box[2]*k)/2,y+(h-box[3]*k)/2,box[2]*k,box[3]*k);g.restore()}
const accents=['#ff93bc','#ff687e','#ffd16b','#72cfff','#ffacda'];
const attributes=[[62,77,60,65],[90,82,68,95],[84,70,94,88],[80,96,74,85],[88,82,78,90]];
const effects=['連段時，舞台能量加速提升','完美擊中，額外獲得 120 分','穩定節奏，失誤扣除較少能量','每十連段，額外獲得 800 分','大音符完美擊中，加 200 分'];
const story=[['異能學院的新生，','用音樂與勇氣逆襲。'],['沉著的黑衣演奏者，','最擅長精準的切分音。'],['披著金色晨光登場，','每一拍都從容而穩定。'],['戴上墨鏡，舉起鼓棒，','讓連擊點亮整個舞台。'],['粉銀短髮，金色髮夾，','跟著她的鼓聲一起合奏。']];
function rounded(x,y,w,h,r,fill,stroke,line=2){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=line;g.stroke()}}
function gold(x,y,w,h,r){rounded(x,y,w,h,r,null,'#965527',8);rounded(x,y,w,h,r,null,'#ffdd8b',4);rounded(x+5,y+5,w-10,h-10,r-4,null,'#bb7f57',1)}
function plate(x,y,w,h,caption,color='#ffe8b8',size=32){const a=g.createLinearGradient(x,y,x,y+h);a.addColorStop(0,'#793f48');a.addColorStop(.48,'#4a2134');a.addColorStop(1,'#27152a');rounded(x,y,w,h,h/2,a,'#ffcc81',3);label(caption,x+w/2,y+h/2,size,color)}
function stageLight(x,y,width,color){g.save();g.translate(x,y);g.scale(1,.13);let glow=g.createRadialGradient(0,0,0,0,0,width);glow.addColorStop(0,'#fff2cd');glow.addColorStop(.45,color);glow.addColorStop(1,'transparent');g.fillStyle=glow;g.beginPath();g.arc(0,0,width,0,Math.PI*2);g.fill();g.restore()}
function meter(x,y,w,value,color){rounded(x,y,w,18,9,'#27192e','#c99570',2);const a=g.createLinearGradient(x,y,x,y+17);a.addColorStop(0,'#fff1dd');a.addColorStop(.27,color);a.addColorStop(1,color);g.save();g.shadowBlur=8;g.shadowColor=color;rounded(x+2,y+2,(w-4)*value/100,14,7,a);g.restore()}
function menuArt(){
 g.drawImage(assets[6],0,0);label('選擇你喜歡的角色，一起敲響節奏！',768,125,23);
 const width=1368/names.length;
 for(let i=0;i<names.length;i++){
  const x=84+i*width,selected=c===i;
  if(selected){g.save();g.shadowColor='#ffbb37';g.shadowBlur=19;rounded(x+2,150,width-6,363,42,'#ffcf6418','#ffdf92',5);g.restore()}
  stageLight(x+width/2,468,width*.49,accents[i]);
  actor(i,'pose',selected?2:3,x+2,selected?151:161,width-4,314);
  plate(x+(width-196)/2,468,196,49,names[i],selected?'#fff6bf':'#fff0da',32);
  if(selected)plate(x+width-119,141,113,37,'♛ 選中','#ffdf73',24);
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
function button(text,x,y,w,h,click,visible=false,down=false){const b=document.createElement('button');b.className='hot'+(visible?' small':'');b.setAttribute('aria-label',text);if(visible)b.textContent=text;Object.assign(b.style,{left:x/15.36+'%',top:y/8.64+'%',width:w/15.36+'%',height:h/8.64+'%'});if(down){b.onpointerdown=e=>{e.preventDefault();click(e)};b.onclick=e=>{if(e.detail===0)click(e)}}else b.onclick=click;$('#controls').append(b)}
function resetControls(){ $('#controls').replaceChildren() }
function modal(title,content,actions){$('#controls').inert=true;$('#shade').hidden=false;syncMenuMusic();$('#heading').textContent=title;$('#body').innerHTML=content;$('#actions').replaceChildren();actions.forEach(([s,fn],i)=>{let b=document.createElement('button');b.textContent=s;b.onclick=fn;if(i===actions.length-1)b.className='primary';$('#actions').append(b)});appendMembershipLink();$('#actions button:last-child')?.focus({preventScroll:true})}
function hide(){$('#shade').hidden=true;syncMenuMusic();$('#controls').inert=false }
function menu(){request++;audio.pause();cancelAnimationFrame(raf);mode='menu';hide();menuArt();resetControls();names.forEach((n,i)=>button(n,84+i*1368/names.length,140,1368/names.length,385,()=>select(i)));button('上一位',0,282,81,145,()=>select((c+names.length-1)%names.length));button('下一位',1453,282,83,145,()=>select((c+1)%names.length));button('返回曲目',15,726,218,121,songs);button('角色詳細',242,726,220,121,()=>gallery('view'));button('確認選擇',475,712,530,139,()=>{characterCue(true);songs()});button('服裝切換',1027,726,235,121,wardrobe);button('表情預覽',1269,726,259,121,()=>gallery('face'));select(c)}
function select(i){if(i!==c)characterCue(false);c=i;menuArt();document.querySelectorAll('#controls button').forEach((b,j)=>{if(j<names.length)b.setAttribute('aria-pressed',String(j===c))})}
function gallery(type){modal(names[c]+'・'+(type==='face'?'表情預覽':'角色詳細'),'<div class="strip"></div><p>'+bios[c]+'</p>',[['返回選角',menu]]);let count=type==='face'?4:3;for(let i=0;i<count;i++){let el=document.createElement('canvas'),box=tile(c,type,i);el.width=box[2];el.height=box[3]+45;const p=el.getContext('2d');p.drawImage(sheet(c),...box,0,0,box[2],box[3]);p.textAlign='center';p.font='24px serif';p.fillStyle='#ffdfa3';p.fillText(type==='face'?moods[i]:['正面','側面','背面'][i],box[2]/2,box[3]+31);$('.strip').append(el)}}
function wardrobe(){
 modal(names[c]+'・服裝切換','<div class="outfit-options"></div>',[['返回選角',menu]]);
 const group=$('.outfit-options');
 const choices=c===4?['學院制服']:['原版舞台服',uniformNames[c]];
 choices.forEach((name,index)=>{
  const item=document.createElement('button'),preview=document.createElement('canvas'),caption=document.createElement('span');
  item.setAttribute('aria-label',name);item.setAttribute('aria-pressed',String(outfits[c]===index));preview.width=250;preview.height=280;
  const box=tile(c,'view',0,index),k=Math.min(240/box[2],270/box[3]);
  preview.getContext('2d').drawImage(sheet(c,index),...box,(250-box[2]*k)/2,(280-box[3]*k)/2,box[2]*k,box[3]*k);
  caption.textContent=(outfits[c]===index?'✓ ':'')+name;item.append(preview,caption);group.append(item);
  if(index===1){item.disabled=true;caption.textContent='🔒 '+name+'・完整版';}else{item.onclick=menu}
 });
}
const originalAudio=audio.getAttribute('src');
const librarySongs=new Map([['misunderstanding',{id:'misunderstanding',title:'誤解',src:'../misunderstanding.mp3',duration:206.68,beats:[0.409,0.678,0.948,1.217,1.487,1.756,2.025,2.255,2.584,2.854,3.123,3.402,3.672,3.951,4.22,4.49,4.759,5.029,5.308,5.577,5.847,6.116,6.395,6.665,6.944,7.214,7.483,7.752,8.032,8.291,8.571,8.84,9.119,9.379,9.658,9.927,10.207,10.476,10.746,11.015,11.584,11.843,12.112,12.661,12.931,13.21,13.609,13.878,14.288,14.567,14.836,15.116,15.385,15.794,16.203,16.473,16.742,17.011,17.281,17.56,17.839,18.109,18.378,18.658,18.927,19.196,19.466,19.745,20.015,20.284,20.523,20.823,21.072,21.371,21.571,21.771,22.05,22.449,22.688,22.998,23.267,23.537,23.806,24.075,24.355,24.624,24.873,25.163,25.442,25.712,25.981,26.22,26.52,26.789,27.068,27.338,27.607,27.877,28.146,28.415,28.685,28.954,29.234,29.503,29.752,30.042,30.311,30.561,30.85,31.129,31.399,31.668,31.937,32.197,32.486,32.666,33.125,33.564,33.833,34.053,34.362,34.651,34.911,35.18,35.449,35.719,35.988,36.168,36.517,36.756,37.066,37.335,37.605,37.884,38.143,38.423,38.682,38.941,39.221,39.49,39.76,40.039,40.308,40.498,40.847,41.087,41.296,41.655,41.925,42.254,42.463,42.733,43.002,43.421,43.82,44.08,44.359,44.629,44.888,45.167,45.447,45.706,45.976,46.225,46.524,46.784,47.063,47.322,47.602,47.871,48.141,48.41,48.689,48.949,49.228,49.438,49.757,49.996,50.296,50.565,50.844,51.014,51.224,51.393,51.643,51.932,52.191,52.461,52.73,53.0,53.269,53.528,53.798,54.257,54.746,55.015,55.274,55.753,55.963,56.502,56.901,57.28,57.449,57.849,58.118,58.387,58.657,58.926,59.195,59.465,59.734,60.004,60.283,60.542,60.812,61.081,61.351,61.63,61.899,62.169,62.428,62.967,63.226,63.516,63.785,64.054,64.324,64.593,64.863,65.132,65.481,65.671,65.92,66.21,66.479,66.748,67.018,67.277,67.546,67.826,68.275,68.634,68.903,69.183,69.442,69.712,69.981,70.26,70.52,70.739,71.059,71.328,71.607,71.847,72.136,72.395,72.685,72.954,73.214,73.483,73.752,73.912,74.301,74.571,74.84,75.109,75.379,75.648,75.917,76.147,76.456,76.706,76.995,77.264,77.424,77.783,78.073,78.312,78.611,78.871,79.15,79.42,79.689,79.958,80.238,80.487,80.756,81.146,81.315,81.575,81.844,82.113,82.383,82.652,82.922,83.191,83.46,83.73,83.989,84.318,84.528,84.807,85.067,85.346,85.605,85.885,86.144,86.434,86.683,86.952,87.222,87.471,87.641,87.85,88.299,88.569,88.838,89.107,89.377,89.656,89.916,90.185,90.454,90.734,90.993,91.273,91.532,92.071,92.34,92.61,92.879,93.049,93.418,93.687,93.857,94.096,94.505,94.765,95.034,95.303,95.573,95.832,96.112,96.381,96.65,96.91,97.179,97.459,97.728,97.987,98.267,98.526,98.795,99.065,99.344,99.614,99.873,100.142,100.412,100.681,100.951,101.22,101.469,101.679,101.868,102.038,102.298,102.577,102.836,103.106,103.365,103.644,103.904,104.113,104.313,104.602,104.922,105.251,105.52,105.79,106.059,106.338,106.518,106.867,107.137,107.406,107.675,107.955,108.214,108.444,108.623,108.962,109.252,109.431,109.761,110.08,110.359,110.619,110.898,111.177,111.437,111.706,111.976,112.245,112.514,112.784,113.043,113.322,113.582,113.851,114.041,114.21,114.39,114.659,114.929,115.198,115.468,115.737,116.006,116.266,116.545,116.815,117.084,117.343,117.613,117.882,118.151,118.411,118.85,119.229,119.488,119.758,120.027,120.307,120.566,120.975,121.504,121.803,122.172,122.432,122.701,123.03,123.24,123.509,123.779,123.948,124.317,124.577,124.846,125.116,125.385,125.654,125.924,126.193,126.463,126.732,126.991,127.53,128.069,128.338,128.608,128.877,129.137,129.336,129.675,130.024,130.214,130.473,130.753,131.022,131.282,131.551,131.82,132.11,132.359,132.629,132.798,133.167,133.427,133.966,134.235,134.504,134.784,135.043,135.312,135.572,135.841,136.111,136.35,136.649,136.909,137.188,137.458,137.717,137.986,138.256,138.525,138.705,139.064,139.333,139.593,139.862,140.122,140.401,140.63,140.93,141.179,141.468,141.738,141.907,142.546,142.776,142.945,143.344,143.614,143.883,144.152,144.422,144.691,144.961,145.22,145.489,145.759,146.028,146.278,146.557,146.826,147.096,147.365,147.624,147.894,148.163,148.433,148.702,148.961,149.221,149.51,149.77,150.039,150.308,150.578,150.837,151.107,151.386,151.645,151.915,152.174,152.444,152.713,152.982,153.252,153.641,154.05,154.319,154.579,154.848,155.117,155.387,155.656,155.906,156.095,156.444,156.714,156.993,157.263,157.532,157.791,158.061,158.33,158.6,158.859,159.128,159.378,159.577,159.767,159.937,160.196,160.465,160.735,161.004,161.273,161.533,161.802,162.341,162.6,162.87,163.139,163.399,163.668,163.937,164.207,164.476,164.736,165.005,165.274,165.534,165.803,166.073,166.342,166.611,166.871,167.14,167.41,167.679,167.938,168.208,168.477,168.746,169.006,169.275,169.545,169.814,170.343,170.582,171.141,171.371,171.78,172.169,172.568,172.837,173.256,173.546,173.765,174.224,174.473,174.883,175.282,175.551,175.93,176.319,176.489,176.738,176.998,177.277,177.537,177.806,178.035,178.195,178.464,178.734,179.153,179.402,179.672,179.941,180.21,180.46,180.749,181.009,181.278,181.537,181.817,182.076,182.415,182.605,183.144,183.363,183.673,183.912,184.211,184.481,184.74,185.0,185.269,185.498,185.668,186.077,186.337,186.606,186.875,187.135,187.394,187.933,188.222,188.472,188.741,189.0,189.28,189.539,189.809,190.068,190.337,190.607,190.876,191.136,191.415,191.674,192.203,192.483,192.742,193.001,193.271,193.54,193.8,194.059,194.338,194.598,194.867,195.137,195.386,195.665,196.394,197.78,198.07,198.619,199.107,200.195,200.464,200.734,200.993,201.263,201.532,201.801,202.061,202.33,202.6,202.859,203.128,203.398,203.657,203.927,204.196,204.465,204.994,205.263,205.792,206.331]}]]);
librarySongs.set('kill-the-game',{id:'kill-the-game',title:'KILL THE GAME',src:'../kill-the-game.m4a',duration:231.648,beats:[0.41,0.64,0.86,1.08,1.3,1.52,1.74,1.97,2.19,2.64,3.01,3.42,3.97,4.19,4.41,4.64,4.86,5.08,5.3,5.53,5.75,6.09,6.54,6.78,6.98,7.28,7.51,7.96,8.18,8.4,8.63,8.84,9.07,9.28,10.01,10.17,10.47,10.76,11.05,11.35,11.64,11.94,12.24,12.52,12.82,13.12,13.41,13.62,13.85,14.15,14.52,14.73,14.89,15.17,15.33,15.62,15.92,16.21,16.5,16.81,17.1,17.68,17.95,18.14,18.59,19.02,19.45,19.69,19.91,20.12,20.34,20.78,21.0,21.17,21.45,21.66,22.12,22.33,22.54,22.77,23.0,23.2,23.43,23.65,23.87,24.1,24.31,24.54,24.75,24.97,25.19,25.64,25.86,26.07,26.3,26.63,26.96,27.18,27.4,27.84,28.07,28.29,28.48,28.72,29.17,29.4,29.6,29.82,30.05,30.26,30.49,30.7,30.92,31.15,31.36,31.59,31.81,32.03,32.24,32.48,32.69,32.9,33.12,33.35,33.56,33.79,34.0,34.23,34.44,34.67,34.88,35.11,35.33,35.54,35.76,35.99,36.21,36.42,36.64,36.87,37.09,37.3,37.52,37.79,37.96,38.19,38.4,38.62,38.85,39.06,39.28,39.5,39.72,39.95,40.16,40.39,40.61,40.82,41.04,41.26,41.48,41.7,41.88,42.15,42.36,42.58,42.8,43.02,43.24,43.41,43.68,43.9,44.12,44.34,44.78,44.99,45.22,45.43,45.66,45.88,46.09,46.31,46.54,46.75,46.97,47.19,47.41,47.63,47.82,47.99,48.18,48.5,48.72,48.94,49.16,49.38,49.6,49.82,50.06,50.26,50.48,50.7,50.99,51.26,51.57,51.79,52.01,52.23,52.45,52.67,52.89,53.11,53.32,53.65,53.86,54.18,54.58,54.86,55.08,55.4,55.59,55.95,56.19,56.39,56.61,56.83,57.16,57.35,57.58,57.93,58.14,58.36,58.58,58.8,59.02,59.23,59.46,59.67,59.9,60.11,60.33,60.62,60.91,61.21,61.43,61.64,61.88,62.09,62.54,62.75,62.97,63.2,63.41,63.63,63.84,64.06,64.28,64.72,64.94,65.15,65.37,65.59,66.0,66.25,66.46,66.82,67.0,67.27,67.56,67.77,68.0,68.21,68.43,68.65,68.87,69.09,69.42,69.75,69.95,70.18,70.39,70.62,70.82,71.05,71.27,71.5,71.71,72.15,72.36,72.58,73.03,73.24,73.45,73.67,73.91,74.1,74.33,74.54,74.76,74.99,75.2,75.45,75.85,76.07,76.51,76.73,76.94,77.17,77.38,77.61,77.81,78.25,78.47,78.68,78.9,79.07,79.34,79.55,80.01,80.21,80.42,80.65,80.86,81.08,81.29,81.51,81.72,81.95,82.16,82.38,82.6,82.81,83.03,83.7,83.9,84.13,84.34,84.56,84.78,85.21,85.43,85.64,85.86,86.08,86.3,86.51,86.73,87.16,87.38,87.59,87.82,88.03,88.26,88.48,88.68,88.9,89.12,89.34,89.56,89.77,89.95,90.31,90.65,90.85,91.29,91.51,92.17,92.38,92.6,93.03,93.25,93.47,93.76,94.05,94.31,94.63,94.85,95.06,95.88,96.09,96.39,96.65,96.96,97.18,97.39,97.61,97.82,98.11,98.48,98.7,98.97,99.25,99.42,99.71,100.0,100.22,100.4,100.57,100.86,101.09,101.3,101.58,101.74,102.03,102.27,102.48,102.82,103.05,103.21,103.54,103.75,104.35,104.63,104.89,105.19,105.48,105.78,106.07,106.36,106.76,106.93,107.21,107.37,107.66,107.95,108.24,108.5,108.67,109.11,109.54,109.77,109.97,110.29,110.5,110.84,111.07,111.27,111.52,111.71,111.93,112.15,112.36,112.57,112.88,113.23,113.44,113.79,114.09,114.32,114.53,114.74,114.97,115.18,115.4,115.61,115.83,116.05,116.37,116.71,116.91,117.13,117.29,117.46,117.78,118.0,118.22,118.44,118.65,119.08,119.25,119.51,119.74,119.95,120.18,120.38,120.6,120.82,121.03,121.25,121.47,121.68,121.91,122.12,122.34,122.77,122.98,123.42,123.64,123.85,124.07,124.29,124.51,124.72,124.94,125.15,125.37,125.58,125.8,126.24,126.45,126.89,127.1,127.31,127.53,127.75,127.97,128.18,128.39,128.62,128.84,129.05,129.27,129.49,129.7,129.92,130.13,130.35,130.57,130.79,131.01,131.22,131.44,131.65,131.87,132.09,132.3,132.52,132.74,132.96,133.17,133.39,133.61,133.82,134.04,134.25,134.47,134.68,134.9,135.12,135.33,135.55,135.77,135.98,136.2,136.42,136.64,136.85,137.31,137.51,137.74,138.06,138.6,138.78,139.28,139.53,140.37,140.61,140.83,141.04,141.26,141.64,141.98,142.35,142.81,143.01,143.2,143.89,144.38,144.56,144.78,144.99,145.41,145.6,146.09,146.32,146.55,146.98,147.22,147.41,148.18,148.36,148.62,148.94,149.13,149.6,149.83,150.04,150.26,150.47,150.68,150.9,151.23,151.55,151.77,152.2,152.43,152.64,152.97,153.29,153.51,153.94,154.38,154.7,155.03,155.25,155.68,155.92,156.11,156.34,156.77,156.99,157.21,157.42,157.64,157.86,158.07,158.29,158.51,158.72,158.94,159.16,159.38,159.59,159.82,160.03,160.25,160.46,160.69,160.9,161.12,161.33,161.55,161.77,161.99,162.21,162.42,162.64,162.86,163.07,163.29,163.51,163.73,163.94,164.38,164.6,164.81,165.13,165.46,165.68,165.89,166.11,166.34,166.55,167.0,167.42,167.85,168.07,168.3,168.5,168.72,168.95,169.16,169.48,169.8,170.02,170.31,170.68,170.88,171.32,171.54,171.77,171.97,172.19,172.41,172.62,172.84,173.06,173.28,173.49,173.93,174.15,174.35,174.57,175.01,175.22,175.44,175.66,175.9,176.09,176.53,176.96,177.18,177.4,177.83,178.02,178.29,178.47,178.7,178.91,179.13,179.34,179.56,179.79,179.95,180.21,180.41,180.86,181.09,181.3,181.52,181.73,181.95,182.16,182.39,182.59,182.81,183.03,183.25,183.43,183.68,183.89,184.31,184.76,184.98,185.2,185.41,185.63,185.85,186.06,186.28,186.49,186.71,186.93,187.15,187.36,187.79,188.03,188.23,188.45,188.66,188.88,189.09,189.31,189.52,189.75,189.96,190.17,190.39,190.61,190.83,191.04,191.26,191.48,191.69,191.91,192.12,192.34,192.56,192.77,192.99,193.21,193.42,193.64,193.85,194.07,194.29,194.72,194.94,195.15,195.37,195.59,195.8,196.02,196.23,196.45,196.66,196.88,197.1,197.32,197.53,197.74,197.96,198.17,198.39,198.6,198.83,199.05,199.26,199.47,199.69,199.9,200.12,200.34,200.55,200.73,200.98,201.2,201.63,201.85,202.06,202.29,202.5,202.71,202.93,203.14,203.36,203.58,203.79,204.01,204.22,204.45,204.65,204.88,205.09,205.31,205.52,205.74,205.95,206.17,206.38,206.6,206.81,207.03,207.25,207.46,207.68,207.9,208.11,208.55,208.77,208.97,209.2,209.41,209.62,209.84,210.06,210.27,210.49,210.7,210.92,211.14,211.35,211.56,211.79,212.0,212.21,212.43,212.65,212.86,213.07,213.3,213.51,213.72,213.94,214.15,214.38,214.58,214.8,215.02,215.24,215.45,215.67,215.88,216.31,216.53,216.75,216.96,217.17,217.39,217.61,217.82,218.04,218.25,218.46,218.68,218.89,219.13,219.33,219.54,219.77,219.98,220.16,220.41,220.62,220.85,221.05,221.27,221.49,221.7,221.91,222.22,222.79,223.01,223.22,223.45,223.66,224.11,224.59,224.76,224.99,225.28,226.15,226.75,226.97,227.19,227.41,227.64,228.08,228.47,228.76,228.96,229.43]});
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
function selectTrack(id){
 const track=librarySongs.get(id);if(id!=='original'&&!track)return;
 if(id!==currentSong){audio.pause();const old=objectUrl;objectUrl=track?.file?URL.createObjectURL(track.file):'';audio.src=objectUrl||track?.src||originalAudio;if(old)URL.revokeObjectURL(old)}
 currentSong=id;beats=track?track.beats:originalBeats;
}
function useSong(id){selectTrack(id);song()}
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
function playlist(){return [{id:'original',title:'Girls Help Girls',duration:168},...librarySongs.values()]}
function songs(){
 mode='catalog';modal('選擇歌曲','<div id="songList"></div><p id="storageNote"></p>',[['返回選角',menu],['排行榜',()=>openAcademyLeaderboard(songs)],['純聽歌',openPlayer],['＋ 加入新歌',pickSong]]);
 $('#storageNote').textContent=storageNotice;
 for(const t of playlist()){
  const b=document.createElement('button');b.type='button';b.className='songRow';
  const title=document.createElement('strong'),time=document.createElement('span');title.textContent=t.title;time.textContent=durationLabel(t.duration);
  b.append(title,time);b.onclick=()=>useSong(t.id);$('#songList').append(b);
 }
}
function best(){try{return Number(localStorage.getItem(scoreKey()))||0}catch{return 0}}
function song(){mode='setup';modal(librarySongs.get(currentSong)?.title||'Girls Help Girls','<p>'+names[c]+'　·　'+durationLabel(librarySongs.get(currentSong)?.duration||168)+'</p><p>音符抵達金圈時擊鼓。藍色「咔」按 D／K，紅色「咚」按 F／J。</p><p>'+storageNotice+'</p><div class="levels"></div><p>此難度最高分　'+best().toLocaleString()+'</p>',[['更換歌曲',songs],['排行榜',()=>openAcademyLeaderboard(song)],['純聽歌',openPlayer],['開始演奏',start]]);levels.forEach((level,i)=>{let b=document.createElement('button');b.textContent=level;b.className=i===d?'chosen':'';b.onclick=()=>{d=i;song()};$('.levels').append(b)})}
function makeChart(){const gaps=[.84,.42,.20,0];let last=-2;return beats.filter(t=>{if(t-last<gaps[d])return false;last=t;return true}).map((t,i)=>({t,k:[1,1,0,1,0,0,1,0,1,1,0][i%11],big:(i+1)%12===0,done:false}))}
function playControls(){resetControls();button('咔・藍鼓',0,505,575,359,e=>hit(0,e),false,true);button('咚・紅鼓',960,505,576,359,e=>hit(1,e),false,true);button('暫停',1376,144,125,46,pause,true)}
async function start(){if(mode==='starting')return;notes=makeChart();score=combo=peak=perfect=good=miss=energy=pose=face=fxEnd=0;feedback='';pad=-1;audio.currentTime=0;prepareSound();await countIn()}
function pause(){if(mode!=='play'&&mode!=='starting')return;request++;mode='paused';audio.pause();audio.muted=false;cancelAnimationFrame(raf);modal('演奏暫停',names[c]+'　·　'+levels[d]+'　·　'+score.toLocaleString()+' 分',[['返回選角',menu],['重新演奏',start],['繼續',countIn]])}
let lastStrike=-Infinity;
function fail(){combo=0;energy=Math.max(0,energy-(c===2?4:8));miss++;feedback='錯過';pose=0;face=2;fxEnd=performance.now()+220}
function hit(k,event){if(mode!=='play')return;const lag=performance.now()-(event?.timeStamp??performance.now());const t=audio.currentTime-(lag>=0&&lag<80?lag/1000:0);expire(t);pad=k;lastStrike=performance.now();const n=nearestNote(notes,t,k);strikeDrum(k,n?.big,currentSong);if(!n){pose=1;face=1;feedback='';fxEnd=performance.now()+120;return}n.done=true;let p=Math.abs(n.t-t)<=.075;combo++;peak=Math.max(peak,combo);if(p)perfect++;else good++;energy=Math.min(100,energy+(c===0?8:6));score+=(p?1000:550)*(n.big?2:1)+(energy===100?100:0)+(c===1&&p?120:0)+(c===4&&p&&n.big?200:0)+(c===3&&combo%10===0?800:0);pose=combo%10===0?3:p?2:1;face=combo>=10?3:0;feedback=p?'完美':'良好';fxEnd=performance.now()+195;if(navigator.vibrate)navigator.vibrate(n.big?22:p?12:8)}
function expire(t){for(const n of notes){if(n.t>=t-.145)break;if(!n.done){n.done=true;pad=-1;fail()}}}
let backdrop,backdropKey='';
function medallion(index,x,y,r){
 const colors=['#4fd7ff','#ffc44b','#ff536c','#b772ff'],col=colors[index];
 const center=[655,835,1009,1187][index];
 g.save();g.shadowColor=col;g.shadowBlur=15;
 g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle='#452342';g.fill();g.strokeStyle=col;g.lineWidth=7;g.stroke();g.shadowBlur=0;g.clip();
 if(c===4||outfits[c]){actor(c,'face',[3,0,1,2][index],x-r,y-r,r*2,r*2)}else pic(assets[c+2],center-76,862,152,150,x-r,y-r,r*2,r*2);g.restore();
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
 // Use the reference artwork across the full lower band so its scenery, pads and gold frame meet exactly.
 pic(assets[1],0,490,1536,374,0,490,1536,374);
 g=visible;backdropKey=key;
}
function draw(t=audio.currentTime){
 const now=performance.now(),active=now<fxEnd,pulse=(1+Math.cos(t*2*Math.PI/.45))/2;
 scenery();g.drawImage(backdrop,0,0);
 actor(c,'pose',active?pose:0,11,1+3*pulse,421,247);
 const expression=active?face:(combo>=10?3:0);
 if(c!==0 || outfits[c] || expression!==0){
   const row=outfits[c]?5+c:c;
   g.drawImage(assets[13],560,490);
   pic(assets[14],expression*336,row*280,336,268,596,518,336,268);
   g.save();g.textBaseline='middle';label(moods[expression],763,814,38,'#ffeab6');g.restore();
 }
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
 if(pad>=0)impactFlash(g,pad?1225:301,now-lastStrike,pad);
 if(active&&pad>=0){
  const x=pad?1225:301,elapsed=1-Math.min(1,(fxEnd-now)/195);g.save();g.globalAlpha=1-elapsed*.8;g.strokeStyle=pad?'#ffbe8f':'#a2faff';g.lineWidth=9-6*elapsed;g.shadowColor=g.strokeStyle;g.shadowBlur=18;
  g.beginPath();g.ellipse(x,681,135+elapsed*52,124+elapsed*42,0,0,Math.PI*2);g.stroke();
  if(feedback){for(let i=0;i<10;i++){const a=i*.628;const radius=55+elapsed*65;g.fillStyle=i%2?'#fff6dd':'#ffc75b';g.beginPath();g.arc(442+Math.cos(a)*radius,374+Math.sin(a)*radius,4*(1-elapsed)+1,0,7);g.fill()}}
  g.restore()
 }
 if(active&&feedback)label(feedback,442,318,34,feedback==='錯過'?'#f4c7e9':'#ffe382');
 const progress=Number.isFinite(audio.duration)?Math.max(0,t)/audio.duration:0;g.fillStyle='#ffd17b';g.fillRect(0,858,1536*progress,5)
}
function loop(){if(mode!=='play')return;expire(audio.currentTime-.035);draw();raf=requestAnimationFrame(loop)}
audio.onended=()=>{if(mode!=='play')return;mode='result';cancelAnimationFrame(raf);expire(Infinity);try{localStorage.setItem(scoreKey(),Math.max(best(),score))}catch{}recordAcademyScore();modal('演奏結算','<p>'+names[c]+'　·　'+levels[d]+'</p><div class="summary"><span>總分<b>'+score.toLocaleString()+'</b></span><span>最大連段<b>'+peak+'</b></span><span>命中率<b>'+Math.round((perfect+good)/notes.length*100)+'%</b></span></div><p>完美 '+perfect+'　良好 '+good+'　錯過 '+miss+'</p>',[['更換歌曲',songs],['排行榜',()=>openAcademyLeaderboard(menu)],['再玩一次',start]])};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});document.addEventListener('keydown',e=>{if(e.repeat)return;const key=e.key.toLowerCase();if(mode==='play'){if(key==='escape'||key===' ')pause();else if(['d','k'].includes(key))hit(0,e);else if(['f','j'].includes(key))hit(1,e);else return;e.preventDefault()}else if(mode==='menu'&&$('#shade').hidden){if(key==='arrowleft')select((c+names.length-1)%names.length);if(key==='arrowright')select((c+1)%names.length)}});
async function load(){try{[assets,beats]=await Promise.all([Promise.all(['select','play','char0','char1','char2','char3','menu-stage','play-stage','uniform0','uniform1','uniform2','uniform3','bella','portrait-frame','portrait-faces'].map(name=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src='../'+name+'.webp?v=2'}))),fetch('../beats.json').then(r=>r.json())]);originalBeats=beats;await restoreSongs();menu()}catch{modal('舞台載入失敗','請重新載入素材。',[['重新載入',load]])}}
const full=$('#full');full.hidden=!document.documentElement.requestFullscreen;full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{full.hidden=true}};load();
