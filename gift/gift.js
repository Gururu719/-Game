(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const lid = byId('open');
  const art = Array.from(lid.querySelectorAll('img'));
  const button = byId('action');
  const note = byId('note');
  const editor = byId('create');
  const status = byId('feedback');
  const address = byId('address');
  const normal = { n: 'SUGURU', t: '', m: byId('message').textContent.trim() };
  const quiet = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const trim = (s, limit) => Array.from(String(s || '').trim()).slice(0, limit).join('');
  let playing = false;
  let generation = 0;
  let editVersion = 0;

  function clean(data) {
    return {
      n: trim(data.n, 24) || normal.n,
      t: trim(data.t, 24),
      m: trim(data.m, 120) || normal.m
    };
  }
  function readCard() {
    const params = new URLSearchParams(location.hash.slice(1));
    return clean({ n: params.get('n'), t: params.get('t'), m: params.get('m') });
  }
  function fill(data) {
    byId('name').textContent = data.n;
    byId('to').textContent = data.t ? data.t + 'へ' : '';
    byId('to').hidden = !data.t;
    byId('message').textContent = data.m;
  }
  function showFrame(i) {
    art.forEach((image, j) => image.classList.toggle('on', j === i));
  }
  function closeBox() {
    generation++;
    playing = false;
    showFrame(0);
    note.hidden = true;
    lid.setAttribute('aria-busy', 'false');
    lid.setAttribute('aria-label', '赤いリボンの箱を開ける');
    button.textContent = '箱をあける';
    button.classList.remove('replay');
  }
  function play() {
    if (playing) return;
    closeBox();
    playing = true;
    const stamp = generation;
    const reduced = quiet();
    lid.setAttribute('aria-busy', 'true');
    button.textContent = '開けています…';
    function draw(frame) {
      if (stamp !== generation) return;
      if (!art[frame].complete || art[frame].naturalWidth) showFrame(frame);
      if (frame !== art.length - 1) return;
      playing = false;
      note.hidden = false;
      lid.setAttribute('aria-busy', 'false');
      lid.setAttribute('aria-label', '黄色い花が咲いたグラキリス。もう一度見る');
      button.textContent = 'もう一度見る';
      button.classList.add('replay');
      editor.hidden = false;
      const bounds = note.getBoundingClientRect();
      if (bounds.bottom > window.innerHeight && !editor.open) {
        note.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
      }
    }
    if (reduced) draw(art.length - 1);
    else [290, 640, 1020, 1390, 1770].forEach((ms, i) => {
      window.setTimeout(() => draw(i + 1), ms);
    });
  }

  function draft() {
    const writer = byId('writer');
    if (!writer.value.trim()) {
      status.textContent = '贈り主の名前を入れてね。';
      writer.focus();
      return null;
    }
    return clean({ n: writer.value, t: byId('friend').value, m: byId('words').value });
  }
  function linkFor(data) {
    const link = new URL('card.html', location.href);
    const params = new URLSearchParams();
    params.set('n', data.n);
    if (data.t) params.set('t', data.t);
    if (data.m !== normal.m) params.set('m', data.m);
    link.hash = params.toString();
    return link.href;
  }
  function clearCopy() {
    editVersion++;
    address.hidden = true;
    address.value = '';
    status.textContent = '';
  }
  function loadCard() {
    closeBox();
    fill(readCard());
    clearCopy();
    editor.open = false;
    editor.hidden = true;
  }

  lid.addEventListener('click', play);
  button.addEventListener('click', play);
  editor.addEventListener('input', clearCopy);
  byId('preview').addEventListener('click', () => {
    const data = draft();
    if (!data) return;
    editor.open = false;
    closeBox();
    fill(data);
    lid.focus({preventScroll: true});
    lid.scrollIntoView({ block: 'nearest', behavior: quiet() ? 'auto' : 'smooth' });
    play();
  });
  byId('copy').addEventListener('click', async () => {
    const data = draft();
    if (!data) return;
    clearCopy();
    const revision = editVersion;
    const url = linkFor(data);
    try {
      await navigator.clipboard.writeText(url);
      if (editVersion === revision) status.textContent = 'コピーしたよ。LINEなどに貼り付けて送ってね。';
    } catch {
      if (editVersion !== revision) return;
      status.textContent = '下のリンクを長押ししてコピーしてね。';
      address.value = url;
      address.hidden = false;
      address.focus();
      address.select();
    }
  });
  window.addEventListener('hashchange', loadCard);
  loadCard();
})();
