'use strict';
const mediaSession = navigator.mediaSession;
let playerRows = new Map();
let playbackAttempt = 0;
function openPlayer(){
  mode = 'listen';
  modal('純聽歌','<div id="songList" aria-label="播放清單"></div><p id="playerStatus" role="status"></p>',[
    ['返回選曲',closePlayer],['上一首',()=>skipTrack(-1)],
    ['播放',()=>audio.paused ? playCurrent() : audio.pause()],['下一首',()=>skipTrack(1)]
  ]);
  for(const track of playlist()){
    const row = document.createElement('button');
    row.className = 'songRow';
    row.textContent = track.title;
    const duration = document.createElement('span');
    duration.textContent = durationLabel(track.duration);
    row.append(duration);
    row.onclick = ()=>startTrack(track.id);
    playerRows.set(track.id,row);
    $('#songList').append(row);
  }
  setPlayerActions(true);
  startTrack(currentSong);
}
function closePlayer(){
  playbackAttempt++;
  audio.pause();
  setPlayerActions(false);
  if(mediaSession){
    mediaSession.metadata = null;
    mediaSession.playbackState = 'none';
  }
  playerRows.clear();
  songs();
}
function startTrack(id){
  selectTrack(id);
  audio.currentTime = 0;
  const title = librarySongs.get(id)?.title || 'Girls Help Girls';
  if(mediaSession && window.MediaMetadata){
    mediaSession.metadata = new MediaMetadata({title,album:'異能學院・櫻夜太鼓'});
  }
  for(const [key,row] of playerRows)row.setAttribute('aria-pressed',String(key===id));
  $('#heading').textContent = title;
  playCurrent();
}
function skipTrack(direction){
  const list = playlist();
  const index = list.findIndex(track=>track.id===currentSong);
  startTrack(list[(index+direction+list.length)%list.length].id);
}
async function playCurrent(){
  const attempt = ++playbackAttempt;
  $('#playerStatus').textContent = '';
  try { await audio.play(); }
  catch {
    if(mode==='listen' && attempt===playbackAttempt)$('#playerStatus').textContent='未能播放，請重試或選擇其他歌曲。';
  }
  if(mode==='listen')syncPlayer();
}
function syncPlayer(){
  if(mode!=='listen')return;
  $('#actions').children[2].textContent = audio.paused ? '播放' : '暫停';
  if(mediaSession)mediaSession.playbackState = audio.paused ? 'paused' : 'playing';
}
function setPlayerActions(enabled){
  if(!mediaSession)return;
  const handlers = {play:playCurrent,pause:()=>audio.pause(),previoustrack:()=>skipTrack(-1),nexttrack:()=>skipTrack(1)};
  for(const [name,handler] of Object.entries(handlers)){
    try {mediaSession.setActionHandler(name,enabled ? handler : null)} catch {}
  }
}
audio.addEventListener('play',syncPlayer);
audio.addEventListener('pause',syncPlayer);
audio.addEventListener('ended',()=>{if(mode==='listen')skipTrack(1)});
