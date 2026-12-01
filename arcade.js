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
