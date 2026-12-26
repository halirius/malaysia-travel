// 行程页专用的本地矢量底图。按需载入，直接打开 file:// 也不依赖网络或跨域请求。
function addMalaysiaBasemap(map) {
  const atlas = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'assets/malaysia-atlas.js';
    script.onload = () => {
      if (typeof malaysiaAtlas === 'undefined') reject(new Error('无法读取本地地图数据'));
      else resolve(malaysiaAtlas);
    };
    script.onerror = reject;
    document.head.append(script);
  });

  // 同一块数据可以服务多个缩放级别。只保留最近查看的区域。
  const cache = new Map();
  async function decode(value) {
    const bytes = Uint8Array.from(atob(value), c => c.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const {labels, ...paths} = await new Response(stream).json();
    const shapes = {};
    for (const [type, d] of Object.entries(paths)) shapes[type] = new Path2D(d);
    return {labels, shapes};
  }

  function draw(ctx, tile, coords, sourceZoom) {
    const factor = 2 ** (coords.z - sourceZoom);
    const scale = factor / 16;
    const ox = (coords.x % factor) * 256;
    const oy = (coords.y % factor) * 256;
    const z = coords.z;
    const {shapes, labels} = tile;
    ctx.fillStyle = '#f4f2e9';
    ctx.fillRect(0,0,256,256);
    ctx.save();
    ctx.translate(-ox, -oy);
    ctx.scale(scale,scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    function fill(kind, color) {
      if (!shapes[kind]) return;
      ctx.fillStyle = color;
      ctx.fill(shapes[kind]);
    }
    function line(kind, color, width) {
      if (!shapes[kind]) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = width / scale;
      ctx.stroke(shapes[kind]);
    }
    fill('urban','#ebe9e1');
    fill('green','#dae5ce');
    fill('sand','#f7ebcc');
    fill('sea','#c1dce2');
    line('river','#b2d4df', z > 14 ? 2 : 1);
    ctx.setLineDash([4/scale,4/scale]);
    line('border','#aa9bb0',1.1);
    line('ferry','#7eafbe',1.1);
    ctx.setLineDash([]);
    if (z >= 15) fill('building','#ddd9d1');
    line('airport','#bcbcc0',4);
    line('rail','#b4adb3',1.4);
    const unit = Math.min(3.5, Math.max(.45, 2 ** ((z - 14) / 2)));
    if (z >= 14) line('lane','#fff',unit);
    for (const [k,w] of [['road',2],['secondary',3],['major',4.5]]) {
      line(k,'#d4cfc1',w*unit+1.4);
      line(k,k==='major'?'#fff4d8':'#fff',w*unit);
    }
    ctx.restore();

    // 地名优先于街名，旋转道路文字时也避开相邻文字和地图切片边缘。
    const boxes = [];
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.lineJoin='round';
    for (const [rank,px,py,name,angle=0,length] of labels) {
      const x=px*scale-ox, y=py*scale-oy;
      if (x<6 || y<6 || x>250 || y>250) continue;
      if (rank===9 && (z<14 || length*scale<name.length*6)) continue;
      if (rank<=2 && z>9 || rank>=7 && z<12) continue;
      const fontSize = rank<=3 ? 14 : rank<8 ? 12 : 10.5;
      ctx.font = (rank<=3 ? '600 ' : '') + fontSize + 'px Arial, sans-serif';
      const a=angle*Math.PI/180, w=ctx.measureText(name).width + 3;
      const dx=(Math.abs(w*Math.cos(a)) + Math.abs(fontSize*Math.sin(a)))/2;
      const dy=(Math.abs(w*Math.sin(a)) + Math.abs(fontSize*Math.cos(a)))/2;
      if (x-dx<2 || y-dy<2 || x+dx>254 || y+dy>254) continue;
      if (boxes.some(([cx,cy,u,v])=>Math.abs(x-cx)<dx+u+12 && Math.abs(y-cy)<dy+v+9)) continue;
      boxes.push([x,y,dx,dy]);
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(a);
      ctx.lineWidth=3;
      ctx.strokeStyle='#fffef4de';
      ctx.strokeText(name,0,0);
      ctx.fillStyle=rank<=3?'#576066':'#737974';
      ctx.fillText(name,0,0);
      ctx.restore();
    }
  }

  const layer = L.gridLayer({ noWrap:true, updateWhenIdle:true, keepBuffer:1 });
  layer.createTile = (coords, done) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.scale(2,2);
    atlas.then(async data => {
      // 未单独存储的细节层沿用父级的矢量数据，重新绘制，避免放大位图产生像素块。
      for (let z=Math.min(coords.z,14); z>=4; z--) {
        const shift=coords.z-z;
        const key=`${z}/${coords.x >> shift}/${coords.y >> shift}`;
        if (!data[key]) continue;
        if (!cache.has(key)) {
          if (cache.size>=40) cache.delete(cache.keys().next().value);
          cache.set(key,decode(data[key]));
        }
        draw(ctx,await cache.get(key),coords,z);
        break;
      }
      done(null,canvas);
    }).catch(err=>done(err,canvas));
    return canvas;
  };
  return layer.addTo(map);
}
