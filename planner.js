(() => {
  const find = id => document.getElementById(id);
  const card = find('place-card');
  const list = find('plan-list');
  const kinds = { spot: '景点', food: '餐饮', port: '码头' };
  const byId = new Map(tripPlaces.map(place => [place.id, place]));
  const photo = (p, small = false) => tripCredits[p.photo]
    ? `assets/${p.photo}.jpg` : `assets/${small ? 'thumbs' : 'rolls'}/${p.photo}.webp`;
  const key = 'mys.planner.stops.v1';
  let route = [], saved = true;
  try {
    const ids = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(ids)) route = [...new Set(ids)].map(id => byId.get(id)).filter(Boolean);
  } catch { saved = false; }
  let city = route[0]?.city || 'kk';
  let kind = 'all', showRoute = route.length > 0;
  let map, pins, lines, selected;
  const explore = () => tripPlaces.filter(p => p.city === city && (kind === 'all' || kind === p.kind));
  const union = () => showRoute && route.length ? route : [...new Set([...route, ...explore()])];

  // 最小比例下，视口也应留在本地概览图的覆盖范围内。
  function minimumZoom() {
    const el = find('plan-map');
    const extent = Math.max(el.clientWidth, el.clientHeight);
    return Math.max(4, Math.ceil(4 * Math.log2(extent / 48)) / 4);
  }

  function setupMap() {
    map = L.map('plan-map', {
      zoomControl: false, minZoom: minimumZoom(), maxZoom: 18, zoomSnap: .25, zoomDelta: 1,
      scrollWheelZoom: true, attributionControl: false, trackResize: false,
      maxBounds: [[-10,89],[19,131]], maxBoundsViscosity: 1
    });
    L.control.attribution({prefix: false}).addTo(map)
      .addAttribution('<a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>');
    L.control.scale({imperial: false, maxWidth: 82}).addTo(map);
    // 旧浏览器无法解压矢量数据或数据文件缺失时，仍可查看手记已有的地图截图。
    if ('DecompressionStream' in window && typeof addMalaysiaBasemap === 'function') {
      addMalaysiaBasemap(map).once('tileerror', addGuideMaps);
    } else addGuideMaps();
    lines = L.layerGroup().addTo(map);
    pins = L.layerGroup().addTo(map);
  }

  function addGuideMaps() {
    const fallback = map.createPane('fallback');
    fallback.style.zIndex = 180;
    for (const [file,lat,lon,z,w,h] of [
      ['kk-region',6.0791,115.8385,10,524,320], ['kk-city',5.957,116.05,13,1440,774],
      ['semporna-islands',4.405,118.77,11,1320,710], ['kl-centre',3.152,101.704,16,1720,924]
    ]) {
      const center = map.project([lat,lon],z);
      const delta = L.point(w/2,h/2);
      const bounds = [map.unproject(center.subtract(delta),z),map.unproject(center.add(delta),z)];
      L.imageOverlay(`assets/${file}.png`,bounds,{pane:'fallback'}).addTo(map);
    }
  }

  function fit(places, maxZoom = 16) {
    if (!places.length) return;
    const w = map.getSize().x;
    map.fitBounds(places.map(p => p.pos), {
      paddingTopLeft:[w < 540 ? 42 : 88,82], paddingBottomRight:[w < 540 ? 48 : 88,55],
      maxZoom, animate:false
    });
  }
  function fitCity() {
    const close = explore().filter(p => p.id !== 'mengalum');
    fit(close, city === 'sp' ? 14 : 16);
  }
  function drawRoute() {
    lines.clearLayers();
    if (route.length < 2) return;
    const path = route.map(p => p.pos);
    L.polyline(path, {color:'white',weight:6,opacity:.9,interactive:false}).addTo(lines);
    L.polyline(path, {color:'#1e474b',weight:3,dashArray:'8 6',interactive:false}).addTo(lines);
  }

  // 先摆放已选站点，再给邻近地点寻找不遮挡的位置。偏离的标签用细线指回坐标。
  function drawPins() {
    pins.clearLayers();
    const size = map.getSize();
    const filter = find('plan-filters');
    const occupied = [[0,0,filter.offsetLeft+filter.offsetWidth+5,filter.offsetTop+filter.offsetHeight+5],
      [size.x-62,size.y-178,size.x,size.y],[0,size.y-27,size.x,size.y]];
    const groups = [];
    const fullTrip = map.getZoom() < 10 && route.some(p => p.city !== city)
      && route.some(p => p.city === city);
    const shown = fullTrip ? route : union();
    for (const p of shown) {
      const pt = map.latLngToContainerPoint(p.pos);
      if (pt.x < 0 || pt.x > size.x || pt.y < 0 || pt.y > size.y) continue;
      const group = groups.find(g => g.items[0].city === p.city &&
        g.pt.distanceTo(pt) < (map.getZoom() < 10 ? 39 : 17));
      if (group) group.items.push(p);
      else groups.push({pt,items:[p]});
    }
    for (const {pt,items} of groups) {
      const p = items[0], count = items.length, cluster = count > 1;
      const order = route.indexOf(p) + 1;
      const chosen = items.filter(item => route.includes(item));
      const name = !cluster ? p.name : chosen.length === 1 ? p.name + '周边' :
        count === 2 && items.some(i=>i.kind==='port') ? '码头周边' : tripCities[p.city] + '周边';
      const number = chosen.length > 1 ? chosen.map(item => route.indexOf(item)+1).join('·')
        : order || (cluster ? count : '');
      const title = cluster ? '放大查看 · ' + items.map(i=>i.name).join('、') : name;
      const icon = L.divIcon({
        className: 'place-anchor', iconSize:[16,16], iconAnchor:[8,8],
        html: `<span class="place-pin" data-kind="${p.kind}" data-active="${!!order || cluster}">
          <i>${number}</i><span>${name}</span></span>`
      });
      const marker = L.marker(p.pos,{icon,title, keyboard:true, riseOnHover:true, autoPanOnFocus:false})
        .on('click', () => cluster ? fit(items,18) : openPlace(p)).addTo(pins);
      const root = marker.getElement();
      root.setAttribute('aria-label', title);
      const tag = root.firstElementChild;
      if (cluster && !order) tag.classList.add('pin-cluster');
      if (chosen.length > 3) tag.firstElementChild.textContent = order + '⁺';
      const width = tag.offsetWidth, radius = tag.firstElementChild.offsetWidth / 2;
      let placed = false;
      for (const dy of [0,-26,26,-52,52,-78,78]) {
        for (const reverse of [false,true]) {
          const x = pt.x + (reverse ? radius-width : -radius);
          const y = pt.y + dy;
          if (x < 1 || x + width > size.x-1 || y < 17 || y > size.y-17) continue;
          if (occupied.some(([l,t,r,b]) => x < r && x+width > l && y-12 < b && y+12 > t)) continue;
          tag.style.left = x-pt.x+8+'px';
          tag.style.top = dy+8+'px';
          if (reverse) tag.style.flexDirection = 'row-reverse';
          occupied.push([x-3,y-13,x+width+3,y+13]);
          if (dy) {
            // 只挪开文字，圆点和序号始终落在真实经纬度上。
            tag.style.setProperty('--leader',Math.abs(dy)+'px');
            tag.firstElementChild.style.transform = 'translateY('+(-dy)+'px)';
            tag.classList.add(dy < 0 ? 'label-up' : 'label-down');
          }
          placed = true;
          break;
        }
        if (placed) break;
      }
      if (!placed) {
        tag.lastElementChild.hidden = true;
        tag.style.left = 8-radius+'px';
        tag.style.top = '8px';
      }
    }
    find('plan-in').disabled = map.getZoom() >= map.getMaxZoom();
    find('plan-out').disabled = map.getZoom() <= map.getMinZoom();
  }

  function renderList() {
    const places = showRoute ? route : explore();
    find('route-count').textContent = route.length;
    find('route-tab').setAttribute('aria-pressed',showRoute);
    find('explore-tab').setAttribute('aria-pressed',!showRoute);
    for (const btn of document.querySelectorAll('#planner [data-city]'))
      btn.setAttribute('aria-pressed',btn.dataset.city === city);
    for (const btn of document.querySelectorAll('#plan-filters button')) {
      btn.hidden = btn.dataset.kind !== 'all' && !tripPlaces.some(p => p.city === city && p.kind === btn.dataset.kind);
      btn.setAttribute('aria-pressed',btn.dataset.kind === kind);
    }
    list.innerHTML = places.map(p => {
      const n = route.indexOf(p)+1;
      return `<li data-id="${p.id}">
        <button class="plan-place" data-action="view">
          <img src="${photo(p,true)}" alt="" loading="lazy">
          <span>${p.name}<small data-kind="${p.kind}">${showRoute ? tripCities[p.city] + ' · ' : ''}${p.tag}</small></span>
        </button>
        ${showRoute ? `<div class="order-buttons">
          <button data-action="up" aria-label="上移${p.name}" ${n===1?'disabled':''}>↑</button>
          <button data-action="down" aria-label="下移${p.name}" ${n===route.length?'disabled':''}>↓</button>
        </div>` : ''}
        <button class="plan-toggle" data-action="toggle" aria-pressed="${!!n}" aria-label="${n?'移除':'添加'}${p.name}" title="${n?'从行程移除':'添加到我的行程'}">${showRoute ? '×' : n || '+'}</button>
      </li>`;
    }).join('');
    if (!places.length) list.innerHTML = '<li class="plan-empty">还没有安排行程<br>点选地图上的地点，加入第一站。</li>';
    find('plan-note').textContent = !route.length
      ? '点数字放大地图，点地名看详情。用 ＋ 添加地点。'
      : `${route.length} 站 · ${saved ? '已保存在本机' : '仅本次有效'}。虚线表示游览顺序，不用于导航。`;
  }

  function change(p, action) {
    const i = route.indexOf(p);
    if (action === 'toggle') {
      if (i === -1) route.push(p);
      else route.splice(i,1);
    } else {
      const next = i + (action === 'up' ? -1 : 1);
      if (i < 0 || next < 0 || next >= route.length) return;
      [route[i],route[next]] = [route[next],route[i]];
    }
    try {
      localStorage.setItem(key,JSON.stringify(route.map(item => item.id)));
      saved = true;
    } catch { saved = false; }
    renderList();
    drawRoute();
    const outOfView = route.some(item => !map.getBounds().pad(-.08).contains(item.pos));
    if (route.length && (showRoute || (action === 'toggle' && i < 0 && outOfView))) fit(route);
    else if (showRoute && !route.length) fitCity();
    drawPins();
  }

  function openPlace(p) {
    selected = p;
    const img = find('card-img');
    img.alt = p.name;
    img.src = photo(p);
    const credit = tripCredits[p.photo];
    const links = [];
    if (credit) {
      const [author,file,license] = credit;
      find('card-credit').innerHTML = `<a href="https://commons.wikimedia.org/wiki/File:${file}" target="_blank" rel="noopener">© ${author}</a> · <a href="https://creativecommons.org/licenses/${license}/" target="_blank" rel="noopener">CC ${license.toUpperCase().replaceAll('/',' ')}</a> · 裁切展示`;
    } else find('card-credit').textContent = '';
    find('card-type').textContent = `${tripCities[p.city]}　/　${kinds[p.kind]} · ${p.tag}`;
    find('card-title').textContent = p.name;
    find('card-about').textContent = p.about;
    find('card-tip').textContent = p.tip;
    for (const key of p.refs || []) {
      const [text,url] = tripSources[key];
      links.push(`<a href="${url}" target="_blank" rel="noopener noreferrer">${text} ↗</a>`);
    }
    const journal = { kk:'kk', sp:'semporna', kl:'kuala-lumpur' }[p.city];
    links.push(`<a href="#${journal}">城市手记 →</a>`);
    find('card-refs').innerHTML = links.join('');
    const query = `${tripCities[p.city]} ${p.name} ${p.id==='luck'?'茨厂街 ':''}攻略`;
    find('red-search').href = 'https://www.xiaohongshu.com/search_result?keyword='+encodeURIComponent(query)+'&source=web_search_result_notes';
    find('card-add').textContent = route.includes(p) ? '从我的行程移除' : '＋ 添加到我的行程';
    card.showModal();
    card.scrollTop = 0;
  }

  find('card-add').onclick = () => {
    card.close();
    change(selected,'toggle');
  };
  card.querySelector('.card-photo button').onclick = () => card.close();
  card.onclick = e => {
    if (e.target !== card) return;
    const r = card.getBoundingClientRect();
    if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) card.close();
  };
  list.onclick = e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const p = byId.get(btn.closest('li').dataset.id);
    if (btn.dataset.action === 'view') {
      if (!map.getBounds().pad(-.1).contains(p.pos)) map.panTo(p.pos,{animate:false});
      openPlace(p);
    } else change(p, btn.dataset.action);
  };
  function switchList(trip) {
    showRoute = trip;
    renderList();
    list.scrollTop = 0;
    if (showRoute && route.length) fit(route);
    else fitCity();
    drawPins();
  }
  find('plan-cities').onclick = e => {
    if (!e.target.dataset.city) return;
    city = e.target.dataset.city;
    kind = 'all';
    switchList(false);
  };
  find('plan-filters').onclick = e => {
    if (!e.target.dataset.kind) return;
    kind = e.target.dataset.kind;
    switchList(false);
  };
  find('explore-tab').onclick = () => switchList(false);
  find('route-tab').onclick = () => switchList(true);
  find('plan-in').onclick = () => map.zoomIn();
  find('plan-out').onclick = () => map.zoomOut();
  find('plan-fit').onclick = () => fit(showRoute && route.length ? route : explore());
  function enter() {
    if (location.hash !== '#planner' || !find('plan-map').clientWidth) return;
    if (!map) {
      setupMap();
      renderList();
      if (showRoute) fit(route);
      else fitCity();
      map.on('moveend', drawPins);
      drawRoute();
      drawPins();
    } else {
      map.invalidateSize();
      map.setMinZoom(minimumZoom());
      drawPins();
    }
  }
  // 直接打开带 #planner 的链接时，浏览器可能在 DOM 就绪后才应用 :target 布局。
  new ResizeObserver(() => {
    const el = find('plan-map');
    if (location.hash !== '#planner' || !el.clientWidth) return;
    if (!map) return enter();
    const previous = map.getSize();
    map.invalidateSize();
    map.setMinZoom(minimumZoom());
    if (previous.x !== el.clientWidth || Math.abs(previous.y - el.clientHeight) > 100) {
      if (showRoute && route.length) fit(route);
      else fitCity();
    }
  }).observe(find('plan-map'));
  window.addEventListener('hashchange', enter);
  window.addEventListener('DOMContentLoaded', enter);
})();
