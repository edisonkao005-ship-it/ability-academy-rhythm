(() => {
  const key = 'academy-leaderboard-v1';
  const demo = location.pathname.includes('/demo/');
  const limit = 10;

  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '{}');
      return value && typeof value === 'object' ? value : {};
    } catch {
      return {};
    }
  }

  function write(data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {}
  }

  function gameId() {
    return demo ? 'demo-誤解-30秒' : currentSong;
  }

  function trackList() {
    return demo
      ? [{ id: 'demo-誤解-30秒', title: '誤解・30 秒試玩' }]
      : playlist().map(track => ({ id: track.id, title: track.title }));
  }

  window.recordAcademyScore = function recordAcademyScore() {
    const data = read();
    const category = [gameId(), d].join('|');
    const rows = Array.isArray(data[category]) ? data[category] : [];
    rows.push({
      character: names[c],
      score: Math.max(0, Number(score) || 0),
      accuracy: notes.length ? Math.round((perfect + good) / notes.length * 100) : 0,
      combo: Math.max(0, Number(peak) || 0),
      playedAt: new Date().toISOString()
    });
    rows.sort((a, b) => b.score - a.score || b.accuracy - a.accuracy || b.combo - a.combo);
    data[category] = rows.slice(0, limit);
    write(data);
  };

  window.openAcademyLeaderboard = function openAcademyLeaderboard(returnAction) {
    const tracks = trackList();
    const defaultId = gameId();
    modal('排行榜・本機紀錄', '<p>成績只保存在這台裝置的瀏覽器</p><div class="rankFilters"><label>歌曲 <select id="rankTrack"></select></label><label>難度 <select id="rankLevel"></select></label></div><div id="rankRows" class="rankRows"></div>', [
      ['返回', returnAction || menu]
    ]);

    const trackSelect = document.querySelector('#rankTrack');
    const levelSelect = document.querySelector('#rankLevel');
    const rows = document.querySelector('#rankRows');

    for (const track of tracks) {
      const option = document.createElement('option');
      option.value = track.id;
      option.textContent = track.title;
      trackSelect.append(option);
    }
    for (let i = 0; i < levels.length; i++) {
      const option = document.createElement('option');
      option.value = String(i);
      option.textContent = levels[i];
      levelSelect.append(option);
    }
    trackSelect.value = tracks.some(track => track.id === defaultId) ? defaultId : tracks[0].id;
    levelSelect.value = String(d);

    function render() {
      rows.replaceChildren();
      const scores = read()[trackSelect.value + '|' + levelSelect.value] || [];
      if (!scores.length) {
        rows.textContent = '還沒有紀錄，打完一首歌就會出現在這裡。';
        return;
      }
      scores.forEach((entry, index) => {
        const row = document.createElement('div');
        row.className = 'rankRow';
        const place = document.createElement('strong');
        place.textContent = String(index + 1).padStart(2, '0');
        const player = document.createElement('span');
        player.textContent = entry.character || '演奏者';
        const scoreValue = document.createElement('b');
        scoreValue.textContent = Number(entry.score || 0).toLocaleString();
        const detail = document.createElement('small');
        const date = new Date(entry.playedAt);
        detail.textContent = (Number(entry.accuracy || 0) + '% 命中・連段 ' + Number(entry.combo || 0) + '・' +
          (Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString()));
        row.append(place, player, scoreValue, detail);
        rows.append(row);
      });
    }

    trackSelect.onchange = render;
    levelSelect.onchange = render;
    render();
  };
})();
