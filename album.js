// 每个地点对应一条照片带，缩略图和大图共用同一顺序。
const rolls = [
  {
    id: 'kota', title: 'KOTA KINABALU', name: '亚庇 · 环滩岛', date: '05.04', color: '#94d5ed',
    digital: [
      ['1-1', '07:47', '清晨的游艇码头'],
      ['1-2', '07:56', '码头上的三个人'],
      ['1-3', '07:58', '棕榈树下的候船人'],
      ['1-4', '08:00', '栏杆旁的身影'],
      ['1-5', '08:07', '出海前的等候'],
      ['1-6', '09:54', '望向海边'],
      ['1-7', '12:55', '海边的手写招牌'],
      ['1-8', '12:55', '沙滩上的桨板'],
      ['1-9', '13:26', '蓝绿色的遮阳伞'],
      ['1-10', '13:26', '海风里的旗帜']
    ],
    film: [
      ['film-03', '', '港口的帆船'],
      ['film-04', '', '沙滩上的人群'],
      ['film-05', '', '海边的躺椅'],
      ['film-08', '', '沙滩上的瞭望台'],
      ['film-09', '', '海与白沙']
    ]
  },
  {
    id: 'sunset', title: 'TANJUNG ARU', name: '亚庇 · 丹绒亚路', date: '05.04', color: '#ffbf9e',
    digital: [
      ['2-2', '18:50', '椰树间的灯光'],
      ['2-3', '18:52', '海滩上的人群'],
      ['2-4', '18:52', '晚霞与帆船'],
      ['2-5', '18:53', '海边合影'],
      ['2-6', '18:58', '夜幕前的帆影']
    ],
    film: [
      ['film-13', '', '落日下的剪影'],
      ['film-15', '', '晚霞中的帆船'],
      ['film-16', '', '海边的黄昏']
    ],
    food: [
      ['2-1', '05.04  17:51', '刺天堂的榴莲刨冰'],
      ['2-7', '05.04  19:54', '一桌海鲜'],
      ['2-8', '05.04  19:54', '晚餐的螃蟹']
    ]
  },
  {
    id: 'mataking', title: 'MATAKING', name: '仙本那 · 马达京线', date: '05.05', color: '#e1a4b7',
    digital: [
      ['road', '', '前往仙本那的路上'],
      ['3-1', '10:29', '沙洲上的小屋'],
      ['3-2', '10:32', '船尾的白浪'],
      ['3-3', '12:54', '岸边的快艇'],
      ['3-4', '12:57', '红色救生圈'],
      ['3-5', '13:01', '通向大海的栈桥'],
      ['3-6', '13:02', '蓝天下的椰树'],
      ['3-7', '13:03', '树荫里的沙滩'],
      ['3-8', '13:09', '海边的秋千'],
      ['3-9', '13:09', '树下的躺椅'],
      ['3-10', '13:14', '望向白沙滩'],
      ['3-11', '14:26', '潜入海底'],
      ['reef', '', '海葵里的小丑鱼'],
      ['3-12', '16:11', '深色海面']
    ],
    film: [
      ['film-17', '', '草帽与海滩'],
      ['film-18', '', '浅滩上的船'],
      ['film-21', '', '驶向远海'],
      ['film-23', '', '小岛旁的船'],
      ['film-25', '', '靠岸的快艇'],
      ['film-26', '', '栈桥边的旗帜'],
      ['film-27', '', '仰望椰树'],
      ['film-28', '', '沙滩秋千'],
      ['film-29', '', '树荫下的躺椅'],
      ['film-30', '', '海天之间']
    ]
  },
  {
    id: 'mabul', title: 'MABUL', name: '仙本那 · 马步岛线', date: '05.06', color: '#bace98',
    digital: [
      ['4-1', '10:05', '花影下的小船'],
      ['4-2', '10:15', '水屋之间'],
      ['4-3', '10:16', '花丛间的浅水'],
      ['4-4', '10:17', '水边的三角梅'],
      ['4-5', '10:22', '穿过碧水的木船'],
      ['4-6', '10:38', '花丛外的快艇'],
      ['4-7', '11:19', '木门框里的海'],
      ['4-8', '11:37', '栈桥下的身影'],
      ['4-9', '12:57', '花与船尾的水痕'],
      ['4-10', '13:28', '浪花拍岸'],
      ['4-11', '14:55', '海上的波纹']
    ],
    film: [
      ['film-31', '', '海上木屋'],
      ['film-32', '', '盛开的三角梅'],
      ['film-33', '', '花与沙滩'],
      ['film-34', '', '浪花的边缘'],
      ['film-35', '', '长椅上的蓝色身影'],
      ['film-36', '', '绿荫中的小径'],
      ['film-37', '', '花下望海'],
      ['film-38', '', '延伸到海面的栈桥'],
      ['film-39', '', '栈桥尽头的凉亭']
    ],
    food: [
      ['soup', '05.06  18:42', '叻沙和炸鸡翅']
    ]
  },
  {
    id: 'kl', title: 'KUALA LUMPUR', name: '吉隆坡', date: '05.07–08', color: '#f4cd77',
    digital: [
      ['5-1', '', '夜色中的单轨列车'],
      ['5-2', '', '街头的人潮'],
      ['5-3', '', '斑马线与红色汽车'],
      ['5-4', '', '双子塔'],
      ['5-5', '', '公园里的喷泉']
    ],
    food: [
      ['5-6', '', '武吉免登 · 榴莲兄弟 Durian Bros'],
      ['5-7', '', '一桌肉骨茶'],
      ['5-8', '05.08  13:03', 'Luck Bros Kopi 茨厂街店 · 打抛饭']
    ]
  }
].map(({ digital, film = [], food = [], ...place }) => ({
  ...place, frames: [...digital, ...film, ...food]
}));

