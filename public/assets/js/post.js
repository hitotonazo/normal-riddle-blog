function svgPlaceholderDataUrl(label){
  const safe = (label || 'image').replace(/[&<>]/g, (m)=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[m]));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="180"><rect width="100%" height="100%" fill="#0a0a0a"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#777" font-family="system-ui, sans-serif" font-size="14">${safe}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function setImgSrcWithFallback(imgEl, src, label){
  if(!imgEl) return;
  imgEl.onerror = () => { imgEl.onerror = null; imgEl.src = svgPlaceholderDataUrl(label); };
  imgEl.src = src;
}

function joinUrlLocal(base, rel){
  if(!base) return rel || "";
  if(!rel) return base;
  return base.replace(/\/+$/,"") + "/" + rel.replace(/^\/+/, "");
}

async function verifyCorruptedAnswer(answer){
  const res = await fetch('/api/check-answer', {
    method: 'POST',
    headers: {'content-type':'application/json'},
    body: JSON.stringify({ answer })
  });
  if(!res.ok) throw new Error('verification failed');
  return await res.json();
}

function getParams(){
  return new URL(location.href).searchParams;
}

function isBackModeForPost(p){
  const params = getParams();
  const mode = params.get('mode');
  return (p && p.type === 'back') || mode === 'back';
}

function applyBackPageTheme(enableGlitch = true){
  document.body.classList.add('back');
  document.body.classList.add('corrupted-page');

  if(!document.querySelector('link[href="./assets/css/back.css"]')){
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = './assets/css/back.css';
    document.head.appendChild(l);
  }
  if(enableGlitch && !document.querySelector('script[src="./assets/js/glitch.js"]')){
    const sc = document.createElement('script');
    sc.src = './assets/js/glitch.js';
    document.body.appendChild(sc);
  }

  const allNavLinks = Array.from(document.querySelectorAll('.topbar a, .breadcrumb a, .navrow a.navitem'));
  for(const a of allNavLinks){
    const t = (a.textContent || '').trim();
    if(t === 'トップ' || t === '記事一覧') a.setAttribute('href', '/back');
    if(t === 'タグ') a.setAttribute('href', '/tags.html?mode=back');
    if(t === '通常表示') a.setAttribute('href', '/index.html');
  }
}

