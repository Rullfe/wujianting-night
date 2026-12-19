/* 《五间厅之夜》—— 八幕纪事体互动叙事
 * 纯原生 JS，无外部依赖，适配 Cloudflare Pages 静态托管 + Functions(/api/*)
 */

const SAVE_KEY = 'wujianting_night_save_v1';
const SOUND_KEY = 'wujianting_night_sound_v1';
const API_RECORD = '/api/record';

/* ---------------- 状态 ---------------- */

function initialState() {
  return {
    minute: 0,            // 距凌晨 05:00 的分钟数
    injury: 0,            // 腰脚伤势
    alert: 10,            // 搜山强度 / 暴露度
    items: ['睡衣', '绸袍'],
    left: ['帽子', '皮包', '假牙'],
    shoeLost: false,
    flags: {},
    history: [],
    chapter: 0
  };
}

function clockOf(s) {
  const h = 5 + Math.floor((s.minute) / 60);
  const m = s.minute % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function clampState(s) {
  s.injury = Math.max(0, Math.min(100, s.injury));
  s.alert = Math.max(0, Math.min(100, s.alert));
  return s;
}

/* ---------------- 八幕剧本 ---------------- */

const CHAPTERS = [
  {
    cn: '其一', title: '被枪声惊醒', place: '五间厅 · 卧房',
    scene: 'gun',
    text: (s) =>
`凌晨五时前后，大门方向骤然炸开一阵枪声。

你从睡梦中惊起，窗外天色仍墨黑。侍卫推门进来，声音压得极低：反动军已经发动，前院交上了火。

仓促之间，来不及穿戴整齐。身上只有睡衣，随手抓过一件绸袍；帽子、皮包、假牙，都还搁在房内原处。`,
    options: [
      {
        label: '抓过绸袍，随侍卫就走',
        hint: '最快，但把随身物件留在了房里',
        echo: '你没回头看一眼桌上那些东西。门在身后合上。',
        apply: (s) => { s.minute += 2; s.alert += 4; s.flags.rushed = true; }
      },
      {
        label: '摸黑取回帽子、皮包与假牙',
        hint: '从容些，却多耗片刻',
        echo: '你把三样东西一一收进怀里，指尖还在发凉。枪声更密了。',
        apply: (s) => {
          s.minute += 5; s.alert += 12;
          s.items.push('帽子', '皮包', '假牙'); s.left = [];
          s.flags.dressed = true;
        }
      },
      {
        label: '先命侍卫探明枪声来路',
        hint: '弄清局势，再决定走哪一侧',
        echo: '侍卫回报：大门与院墙外都有动静，东侧尚静。',
        apply: (s) => { s.minute += 6; s.alert += 2; s.flags.probe = true; }
      }
    ]
  },
  {
    cn: '其二', title: '从住处向外突围', place: '五间厅 · 东侧后门',
    scene: 'door',
    text: (s) =>
`你先往五间厅东侧后门跑。

夜风灌进廊下，侍卫在前头摸到门边——后门上着锁，铜锁纹丝不动，硬撬的声响在夜里格外刺耳。

墙不高，墙外是黑沉沉的乱草沟。侍卫蹲下身，搭成人梯。`,
    options: [
      {
        label: '踩着侍卫肩背翻越后墙',
        hint: '史实路径，立刻脱出院墙',
        echo: '手掌撑上墙头，砖屑落进领口。你翻了过去。',
        apply: (s) => { s.minute += 3; s.injury += 4; s.alert += 2; s.flags.wall = true; }
      },
      {
        label: '再试一次撬锁，从门走',
        hint: '多耗时间，锁仍不开',
        echo: '锁鼻崩了一下，门依旧不开。只好仍旧翻墙。',
        apply: (s) => { s.minute += 6; s.alert += 10; s.flags.wall = true; }
      },
      {
        label: '折回前厅另寻旁门',
        hint: '绕远，且离枪声更近',
        echo: '廊角有火光晃动。你退回东侧，还是翻了墙。',
        apply: (s) => { s.minute += 8; s.alert += 16; s.injury += 2; s.flags.wall = true; }
      }
    ]
  },
  {
    cn: '其三', title: '跌落墙外沟壑', place: '后墙外 · 乱草沟',
    scene: 'fall',
    text: (s) =>
`墙外没有路。

黑暗里脚下踩空，人顺着斜坡滚进墙外乱草沟。腰撞在石上，脚踝一拧；一只鞋陷进草泥里，没摸着。

侍卫压低嗓子唤你。远处院内的喊声正一层层往外墙漫过来。`,
    options: [
      {
        label: '让侍卫背起，立刻离开沟底',
        hint: '不再找鞋，抢时间',
        echo: '你伏上侍卫的背。那只鞋留在了沟里的乱草中。',
        apply: (s) => { s.minute += 4; s.injury += 18; s.shoeLost = true; s.alert += 2; }
      },
      {
        label: '先摸找掉的那只鞋',
        hint: '耽误片刻，沟上已有脚步',
        echo: '鞋摸回来了，草叶上却多了一串踩过的痕。',
        apply: (s) => { s.minute += 8; s.injury += 14; s.alert += 12; s.flags.shoeBack = true; }
      },
      {
        label: '在沟底屏息片刻，辨清方向',
        hint: '稳住呼吸，腰伤更明显了',
        echo: '北面是山，坡上有乱石。你听清了追兵还在院内。',
        apply: (s) => { s.minute += 6; s.injury += 22; s.alert -= 6; s.shoeLost = true; s.flags.listened = true; }
      }
    ]
  },
  {
    cn: '其四', title: '往后山北坡攀爬', place: '骊山 · 北坡',
    scene: 'climb',
    text: (s) =>
`由贴身侍卫搀扶、轮换背负，沿乱石与荆棘的山坡往上。

不敢走大路。山路碎石打滑，荆棘划过绸袍；腰痛一阵紧似一阵，脚上${s.shoeLost ? '少了一只鞋' : '也磨得发木'}。

半山腰有块大石，石旁一道夹缝，缝外是没膝的乱草。`,
    options: [
      {
        label: '贴乱石荆棘，侍卫搀扶着上',
        hint: '慢而隐蔽，腰脚更吃力',
        echo: '一路不敢出声。到半山腰时，喘声已经压不住了。',
        apply: (s) => { s.minute += 18; s.injury += 16; s.alert += 2; s.flags.slope = true; }
      },
      {
        label: '取大路快步上山',
        hint: '省些气力，却把行迹留在明处',
        echo: '路是好走，可坡下很快亮起了几束手电光。',
        apply: (s) => { s.minute += 10; s.injury += 8; s.alert += 22; s.flags.road = true; }
      },
      {
        label: '命一名侍卫分头引开追兵',
        hint: '山上安静，但少了一个人',
        echo: '那名侍卫往东坡去了。此后很久没有他的消息。',
        apply: (s) => { s.minute += 16; s.injury += 14; s.alert -= 12; s.flags.decoy = true; }
      }
    ]
  },
  {
    cn: '其五', title: '隐蔽躲藏', place: '半山腰 · 巨石旁',
    scene: 'hide',
    text: (s) =>
`爬到半山腰，天仍没有亮。

你蜷缩进巨石旁的岩石缝隙，身前拉过乱草遮住。石面冰凉，贴着腰伤那一侧。

侍卫伏在几步外的草里。山下传来零落的口令声，间或有手电光扫过坡面，一寸一寸往上挪。`,
    options: [
      {
        label: '缩进大石夹缝最深处',
        hint: '藏得最严，也最不易动',
        echo: '你把自己折进石缝里，几乎转不了身。',
        apply: (s) => { s.minute += 20; s.injury += 10; s.alert += 4; s.flags.deepCrevice = true; }
      },
      {
        label: '改伏在夹缝外的乱草丛',
        hint: '留点余地，但草叶会动',
        echo: '草叶贴着脸。每一次呼吸都得放得极轻。',
        apply: (s) => { s.minute += 20; s.injury += 6; s.alert += 8; s.flags.grass = true; }
      },
      {
        label: '命侍卫散开卧倒，谁也不抬头',
        hint: '压低所有动静',
        echo: '几道黑影各自伏下。坡上像是什么都没有。',
        apply: (s) => { s.minute += 22; s.alert -= 8; s.injury += 8; s.flags.calm = true; }
      }
    ]
  },
  {
    cn: '其六', title: '房间被发现异常', place: '五间厅 · 卧房（另一视角）',
    scene: 'enemy',
    interp: true,
    text: (s) => {
      const left = s.left.length
        ? `桌上${s.left.join('、')}都还在原处`
        : '桌面已空，只余被褥掀开的一角';
      return `镜头回到五间厅。

反动军冲进卧室，枪托挑开帐子——被褥尚有余温。${left}。

带队的人伸手探了探褥子，回身只说了一句：人没跑远。

院门、山口、各条大路随即全面封锁。成队的士兵打着手电，开始一层层搜山。`;
    },
    options: [],
    onEnter: (s) => { s.minute += 12; s.alert += s.left.length ? 30 : 22; }
  },
  {
    cn: '其七', title: '暴露被发现', place: '半山腰 · 大石夹缝',
    scene: 'found',
    text: (s) => {
      const decoy = s.flags.decoy
        ? '先前分头走的那名侍卫被押了上来，站在坡边不肯抬头，可视线总往大石这一侧偏。'
        : '被俘的侍卫被押在坡边，神色仓皇，视线不住地往大石这一侧偏。';
      return `${decoy}

搜山的士兵顺着那道视线停下来。手电光贴着草面压过来，照到石缝口的绸袍一角。

脚步围拢。有人低声喊：在这里。`;
    },
    options: [
      {
        label: '屏住呼吸，一动不动',
        hint: '最后一段静止',
        echo: '光柱停在石缝里，再没有移开。',
        apply: (s) => { s.minute += 5; s.alert += 8; s.flags.silent = true; }
      },
      {
        label: '低声示意侍卫别抬头',
        hint: '来不及了',
        echo: '话音未落，几支枪口已经对准了夹缝。',
        apply: (s) => { s.minute += 5; s.alert += 6; s.flags.whisper = true; }
      },
      {
        label: '先出声喝问：谁让你们搜山',
        hint: '把最后一点架子撑住',
        echo: '草丛被拨开。士兵上前，一边一个架住了胳膊。',
        apply: (s) => { s.minute += 4; s.alert += 4; s.flags.spoke = true; }
      }
    ]
  },
  {
    cn: '其八', title: '被架下山带走', place: '骊山 · 北坡下山道',
    scene: 'down',
    text: (s) =>
`你以腰痛为由不肯快走，又说要见军长。

士兵没有争辩，只一边一个搀住胳膊，后面有人轻轻拥推。石阶顺着北坡往下，天边刚泛起一点灰白。

${s.shoeLost ? '脚上少了一只鞋，踩在碎石上时格外硌。' : '两只鞋都还在，步子却一样沉。'}回头看，半山腰那块大石已经隐进乱草里。`,
    options: [
      {
        label: '下山',
        hint: '这一夜到此为止',
        echo: '山下有车灯亮着。',
        apply: (s) => { s.minute += 12; s.injury += 6; }
      }
    ]
  }
];

/* ---------------- 音效（Web Audio 合成，无外部资源） ---------------- */

let audioCtx = null;
let soundOn = localStorage.getItem(SOUND_KEY) === '1';

function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function noiseBurst(dur, gain, freq) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  src.connect(filt).connect(g).connect(ctx.destination);
  src.start();
}

