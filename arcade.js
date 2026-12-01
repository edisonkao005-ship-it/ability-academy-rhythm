// Shortened acoustic tom from https://tonejs.github.io/audio/drum-samples/acoustic-kit/tom1.mp3
const sampleRoot = new URL('.',document.currentScript.src);
const drumData = fetch(new URL('soft-drum.wav',sampleRoot))
  .then(response=>response.ok?response.arrayBuffer():null).catch(()=>null);
let decodingDrum, drumBuffer;
function prepareSound(){
  try {
    sound ??= new AudioContext({latencyHint:'interactive'});
    if(sound.state==='suspended')sound.resume().catch(()=>{});
    decodingDrum ??= drumData.then(bytes=>bytes && sound.decodeAudioData(bytes))
      .then(buffer=>{drumBuffer=buffer}).catch(()=>{});
  } catch {}
}
function tone(freq,end,at,length,volume,wave){
  if(!sound)return;
  const voice=sound.createOscillator(), gain=sound.createGain();
  voice.type=wave;
  voice.frequency.setValueAtTime(freq,at);
  voice.frequency.exponentialRampToValueAtTime(end,at+length);
  gain.gain.setValueAtTime(.001,at);
  gain.gain.exponentialRampToValueAtTime(volume,at+.003);
  gain.gain.exponentialRampToValueAtTime(.001,at+length);
  voice.connect(gain).connect(sound.destination);
  voice.start(at);voice.stop(at+length);
}
function characterCue(confirm){
  prepareSound();
  if(!sound)return;
  const at=sound.currentTime;
  if(confirm){
    tone(523,523,at,.09,.12,'triangle');
    tone(784,880,at+.07,.16,.11,'sine');
  }else tone(880,700,at,.048,.10,'triangle');
}
const drumMixes = new Map([
  ['original', {gain:.27, rate:.94}],
  ['misunderstanding', {gain:.15, rate:1}],
  ['kill-the-game', {gain:.20, rate:1.13}]
]);
const defaultDrumMix = {gain:.19, rate:1};
function strikeDrum(k,big,trackId){
  prepareSound();
  if(!sound)return;
  const mix=drumMixes.get(trackId) || defaultDrumMix;
  const volume=mix.gain*(big ? 1.16 : 1);
  if(!drumBuffer){tone(k?150:164,k?100:110,sound.currentTime,.11,volume*.55,'sine');return}
  const source=sound.createBufferSource(),gain=sound.createGain();
  source.buffer=drumBuffer;
  source.playbackRate.value=mix.rate*(k ? 1 : 1.11);
  gain.gain.value=volume;
  source.connect(gain).connect(sound.destination);
  source.start();
}
function nearestNote(notes,time,kind){
  let best, distance=.145;
  for(const note of notes){
    if(note.t>time+.145)break;
    const delta=Math.abs(note.t-time);
    if(!note.done && note.k===kind && delta<=distance){best=note;distance=delta}
  }
  return best;
}
function impactFlash(ctx,x,age,kind){
  const strength=Math.max(0,1-age/110);
  if(!strength)return;
  ctx.save();ctx.globalAlpha=strength*.57;
  const glow=ctx.createRadialGradient(x,681,5,x,681,143);
  glow.addColorStop(0,'white');glow.addColorStop(.45,kind?'#ffac70':'#79f4ff');glow.addColorStop(1,'transparent');
  ctx.fillStyle=glow;ctx.fillRect(x-145,536,290,290);ctx.restore();
}

// Keep the song stopped while the lane approaches its starting position.
async function countIn(){
  const token=++request;
  const position=audio.currentTime;
  mode='starting';
  hide();
  playControls();
  function paint(remaining){
    draw(position-remaining/1000);
    g.save();
    g.textAlign='center';
    g.textBaseline='middle';
    g.font='900 180px system-ui';
    g.lineWidth=14;
    g.strokeStyle='#321926';
    g.fillStyle='#ffdf96';
    const number=String(Math.ceil(remaining/1000));
    g.strokeText(number,768,630);
    g.fillText(number,768,630);
    g.restore();
  }
  paint(3000);
  try{
    // Authorize this media element during the original tap, including on mobile.
    audio.volume=.78;
    audio.muted=true;
    await audio.play();
    if(token!==request)return;
    audio.pause();
    audio.currentTime=position;
    audio.muted=false;
  }catch{
    if(token===request){audio.muted=false;showPlaybackRetry()}
    return;
  }
  const end=performance.now()+3000;
  function frame(now){
    if(token!==request)return;
    const remaining=end-now;
    if(remaining<=0){
      draw(position);
      audio.play().then(()=>{
        if(token!==request)return;
        mode='play';
        loop();
      }).catch(()=>{if(token===request)showPlaybackRetry()});
      return;
    }
    paint(remaining);
    raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
}
function showPlaybackRetry(){
  mode='paused';
  modal('音樂尚未開始','點一下重試即可開始倒數。',[['返回選角',menu],['重試',countIn]]);
}
