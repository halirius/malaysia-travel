(() => {
  const book = document.querySelector('#journal');
  const days = book.querySelector('#journal-days');
  const files = book.querySelector('#journal-files');
  const print = book.querySelector('#journal-print');
  let destination, busy = false;

  function editable(root) {
    for (const el of root.querySelectorAll('[data-field]')) {
      el.contentEditable = 'plaintext-only';
      el.setAttribute('aria-label', el.dataset.field);
      el.setAttribute('role', 'textbox');
    }
  }
  function append(parent, type) {
    const item = book.querySelector('#journal-' + type).content.firstElementChild.cloneNode(true);
    editable(item);
    parent.append(item);
    return item;
  }
  function addDay() {
    const day = append(days, 'day');
    append(day.querySelector('ol'), 'stop');
    return day;
  }
  editable(book);
  addDay();

  function release(node) {
    for (const img of node.querySelectorAll('img')) {
      if (img.src.startsWith('blob:')) URL.revokeObjectURL(img.src);
    }
  }
  book.addEventListener('focusout', e => {
    if (e.target.matches('[data-field]') && !e.target.textContent.trim()) e.target.replaceChildren();
  });
  book.addEventListener('click', e => {
    const action = e.target.closest('[data-do]')?.dataset.do;
    if (!action || busy) return;
    const day = e.target.closest('.note');
    const stop = e.target.closest('li');
    const picture = e.target.closest('figure');
    if (action === 'day') addDay().querySelector('.kicker').focus();
    else if (action === 'stop') append(day.querySelector('ol'), 'stop').querySelector('time').focus();
    else if (['drop-day','drop-stop','remove'].includes(action)) {
      const item = picture || stop || day;
      if (!picture && !confirm(day === item ? '删除这一天的文字和照片？' : '删除这个时间点的文字和照片？')) return;
      release(item);
      item.remove();
    } else {
      destination = picture || stop?.querySelector('.pictures') || book.querySelector('.hero');
      files.multiple = action === 'photos';
      files.value = '';
      files.click();
    }
  });
  files.onchange = async () => {
    const target = destination;
    busy = print.disabled = true;
    const errors = [];
    for (const file of files.files) {
      const url = URL.createObjectURL(file);
      try {
        const test = new Image();
        test.src = url;
        await test.decode();
        const frame = target.matches('.pictures') ? append(target,'picture') : target;
        release(frame);
        frame.querySelector('img').src = url;
      } catch {
        URL.revokeObjectURL(url);
        errors.push(file.name);
      }
    }
    busy = print.disabled = false;
    if (errors.length) alert('无法读取 ' + errors.join('、') + '。请改用 JPG、PNG 或 WebP 照片。');
  };
  print.onclick = async () => {
    print.disabled = true;
    const title = document.title;
    try {
      await Promise.all([...book.querySelectorAll('img')].map(img => img.decode()));
      if (!book.matches(':target')) return;
      document.title = book.querySelector('h1').innerText.trim() || '旅行手记';
      window.print();
    } catch {
      alert('有照片未能加载，请检查照片后重试。');
    } finally {
      document.title = title;
      print.disabled = false;
    }
  };
})();