function sfx(kind) {
  if (!soundOn) return;
  try {
    if (kind === 'gun') { noiseBurst(0.32, 0.22, 1400); setTimeout(() => noiseBurst(0.22, 0.12, 900), 160); }
    else if (kind === 'fall') noiseBurst(0.5, 0.14, 320);
    else if (kind === 'wind') noiseBurst(1.6, 0.035, 260);
    else if (kind === 'step') noiseBurst(0.09, 0.05, 420);
    else if (kind === 'click') noiseBurst(0.05, 0.035, 1800);
  } catch (e) { /* 音频不可用时静默降级 */ }
}

/* ---------------- DOM ---------------- */

const $ = (id) => document.getElementById(id);
const els = {};
['boot', 'bootNew', 'bootResume', 'hud', 'clock', 'place', 'barInjury', 'barAlert',
 'pockets', 'progress', 'stage', 'chapterNo', 'chapterTitle', 'sceneBadge',
 'narrative', 'options', 'continueBtn', 'echo', 'soundBtn', 'ending', 'endingBody',
 'endingRestart'].forEach((k) => { els[k] = $(k); });

let state = initialState();
let typingTimer = null;
let typedFull = '';
let awaitingContinue = false;

/* ---------------- 渲染 ---------------- */

function renderHud() {
  els.clock.textContent = `凌晨 ${clockOf(state)}`;
  els.place.textContent = CHAPTERS[state.chapter].place;
  els.barInjury.style.width = state.injury + '%';
  els.barAlert.style.width = state.alert + '%';
  els.barInjury.parentNode.setAttribute('aria-valuenow', state.injury);
  els.barAlert.parentNode.setAttribute('aria-valuenow', state.alert);

  const carried = state.items.join(' · ') || '无';
  const lost = state.left.slice();
  if (state.shoeLost) lost.push('一只鞋（沟中）');
  els.pockets.innerHTML = `<span class="pk-label">随身</span>${escapeHtml(carried)}` +
    (lost.length ? `<span class="pk-sep">／</span><span class="pk-label pk-dim">遗落</span><span class="pk-dim">${escapeHtml(lost.join('、'))}</span>` : '');

  els.progress.innerHTML = CHAPTERS.map((c, i) =>
    `<i class="dot ${i < state.chapter ? 'done' : ''} ${i === state.chapter ? 'now' : ''}" title="${c.cn} ${c.title}"></i>`
  ).join('');
}

