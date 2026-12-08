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

function applyBackPageTheme(){
  document.body.classList.add('back');
  document.body.classList.add('corrupted-page');

  if(!document.querySelector('link[href="./assets/css/back.css"]')){
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = './assets/css/back.css';
    document.head.appendChild(l);
  }
  if(!document.querySelector('script[src="./assets/js/glitch.js"]')){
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
    .ending-title{margin:10px 0 0;font-size:clamp(22px, 4vw, 34px);line-height:1.5}
    .ending-page .special-body{font-size:16px}
    html[data-font="sm"] .ending-page .special-body{font-size:14px}
    html[data-font="lg"] .ending-page .special-body{font-size:18px}
    .ending-next{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 20px;margin-top:26px}
    .ending-last-chapter .special-body p:last-child{margin:clamp(48px, 10vw, 96px) 0 0;text-align:center;font-family:serif;font-size:1.25em;letter-spacing:.08em}
    .ending-last-chapter .ending-next{justify-content:center;margin-top:clamp(32px, 8vw, 64px)}
    .corrupted-video-link{display:inline-block;margin-top:8px}
    .corrupted-video-link[hidden]{display:none}
    body.ending-player .topbar,body.ending-player .footer,body.ending-finale .topbar,body.ending-finale .footer{display:none}
    body.ending-player .page{max-width:1000px;padding:clamp(16px, 4vw, 40px)}
    body.ending-player .post-only{max-width:none;transform:none}
    .ending-player-content{text-align:center}
    .ending-video-stage{margin-top:20px;border:1px solid #252832;border-radius:12px;overflow:hidden;background:#030303}
    .ending-volume-note{margin:0;padding:10px 12px;color:#ff5c5c;font-weight:700}
    .ending-player-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin:20px 0}
    .ending-player-content [hidden]{display:none !important}
    .ending-player-message{margin-top:24px}
    .ending-player-message .ending-window-mark{font-size:clamp(28px, 7vw, 54px)}
    body.ending-finale .page,body.ending-finale .post-only{max-width:none;margin:0;padding:0;transform:none}
    .ending-window{display:grid;place-items:center;min-height:100vh;min-height:100svh;padding:clamp(20px, 5vw, 72px);background:#030303;color:#eee8e5;text-align:center}
    .ending-window:focus{outline:none}
    .ending-window--true{background:radial-gradient(ellipse at 50% 50%, #151e2b, #050608 70%);color:#e7ebf3}
    .ending-window-inner{width:100%;max-width:760px}
    .ending-window-quote{margin:0;font-family:serif;font-size:clamp(22px, 5vw, 42px);line-height:1.9;letter-spacing:.08em;text-wrap:balance}
    .ending-window-mark{margin:0;padding-left:.18em;font:600 clamp(36px, 10vw, 94px)/1.1 ui-monospace,monospace;letter-spacing:.18em}
    .ending-window--true .ending-window-mark{font-family:Georgia,serif}
    .ending-window-share{margin-top:clamp(24px, 6vw, 48px)}
    .ending-return{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:14px 22px;margin-top:20px}
    .ending-return a{color:#b7bcc7;text-underline-offset:.2em}
    .ending-window [hidden]{display:none !important}
    @media (prefers-reduced-motion:no-preference){
      .ending-window-quote,.ending-window-mark,.ending-window-share{animation:ending-appear .75s both}
      .ending-window--true .ending-window-quote{animation-duration:1.4s}
      .ending-window-share:focus-within{animation:none}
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

function nl2paras(text){
  return String(text || '')
    .split(/\n{2,}/)
    .map(s => s.trim())
    .filter(Boolean)
    .map(s => `<p>${escapeHtml(s).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

const TRUE_END_PAGES = [
  {
    title: '私は、ウサギにはなりたくなかった。',
    body: `私は、ウサギにはなりたくなかった。

ここまで読んできた人は、
きっとこう思っているはずだ。

私は速かった。
でも途中で止まった。

努力をしなくて、
才能に甘えて、
気づいたときには亀に抜かれていた。

そういう人間だった。

表のブログも、裏のブログも、
全部その話になるように書いた。

だから、そう思ったなら
それは間違いじゃない。

それが
ここまで読んだ人が辿り着く
いちばん自然な結論だから。

でも。

私は、ウサギにはなりたくなかった。

だから落ちた。

本当に落ちたわけじゃない。

落ちた「人間」になった。

自分の養父は
相沢 茂という人だった。

真面目な人だった。

朝は決まった時間に起きて、
決まった時間に働いて、
決まったように片付けをする。

言葉は多くなかったけれど、
誠実で、責任感の強い人だった。

そして
「若い人のためなら」という言葉に弱かった。

だから
千原 恒一という男に狙われた。`
  },
  {
    title: '落ちた「人間」になった理由',
    body: `千原は、表では支援者だった。

困っている人を助ける人。
再出発を支援する人。
人を紹介する人。

そういう顔をしている。

それは嘘じゃない。

実際に助けてもいるし、
紹介もしている。

でも、その先が違う。

千原は
「詰んだ人間」を管理する。

借りを作る。
恩を作る。
秘密を作る。

そうすると人は
逆らえなくなる。

助けられた人間は
感謝しなければいけない。

感謝をすると
借りになる。

借りが増えると
人は黙る。

そして最後に
表に出ない処理を任される。

支援者であり、
同時に回収装置だった。

養父は
その仕組みの中に入った。

最初は小さな話だった。

一時的な立て替え。
形式だけの保証。
名義の使用。

全部合法だった。

全部、書類があった。

だから養父は疑わなかった。

真面目な人は
書類を信じる。

結果
失敗した案件の責任は
養父ひとりに集まった。

千原は
「助けようとした側」に残った。

養父は
借金を背負った。

誰にも言えずに。

そして
死んだ。

自分がそれを知ったのは
少し後だった。

最初は信じられなかった。

でも調べれば調べるほど
構造が見えてきた。

そして分かった。

千原は
成功している人間を支援しない。

対等な人間も支援しない。

彼が好むのは

社会的に弱い人間。
選択肢が少ない人間。
自尊心が折れている人間。

それでも
頭が回る人間。

つまり

使えるが
逆らえない人間。

だから自分は落ちた。

大学を中退した。

理由は語らなかった。

仕事も
続かなかったように見せた。

周囲は言った。

惜しい人だった。
プライドが高すぎた。
続かなかったんだろう。

全部、都合がよかった。

完全に
自己責任の物語が出来上がった。

その状態で
自分から千原の支援団体に近づいた。

行き場のない人間として。

紹介を受けて、
世話になって、
感謝して、
反論しない。

条件の悪い支援も
全部受け入れた。

理由はひとつ。

千原が
安全な駒だと思うため。`
  },
  {
    title: 'これは寓話じゃない。',
    body: `うまくいった。

千原は油断した。

学歴はあるが中退。
過去の栄光を引きずっている。
判断を誤った人間。

金も後ろ盾もない。

脅威ではない。

そう思った。

だから
内部の話をした。

養父の話も。
同じように壊された人の話も。

善意で壊された人間が
ひとりじゃないことも。

自分がやったことは
暴力じゃない。

捏造でもない。

ただ記録した。

千原の支援の構造を。

助けるという言葉の中で
人がどう壊れていくのかを。

それを外に出した。

復讐の本質は
千原を傷つけることじゃない。

千原が作った

「正しい支援者の物語」

それを壊すことだった。

でも。

ひとつだけ
最初から分かっていたことがある。

このやり方は
自分も壊す。

元の人生には戻れない。

養父と同じ側に
近づいていく。

それは
最初から分かっていた。

だから
あの言葉を書いた。

たすけて。

助けてほしかった。

復讐を
止めてほしかった。

もし止められないなら
せめて理解してほしかった。

自分が
どうしてここまで来たのかを。

それを託せる相手が
一人だけいた。

ぺいぽぴー。

君だ。

ここまで読んで

それでも
これはただの復讐だと思うなら
それでもいい。

でも
ひとつだけ言わせてほしい。

自分は
ウサギになりたくなかった。

速いから止まる
あの寓話のウサギでもなく。

そして

恩人を失った怒りのまま
火をつけてしまう
かちかち山のウサギにも。

あの話では
最後に悪いタヌキが罰を受ける。

だから
あれは物語になる。

でも
これは違う。

火をつけても
山は戻らない。

誰も戻らない。

だからこれは
寓話じゃない。

ただの復讐だ。

そして多分

誰も救われない。`
  }
];

function endingUrl(end, page = 1, finale = false){
  const url = new URL(location.href);
  url.searchParams.set('mode', 'back');
  url.searchParams.delete('end');
  url.searchParams.delete('page');
  url.searchParams.delete('finale');
  if(end) url.searchParams.set('end', end);
  if(end === 'true') url.searchParams.set('page', page);
  if(finale) url.searchParams.set('finale', '1');
  return url.href;
}

function endingShareUrl(){
  const shareUrl = new URL('https://twitter.com/intent/tweet');
  shareUrl.searchParams.set('text', '「手箱日記」のエンディングにたどり着きました。');
  shareUrl.searchParams.set('url', new URL('./index.html', location.href).href);
  return shareUrl.href;
}

function renderEndingWindow(wrap, quote, page){
  document.body.classList.add('ending-finale');
  if(window.__takumiBgm) window.__takumiBgm.muted = true;
  wrap.innerHTML = `
    <section class="ending-window ending-window--true" aria-label="エンディング" aria-describedby="ending-window-quote" tabindex="-1">
      <div class="ending-window-inner">
        <div aria-live="polite" aria-atomic="true">
          <p id="ending-window-quote" class="ending-window-quote">${escapeHtml(quote)}</p>
          <h1 class="ending-window-mark" hidden>TRUE END</h1>
        </div>
        <div class="ending-window-share" hidden>
          <a class="ending-action" href="${escapeHtml(endingShareUrl())}" target="_blank" rel="noopener noreferrer">Xでシェア</a>
          <nav class="ending-return" aria-label="エンディングから戻る">
            <a href="${escapeHtml(endingUrl('true', page))}">最終章に戻る</a>
            <a href="${escapeHtml(endingUrl())}">設問に戻る</a>
          </nav>
        </div>
      </div>
    </section>
  `;
  wrap.querySelector('.ending-window').focus();
  window.scrollTo(0, 0);

  const line = wrap.querySelector('.ending-window-quote');
  const mark = wrap.querySelector('.ending-window-mark');
  const share = wrap.querySelector('.ending-window-share');
  setTimeout(() => {
    line.hidden = true;
    mark.hidden = false;
    document.title = `${mark.textContent} | 手箱日記`;
    setTimeout(() => { share.hidden = false; }, 800);
  }, 3200);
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
      <a class="corrupted-video-link" target="_blank" rel="noopener" hidden>別ウィンドウで動画を開く</a>
      <div class="corrupted-back-wrap"><a class="corrupted-back-btn" href="/back">戻る</a></div>
    </div>
  `;

  const q = wrap.querySelector('.corrupted-question-text');
  if(q){
    setInterval(() => {
      q.classList.add('glitching');
      setTimeout(() => q.classList.remove('glitching'), 220);
    }, 1000);
  }

  const form = wrap.querySelector('#corruptedGateForm');
  const input = wrap.querySelector('#corruptedAnswer');
  const msg = wrap.querySelector('#corruptedMsg');
  const submit = form.querySelector('button[type="submit"]');
  const videoLink = wrap.querySelector('.corrupted-video-link');
  const openVideo = () => window.open(videoLink.href, '_blank', 'popup,width=960,height=720');
  videoLink.addEventListener('click', (event) => {
    if(openVideo()) event.preventDefault();
  });
  if(input) input.focus();
  window.addEventListener('pageshow', (event) => {
    if(event.persisted) submit.disabled = false;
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
    videoLink.hidden = true;
    try{
      const data = await verifyCorruptedAnswer(answer);
      if(data?.result === 'bad'){
        videoLink.href = endingUrl('bad');
        const player = openVideo();
        msg.textContent = player ? '' : '下のリンクから動画を開いてください。';
        videoLink.hidden = false;
      }else if(data?.result === 'true'){
        location.assign(endingUrl('true'));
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

function renderTrueEnd(wrap, page, finale){
  const item = TRUE_END_PAGES[page - 1];
  const hasNext = page < TRUE_END_PAGES.length;
  if(!hasNext && finale){
    const quote = item.body.split(/\n{2,}/).at(-1).trim();
    renderEndingWindow(wrap, quote, page);
    return;
  }

  wrap.innerHTML = `
    <article class="article-card special-card${hasNext ? '' : ' ending-last-chapter'}">
      <div class="end-label">${page} / ${TRUE_END_PAGES.length}</div>
      <h1 class="ending-title">${escapeHtml(item.title)}</h1>
      <div class="special-body">${nl2paras(item.body)}</div>
      <nav class="ending-next" aria-label="章の移動">
        ${page > 1 ? `<a class="ending-action" href="${escapeHtml(endingUrl('true', page - 1))}">← 前へ</a>` : ''}
        <a class="ending-action" href="${escapeHtml(endingUrl('true', hasNext ? page + 1 : page, !hasNext))}">${hasNext ? '次へ →' : '結末へ'}</a>
      </nav>
      <nav class="ending-return" aria-label="設問へ戻る">
        <a href="${escapeHtml(endingUrl())}">設問に戻る</a>
      </nav>
    </article>
  `;
}

function renderBadEnd(wrap, cfg){
  const watchedKey = 'takumi_bad_video_watched';
  let watched = false;
  try{
    watched = localStorage.getItem(watchedKey) === '1';
  }catch{}
  const media = (cfg && cfg.media) ? cfg.media : {};
  const base = (cfg && cfg.assets && cfg.assets.baseUrl) ? cfg.assets.baseUrl : '';
  const videoUrl = media.badEndVideo
    ? resolveAssetUrl(cfg, media.badEndVideo)
    : (base ? joinUrlLocal(base, 'blog-assets/videos/bad-end/bad-end.mp4') : '');
  const posterUrl = media.badEndPoster
    ? resolveAssetUrl(cfg, media.badEndPoster)
    : (base ? joinUrlLocal(base, 'blog-assets/videos/bad-end/bad-end-poster.jpg') : '');
  document.body.classList.add('ending-player');
  if(window.__takumiBgm) window.__takumiBgm.muted = true;

  wrap.innerHTML = `
    <article class="ending-player-content">
      <h1 class="ending-title">最後の映像</h1>
      ${videoUrl ? `
        <div class="ending-video-stage">
          <video class="end-video" controls playsinline preload="metadata" aria-describedby="ending-volume-note" ${posterUrl ? `poster="${escapeHtml(posterUrl)}"` : ''}>
            <source src="${escapeHtml(videoUrl)}" type="video/mp4" />
          </video>
          <p id="ending-volume-note" class="ending-volume-note">※音量注意</p>
        </div>
      ` : ''}
      <div class="end-note" ${videoUrl ? 'hidden' : ''}>動画を再生できません。</div>
      <div class="ending-player-message" aria-live="polite" aria-atomic="true">
        <p class="ending-window-quote" hidden>わたしはうさぎにはなりたくなかった</p>
        <h2 class="ending-window-mark" hidden>BAD END</h2>
      </div>
      <nav class="ending-player-actions" aria-label="動画のあと" ${watched || !videoUrl ? '' : 'hidden'}>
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
  if(!video) return;

  const actions = wrap.querySelector('.ending-player-actions');
  const share = wrap.querySelector('.ending-player-share');
  const line = wrap.querySelector('.ending-window-quote');
  const mark = wrap.querySelector('.ending-window-mark');

  video.addEventListener('ended', () => {
    try{
      localStorage.setItem(watchedKey, '1');
    }catch{}
    actions.hidden = false;
    share.hidden = false;
    line.hidden = false;
    setTimeout(() => {
      line.hidden = true;
      mark.hidden = false;
      document.title = 'BAD END | 手箱日記';
    }, 2400);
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
    applyBackPageTheme();
  }

  if(p.special === 'password'){
    document.title = `${p.title} | 手箱日記`;
    const specialEnd = params.get('end');
    const finale = params.get('finale') === '1';
    const requestedPage = Number(params.get('page'));
    const page = Number.isInteger(requestedPage) && requestedPage >= 1 && requestedPage <= TRUE_END_PAGES.length
      ? requestedPage : 1;

    if(specialEnd === 'true' || specialEnd === 'bad'){
      applyBackPageTheme();
      ensureSpecialStyles();
      document.body.classList.add('ending-page');
      if(specialEnd === 'true'){
        document.title = '手箱日記';
        renderTrueEnd(wrap, page, finale);
      }else{
        document.title = '最後の映像 | 手箱日記';
        renderBadEnd(wrap, cfg);
      }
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
