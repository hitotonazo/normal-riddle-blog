const trueEnd = (() => {
  const rewrites = [
    ['2023-05-02', 'でも自分の中では割と単純で、合わなかったから脱いだ。それだけ。', 'だから自分は大学を中退した。\n千原が安全な駒だと思うため。'],
    ['2023-07-03', '止まっていたんじゃない。動けなかった。', '本当に落ちたわけじゃない。\n落ちた「人間」になった。'],
    ['2024-06-08', '努力しないことで全部を失って、\n\n失ってから「失いたくなかった」みたいな顔をしている。', '全部、都合がよかった。\n自己責任の物語が出来上がった。']
  ];
  const records = {
    support: ['2024-02-06', '千原さんはまさにそういう感じで、紹介が早い。'],
    father: ['2025-09-13', '保証みたいな言葉を信じて、名義みたいなものを貸して、'],
    visit: ['2024-03-07', 'せっかくなので、千原さんの活動に少しだけ参加してみた。']
  };

  function paragraphs(body){
    return body.trim().split(/\n{2,}/);
  }

  function lines(text){
    return escapeHtml(text).replace(/\n/g, '<br>');
  }

  function sceneUrl(scene, page){
    const url = new URL(endingUrl('true', page, scene === 'last-line'));
    if(scene !== 'last-line') url.searchParams.set('scene', scene);
    return escapeHtml(url.href);
  }

  function prefersQuietMotion(){
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function muteBgm(){
    const audio = window.__takumiBgm;
    if(!audio) return () => {};
    const {muted, paused} = audio;
    audio.muted = true;
    audio.pause();
    return () => {
      audio.muted = muted;
      if(!paused) audio.play().catch(() => {});
    };
  }

  function start(wrap){
    const intro = document.createElement('section');
    intro.className = 'true-intro';
    intro.setAttribute('aria-label', 'エンディングへの移行');
    intro.innerHTML = `
      <p class="true-intro-line" hidden>私はウサギにはなりたくなかった</p>
      <button class="true-intro-next" type="button">次へ</button>
    `;
    document.body.append(intro);
    wrap.inert = true;
    document.body.classList.add('true-gate-signal');
    const next = intro.querySelector('button');
    next.focus();

    let restoreBgm = () => {};
    let finished = false;
    const timers = [];
    const schedule = (callback, delay) => timers.push(setTimeout(callback, delay));
    const stopTimers = () => timers.forEach(clearTimeout);
    const go = () => {
      if(finished) return;
      finished = true;
      stopTimers();
      if(!intro.classList.contains('true-intro-dark')) restoreBgm = muteBgm();
      location.assign(endingUrl('true'));
    };
    next.addEventListener('click', go, {once:true});
    window.addEventListener('pagehide', stopTimers, {once:true});
    window.addEventListener('pageshow', (event) => {
      if(!event.persisted) return;
      stopTimers();
      restoreBgm();
      intro.remove();
      wrap.inert = false;
      document.body.classList.remove('true-gate-signal', 'true-gate-fade');
      wrap.querySelector('#corruptedAnswer').focus();
    }, {once:true});

    const calm = prefersQuietMotion();
    schedule(() => {
      document.body.classList.add('true-gate-fade');
      intro.classList.add('true-intro-dark');
      restoreBgm = muteBgm();
    }, calm ? 0 : 950);
    schedule(() => { intro.querySelector('p').hidden = false; }, calm ? 0 : 2200);
    schedule(() => intro.classList.add('true-intro-out'), calm ? 2800 : 5700);
    schedule(go, calm ? 2900 : 6400);
  }

  function image(path, alt){
    return `<figure><img src="${escapeHtml(path)}" alt="${escapeHtml(alt)}" width="1280" height="720" loading="lazy"></figure>`;
  }

  function sourceCard(posts, [id, quote, rewrite], photograph = ''){
    const post = posts.find(item => item.id === id);
    if(!post?.body?.includes(quote)) return '';
    const source = post.type === 'back' ? '裏ブログ' : '表ブログ';
    return `
      <figure class="true-source true-source--${post.type === 'back' ? 'back' : 'front'}" ${rewrite ? 'data-rewrite tabindex="0"' : ''}>
        <figcaption>
          <div class="true-source-meta">${source} ・ <time datetime="${escapeHtml(post.date)}">${escapeHtml(post.displayDate || fmtYM(post.date))}</time></div>
          <strong>${escapeHtml(post.title)}</strong>
        </figcaption>
        <blockquote>${rewrite ? `<del>${lines(quote)}</del>` : lines(quote)}</blockquote>
        ${rewrite ? `<p class="true-rewrite" hidden>${lines(rewrite)}</p>` : ''}
        ${photograph}
      </figure>
    `;
  }

  function onRead(element, reveal){
    if(!element) return;
    if(!('IntersectionObserver' in window)){
      reveal();
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if(entry.isIntersecting) finish();
    }, {rootMargin:'0px 0px -16% 0px'});
    let revealed = false;
    function finish(){
      if(revealed) return;
      revealed = true;
      observer.disconnect();
      element.removeEventListener('focusin', finish);
      reveal();
    }
    element.addEventListener('focusin', finish);
    observer.observe(element);
  }

  function revealRewrite(card){
    function show(){
      card.classList.remove('true-rewriting');
      card.classList.add('true-rewritten');
      card.querySelector('.true-rewrite').hidden = false;
    }
    if(prefersQuietMotion()){
      show();
      return;
    }
    setTimeout(() => {
      card.classList.add('true-rewriting');
      setTimeout(show, 380);
    }, 440);
  }

  function monologue(body, page, posts, cfg){
    return paragraphs(body).map((part) => {
      const paragraph = `<p>${lines(part)}</p>`;
      if(page === 1 && part.includes('全部その話になるように書いた。')){
        return paragraph + rewrites.map(quote => sourceCard(posts, quote)).join('');
      }
      if(page === 2){
        if(part.startsWith('千原は、表では支援者だった。')) return paragraph + sourceCard(posts, records.support);
        if(part.startsWith('一時的な立て替え。')) return paragraph + sourceCard(posts, records.father);
        if(part.startsWith('そうして自分から千原の支援団体に近づいた。')){
          const photo = resolveAssetUrl(cfg, 'blog-assets/images/2024-03.png');
          return paragraph + sourceCard(posts, records.visit, image(photo, '支援活動の相談会の写真'));
        }
        if(/^(養父は借金を背負った。|そして\n死んだ。|使えるが、逆らえない人間。|千原が\n安全な駒だと思うため。)/.test(part)){
          return `<p class="true-weight">${lines(part)}</p>`;
        }
      }
      return paragraph;
    }).join('');
  }

  function endingSpeech(parts){
    return parts.map(part => {
      if(part === 'たすけて。') return `<p class="true-help" data-help>${lines(part)}</p>`;
      if(part === 'ぺいぽぴー。' || part === '君だ。') return `<p class="true-address">${lines(part)}</p>`;
      if(part.startsWith('自分はウサギになりたくなかった。')){
        return part.split('\n').map(line => `<p data-soft-reveal>${lines(line)}</p>`).join('');
      }
      if(part.startsWith('でも、火をつけても山は戻らない。')){
        return `<p class="true-weight">${lines(part)}</p>`;
      }
      if(part.startsWith('これは寓話じゃない。')){
        return part.split('\n').map(line => `<p class="true-center" data-soft-reveal>${lines(line)}</p>`).join('');
      }
      return paragraphText(part);
    }).join('');
  }

  function paragraphText(part){
    return `<p>${lines(part)}</p>`;
  }

  function renderChapter(wrap, item, page, total, posts, cfg){
    const third = page === total;
    const parts = paragraphs(item.body);
    const shift = third ? parts.indexOf('だから、あの言葉を書いた。') : -1;
    const before = shift < 0 ? item.body : parts.slice(0, shift).join('\n\n');
    const after = shift < 0 ? [] : parts.slice(shift, -1);
    const chapter = `
      <article class="true-chapter true-chapter--${page}">
        <div class="true-page-number">${page} / ${total}</div>
        <h1>${escapeHtml(item.title)}</h1>
        <div class="true-copy">${monologue(before, page, posts, cfg)}</div>
      </article>
    `;
    wrap.innerHTML = chapter + (after.length ? `
      <section class="true-copy true-speech" aria-label="最後の独白" data-vanish>
        ${endingSpeech(after)}
      </section>
    ` : '') + `
      <nav class="true-controls" aria-label="エンディングを読む">
        ${page > 1 ? `<a class="ending-action" href="${escapeHtml(endingUrl('true', page - 1))}">前へ</a>` : ''}
        <a class="ending-action" href="${third ? sceneUrl('last-line', page) : escapeHtml(endingUrl('true', page + 1))}">次へ</a>
      </nav>
      <div class="true-return"><a href="${escapeHtml(endingUrl())}">設問に戻る</a></div>
    `;

    wrap.querySelectorAll('[data-rewrite]').forEach(card => onRead(card, () => revealRewrite(card)));
    wirePictures(wrap);
    if(after.length) wireSpeech(wrap);
  }

  function wireSpeech(wrap){
    const speech = wrap.querySelector('[data-vanish]');
    function update(){
      document.body.classList.toggle('true-vanished', speech.getBoundingClientRect().top < window.innerHeight * .65);
    }
    window.addEventListener('scroll', update, {passive:true});
    window.addEventListener('resize', update);
    window.addEventListener('pageshow', update);
    update();

    onRead(wrap.querySelector('[data-help]'), () => speech.classList.add('true-help-seen'));
    wrap.querySelectorAll('[data-soft-reveal]').forEach(line => onRead(line, () => line.classList.add('true-line-seen')));
    const address = [...wrap.querySelectorAll('.true-address')];
    if(!address.length || prefersQuietMotion()) return;
    const pause = document.createElement('button');
    pause.className = 'true-pause-next';
    pause.type = 'button';
    pause.textContent = '次へ';
    address[0].before(pause);
    address.forEach(line => line.classList.add('true-address-pending'));
    let timer;
    let revealed = false;
    function show(){
      if(revealed) return;
      revealed = true;
      clearTimeout(timer);
      const wasFocused = document.activeElement === pause;
      address.forEach(line => line.classList.replace('true-address-pending', 'true-line-seen'));
      pause.remove();
      if(wasFocused){
        address[0].tabIndex = -1;
        address[0].focus({preventScroll:true});
      }
    }
    onRead(pause, () => { if(!revealed) timer = setTimeout(show, 1900); });
    pause.addEventListener('click', show, {once:true});
  }

  function wirePictures(wrap){
    wrap.querySelectorAll('img').forEach(photo => {
      photo.addEventListener('error', () => { photo.closest('figure').hidden = true; }, {once:true});
    });
  }

  function lastLine(wrap, text, page){
    wrap.innerHTML = `
      <section class="true-final-screen true-final-line" aria-label="最後の一文" tabindex="-1">
        <p>${lines(text)}</p>
        <a href="${sceneUrl('letter', page)}">次へ</a>
      </section>
    `;
    const screen = wrap.querySelector('section');
    const next = wrap.querySelector('a');
    screen.focus();
    const transition = setTimeout(() => screen.classList.add('true-final-out'), 3500);
    const advance = setTimeout(() => location.replace(next.href), 4400);
    const cancel = () => { clearTimeout(transition); clearTimeout(advance); };
    next.addEventListener('click', cancel, {once:true});
    window.addEventListener('pagehide', cancel, {once:true});
  }

  function letter(wrap, page){
    wrap.innerHTML = `
      <section class="true-letter">
        ${image('/assets/img/2023-12-diary.png', '3年絵日記の表紙')}
        <article class="true-letter-paper" aria-label="最後の便箋">
          <h1>ぺいぽぴーへ</h1>
          <p>謎解きが得意な君なら、<br>ここまで辿り着くと思っていた。</p>
          <p>でも、謎が解けることと、<br>誰かを救えることは、<br>どうやら別のことらしい。</p>
          <p>最後まで読んでくれてありがとう。</p>
        </article>
        <nav class="true-controls" aria-label="便箋のあと">
          <a class="ending-action" href="${escapeHtml(endingUrl('true', page))}">独白に戻る</a>
          <a class="ending-action" href="${sceneUrl('clear', page)}">手紙を閉じる</a>
        </nav>
      </section>
    `;
    wirePictures(wrap);
  }

  function clearScreen(wrap){
    document.title = 'TRUE END | 手箱日記';
    const share = endingShareUrl('あのウサギは、走るのをやめたわけじゃなかった。\n\n#手箱日記');
    wrap.innerHTML = `
      <section class="true-final-screen true-clear">
        <div>
          <p>手箱日記</p>
          <h1>これは寓話じゃない。</h1>
          <p class="true-end-mark">TRUE END</p>
          <nav class="true-clear-actions" aria-label="エンディングのあと">
            <a class="ending-action" href="${escapeHtml(share)}" target="_blank" rel="noopener noreferrer">Xで感想を共有する</a>
            <a class="ending-action" href="/back">ブログへ戻る</a>
          </nav>
        </div>
      </section>
    `;
  }

  function render(wrap, pages, posts, cfg, params){
    const requested = Number(params.get('page'));
    const page = Number.isInteger(requested) && requested >= 1 && requested <= pages.length ? requested : 1;
    const item = pages[page - 1];
    document.title = '手箱日記';
    document.body.classList.add('ending-page', 'true-ending');
    muteBgm();

    if(page === pages.length){
      const scene = params.get('scene');
      if(scene === 'letter' || scene === 'clear' || params.get('finale') === '1'){
        document.body.classList.add('true-epilogue');
        if(scene === 'letter') letter(wrap, page);
        else if(scene === 'clear') clearScreen(wrap);
        else lastLine(wrap, paragraphs(item.body).at(-1), page);
        return;
      }
    }
    renderChapter(wrap, item, page, pages.length, posts, cfg);
  }

  return { start, render };
})();