function escapeHtml(t) {
  return String(t).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function typeText(text) {
  clearInterval(typingTimer);
  typedFull = text;
  els.narrative.textContent = '';
  els.narrative.classList.add('typing');
  let i = 0;
  typingTimer = setInterval(() => {
    i = Math.min(text.length, i + 2);
    els.narrative.textContent = text.slice(0, i);
    if (i >= text.length) { clearInterval(typingTimer); els.narrative.classList.remove('typing'); revealAfterTyping(); }
  }, 18);
}

function skipTyping() {
  if (!typingTimer) return;
  clearInterval(typingTimer); typingTimer = null;
  els.narrative.textContent = typedFull;
  els.narrative.classList.remove('typing');
  revealAfterTyping();
}

function revealAfterTyping() {
  awaitingContinue = false;
  els.options.innerHTML = '';
  els.echo.textContent = '';
  els.echo.classList.remove('show');
  els.continueBtn.hidden = true;
  const ch = CHAPTERS[state.chapter];
  if (ch.options.length === 0) {
    els.continueBtn.textContent = ch.interp ? '回到山上' : '继续';
    els.continueBtn.hidden = false;
    awaitingContinue = true;
    return;
  }
  ch.options.forEach((opt, idx) => {
    const b = document.createElement('button');
    b.className = 'opt';
    b.innerHTML = `<span class="opt-idx">${'ABC'[idx]}</span><span class="opt-main"><span class="opt-label">${escapeHtml(opt.label)}</span><span class="opt-hint">${escapeHtml(opt.hint)}</span></span><span class="opt-arrow">›</span>`;
    b.addEventListener('click', () => choose(idx));
    els.options.appendChild(b);
  });
}

function renderChapter() {
  const ch = CHAPTERS[state.chapter];
  els.stage.className = 'stage scene-' + ch.scene;
  els.chapterNo.textContent = ch.cn;
  els.chapterTitle.textContent = ch.title;
  els.sceneBadge.textContent = ch.interp ? '插叙 · 另一视角' : `第 ${state.chapter + 1} / ${CHAPTERS.length} 幕`;
  const enterKey = 'entered_' + state.chapter;
  if (ch.onEnter && !state.flags[enterKey]) { ch.onEnter(state); state.flags[enterKey] = true; clampState(state); }
  renderHud();
  saveLocal();
  sfx(ch.scene === 'gun' ? 'gun' : ch.scene === 'fall' ? 'fall' : ch.scene === 'enemy' ? 'step' : 'wind');
  typeText(typeof ch.text === 'function' ? ch.text(state) : ch.text);
}

function choose(idx) {
  const ch = CHAPTERS[state.chapter];
  const opt = ch.options[idx];
  if (!opt || awaitingContinue) return;
  sfx('click');
  opt.apply(state);
  clampState(state);
  state.history.push({ chapter: state.chapter, label: opt.label, at: clockOf(state) });
  renderHud();
  saveLocal();
  els.options.innerHTML = '';
  els.echo.textContent = opt.echo;
  els.echo.classList.add('show');
  els.continueBtn.textContent = state.chapter === CHAPTERS.length - 1 ? '天亮了' : '继续';
  els.continueBtn.hidden = false;
  awaitingContinue = true;
}

function advance() {
  if (!awaitingContinue) return;
  awaitingContinue = false;
  clearInterval(typingTimer); typingTimer = null;
  if (state.chapter >= CHAPTERS.length - 1) { showEnding(); return; }
  state.chapter += 1;
  renderChapter();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------------- 存档 / 结算 ---------------- */

function saveLocal() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
}
function loadLocal() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (typeof s.chapter !== 'number' || s.chapter < 0 || s.chapter >= CHAPTERS.length) return null;
    return Object.assign(initialState(), s);
  } catch (e) { return null; }
}