const $ = selector => document.querySelector(selector);
const pad = n => String(n).padStart(2, '0');
const asset = (r, i, folder = 'rolls') => 'assets/' + folder + '/' + rolls[r].frames[i][0] + '.webp';
const viewer = $('#viewer');
const total = rolls.reduce((n, roll) => n + roll.frames.length, 0);
$('#totals').textContent = 'MAY 2026   /   ' + pad(rolls.length) + ' ROLLS   /   ' + total + ' FRAMES';

const album = $('#album');
const intro = album.querySelector('.intro');
let revealStart;
const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const item = entry.target;
    if (item === album) {
      // 只有回到封面才重置，浏览影集和查看大图时不打断动画。
      if (entry.intersectionRatio < .01) {
        album.querySelectorAll('.visible').forEach(el => el.classList.remove('visible'));
        revealStart = undefined;
      }
      continue;
    }
    if (!entry.intersectionRatio || item.classList.contains('visible')) continue;
    revealStart ??= entry.time;
    if (item !== intro) {
      // 缓慢滚动时，刚进入视野的照片带无需再等前面的行播完。
      const delay = 320 + Number(item.dataset.row) * 115 - (entry.time - revealStart);
      item.style.setProperty('--delay', Math.max(0, delay) + 'ms');
    }
    item.classList.add('visible');
  }
}, { threshold: [0, .01] });
reveal.observe(album);
reveal.observe(intro);
album.classList.add('staged');

// 滚动区域与两侧控制分离，照片经过鼠标时不会中断滑动。
function enablePreview(row) {
  const strip = row.querySelector('.strip');
  const left = row.querySelector('.pan-left');
  const right = row.querySelector('.pan-right');
  let animation;

  function updateEdges() {
    left.disabled = strip.scrollLeft <= 1;
    right.disabled = strip.scrollLeft >= strip.scrollWidth - strip.clientWidth - 1;
  }

  function stop() {
    cancelAnimationFrame(animation);
  }

  function pan(direction) {
    stop();
    let last = performance.now();
    let position = strip.scrollLeft;
    const speed = strip.firstElementChild.getBoundingClientRect().width * 1.8;
    function advance(now) {
      const elapsed = Math.min(50, Math.max(0, now - last));
      last = now;
      position += direction * speed * elapsed / 1000;
      strip.scrollLeft = position;
      if (direction > 0 ? position < strip.scrollWidth - strip.clientWidth : position > 0) {
        animation = requestAnimationFrame(advance);
      }
    }
    animation = requestAnimationFrame(advance);
  }

  for (const [button, direction] of [[left, -1], [right, 1]]) {
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') pan(direction);
    });
    button.addEventListener('pointerleave', stop);
    button.addEventListener('pointercancel', stop);
    button.addEventListener('click', () => {
      stop();
      strip.scrollBy({
        left: direction * strip.firstElementChild.getBoundingClientRect().width,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
      });
    });
  }
  window.addEventListener('blur', stop);
  strip.addEventListener('scroll', updateEdges, {passive: true});
  new ResizeObserver(updateEdges).observe(strip);
}

rolls.forEach((roll, r) => {
  const number = pad(r+1);
  const row = document.createElement('div');
  row.id = roll.id;
  row.className = 'roll';
  row.style.setProperty('--accent', roll.color);
  row.dataset.row = r;
  row.innerHTML = `
    <button class="roll-label" aria-label="打开${roll.name}相册">
      <b>${number}</b><span>${roll.name}</span>
      <small>${roll.date} · ${pad(roll.frames.length)} 张</small>
    </button>
    <div class="preview">
      <button class="pan pan-left" aria-label="向前浏览${roll.name}照片" disabled></button>
      <div class="strip"></div>
      <button class="pan pan-right" aria-label="向后浏览${roll.name}照片"></button>
    </div>`;
  row.firstElementChild.onclick = () => openRoll(r, 0);
  const strip = row.querySelector('.strip');
  roll.frames.forEach(([, time, caption], i) => {
    const button = document.createElement('button');
    button.className = 'thumb';
    button.style.setProperty('--i', i);
    button.setAttribute('aria-label', roll.name + ' ' + time + ' ' + caption);
    button.innerHTML = `<img loading="lazy" decoding="async" src="${asset(r,i,'thumbs')}" alt="">`;
    button.onclick = () => openRoll(r, i);
    strip.append(button);
  });
  $('#rolls').append(row);
  enablePreview(row);
  reveal.observe(row);
  const link = document.createElement('a');
  link.href = '#' + roll.id;
  link.innerHTML = `<span style="color:${roll.color}">${number}</span> ${roll.title} <span>${roll.date}</span>`;
  $('#chapters').append(link);
});

