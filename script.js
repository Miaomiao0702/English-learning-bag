
const app = document.getElementById('app');
const status = document.getElementById('status');

let rate = .85;
let audio = null;
let settings;
let bags;

// 建立網頁元素
function el(tag, text = '', cls = '', parent = app) {
  const e = document.createElement(tag);
  e.textContent = text;
  e.className = cls;
  parent.append(e);
  return e;
}

// 停止語音
function stop() {
  if (audio) {
    audio.pause();
    audio = null;
  }

  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
  }
}

// 播放英文語音
function speak(item, isListening = false) {
  stop();

  status.textContent = '🔊 ' +
    (isListening ? (item.label || 'Listening') : item.word);

  if (item.audio) {
    audio = new Audio(item.audio);
    audio.playbackRate = rate / .85;

    audio.play().catch(() => {
      status.textContent = '音檔播放失敗，請確認檔案路徑';
    });

    return;
  }

  if (!('speechSynthesis' in window)) {
    status.textContent = '此瀏覽器不支援語音播放';
    return;
  }

  const u = new SpeechSynthesisUtterance(item.word);
  u.lang = 'en-US';
  u.rate = rate;

  const v = speechSynthesis.getVoices().find(
    v => v.lang === 'en-US'
  );

  if (v) u.voice = v;

  u.onerror = e => {
    if (!['canceled', 'interrupted'].includes(e.error)) {
      status.textContent = '語音播放失敗，請嘗試其他瀏覽器';
    }
  };

  speechSynthesis.speak(u);
}

// 顯示圖片
function picture(parent, icon, image, cls) {
  const box = el('div', '', cls, parent);

  if (image) {
    const img = el('img', '', '', box);
    img.src = image;
    img.alt = '';

    img.onerror = () => {
      box.textContent = icon;
    };
  } else {
    box.textContent = icon;
  }
}

// 建立連結
function link(parent, text, url, cls) {
  const a = el('a', text, cls, parent);
  a.href = url;
  return a;
}

// 建立標題
function heading(title, subtitle) {
  const h = el('header');
  el('h1', title, '', h);
  el('p', subtitle, '', h);
  return h;
}

// 各學習袋的獨立排版設定
function gridClass(key, title) {

  // 天氣學習袋
  if (key === 'weather') {
    if (title.includes('Sentences')) {
      return 'word-grid sentence-grid';
    }

    if (
      title.includes('Clothes') ||
      title.includes('Weather')
    ) {
      return 'word-grid number-grid';
    }
  }

  // 冰淇淋學習袋
  if (key === 'ice-cream') {

    if (title.includes('Flavors')) {
      return 'word-grid flavor-grid';
    }

    if (title.includes('Listening Practice')) {
      return 'word-grid listening-grid';
    }

    if (title.includes('Numbers')) {
      return 'word-grid number-grid';
    }

    if (title.includes('Colors')) {
      return 'word-grid color-grid';
    }

    if (title.includes('Sentences')) {
      return 'word-grid ice-sentence-grid';
    }
  }

  return 'word-grid';
}

// 網頁內容
function route() {
  stop();
  status.textContent = '';
  app.replaceChildren();

  const key = location.hash.slice(1);
  const b = bags[key];

  // 首頁
  if (!b) {
    heading(settings.title, settings.subtitle);

    const grid = el('div', '', 'home-grid');

    for (const [id, d] of Object.entries(bags)) {
      const card = el('div', '', 'bag ' + id, grid);

      picture(card, d.icon, d.coverImage, 'cover');
      el('h2', d.title, '', card);
      el('p', d.subtitle, '', card);

      link(card, "Let's Go!", '#' + id, 'enter');
    }

  } else {

    // 學習袋內頁
    link(app, '← 返回首頁', '#', 'back');

    const h = heading(b.title, b.subtitle);

    picture(h, b.icon, b.coverImage, 'cover');
    el('p', '點選圖案，聽聽英文怎麼說！', '', h);

    // 語速設定
    for (const [label, value] of [
      ['🔊 一般語速', .85],
      ['🐢 慢速播放', .6]
    ]) {

      const btn = el(
        'button',
        label,
        'speed' + (rate === value ? ' active' : ''),
        h
      );

      btn.dataset.rate = value;

      btn.onclick = () => {
        rate = value;

        document.querySelectorAll('.speed').forEach(x => {
          x.classList.toggle(
            'active',
            Number(x.dataset.rate) === rate
          );
        });
      };
    }

    // 天氣歌曲
    if (b.song) {
      el('h2', '天氣音樂派對');

      const a = link(
        app,
        '🎵 ' + b.song.title,
        b.song.url,
        'song'
      );

      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }

    // 單字、聽力與句型
    for (const section of b.sections) {

      el('h2', section.title);

      const isFlavor =
        key === 'ice-cream' &&
        section.title.includes('Flavors');

      const isListening =
        key === 'ice-cream' &&
        (
          section.type === 'listening' ||
          section.title.includes('Listening Practice')
        );

      // 冰淇淋口味說明
      if (isFlavor) {
        el(
          'p',
          '點一點，聽聽不同冰淇淋口味的英文吧！',
          'flavor-description'
        );
      }

      // 聽力任務說明
      if (isListening) {
        el(
          'p',
          '叮咚！客人來囉！聽聽客人的訂單，幫忙製作冰淇淋吧！',
          'listening-description'
        );
      }

      const grid = el(
        'div',
        '',
        gridClass(key, section.title)
      );

      for (const item of section.items) {

        const btn = el('button', '', 'word', grid);

        picture(btn, item.icon, item.image, 'emoji');

        // 聽力只顯示題號，其他區塊顯示英文
        if (isListening) {
          el('span', item.label || 'Listening', '', btn);
        } else {
          el('span', item.word, '', btn);
        }

        // 冰淇淋口味：英文下方顯示中文
        if (isFlavor && item.chinese) {
          el(
            'span',
            item.chinese,
            'flavor-chinese',
            btn
          );
        }

        // 播放圖示
        el('span', '🔊', 'speaker', btn);

        btn.onclick = () => speak(item, isListening);
      }
    }

    // 天氣學習袋：單複數文法圖片
    if (key === 'weather') {

      const chart = el('img', '', 'grammar-chart', app);

      chart.src = 'clothes-grammar.png';
      chart.alt = 'Clothes & Accessories 句型練習';
    }
  }

  window.scrollTo(0, 0);
}

// 載入 JSON 資料
async function load() {
  try {

    const files = await Promise.all(
      ['settings', 'weather', 'ice-cream'].map(async n => {

        const r = await fetch(n + '.json', {
          cache: 'no-cache'
        });

        if (!r.ok) {
          throw Error(n + '.json');
        }

        return r.json();
      })
    );

    settings = files[0];

    bags = {
      weather: files[1],
      'ice-cream': files[2]
    };

    document.title = settings.title;

    document.getElementById('footer').textContent =
      settings.footer;

    window.addEventListener('hashchange', route);

    route();

  } catch (e) {

    app.textContent =
      '網站資料載入失敗，請確認 JSON 檔案已上傳且格式正確。';

    console.error(e);
  }
}

load();