function ensureSpecialStyles(){
  if(document.getElementById('specialPostStyle')) return;
  const style = document.createElement('style');
  style.id = 'specialPostStyle';
  style.textContent = `
    body.corrupted-page{background:#0b0d12;color:#e7ebf3}
    body.corrupted-page .page{position:relative}
    body.corrupted-page .post-only{max-width:860px}
    body.corrupted-page .topbar,
    body.corrupted-page .footer,
    body.corrupted-page .article-card,
    body.corrupted-page .navrow{background:#141823 !important;border-color:#2a3140 !important}
    body.corrupted-page .site-note,
    body.corrupted-page .footer,
    body.corrupted-page .breadcrumb,
    body.corrupted-page .navitem,
    body.corrupted-page .notice,
    body.corrupted-page .pmeta{color:#b7bcc7 !important}
    .special-card{padding:32px 28px;background:linear-gradient(180deg, rgba(8,10,15,0.96), rgba(12,16,24,0.96)) !important;box-shadow:0 18px 45px rgba(0,0,0,.35)}
    .corrupted-label,.end-label{font-size:12px;letter-spacing:.16em;color:#8f98ab;text-transform:uppercase}
    .corrupted-question{font-size:clamp(26px, 4vw, 38px);line-height:1.5;font-weight:800;margin-top:10px}
    .corrupted-question-text{position:relative;display:inline-block}
    .corrupted-question-text.glitching{animation:corruptedGlitch .22s steps(2,end) 1;text-shadow:-4px 0 rgba(255,255,255,.95),4px 0 rgba(142,180,255,.8),0 0 14px rgba(255,255,255,.32)}
    @keyframes corruptedGlitch{0%{transform:translate(0,0) skewX(0deg)}20%{transform:translate(-8px,1px) skewX(9deg)}40%{transform:translate(9px,-1px) skewX(-10deg)}60%{transform:translate(-5px,0) skewX(7deg)}80%{transform:translate(6px,1px) skewX(-8deg)}100%{transform:translate(0,0) skewX(0deg)}}
    .corrupted-gate-form{display:flex;gap:10px;flex-wrap:wrap;margin-top:24px}
    .corrupted-gate-form input{flex:1 1 300px;min-width:0;padding:14px 16px;border-radius:10px;border:1px solid rgba(255,255,255,.24);background:#050608;color:#f2f5fb;font-size:16px}
    .corrupted-submit,.corrupted-back-btn{display:inline-flex;align-items:center;justify-content:center;padding:13px 16px;border-radius:10px;border:1px solid rgba(255,255,255,.9);background:#0a0b0e;color:#fff;font-size:15px;text-decoration:none;box-shadow:0 0 0 1px rgba(255,255,255,.18) inset}
    .corrupted-submit{cursor:pointer}
    .corrupted-back-wrap{margin-top:18px}
    .corrupted-msg{min-height:1.6em;color:#b7bcc7;font-size:14px;margin-top:6px}
    .special-body{margin-top:22px;font-size:15px;line-height:2;white-space:pre-wrap;color:#e7ebf3}
    .special-body p{margin:0 0 1.15em}
    body.ending-page{background:#050608}
    body.ending-page .topbar,body.ending-page .footer{background:#050608 !important}
    body.ending-page .breadcrumb,body.ending-page .navrow{display:none}
    body.ending-page .page{padding-top:clamp(20px, 6vw, 60px)}
    .ending-page .special-card{padding:clamp(20px, 5vw, 48px)}
    body.ending-player .topbar,body.ending-player .footer{display:none}
    body.ending-player .page{max-width:1000px;padding:clamp(16px, 4vw, 40px)}
    body.ending-player .post-only{max-width:none;transform:none}
    .ending-player-content{text-align:center}
    .ending-video-stage{border:1px solid #252832;border-radius:12px;overflow:hidden;background:#030303}
    .ending-volume-note{margin:0;padding:10px 12px;color:#ff5c5c;font-weight:700}
    .ending-player-quote{margin:clamp(24px, 6vw, 52px) 0 0;color:#f2e8dc;font:500 clamp(20px, 4.5vw, 34px)/1.75 "Yu Mincho","Hiragino Mincho ProN",serif;text-wrap:balance}
    .ending-player-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin:20px 0}
    .ending-player-content [hidden]{display:none !important}
    @media (prefers-reduced-motion:no-preference){
      .ending-player-quote{animation:ending-appear 1s ease-out both}
      @keyframes ending-appear{from{opacity:0}to{opacity:1}}
    }
    .ending-page .ending-action{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:10px 18px;border:1px solid #aeb7c9;border-radius:8px;background:#0a0b0e;color:#f2f5fb;font:inherit;text-decoration:none;cursor:pointer}
    .ending-page .ending-action:hover{background:#202532}
    .ending-page .ending-action:focus-visible{outline:2px solid #8fb6ff;outline-offset:4px}
    .end-video{display:block;width:100%;max-height:62svh;height:auto;object-fit:contain;background:#000}
    .end-note{margin-top:12px;color:#aeb7c9;font-size:13px;line-height:1.8}
  `;
  document.head.appendChild(style);
}

function endingUrl(end, page = 1, finale = false){
  const url = new URL(location.href);
  url.searchParams.set('mode', 'back');
  url.searchParams.delete('end');
  url.searchParams.delete('page');
  url.searchParams.delete('finale');
  url.searchParams.delete('scene');
  if(end) url.searchParams.set('end', end);
  if(end === 'true') url.searchParams.set('page', page);
  if(finale) url.searchParams.set('finale', '1');
  return url.href;
}

function endingShareUrl(extraLine = ''){
  const message = ['私はウサギにはなりたくなかった。', extraLine].filter(Boolean).join('\n');
  const shareUrl = new URL('https://twitter.com/intent/tweet');
  shareUrl.searchParams.set('text', [
    message,
    '',
    '',
    '＃開けてはならない手箱日記',
    '',
    '＃ARGアドカレ2026',
    'https://x.com/ARG_ObserverX/status/2133843464370696449'
  ].join('\n'));
  return shareUrl.href;
}

