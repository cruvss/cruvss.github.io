// Both the chase view and GPS use SVG so the trip works without a canvas context.
export function createStreetView(map, position, length) {
  const city = map.querySelector('.city');
  const car = map.querySelector('.coupe');
  const unit = .23;
  let width, height, horizon, focal;
  const noise = n => Math.abs(Math.sin(n * 51.782) * 378.137) % 1;
  const round = value => Math.round(value * 10) / 10;

  function element(parent, name, attrs = {}) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    parent.append(node);
    return node;
  }

  const defs = element(city, 'defs');
  function gradient(id, colors, radial = false) {
    const node = element(defs, radial ? 'radialGradient' : 'linearGradient',
      radial ? {id} : {id, x2: 0, y2: 1});
    colors.forEach((color, i) => element(node, 'stop', {
      offset: i / (colors.length - 1), 'stop-color': color
    }));
    return 'url(#' + id + ')';
  }

  const sky = element(city, 'rect', {width: '100%', fill: gradient('sunset',
    ['#649bc9','#96c2e0','#ffdbc1','#ffd9a6','#f7c59d'])});
  const skyline = element(city, 'g');
  const asphalt = element(city, 'rect', {width: '100%', fill: gradient('asphalt',
    ['#cdaca2','#827980','#5c5660','#44414c'])});
  const street = element(city, 'g');
  const shade = element(city, 'rect', {width: '100%', height: '100%', fill: '#231938'});
  const glow = gradient('checkpoint', ['#ff378600','#ff56b094']);

  // Reuse painted shapes across frames. Batch adjacent faces sharing a fill.
  const layers = [];
  let cursor = 0;
  let alpha = 1;
  function paint(tag, attrs) {
    let node = layers[cursor];
    if (node?.localName !== tag) {
      node?.remove();
      node = layers[cursor] = element(street, tag);
      if (layers[cursor + 1]) street.insertBefore(node, layers[cursor + 1]);
    }
    cursor++;
    if (node.hasAttribute('display')) node.removeAttribute('display');
    if (tag === 'path' && !attrs.stroke) node.removeAttribute('stroke');
    node.setAttribute('opacity', round(alpha));
    for (const key in attrs) node.setAttribute(key, attrs[key]);
  }

  function poly(color, ...points) {
    const d = 'M' + points.map(p => round(p.x) + ',' + round(p.y)).join(' ') + 'Z';
    paint('path', {fill: color, d});
  }

  function line(color, weight, x, y, x2, y2) {
    paint('path', {d: 'M' + [x,y,x2,y2].map(round).join(' '), stroke: color, 'stroke-width': weight});
  }

  // A distant panorama moves with the camera's heading, independently of the street.
  function buildValley() {
    element(skyline, 'circle', {cx:-38, cy:33, r:51, fill:gradient('sun-glow',['#fffbd1','#ffdfae91','#ffd09300'],true)});
    element(skyline, 'circle', {cx:-38, cy:33, r:12, fill:'#fffada'});
    for (let i = -20; i < 20; i++) {
      element(skyline, 'path', {
        d: 'M0 0q3-3 9-2 7-6 14 0 8-1 12 2Z', fill:'#fff5e693',
        transform: `translate(${i*19} ${8+noise(i+31)*38}) scale(${.5+noise(i)} .65)`
      });
    }
    // Overlapping ridges and sunlit snow faces.
    for (let i = -10; i <= 10; i++) {
      const y = 12 + noise(i) * 24;
      const peak = element(skyline, 'g', {transform:`translate(${i*37} ${y})`});
      element(peak, 'path', {d:'M-53 55-25 23-19 22-10 9-6 8 0 0 8 9 11 10 19 23 23 22 57 64Z',fill:'#727faf'});
      element(peak, 'path', {d:'M-52 55-25 23-19 22-10 9-6 8 0 0-6 20-5 18-17 37-12 35-34 55Z',fill:'#abb2cf'});
      element(peak, 'path', {d:'M-30 30-19 22-10 9-6 8 0 0 8 9 11 10 19 23 7 14 10 22 1 8-1 16-4 14-13 27-11 19-22 31-19 25Z',fill:'#fff9f2'});
      element(peak, 'path', {d:'M0 0 8 9 11 10 19 23 7 14 10 22 1 8-1 16-3 13Z',fill:'#d6e2f6'});
    }
    for (const [layer, color] of ['#8ea4b5','#6b9093','#456e73'].entries()) {
      let ridge = 'M-400 101';
      for (let i = -100; i <= 100; i++) {
        const y = 55 + 12*layer + 7*Math.cos(i*.21+layer) + noise(i+layer*23)*4;
        ridge += `L${i*4} ${round(y)}`;
      }
      element(skyline, 'path', {d:ridge+'V101Z', fill:color});
    }
    for (let i = -90; i < 90; i++) {
      const y = 78+noise(i+78)*17;
      element(skyline,'rect',{x:i*3.6,y,width:3.8,height:101-y,fill:i%3 ? '#ba8171' : '#f7ce9c'});
    }
    element(skyline,'rect',{x:-400,width:800,y:42,height:59,fill:gradient('haze',['#ffdfbc00','#ffdeb38c'])});
  }

  // Reusable street details, in local coordinates with the base at y = 0.
  function buildLandmarks() {
    defs.insertAdjacentHTML('beforeend', `
      <g id="valley-flag">
        <path stroke="#45303b" stroke-width="3" d="M0 0V-102"/>
        <path fill="#e32147" stroke="#193776" stroke-width="3" d="M1-98 51-62H20l34 35H1Z"/>
        <path fill="white" d="M7-76q9 10 18 0-9 17-18 0M16-82l2 5 5 1-5 3-2 4-2-4-5-3 5-1ZM16-54l2 6 5-3-2 6 6 1-6 3 3 5-6-2-2 6-2-6-6 2 3-5-6-3 6-1-2-6 5 3Z"/>
      </g>
      <g id="valley-tree">
        <path fill="#65433f" d="M-6 0-3-36-19-65 1-45 21-70 5-37 6 0Z"/>
        <path fill="#285753" d="M-18-38Q-45-37-37-56-49-69-29-76-27-99-9-95 6-114 20-94 40-93 35-75 55-62 36-52 34-31 14-39 0-28-18-38"/>
        <path fill="#568d5b" d="M-36-55Q-48-73-29-76-27-99-9-95 6-114 20-94 40-93 33-74 15-81 12-65-12-69-13-55Z"/>
        <path fill="#96b660" d="M-29-77Q-27-99-9-95 6-114 20-94 4-98 1-85-12-90-13-78Z"/>
      </g>
      <g id="valley-roof">
        <path fill="#56332c" d="M-60 0H60L40 10H-40Z"/>
        <path fill="#382838" d="M-64-9Q-37-2-16-24H16Q37-2 64-9L58 0Q0 9-58 0Z"/>
        <path fill="#b65338" d="M-59-7Q-37-3-16-25H16Q37-3 59-7Q0 2-59-7Z"/>
        <path d="M-63-9Q-44-2-16-25M63-9Q44-2 16-25M-58-2Q0 6 58-2" stroke="#f2ae52" stroke-width="2" fill="none"/>
        <path d="M-34 6l7 13m61-13-7 13M-21 6l4 13M21 6l-4 13" stroke="#51272a" stroke-width="4"/>
      </g>
      <g id="valley-pagoda">
        <path fill="#a8412e" d="M-41-6V-51H-32V-81H-21V-106H21V-81H32V-51H41V-6Z"/>
        <path fill="#552b28" d="M-34-9V-45H34V-9ZM-25-59V-77H25V-59ZM-15-86V-101H15V-86Z"/>
        <path stroke="#df9151" stroke-width="3" d="M-28-40v31m12-31v31m32-31v31m12-31v31M-12-74v14m24-14v14M0-99v14"/>
        <path fill="#271e29" d="M-10-10v-21q10-13 20 0v21Z"/>
        <use href="#valley-roof" y="-51"/>
        <use href="#valley-roof" transform="translate(0 -80) scale(.79)"/>
        <use href="#valley-roof" transform="translate(0 -104) scale(.57)"/>
        <path fill="#ffca58" stroke="#a84e22" d="M-7-118 0-147 7-118Z"/>
        <circle cy="-129" r="4" fill="#ffdb74"/>
        <path d="M-48-8H48M-53-3H53" stroke="#7e5650" stroke-width="6"/>
        <path d="M-48-10H48M-53-5H53" stroke="#ffc08a" stroke-width="2"/>
      </g>
      <g id="valley-stupa">
        <path d="M-73 0V-9H-61A61 58 0 0 1 61-9H73V0Z" fill="#fff5dd"/>
        <path d="M0-67Q-58-64-61-10H-30Q-33-54 0-67" fill="#d0c3c3"/>
        <path d="M-15-94 0-151 15-94Z" fill="#ef9d25" stroke="#a4622f"/>
        <path d="M-12-99h24m-22-6h20m-19-6H9m-16-6H7m-12-6H5m-9-6h8" stroke="#ffdc65" stroke-width="3"/>
        <path fill="#ffc749" d="M-20-93h40v29h-40Z"/>
        <path d="M-17-80q7-6 14 0-7 7-14 0M17-80q-7-6-14 0 7 7 14 0" fill="white" stroke="#222843"/>
        <path stroke="#212d54" stroke-width="4" d="M-10-82v4m20-4v4"/>
        <path stroke="#1f3659" fill="none" stroke-width="2" d="M-18-84q7-6 15 0m6 0q8-6 15 0M-3-74q4-5 6 0l-5 4 5 2"/>
        <path d="M-22-94h44M-70-8H70" stroke="#c57d2c" stroke-width="5"/>
      </g>
      <g id="valley-shop" text-anchor="middle" font-family="Noto Sans Devanagari, sans-serif" font-weight="bold" font-size="13" fill="#fff7e8">
        <rect x="-50" y="-17" width="100" height="22" rx="2" fill="#9f2a2e" stroke="#ffdda1" stroke-width="1"/>
        <text>चिया पसल</text>
      </g>
      <g id="valley-tank" fill="#303142">
        <rect x="-35" y="-75" width="70" height="75" rx="14"/>
        <path d="M-17-74v-7h34v7"/>
        <path d="M-34-59h68m-68 15h68m-68 15h68m-68 15h68" stroke="#515163" stroke-width="4"/>
      </g>`);
  }
  buildValley();
  buildLandmarks();

  function resize() {
    width = city.clientWidth;
    height = city.clientHeight;
    if (!width || !height) return;
    city.setAttribute('viewBox', `0 0 ${width} ${height}`);
    horizon = height * .43;
    focal = Math.min(height * 1.16, width * 1.08);
    sky.setAttribute('height', horizon + 1);
    asphalt.setAttribute('y', horizon);
    asphalt.setAttribute('height', height - horizon);
    car.style.width = focal * .329 + 'px';
    car.style.top = horizon + focal * .346 + 'px';
  }

  // Extend the terminal straights past each endpoint for the chase camera.
  function sample(s) {
    const point = position(s);
    return {x: point.x * unit, z: (point.z + Math.min(0, s) + Math.max(0, s - length)) * unit};
  }
  function roadPoint(s) {
    const a = sample(s - 40), b = sample(s), c = sample(s + 40);
    const theta = Math.atan2(c.x - a.x, c.z - a.z);
    return {x: (a.x + 2 * b.x + c.x) / 4, z: (a.z + 2 * b.z + c.z) / 4, theta};
  }

  function draw(metres, turn, goal) {
    if (!width || !height) return;
    cursor = 0;
    const reverse = turn > .5;
    const dir = reverse ? -1 : 1;
    const origin = roadPoint(metres);
    const ahead = roadPoint(metres + dir * 34);
    const steer = ahead.theta - origin.theta;
    const yaw = origin.theta + steer * .22;
    const sin = Math.sin(yaw) * dir, cos = Math.cos(yaw) * dir;
    const mid = width / 2;
    // Project the road in metres using a camera 8.6 m behind the player.
    function project(s, offset = 0) {
      const p = roadPoint(s);
      const dx = p.x - origin.x + Math.cos(p.theta) * offset * dir;
      const dz = p.z - origin.z - Math.sin(p.theta) * offset * dir;
      const depth = 8.6 + sin * dx + cos * dz;
      const scale = focal / Math.max(.5, depth);
      return {x: mid + (cos * dx - sin * dz) * scale, y: horizon + 2.43 * scale, depth, scale};
    }

    skyline.setAttribute('transform', `translate(${width * .5 - yaw * focal * .8} 0) scale(${horizon/100})`);
    const stripes = new Map();
    const stride = 10;
    const from = Math.floor(metres / stride) * stride;
    let far;
    for (let j = 80; j >= -4; j--) {
      const s = from + dir * j * stride;
      const near = project(s);
      if (far && near.depth > .4) {
        function strip(left, right, fill) {
          const points = [near.x + left * near.scale, near.y, far.x + left * far.scale, far.y,
            far.x + right * far.scale, far.y, near.x + right * near.scale, near.y];
          stripes.set(fill, (stripes.get(fill) || '') + 'M' + points.map(round).join(' ') + 'Z');
        }
        strip(-25, -5.6, '#c5957b');
        strip(9.2, 25, '#daad8a');
        const curb = s % 20 ? '#e8e0ce' : '#393542';
        strip(-5.75, -5.5, curb);
        strip(9.1, 9.35, curb);
        strip(1.68, 1.82, '#f5c45a');
        strip(-5.18,-5.09,'#efe8d5');
        strip(8.7,8.8,'#efe8d5');
        if (s % 40 === 0) {
          strip(-1.84,-1.71, '#f7e9cf');
          strip(5.34,5.47, '#f7e9cf');
        }
        if (s % 600 === 80) {
          for (let k=0;k<17;k++) strip(-5+k*.8,-4.6+k*.8,'#fff2d995');
        }
        strip(-.96, -.69, '#16193114');
        strip(.69, .96, '#16193114');
      }
      far = near;
    }

    for (const [fill, d] of stripes) paint('path', {fill, d});

    function landmark(name, p, size) {
      if (p.depth < 3 || p.x < -size || p.x > width+size) return;
      paint('use',{href:'#valley-'+name, transform:`translate(${round(p.x)} ${round(p.y)}) scale(${size/100})`});
    }

    function house(s, side, n) {
      const facade = side > 0 ? 12 : -8.5;
      const a = project(s - dir * 27, facade);
      const b = project(s + dir * 27, facade);
      if (b.depth < 3 || (a.x < 0 && b.x < 0 && side < 0) || (a.x > width && b.x > width && side > 0)) return;
      const floors = 2 + Math.floor(noise(n + 33) * 3);
      const high = floors * 2.85 + .45;
      const brick = n % 3 !== 0;
      const face = brick ? (n % 2 ? '#b35c43' : '#c47451') : (n % 2 ? '#f1c884' : '#8bc0b6');
      const edge = brick ? '#653735' : '#6c5756';
      const outer = {...a, x:a.x + side*a.scale*10};
      function wall(p, q, low, top, fill) {
        poly(fill, {x:p.x,y:p.y-low*p.scale},{x:q.x,y:q.y-low*q.scale},
          {x:q.x,y:q.y-top*q.scale},{x:p.x,y:p.y-top*p.scale});
      }
      // Project a series of openings along the street-facing wall.
      function along(t) {
        const scale = 1 / ((1-t)/a.scale + t/b.scale);
        return {x:a.x+(b.x-a.x)*t*scale/b.scale, y:horizon+2.43*scale, scale};
      }
      wall(a, outer, 0, high, brick ? '#884439' : '#ac8372');
      wall(a, b, 0, high, face);
      if (brick && a.depth < 70) {
        let mortar = '';
        for (let y=.3; y<high; y+=.28) {
          mortar += `M${round(a.x)} ${round(a.y-y*a.scale)}L${round(b.x)} ${round(b.y-y*b.scale)}`;
        }
        paint('path',{d:mortar,stroke:'#f3b28b55','stroke-width':.65,fill:'none'});
      }
      for (let floor=0; floor<floors; floor++) {
        const y = floor*2.85;
        const trim = floor ? edge : '#412f38';
        for (let j=0;j<3;j++) {
          const opening = (l,r,bottom,top,fill) => wall(along((j+l)/3),along((j+r)/3),y+bottom,y+top,fill);
          if (floor) {
            opening(.18,.82,.55,2.27,trim);
            opening(.24,.76,.73,2.08,noise(n+j+floor)>.67 ? '#ffce81' : '#363341');
            opening(.47,.53,.73,2.1,trim);
            opening(.12,.88,2.22,2.45,'#57312d');
            opening(.12,.88,.46,.62,'#613a30');
          } else {
            opening(.035,.96,0,2.36,j===1 ? '#566575' : '#392f36');
            if (j===1) for (let k=.2;k<2.35;k+=.19) opening(.04,.96,k,k+.038,'#9f9b96');
          }
        }
        wall(a,outer,y+.55,y+2.23,edge);
        for (let k=0;k<4;k++) {
          const x = a.x + a.scale * side * (.65+k*2.45);
          paint('rect',{x:Math.min(x,x+side*a.scale*1.45),y:a.y-(y+2.04)*a.scale,
            width:1.45*a.scale,height:1.35*a.scale,fill:k===1 && floor===1 ? '#f3af65' : '#383340'});
        }
        wall(a,b,y+2.72,y+2.85,'#f9cea0');
        wall(a,outer,y+2.72,y+2.85,'#704238');
      }
      // A shallow projecting balcony with painted iron rails.
      if (n % 2 && a.depth > 3) {
        const rail = t => {
          const p = along(t);
          p.x -= side * .62 * p.scale;
          return p;
        };
        const l = rail(.08), r = rail(.92);
        wall(l, r, 2.8, 3.05, '#ffcc94');
        wall(l, r, 3.05, 3.15, '#433437');
        wall(l, r, 3.8, 3.88, '#433437');
        let bars = '';
        for (let i=0; i<=16; i++) {
          const p = rail(.08 + .84*i/16);
          bars += `M${round(p.x)} ${round(p.y-3.1*p.scale)}v${round(-.7*p.scale)}`;
        }
        paint('path', {d:bars, fill:'none', stroke:'#4b3130', 'stroke-width':Math.max(.5,a.scale*.035)});
      }
      const awning = ['#0c7980','#b33231','#244882','#ab452b'][Math.abs(n)%4];
      wall(a,b,2.28,2.84,awning);
      wall(a,b,2.24,2.3,'#ffce89');
      wall(a,outer,2.1,2.87,awning);
      wall(a,b,high-.16,high,edge);
      wall(a,outer,high-.16,high,edge);
      if (a.depth > 4) {
        if (a.depth < 65 && n % 2 === 0) {
          landmark('shop', {x:a.x + side * 3.4*a.scale, y:a.y-2.34*a.scale, depth:a.depth}, 4.5*a.scale);
        }
        const roof = along(.55);
        landmark('tank',{x:roof.x + side * 1.8*roof.scale, y:roof.y-high*roof.scale, depth:b.depth},roof.scale*1.95);
        if (n%3===0) landmark('flag',{x:roof.x, y:roof.y-high*roof.scale,depth:b.depth},roof.scale*3.1);
      }
    }

    function poles(s, n) {
      const left = project(s,-6.45), right = project(s,8.45);
      if (left.depth < 4 || right.depth < 4) return;
      const cable = (a,b,h,sag) => `M${round(a.x)} ${round(a.y-h*a.scale)}Q${round((a.x+b.x)/2)} ${round((a.y+b.y-(h-sag)*(a.scale+b.scale))/2)} ${round(b.x)} ${round(b.y-h*b.scale)}`;
      for (const [p,offset] of [[left,-6.45],[right,8.45]]) {
        const top = p.y - 8*p.scale;
        line('#66554d',p.scale*.15,p.x,p.y,p.x,top);
        line('#38313b',p.scale*.12,p.x-p.scale*.6,top+p.scale*.4,p.x+p.scale*.6,top+p.scale*.4);
        const next = project(s+dir*120,offset);
        if (next.depth<4) continue;
        const wires = [7.6,7.32,6.5].map((h,i)=>cable(p,next,h,1.3+i*.25)).join('');
        paint('path',{d:wires,fill:'none',stroke:'#352c3acc','stroke-width':Math.min(1.8,.5+p.scale*.022)});
      }
      if (n%18!==0) return;
      paint('path',{d:cable(left,right,7.4,2.9),stroke:'#513746','stroke-width':1,fill:'none'});
      const colors=['#205cb2','#fffbe7','#cc3034','#239064','#ffbf20'];
      for (let i=0;i<25;i++) {
        const point = t => {
          const scale = left.scale*(1-t)+right.scale*t;
          return {x:left.x*(1-t)+right.x*t,y:left.y*(1-t)+right.y*t-scale*(7.4-5.8*t*(1-t)),scale};
        };
        const a=point((i+.08)/25), b=point((i+.9)/25);
        const flap = p => ({x:p.x+p.scale*.09,y:p.y+p.scale*(.6+noise(i)*.26)});
        poly(colors[i%5],a,b,flap(b),flap(a));
      }
    }

    for (let j=40; j>=-2; j--) {
      const s = Math.floor(metres / 20)*20+j*20*dir;
      const distance = (s-metres)*dir;
      alpha = Math.min(1, Math.max(0, (710-distance)/510));
      const n = s/20+504;
      for (const side of [-1,1]) {
        const p=project(s,side>0 ? 12.8 : -9.6);
        if ((n-3)%5===0) {
          const lot=(n-3)/5;
          if ((lot-101)%6===0 && side===-1) {
            const tree = project(s, -16);
            landmark('tree', tree, 5.6*tree.scale);
            landmark('pagoda',p,6.6*p.scale);
          }
          else if ((lot-102)%6===0 && side===1) landmark('stupa',p,5.8*p.scale);
          else if ((lot+side)%4!==0) house(s,side,lot+side);
          else landmark('tree',p,7*p.scale);
        }
        if (n%5===0 && (n-505)%30!==0 && (n-510)%30!==0) {
          const tree=project(s,side>0 ? 10.85 : -7.35);
          landmark('tree',tree,(4+noise(n)*2)*tree.scale);
        }
      }
      if ((n-5)%6===0) poles(s,n-5);
    }
    alpha = 1;
    // Oncoming traffic advances in the opposite lane with the trip clock.
    function traffic(p, n) {
      const size = p.scale;
      if (p.depth < 4 || p.x < -size || p.x > width + size) return;
      const paintColor = ['#ffd169', '#e67891', '#dbdeef', '#8593dc'][Math.abs(n) % 4];
      const x = p.x, y = p.y, u = size / 100;
      const carPart = (color, coords) => poly(color, ...coords.map(([a,b]) => ({x:x+a*u, y:y+b*u})));
      carPart('#1d1c33', [[-89,-48],[89,-48],[89,0],[-89,0]]);
      carPart(paintColor, [[-96,-18],[-95,-72],[-77,-89],[-56,-124],[56,-124],[77,-89],[95,-72],[96,-18]]);
      carPart('#383656', [[-69,-89],[-52,-117],[52,-117],[69,-89]]);
      carPart('#2d2743', [[-94,-56],[94,-56],[94,-37],[-94,-37]]);
      for (const side of [-1,1]) line('#fff4c9', 13*u, x+side*40*u, y-47*u, x+side*88*u, y-47*u);
    }

    const flow = Math.floor((metres * 1.48 - 65) / 355);
    for (let j = 3; j >= -1; j--) {
      const id = flow + dir * j;
      const s = id * 355 + 65 - metres * .48;
      const gap = (s - metres) * dir;
      if (gap < -30 || gap > 650) continue;
      alpha = Math.min(1, (650 - gap) / 400);
      traffic(project(s, id % 2 ? 3.65 : 7.1), id);
    }
    alpha = 1;
    const finish = (goal - metres) * dir;
    if (finish > 0 && finish < 420) {
      const p = project(goal);
      paint('rect', {x:p.x-1.5*p.scale, y:p.y-8*p.scale, width:3*p.scale, height:8*p.scale, fill:glow});
      paint('ellipse', {cx:p.x, cy:p.y, rx:1.5*p.scale, ry:.26*p.scale, fill:'#ff85bf'});
    }
    // Follow the bend with a small lateral shift and suspension travel.
    const shift = -steer * focal * .1;
    const bounce = Math.sin(metres * .21) * focal * .0025;
    car.style.transform = `translate(-50%, -95%) translate(${shift}px, ${bounce}px) rotate(${-steer*7}deg)`;
    paint('ellipse', {cx:mid+shift, cy:horizon+focal*.329, rx:focal*.19, ry:focal*.026, fill:'#151126a6'});
    shade.setAttribute('opacity', Math.sin(Math.PI * turn) ** 2);
    for (let i=cursor; i<layers.length; i++) layers[i].setAttribute('display','none');
  }
  return {resize, draw};
}