function pushRecord(payload) {
  fetch(API_RECORD, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then((r) => r.ok ? r.json() : null)
    .then((d) => {
      // 服务端未绑定 KV 时静默降级，本地存档已保留完整行迹
      if (d && d.stored === false) els.ending.dataset.server = 'local';
    }).catch(() => {});
}

function showEnding() {
  const s = state;
  els.hud.hidden = true;
  els.stage.hidden = true;
  els.ending.hidden = false;
  const elapsed = s.minute;
  const tone = s.injury >= 60 ? '腰脚的伤几乎撑不住身子' : s.injury >= 35 ? '腰上一直隐隐作痛' : '尚能自己站稳';
  const search = s.alert >= 70 ? '搜山的队伍已经铺满整面北坡' : s.alert >= 40 ? '封锁线正一层层往山上收' : '山口才刚封上不久';
  const leftList = s.left.slice();
  if (s.shoeLost) leftList.push('一只鞋');

  const lines = s.history.map((h) =>
    `<li><span>${escapeHtml(h.at)}</span>${escapeHtml(h.label)}</li>`).join('');

  els.endingBody.innerHTML = `
    <div class="end-grid">
      <div><span>终局时刻</span><b>凌晨 ${clockOf(s)}</b></div>
      <div><span>历时</span><b>${elapsed} 分钟</b></div>
      <div><span>伤势</span><b>${s.injury} / 100</b></div>
      <div><span>搜山强度</span><b>${s.alert} / 100</b></div>
    </div>
    <p class="end-line">${escapeHtml(tone)}；${escapeHtml(search)}。</p>
    <p class="end-line">房内与沟中留下的：${escapeHtml(leftList.length ? leftList.join('、') : '无')}。</p>
    <h3>这一夜的行迹</h3>
    <ol class="end-log">${lines}</ol>
    <p class="end-note">史注：据通行记述，一九三六年十二月十二日凌晨，华清池五间厅枪声骤起，住者由东侧翻后墙出，跌入墙外沟壑伤及腰足，经侍卫搀扶背负攀上骊山北坡，匿于半山腰巨石夹缝，晨间被搜山队伍发现后架下山。房内被褥余温与未及带走的随身物件，是判断「人未远走」的线索。本作在细节取舍上作了叙事化处理，非史料考据。</p>
  `;
  pushRecord({
    at: new Date().toISOString(),
    clock: clockOf(s),
    elapsed, injury: s.injury, alert: s.alert,
    left: leftList, choices: s.history.map((h) => h.label)
  });
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  sfx('wind');
}

/* ---------------- 启动 ---------------- */

function start(fresh) {
  state = fresh ? initialState() : (loadLocal() || initialState());
  els.boot.hidden = true;
  els.hud.hidden = false;
  els.stage.hidden = false;
  els.ending.hidden = true;
  renderChapter();
}

function init() {
  const saved = loadLocal();
  els.bootResume.hidden = !saved;
  if (saved) els.bootResume.textContent = `续上一夜 · 凌晨 ${clockOf(saved)} · ${CHAPTERS[saved.chapter].cn}`;
  els.bootNew.textContent = saved ? '重新开始这一夜' : '开始';
  els.bootNew.addEventListener('click', () => { ensureAudio(); sfx('click'); start(true); });
  els.bootResume.addEventListener('click', () => { ensureAudio(); sfx('click'); start(false); });
  els.continueBtn.addEventListener('click', () => { sfx('step'); advance(); });
  els.narrative.addEventListener('click', skipTyping);
  els.endingRestart.addEventListener('click', () => { sfx('click'); start(true); });
  els.soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    localStorage.setItem(SOUND_KEY, soundOn ? '1' : '0');
    els.soundBtn.textContent = soundOn ? '声 · 开' : '声 · 关';
    els.soundBtn.setAttribute('aria-pressed', String(soundOn));
    if (soundOn) { ensureAudio(); sfx('click'); }
  });
  els.soundBtn.textContent = soundOn ? '声 · 开' : '声 · 关';
  els.soundBtn.setAttribute('aria-pressed', String(soundOn));

  // 章节元数据由 Pages Function 提供；静态环境下降级为内置章节数
  fetch('/api/meta').then((r) => r.ok ? r.json() : null).then((d) => {
    if (d && d.chapters) document.title = `${d.title} · ${d.chapters} 幕纪事`;
  }).catch(() => {});
}

init();