function renderCorruptedGate(wrap){
  applyBackPageTheme();
  ensureSpecialStyles();

  wrap.innerHTML = `
    <div class="article-card special-card">
      <div class="corrupted-label">設問</div>
      <h1 class="corrupted-question">巳と午の間にある<span class="corrupted-question-text" data-text="寓話">寓話</span></h1>
      <form id="corruptedGateForm" class="corrupted-gate-form" novalidate autocomplete="off">
        <input id="corruptedAnswer" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="パスワードを入力" />
        <button type="submit" class="corrupted-submit">送信</button>
      </form>
      <div id="corruptedMsg" class="corrupted-msg" aria-live="polite"></div>
      <div class="corrupted-back-wrap"><a class="corrupted-back-btn" href="/back">戻る</a></div>
    </div>
  `;

  const q = wrap.querySelector('.corrupted-question-text');
  let glitchTimer;
  function startGateNoise(){
    if(!q || glitchTimer) return;
    glitchTimer = setInterval(() => {
      q.classList.add('glitching');
      setTimeout(() => q.classList.remove('glitching'), 220);
    }, 1000);
  }
  startGateNoise();

  const form = wrap.querySelector('#corruptedGateForm');
  const input = wrap.querySelector('#corruptedAnswer');
  const msg = wrap.querySelector('#corruptedMsg');
  const submit = form.querySelector('button[type="submit"]');
  if(input) input.focus();
  window.addEventListener('pageshow', (event) => {
    if(event.persisted){
      submit.disabled = false;
      input.disabled = false;
      startGateNoise();
    }
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if(submit.disabled) return;
    const answer = String(input?.value || '').trim();
    if(!answer){
      if(msg) msg.textContent = '入力してください。';
      return;
    }
    submit.disabled = true;
    try{
      const data = await verifyCorruptedAnswer(answer);
      if(data?.result === 'bad'){
        const url = endingUrl('bad');
        if(!window.open(url, '_blank', 'popup,width=960,height=720')){
          location.assign(url);
          return;
        }
        msg.textContent = '';
      }else if(data?.result === 'true'){
        input.disabled = true;
        clearInterval(glitchTimer);
        glitchTimer = undefined;
        trueEnd.start(wrap);
        return;
      }else{
        msg.textContent = '違います。';
      }
    }catch(err){
      if(msg) msg.textContent = '認証に失敗しました。';
    }
    submit.disabled = false;
  });
}

function renderBadEnd(wrap, cfg){
  const watchedKey = 'takumi_bad_video_watched';
  let watched = false;
  try{
    watched = localStorage.getItem(watchedKey) === '1';
  }catch{}
  const media = (cfg && cfg.media) ? cfg.media : {};
  const videoPath = media.badEndVideo || '/assets/video/bad-end-33s.mp4';
  const videoUrl = videoPath.startsWith('/') ? videoPath : resolveAssetUrl(cfg, videoPath);
  const base = (cfg && cfg.assets && cfg.assets.baseUrl) ? cfg.assets.baseUrl : '';
  const posterUrl = media.badEndPoster
    ? resolveAssetUrl(cfg, media.badEndPoster)
    : (base ? joinUrlLocal(base, 'blog-assets/videos/bad-end/bad-end-poster.jpg') : '');
  document.body.classList.add('ending-player');
  if(window.__takumiBgm) window.__takumiBgm.muted = true;

  wrap.innerHTML = `
    <article class="ending-player-content">
      <div class="ending-video-stage">
        <video class="end-video" controls playsinline preload="metadata" aria-describedby="ending-volume-note" ${posterUrl ? `poster="${escapeHtml(posterUrl)}"` : ''}>
          <source src="${escapeHtml(videoUrl)}" type="video/mp4" />
        </video>
        <p id="ending-volume-note" class="ending-volume-note">※音量注意</p>
      </div>
      <div class="end-note" hidden>動画を再生できません。</div>
      <div aria-live="polite">
        <p class="ending-player-quote" hidden>私は、ウサギにはなりたくなかった。</p>
      </div>
      <nav class="ending-player-actions" aria-label="動画のあと" ${watched ? '' : 'hidden'}>
        <a class="ending-action ending-player-back" href="/back">ブログに戻る</a>
        <a class="ending-action ending-player-share" href="${escapeHtml(endingShareUrl())}" target="_blank" rel="noopener noreferrer" ${watched ? '' : 'hidden'}>Xで共有</a>
      </nav>
    </article>
  `;

  wrap.querySelector('.ending-player-back').addEventListener('click', (event) => {
    if(window.opener && !window.opener.closed){
      window.opener.focus();
      window.close();
      if(window.closed) event.preventDefault();
    }
  });

  const video = wrap.querySelector('.end-video');
  const actions = wrap.querySelector('.ending-player-actions');
  const share = wrap.querySelector('.ending-player-share');
  const quote = wrap.querySelector('.ending-player-quote');

  video.addEventListener('ended', () => {
    try{
      localStorage.setItem(watchedKey, '1');
    }catch{}
    quote.hidden = false;
    actions.hidden = false;
    share.hidden = false;
  }, {once:true});
  video.addEventListener('error', () => {
    wrap.querySelector('.end-note').hidden = false;
    actions.hidden = false;
  }, {capture:true, once:true});
}