// 行程中的配图直接定位到原影集，关掉大图后仍在原来的行程位置。
for (const button of document.querySelectorAll('.guide-page [data-photo]')) {
  const key = button.dataset.photo;
  const r = rolls.findIndex(roll => roll.frames.some(([id]) => id === key));
  const i = rolls[r].frames.findIndex(([id]) => id === key);
  button.setAttribute('aria-haspopup', 'dialog');
  const img = button.querySelector('img');
  if (img) button.setAttribute('aria-label', '放大照片 · ' + img.alt);
  button.onclick = () => openRoll(r, i);
}

let currentRoll = -1;
let currentFrame = 0;
let returnTo = '影集';
function openRoll(r, i) {
  const roll = rolls[r];
  const count = roll.frames.length;
  const direction = Math.sign(r - currentRoll || i - currentFrame);
  if (!viewer.open) {
    returnTo = document.getElementById(location.hash.slice(1))?.closest('.guide-page')?.dataset.title || '影集';
    viewer.querySelector('.back').textContent = '←　返回' + returnTo;
  }
  if (r !== currentRoll || !viewer.open) {
    currentRoll = r;
    viewer.style.setProperty('--accent', roll.color);
    $('#place').textContent = roll.title;
    $('#local-name').textContent = roll.name;
    $('#stamp').textContent = 'ROLL ' + pad(r+1) + '   /   ' + roll.date;
    $('#prev-roll').textContent = '← ' + (r ? rolls[r-1].name : returnTo);
    $('#next-roll').textContent = (r+1 < rolls.length ? rolls[r+1].name : returnTo) + ' →';
    $('#numbers').replaceChildren();
    $('#progress').replaceChildren();
    roll.frames.forEach(([, , caption], index) => {
      const btn = document.createElement('button');
      btn.textContent = pad(index+1);
      btn.setAttribute('aria-label', '第' + (index+1) + '张 ' + caption);
      btn.onclick = () => openRoll(r, index);
      $('#numbers').append(btn);
      $('#progress').append(document.createElement('span'));
    });
  }
  currentFrame = i;
  const [, time, caption] = roll.frames[i];
  const src = asset(r,i);
  const frame = $('#frame');
  frame.src = src;
  frame.alt = caption;
  viewer.style.setProperty('--photo', 'url("' + src + '")');
  $('#viewer-count').textContent = pad(i+1) + ' / ' + pad(count);
  $('.frame-caption').textContent = [time, caption].filter(Boolean).join('   ·   ');
  for (const id of ['#numbers', '#progress']) {
    Array.from($(id).children).forEach((item, n) => {
      item.setAttribute('aria-current', String(n === i));
    });
  }
  if (!viewer.open) viewer.showModal();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    frame.getAnimations().forEach(animation => animation.cancel());
    frame.animate([
      {opacity: .45, transform: 'translateX(' + direction * 7 + '%)'},
      {opacity: 1, transform: 'none'}
    ], {duration: 340, easing: 'cubic-bezier(.2,.72,.25,1)'});
  }
  if (i+1 < count) new Image().src = asset(r,i+1);
}

function step(delta) {
  let r = currentRoll;
  let i = currentFrame + delta;
  if (i >= rolls[r].frames.length) {
    r = (r+1) % rolls.length;
    i = 0;
  } else if (i < 0) {
    r = (r+rolls.length-1) % rolls.length;
    i = rolls[r].frames.length-1;
  }
  openRoll(r,i);
}

viewer.querySelector('.close').onclick = () => viewer.close();
viewer.onclick = e => { if (e.target === viewer) viewer.close(); };
$('.back').onclick = () => viewer.close();
$('#prev-roll').onclick = () => currentRoll ? openRoll(currentRoll-1,0) : viewer.close();
$('#next-roll').onclick = () => currentRoll+1 < rolls.length ? openRoll(currentRoll+1,0) : viewer.close();
$('.previous').onclick = () => step(-1);
$('.next').onclick = () => step(1);
viewer.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    step(e.key === 'ArrowRight' ? 1 : -1);
  }
});
let start;
const stage = $('.stage');
stage.addEventListener('touchstart', e => {
  start = e.touches.length === 1 ? e.touches[0] : null;
}, {passive:true});
stage.addEventListener('touchend', e => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX - start.clientX;
  const dy = e.changedTouches[0].clientY - start.clientY;
  start = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
    if (e.cancelable) e.preventDefault();
    step(dx < 0 ? 1 : -1);
  }
});
