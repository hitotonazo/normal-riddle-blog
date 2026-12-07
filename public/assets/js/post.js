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
    .ending-next{display:flex;justify-content:flex-end;margin-top:26px}
    .ending-credits{display:grid;justify-items:center;align-content:center;gap:24px;padding:36px 16px;text-align:center}
    .ending-credits[hidden]{display:none}
    .ending-mark{padding-left:.35em;color:#f2f5fb;font-size:clamp(42px, 9vw, 72px);font-weight:600;letter-spacing:.35em;line-height:1}
    .ending-last-chapter .special-body p:last-child{margin:clamp(48px, 10vw, 96px) 0 0;text-align:center;font-family:serif;font-size:1.25em;letter-spacing:.08em}
    .ending-credits--true{min-height:230px;margin-top:clamp(44px, 9vw, 84px);background:radial-gradient(ellipse at 50% 52%, #171e29 0%, transparent 72%),#050608}
    .ending-credits--true::before{content:"";width:56px;height:1px;background:#77869b}
    .ending-credits--true .ending-mark{font-family:Georgia,serif}
    .ending-credits--waiting{opacity:0;pointer-events:none}
    .ending-video-stage{display:grid;place-items:center;min-height:230px;margin-top:24px;border:1px solid #252832;border-radius:12px;overflow:hidden;background:#030303}
    .ending-video-stage > *{grid-area:1 / 1}
    .ending-credits--bad{place-self:stretch;background:#030303;z-index:1}
    .ending-credits--bad .ending-mark{font-family:ui-monospace,monospace;color:#e8ddd9}
    .ending-skip{display:block;margin:12px 0 0 auto;padding:6px 0;border:0;background:none;color:#aeb7c9;font:inherit;text-decoration:underline;cursor:pointer}
    .ending-skip[hidden]{display:none}
    @media (prefers-reduced-motion:no-preference){
      .ending-credits--true.ending-credits--revealed{animation:ending-appear 1.4s .4s both}
      .ending-credits--bad.ending-credits--revealed{animation:ending-blackout .8s ease-out both}
      .ending-credits--bad.ending-credits--revealed .ending-mark{animation:ending-appear .85s .85s both}
      .ending-credits--revealed .ending-action{animation:ending-appear .65s 1.5s both}
      .ending-credits--true.ending-credits--revealed:focus-within,.ending-credits--revealed .ending-action:focus{animation:none}
      @keyframes ending-appear{from{opacity:0}to{opacity:1}}
      @keyframes ending-blackout{from{background-color:transparent}to{background-color:#030303}}
    }
    .ending-page .ending-action{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:10px 18px;border:1px solid #aeb7c9;border-radius:8px;background:#0a0b0e;color:#f2f5fb;font:inherit;text-decoration:none;cursor:pointer}
    .ending-page .ending-action:hover{background:#202532}
    .ending-page .ending-action:focus-visible{outline:2px solid #8fb6ff;outline-offset:4px}
    .end-video{display:block;width:100%;height:auto;background:#000}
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

const ENDING_KEY = 'takumi_ending';

function getSavedEnding(){
  try{
    const saved = JSON.parse(sessionStorage.getItem(ENDING_KEY));
    if(saved?.end === 'bad') return saved;
    if(saved?.end === 'true' && Number.isInteger(saved.page) && TRUE_END_PAGES[saved.page - 1]) return saved;
  }catch{}
  return null;
}

function endingUrl(end, page){
  const url = new URL(location.href);
  url.searchParams.set('mode', 'back');
  url.searchParams.set('end', end);
  url.searchParams.delete('page');
  if(end === 'true') url.searchParams.set('page', page);
  return url.href;
}

function advanceEnding(end, page = 1){
  try{
    sessionStorage.setItem(ENDING_KEY, JSON.stringify({end, page}));
  }catch{}
  location.replace(endingUrl(end, page));
}

function renderEndingCredits(kind, hidden = false){
  const shareUrl = new URL('https://twitter.com/intent/tweet');
  shareUrl.searchParams.set('text', '「手箱日記」のエンディングにたどり着きました。');
  shareUrl.searchParams.set('url', new URL('./index.html', location.href).href);

  return `
    <div class="ending-credits ending-credits--${kind}" ${hidden ? 'hidden' : ''}>
      <div class="ending-mark">END</div>
      <a class="ending-action" href="${escapeHtml(shareUrl.href)}" target="_blank" rel="noopener noreferrer">Xでシェア</a>
    </div>
  `;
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
  if(input) input.focus();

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
      if(data?.result === 'bad' || data?.result === 'true'){
        advanceEnding(data.result);
        return;
      }
      if(msg) msg.textContent = '違います。';
    }catch(err){
      if(msg) msg.textContent = '認証に失敗しました。';
    }
    submit.disabled = false;
  });
}

function renderTrueEnd(wrap, page){
  const item = TRUE_END_PAGES[page - 1];
  const hasNext = page < TRUE_END_PAGES.length;

  wrap.innerHTML = `
    <article class="article-card special-card${hasNext ? '' : ' ending-last-chapter'}">
      <div class="end-label">True End ・ ${page} / ${TRUE_END_PAGES.length}</div>
      <h1 class="ending-title">${escapeHtml(item.title)}</h1>
      <div class="special-body">${nl2paras(item.body)}</div>
      ${hasNext ? `<div class="ending-next"><button class="ending-action" type="button">次へ →</button></div>` : renderEndingCredits('true')}
    </article>
  `;
  if(hasNext){
    wrap.querySelector('.ending-next button').addEventListener('click', () => advanceEnding('true', page + 1), {once:true});
    return;
  }

  if(typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const credits = wrap.querySelector('.ending-credits');
  credits.classList.add('ending-credits--waiting');
  const observer = new IntersectionObserver(([entry]) => {
    if(!entry.isIntersecting) return;
    observer.disconnect();
    credits.classList.replace('ending-credits--waiting', 'ending-credits--revealed');
  }, {rootMargin:'0px 0px -48px 0px'});
  observer.observe(credits);
  credits.addEventListener('focusin', () => {
    observer.disconnect();
    credits.classList.remove('ending-credits--waiting');
  }, {once:true});
}

function renderBadEnd(wrap, cfg){
  const media = (cfg && cfg.media) ? cfg.media : {};
  const base = (cfg && cfg.assets && cfg.assets.baseUrl) ? cfg.assets.baseUrl : '';
  const videoUrl = media.badEndVideo
    ? resolveAssetUrl(cfg, media.badEndVideo)
    : (base ? joinUrlLocal(base, 'blog-assets/videos/bad-end/bad-end.mp4') : '');
  const posterUrl = media.badEndPoster
    ? resolveAssetUrl(cfg, media.badEndPoster)
    : (base ? joinUrlLocal(base, 'blog-assets/videos/bad-end/bad-end-poster.jpg') : '');
  const saved = getSavedEnding();
  const completed = saved?.end === 'bad' && saved.completed === true;
  const hasVideo = !!videoUrl && !completed;

  wrap.innerHTML = `
    <article class="article-card special-card">
      <div class="end-label">Bad End</div>
      <h1 class="ending-title">私は、ウサギにはなりたくなかった。</h1>
      <div class="ending-video-stage">
        ${hasVideo ? `
          <video class="end-video" controls playsinline preload="metadata" ${posterUrl ? `poster="${escapeHtml(posterUrl)}"` : ''}>
            <source src="${escapeHtml(videoUrl)}" type="video/mp4" />
          </video>
        ` : ''}
        ${renderEndingCredits('bad', hasVideo)}
      </div>
      ${hasVideo ? '<button class="ending-skip" type="button">動画をスキップ</button>' : ''}
      <div class="end-note" ${videoUrl || completed ? 'hidden' : ''}>動画を再生できません。</div>
    </article>
  `;

  if(!hasVideo) return;
  const video = wrap.querySelector('.end-video');
  const skip = wrap.querySelector('.ending-skip');
  const credits = wrap.querySelector('.ending-credits');

  function finishEnding(failed = false){
    if(!credits.hidden) return;
    const restoreFocus = document.activeElement === skip || document.activeElement === video;
    video.pause();
    video.inert = true;
    video.controls = false;
    skip.hidden = true;
    if(failed){
      wrap.querySelector('.end-note').hidden = false;
    }else{
      credits.classList.add('ending-credits--revealed');
      if(saved?.end === 'bad'){
        try{
          sessionStorage.setItem(ENDING_KEY, JSON.stringify({...saved, completed:true}));
        }catch{}
      }
    }
    credits.hidden = false;
    if(restoreFocus) credits.querySelector('a').focus({preventScroll:true});
  }

  video.addEventListener('ended', () => finishEnding(), {once:true});
  skip.addEventListener('click', () => finishEnding(), {once:true});
  video.addEventListener('error', () => finishEnding(true), {capture:true});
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
    const saved = getSavedEnding();
    const specialEnd = params.get('end');
    const requestedPage = Number(params.get('page'));
    const page = Number.isInteger(requestedPage) && requestedPage >= 1 && requestedPage <= TRUE_END_PAGES.length
      ? requestedPage : 1;

    if(saved && (specialEnd !== saved.end || (saved.end === 'true' && page !== saved.page))){
      location.replace(endingUrl(saved.end, saved.page));
      return;
    }

    if(specialEnd === 'true' || specialEnd === 'bad'){
      applyBackPageTheme();
      ensureSpecialStyles();
      document.body.classList.add('ending-page');
      if(specialEnd === 'true'){
        document.title = 'True End | 手箱日記';
        renderTrueEnd(wrap, page);
      }else{
        document.title = 'Bad End | 手箱日記';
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