function fixBackHeaderLinks(){
  const links = Array.from(document.querySelectorAll('.navrow a.navitem, .breadcrumb a'));
  for(const a of links){
    const t = (a.textContent || '').trim();
    if(t === 'トップ' || t === '記事一覧') a.setAttribute('href','/back');
    if(t === 'タグ') a.setAttribute('href','/tags.html?mode=back');
  }
}

function renderArticleBody(body, isBack){
  const normalized = String(body || '').replace(/\r\n?/g, '\n').trim();
  if(!normalized) return '';

  if(!isBack){
    return `<div class="article" style="margin-top:14px">${escapeHtml(normalized).replace(/\n/g, '<br>')}</div>`;
  }

  const paragraphs = normalized
    .split(/\n\s*\n/)
    .map(s => s.trim())
    .filter(Boolean)
    .map(s => `<p>${escapeHtml(s).replace(/\n/g, '<br>')}</p>`)
    .join('');

  return `<div class="article article-back" style="margin-top:14px">${paragraphs}</div>`;
}

(async () => {
  const params = getParams();
  const id = params.get('id');
  const wrap = document.querySelector('#postWrap');
  if(!wrap) return;

  if(!id){
    wrap.innerHTML = `<div class="article-card">記事IDが指定されていません。<div class="notice"><a href="./index.html">一覧へ</a></div></div>`;
    return;
  }

  const posts = await loadPosts();
  const p = posts.find(x => x.id === id);
  if(!p){
    wrap.innerHTML = `<div class="article-card">記事が見つかりませんでした。<div class="notice"><a href="./index.html">一覧へ</a></div></div>`;
    return;
  }

  const cfg = await loadConfig();
  const isBack = isBackModeForPost(p);

  if(isBack){
    fixBackHeaderLinks();
    applyBackPageTheme(p.special !== 'password' || params.get('end') !== 'true');
  }

  if(p.special === 'password'){
    document.title = `${p.title} | 手箱日記`;
    const specialEnd = params.get('end');
    if(specialEnd === 'true'){
      try{
        const response = await fetch('/api/check-answer', {cache:'no-store'});
        if(response.status === 403){
          location.replace(endingUrl());
          return;
        }
        if(!response.ok) throw new Error('TRUE END unavailable');
        const data = await response.json();
        if(!data.ok || !Array.isArray(data.pages)) throw new Error('Invalid TRUE END response');
        ensureSpecialStyles();
        trueEnd.render(wrap, data.pages, posts, cfg, params);
      }catch{
        renderCorruptedGate(wrap);
        wrap.querySelector('#corruptedMsg').textContent = '手紙を読み込めませんでした。もう一度お試しください。';
      }
      return;
    }
    if(specialEnd === 'bad'){
      applyBackPageTheme();
      ensureSpecialStyles();
      document.body.classList.add('ending-page');
      document.title = '手箱日記';
      renderBadEnd(wrap, cfg);
      return;
    }

    renderCorruptedGate(wrap);
    return;
  }

  document.title = `${p.title} | 手箱日記`;

  const backUrl = (p.type === 'back') ? '/back' : '/index.html';
  const baseAssets = (cfg.assets && cfg.assets.baseUrl) ? cfg.assets.baseUrl : '';
  const heroUrl = p.image || joinUrlLocal(baseAssets, `blog-assets/images/${p.date}.png`);

  wrap.innerHTML = `
    <div class="article-card">
      <div class="pmeta"><span>${escapeHtml(fmtYM(p.date))}</span>${p.readingTime ? `<span>${escapeHtml(p.readingTime)}</span>` : ''}</div>
      <h1 class="ptitle" style="margin-top:10px">${escapeHtml(p.title)}</h1>
      <div class="post-hero">
        <img class="post-hero-img" src="${escapeHtml(heroUrl)}" alt="" onerror="this.closest('.post-hero').style.display='none'" />
      </div>

      ${isBack ? '' : `<div class="tags">${(p.tags || []).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>`}
      ${renderArticleBody(p.body || '', isBack)}

      <div class="notice"><a href="${backUrl}">← 記事一覧へ</a></div>
    </div>
  `;

  const sameType = posts.filter(x => x.type === p.type);
  const arch = buildArchive(sameType);
  const archEl = document.querySelector('#archiveList');
  if(archEl) archEl.innerHTML = '';
  for(const a of arch){
    const x = document.createElement('a');
    x.href = (p.type === 'back' ? './back.html?ym=' : './index.html?ym=') + encodeURIComponent(a.ym);
    x.textContent = `${a.ym.replace('-', '年')}月`;
    if(archEl) archEl.appendChild(x);
  }
})();
