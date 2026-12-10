(() => {

  const video = document.getElementById('lesson-video');
  const audio = document.getElementById('lesson-audio');
  const videoPane = document.getElementById('video-pane');
  const audioPane = document.getElementById('audio-pane');
  const modeBtns = document.querySelectorAll('[data-mode]');
  const chapterBtns = document.querySelectorAll('.chapter-btn');
  let activeMode = 'video';

  function currentMedia() { return activeMode === 'video' ? video : audio; }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.mode;
      if (next === activeMode) return;
      const from = currentMedia();
      const t = from.currentTime || 0;
      const wasPlaying = !from.paused;
      from.pause();
      activeMode = next;
      modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === next)));
      videoPane.hidden = next !== 'video';
      audioPane.hidden = next !== 'audio';
      const to = currentMedia();
      const applySeek = () => {
        try { to.currentTime = t; } catch (_) {}
        if (wasPlaying) to.play().catch(() => {});
      };
      if (to.readyState >= 1) applySeek();
      else to.addEventListener('loadedmetadata', applySeek, { once: true });
    });
  });

  chapterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const sec = parseFloat(btn.dataset.start || '0');
      const media = currentMedia();
      const jump = () => { media.currentTime = sec; media.play().catch(() => {}); };
      if (media.readyState >= 1) jump();
      else { media.load(); media.addEventListener('loadedmetadata', jump, { once: true }); }
    });
  });

  function syncChapterHighlight(t) {
    let activeIdx = 0;
    chapterBtns.forEach((btn, i) => {
      if (t >= parseFloat(btn.dataset.start || '0') - 0.15) activeIdx = i;
    });
    chapterBtns.forEach((btn, i) => btn.classList.toggle('is-active', i === activeIdx));
  }
  [video, audio].forEach((m) => m && m.addEventListener('timeupdate', () => syncChapterHighlight(m.currentTime)));

  /* Generic single-choice case boxes */
  document.querySelectorAll('.law-case').forEach((box) => {
    const res = box.querySelector('.result');
    const btns = box.querySelectorAll('button[data-correct]');
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const isRight = btn.dataset.correct === 'true';
        btns.forEach((b) => b.classList.remove('is-right', 'is-wrong'));
        btn.classList.add(isRight ? 'is-right' : 'is-wrong');
        res.className = isRight ? 'result ok' : 'result warn';
        res.textContent = btn.dataset.msg;
      });
    });
  });

  /* Generic stepped quiz */
  function initQuiz(questions, ids) {
    let idx = 0, score = 0, locked = false;
    const qEl = document.getElementById(ids.q);
    const aEl = document.getElementById(ids.a);
    const rEl = document.getElementById(ids.r);
    const pEl = document.getElementById(ids.p);
    const nextBtn = document.getElementById(ids.next);
    if (!qEl || !aEl) return;

    function render() {
      locked = false;
      nextBtn.hidden = true;
      pEl.style.width = `${(idx / questions.length) * 100}%`;
      if (idx >= questions.length) {
        pEl.style.width = '100%';
        qEl.innerHTML = `<strong>Готово, Макс!</strong> Результат: ${score} из ${questions.length}.`;
        aEl.innerHTML = '';
        rEl.className = score >= questions.length - 1 ? 'result ok' : 'result';
        rEl.textContent = score === questions.length
          ? 'Блестяще! Ты уверенно владеешь темой.'
          : 'Отличная тренировка! Можно пройти тест ещё раз и закрепить все ответы.';
        nextBtn.textContent = 'Пройти ещё раз';
        nextBtn.hidden = false;
        return;
      }
      const item = questions[idx];
      qEl.innerHTML = `<strong>Вопрос ${idx + 1} из ${questions.length}:</strong> ${item.q}`;
      aEl.innerHTML = '';
      rEl.className = 'result';
      rEl.textContent = 'Выбери ответ.';
      item.opts.forEach((opt, oi) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = opt;
        b.addEventListener('click', () => {
          if (locked) return;
          locked = true;
          const ok = oi === item.ok;
          if (ok) score++;
          aEl.querySelectorAll('button').forEach((btn, bi) => {
            btn.disabled = true;
            if (bi === item.ok) btn.classList.add('is-right');
            else if (bi === oi) btn.classList.add('is-wrong');
          });
          rEl.className = ok ? 'result ok' : 'result warn';
          rEl.textContent = (ok ? 'Верно! ' : 'Не совсем. ') + item.exp;
          nextBtn.textContent = idx === questions.length - 1 ? 'Показать итог' : 'Дальше →';
          nextBtn.hidden = false;
        });
        aEl.appendChild(b);
      });
    }
    nextBtn.addEventListener('click', () => {
      if (idx >= questions.length) { idx = 0; score = 0; }
      else idx++;
      render();
    });
    render();
  }


  /* Sorter */
  const sortItems = [
    { text: 'Реки Инд и Ганг, дожди муссоны', ans: 'india', exp: 'Инд и Ганг — две главные реки Древней Индии.' },
    { text: 'Река Хуанхэ (Жёлтая река) и Янцзы', ans: 'china', exp: 'Хуанхэ и Янцзы — великие реки Древнего Китая.' },
    { text: 'Изобретение шахмат и цифры «ноль»', ans: 'india', exp: 'Шахматы («чатуранга») и десятичные цифры с нулём появились в Индии.' },
    { text: 'Изобретение бумаги, компаса и шёлка', ans: 'china', exp: 'Шёлк, бумага, компас и порох — знаменитые изобретения Китая.' },
    { text: 'Деление общества на 4 варны (брахманы, кшатрии, вайшьи, шудры)', ans: 'india', exp: 'Варны — основа устройства общества Древней Индии.' },
    { text: 'Терракотовая армия и император Цинь Шихуанди', ans: 'china', exp: 'Цинь Шихуанди объединил Китай в 221 г. до н. э. и построил гробницу с Терракотовой армией.' },
  ];
  let si = 0, sScore = 0, sLocked = false;
  const sCard = document.getElementById('sort-card');
  const sRes = document.getElementById('sort-res');
  const sProg = document.getElementById('sort-prog');
  const sNext = document.getElementById('sort-next');
  function renderSort() {
    sLocked = false; sNext.hidden = true;
    sProg.style.width = `${(si / sortItems.length) * 100}%`;
    if (si >= sortItems.length) {
      sProg.style.width = '100%';
      sCard.innerHTML = `<strong>Готово!</strong> Ты верно распределил ${sScore} из ${sortItems.length} карточек.`;
      sRes.className = 'result ok';
      sRes.textContent = 'Отлично, Макс! Теперь ты точно не перепутаешь Индию и Китай.';
      sNext.textContent = 'Сыграть ещё раз';
      sNext.hidden = false;
      return;
    }
    sCard.innerHTML = `<strong>Карточка ${si+1} из ${sortItems.length}:</strong> ${sortItems[si].text}`;
    sRes.className = 'result'; sRes.textContent = 'К какой стране это относится?';
  }
  function pickSort(val) {
    if (sLocked || si >= sortItems.length) return;
    sLocked = true;
    const ok = sortItems[si].ans === val;
    if (ok) sScore++;
    sRes.className = ok ? 'result ok' : 'result warn';
    sRes.textContent = (ok ? 'Верно! ' : 'Не совсем. ') + sortItems[si].exp;
    sNext.textContent = si === sortItems.length - 1 ? 'Показать итог' : 'Следующая карточка →';
    sNext.hidden = false;
  }
  document.getElementById('btn-india').addEventListener('click', () => pickSort('india'));
  document.getElementById('btn-china').addEventListener('click', () => pickSort('china'));
  sNext.addEventListener('click', () => { if (si >= sortItems.length) { si = 0; sScore = 0; } else si++; renderSort(); });
  renderSort();

  /* Timeline */
  const eraNotes = {
    e1: 'III век до н. э.: царь Ашока из династии Маурьев объединил почти всю Индию, поддержал буддизм и строил дороги, колодцы и больницы.',
    e2: '221 г. до н. э.: Цинь Шихуанди объединил разрозненные царства в единую Китайскую империю с общими монетами, мерами и письмом.',
    e3: 'II век до н. э.: открылся Великий Шёлковый путь — караваны верблюдов связали Китай с Индией, Персией и Средиземноморьем.'
  };
  document.querySelectorAll('.era-card').forEach((c) => {
    c.addEventListener('click', () => {
      document.querySelectorAll('.era-card').forEach((x) => x.classList.remove('is-active'));
      c.classList.add('is-active');
      document.getElementById('era-note').textContent = eraNotes[c.dataset.era];
    });
  });

  initQuiz([
    { q: 'Какие горы отделяют Древнюю Индию от Древнего Китая?', opts: ['Альпы', 'Гималаи', 'Анды'], ok: 1, exp: 'Гималаи — высочайшие горы мира на севере Индии.' },
    { q: 'Как называлась высшая варна жрецов и учёных в Древней Индии?', opts: ['Брахманы', 'Кшатрии', 'Шудры'], ok: 0, exp: 'Брахманы были жрецами и хранителями священных текстов.' },
    { q: 'В каком году Цинь Шихуанди объединил Китай?', opts: ['1750 г. до н. э.', '221 г. до н. э.', '539 г. до н. э.'], ok: 1, exp: '221 год до н. э. — год создания единой империи Цинь.' },
    { q: 'Какое из этих изобретений НЕ из Китая, а из Индии?', opts: ['Бумага', 'Компас', 'Шахматы и цифра ноль'], ok: 2, exp: 'Шахматы и цифру «ноль» подарила миру Древняя Индия!' },
    { q: 'Зачем строили Великую Китайскую стену?', opts: ['Для защиты от набегов северных кочевников', 'Чтобы перегородить реку Янцзы', 'Как границу с Индией'], ok: 0, exp: 'Стена и её сигнальные башни защищали северные границы Китая от кочевников.' },
  ], { q: 'q-text', a: 'q-ans', r: 'q-res', p: 'q-prog', next: 'q-next' });
})();
