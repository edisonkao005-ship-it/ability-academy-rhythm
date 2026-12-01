// One-shot samples from https://conte-de-fees.com/se/taiko (taiko_01 and taiko_07).
const sampleRoot = new URL('.',document.currentScript.src);
const sampleData = ['ka.mp3','don.mp3'].map(name=>
  fetch(new URL(name,sampleRoot)).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null));
let decodedDrums;
const drumBuffers = [];
function prepareSound(){
  try {
    sound ??= new AudioContext({latencyHint:'interactive'});
    if(sound.state==='suspended')sound.resume().catch(()=>{});
    decodedDrums ??= sampleData.map(async (pending,i)=>{
      const bytes=await pending;
      if(bytes)drumBuffers[i]=await sound.decodeAudioData(bytes);
    }).map(p=>p.catch(()=>{}));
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
function strikeDrum(k,big){
  prepareSound();
  if(!sound)return;
  const buffer=drumBuffers[k];
  if(!buffer){tone(k?170:1050,k?54:570,sound.currentTime,k?.20:.07,.46,'triangle');return}
  const source=sound.createBufferSource(),gain=sound.createGain();
  source.buffer=buffer;
  gain.gain.value=big?1.12:.88;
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
