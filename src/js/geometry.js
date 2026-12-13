// Geometry previews use a 600-unit square, centered at the origin.
const tau = 2 * Math.PI;

function radial(n, r, start = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = start + i * tau / n;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
}

function pen(ctx, size, preview) {
  ctx.translate(size / 2, size / 2);
  ctx.scale(size / 600, size / 600);
  ctx.lineJoin = 'round';
  const stroke = (color, width) => {
    ctx.lineWidth = width * (preview ? 5 : 1);
    ctx.strokeStyle = color;
    ctx.stroke();
  };
  function circle(x, y, r, color, width = 1, fill = false) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    if (fill) {
      ctx.fillStyle = color;
      ctx.fill();
    } else stroke(color, width);
  }
  function line(points, color, width = 1) {
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    stroke(color, width);
  }
  function glow(x, y, r, color) {
    const gradient = ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);
    gradient.addColorStop(1,color.slice(0,7)+'00');
    circle(x,y,r,gradient,0,true);
  }
  return { circle, line, glow };
}

// Repeatable noise keeps the printed details stationary between frames.
function randomSource(seed) {
  return () => (seed = seed * 16807 % 2147483647) / 2147483647;
}

function polygon(line, points, color, width) {
  line([...points, points[0]], color, width);
}

// Displace narrow slices of the drawing, without flashing the whole page.
function fracture(ctx, bands) {
  const canvas = ctx.canvas;
  const unit = canvas.width / 600;
  ctx.save();
  ctx.resetTransform();
  for (const [y, h, dx] of bands) {
    const top = Math.round((300+y)*unit);
    const height = Math.max(1, Math.round(h*unit));
    ctx.save();
    ctx.beginPath();
    ctx.rect(0,top,canvas.width,height);
    ctx.clip();
    ctx.globalCompositeOperation = 'copy';
    ctx.drawImage(canvas, 0,top,canvas.width,height, Math.round(dx*unit),top,canvas.width,height);
    ctx.restore();
  }
  ctx.restore();
}

export function cipher(ctx, size, height, dark, preview, time) {
  const {circle,line,glow} = pen(ctx,size,preview);
  const paper = dark ? '#101010' : '#ecebe5';
  const ink = dark ? '#f0efe6' : '#1d1d1c';
  const red = dark ? '#ff3d32' : '#d42012';
  const random = randomSource(129);
  const phase = time % 7;
  const shift = Math.sin(Math.PI * Math.max(0,phase-6.35)/.65);
  if (!preview) {
    for (const x of [-243,-122,0,122,243]) {
      line([[x,-276],[x,276]],ink+'23');
      line([[-277,x],[277,x]],ink+'23');
    }
    for (const x of [-243,243]) for (const y of [-243,243]) {
      line([[x-9,y],[x+9,y]],ink);
      line([[x,y-9],[x,y+9]],ink);
    }
    ctx.font = '12px Consolas, monospace';
    ctx.fillStyle = ink;
    ctx.fillText('FIG. 01   /   MC',-241,-260);
    ctx.fillText('13:78',199,268);
    ctx.fillStyle = red;
    ctx.fillText('X  0.000',178,-259);
    for (let i=0; i<38; i++) ctx.fillRect(-243+i*2.9,257,random()*2.4,12);
    for (let i=0; i<290; i++) {
      ctx.fillStyle = i%7 ? ink+'55' : red;
      ctx.fillRect(random()*540-270,random()*480-240,random()*3+.5,1.2);
    }
  }
  ctx.save();
  ctx.rotate(.018*time);
  const inner = radial(6,96,-tau/4);
  const outer = radial(6,192,-tau/4);
  const nodes = [[0,0],...inner,...outer];
  for (const [i,p] of nodes.entries()) {
    for (const q of nodes.slice(i+1)) line([p,q],ink+'69',.95);
    circle(...p,48,ink+'ca',1.3);
    if (!preview) circle(...p,44,ink+'4f',.8);
  }
  polygon(line,outer,ink,1.8);
  for (const j of [0,1]) polygon(line,[outer[j],outer[j+2],outer[j+4]],j?ink:red,2.2);
  for (const p of outer) {
    circle(...p,10,paper,0,true);
    circle(...p,5,red,0,true);
  }
  ctx.restore();
  circle(0,0,47,paper,0,true);
  glow(0,0,62,red+'7a');
  circle(0,0,32,red,0,true);
  circle(0,0,17,paper,0,true);
  circle(0,0,5,red,0,true);
  if (preview) return;
  ctx.fillStyle = red;
  for (const [x,y,w,h] of [[-264,-66,72,4],[-210,-60,122,1],[151,46,133,3],[174,54,61,8],[-181,149,71,2]]) {
    ctx.fillRect(x,y,w,h);
  }
  fracture(ctx,[[-134,4,10],[-65,9,-16-shift*25],[42,3,35],[49,13,11+shift*26],[151,5,-13]]);
  if (shift>0) fracture(ctx,[[-178,14,shift*40],[-10,24,-shift*25],[108,6,shift*55]]);
}

const random = randomSource(905);
const dust = Array.from({length:1800},()=>[random()*tau,random(),random(),random()]);

export function entropy(ctx, size, height, dark, preview, time) {
  const {circle,line,glow} = pen(ctx,size,preview);
  const violet = dark ? '#ac76ff' : '#6622d4';
  const aqua = dark ? '#5df5fa' : '#007d91';
  const pink = dark ? '#ff56c4' : '#be1470';
  const ink = dark ? '#edeaff' : '#38225a';
  glow(0,0,295,violet+'48');
  glow(103,-74,170,aqua+'21');
  const turn = time*.075;
  // Fold a ring into six lobes, peeling one side into a stream of points.
  function wave(a,b) {
    const r = 175+37*Math.cos(6*a+turn)+41*Math.sin(b+3*a-turn);
    return [r*Math.cos(a),r*Math.sin(a)];
  }
  ctx.save();
  if (dark) ctx.globalCompositeOperation = 'lighter';
  for (let i=0;i<(preview?8:46);i++) {
    const color = i%3===0 ? aqua : i%3===1 ? pink : violet;
    const curve = [];
    for (let j=0;j<=168;j++) {
      const a = j*tau/168;
      const p = wave(a,i*.12);
      if (a>4.9 && a<5.7 && i%4) {
        if (curve.length) line(curve,color+'62',.8);
        curve.length = 0;
        continue;
      }
      curve.push(p);
    }
    line(curve,color+(preview?'b0':'67'),.85);
  }
  if (!preview) {
    for (const [a,b,c,d] of dust) {
      const theta = a + time*.036;
      const [x,y] = wave(theta,b*tau);
      const scatter = Math.pow(c,3)*(50+90*Math.max(0,Math.cos(theta+.7)));
      const s = .7+d*d*2;
      ctx.fillStyle = b>.7 ? aqua+'b0' : b>.3 ? violet+'cd' : pink+'ad';
      ctx.fillRect(x+(d-.3)*scatter,y+(b-.6)*scatter,s,s*.72);
    }
  }
  ctx.restore();
  ctx.save();
  ctx.rotate(-turn*.63);
  for (const offset of [-1,1]) {
    ctx.save();
    ctx.translate(offset*2,0);
    const color = offset<0 ? pink : aqua;
    for (let i=0;i<2;i++) polygon(line,radial(3,175,tau/4+i*Math.PI),color+'b0',1.5);
    ctx.restore();
  }
  for (let i=0;i<2;i++) polygon(line,radial(3,175,tau/4+i*Math.PI),ink,1);
  polygon(line,radial(6,100),ink+'cb',1);
  circle(0,0,86,ink+'be');
  ctx.restore();
  glow(0,0,75,violet+'cc');
  glow(0,0,29,aqua);
  circle(0,0,6,ink,0,true);
  if (!preview) {
    const displacement = 12+7*Math.sin(time*1.6);
    fracture(ctx,[[-151,2,13],[-96,5,-displacement],[53,8,displacement],[62,3,-23],[145,2,-13]]);
  }
}

export function relic(ctx, size, height, dark, preview, time) {
  const {circle,line,glow} = pen(ctx,size,preview);
  const ink = dark ? '#e5c18b' : '#492d1d';
  const faded = dark ? '#ba8652' : '#966432';
  const rust = dark ? '#f9834e' : '#a13517';
  const random = randomSource(43);
  const thin = ink+'91';
  glow(0,0,284,faded+'33');
  if (!preview) {
    ctx.save();
    ctx.rotate(-.14);
    for (let i=0; i<12; i++) {
      ctx.rotate(tau/12);
      line([[0,62],[0,240+random()*55]],thin,.75);
    }
    ctx.restore();
    for (const [x,y,r] of [[-108,-18,145],[96,54,154],[18,-110,144]]) {
      circle(x,y,r,faded+'9c',.85);
    }
    ctx.save();
    ctx.rotate(-.26);
    ctx.font = 'italic 16px "Segoe Script", Georgia, serif';
    ctx.fillStyle = ink;
    ctx.fillText('r = a (1 + cos θ)',-198,-242);
    ctx.fillText('φ = (1 + √5) / 2',32,259);
    ctx.fillStyle = rust;
    ctx.fillText('Fig. III',-260,142);
    ctx.restore();
  }
  for (const r of [106,155,201,207,226,230]) circle(0,0,r,r===207?ink:thin,r===207?2:1);
  if (!preview) {
    for (let i=0;i<180;i++) {
      ctx.rotate(tau/180);
      const len = i%15===0 ? 25 : i%5===0 ? 19 : 6 + random()*5;
      line([[0,209],[0,209+len]],i%15===0?rust:thin, i%5===0?1.5:.75);
    }
  }
  ctx.save();
  ctx.rotate(.19+time*.014);
  for (let i=0;i<3;i++) {
    const triangle = radial(3,201,i*tau/9);
    polygon(line,triangle,i===1?rust:ink,1.35);
    for (const p of triangle) circle(...p,4,rust,0,true);
  }
  // A sequence of lunar phases around the inner dial.
  radial(8,155).forEach(([x,y],i)=>{
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(i*tau/8);
    circle(0,0,15,ink,1.3);
    ctx.beginPath();
    ctx.arc(0,0,14,-Math.PI/2,Math.PI/2);
    const phase = Math.cos(i*tau/8);
    ctx.ellipse(0,0,14*Math.abs(phase),14,0,Math.PI/2,-Math.PI/2,phase<0);
    ctx.fillStyle=ink;
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();
  for (let i=0;i<104;i++) {
    ctx.rotate(tau/104);
    line([[0,55],[0,i%4===0?103:65+random()*27]],ink,1.1);
  }
  circle(0,0,53,rust,0,true);
  circle(-7,-3,45,dark?'#231b16':'#38231e',0,true);
  circle(0,0,59,ink,1.3);
  if (!preview) {
    ctx.fillStyle = dark?'#1713168c':'#eeddb866';
    for (let i=0;i<900;i++) ctx.fillRect(random()*490-245,random()*480-240,random()*5,random()*2);
    const cut = Math.max(0,Math.sin(time*1.2)-.9)*170;
    fracture(ctx,[[-119,4,7+cut],[92,2,-13],[98,6,-6-cut]]);
    ctx.fillStyle = rust;
    ctx.fillRect(-244,-118,78,2);
    ctx.fillRect(145,101,102,1);
  }
}

export const marble = new Image();

export function lethe(ctx, size, height, dark, preview, time) {
  const { circle, line, glow } = pen(ctx,size,preview);
  const ink = dark ? '#ececec' : '#191919';
  const ground = dark ? '#101010' : '#ededed';
  const rnd = randomSource(324);
  const phase = time % 8;
  const slip = phase > 7.48 ? Math.sin((phase-7.48)*Math.PI/.52) : 0;
  if (preview) ctx.scale(1.14,1.14);
  glow(0,-15,290,ink+'20');

  // Interlocking diagram behind the stone.
  ctx.save();
  ctx.translate(0,-14);
  for (const r of [199,221,226,261]) circle(0,0,r,ink+'80',1);
  for (const p of radial(6,111,Math.PI/6)) circle(...p,111,ink+'72',1);
  if (!preview) {
    ctx.save();
    ctx.rotate(time*.019);
    for (let i=0;i<144;i++) {
      ctx.rotate(tau/144);
      const major = i%12===0;
      line([[0,230],[0,major ? 256 : 232+rnd()*8]],ink+(major?'de':'85'),major?1.4:.8);
      if (major) circle(0,261,3.5,ink,0,true);
    }
    ctx.restore();
    for (const x of [-249,249]) for (const y of [-215,215]) {
      line([[x-7,y],[x+7,y]],ink+'ba');
      line([[x,y-7],[x,y+7]],ink+'ba');
    }
    for (let i=0;i<270;i++) {
      const a = rnd()*tau;
      const r = 190 + 94*rnd();
      ctx.fillStyle = ink+(i%4 ? '85':'de');
      ctx.fillRect(r*Math.cos(a),r*Math.sin(a),rnd()*2+1,1.2);
    }
  }
  ctx.restore();

  // Three stone fragments separated by negative space at the brow and neck.
  if (marble.naturalWidth) {
    const h = 441, w = h*marble.naturalWidth/marble.naturalHeight;
    const piece = (top,bottom,dx,dy) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-260,top+dy,520,bottom-top);
      ctx.clip();
      ctx.drawImage(marble,dx+12-w/2,dy-231,w,h);
      ctx.restore();
    };
    piece(-240,-64,0,-6);
    piece(-64,-24,-24-15*slip,0);
    piece(-24,137,2,6);
    piece(137,220,14,10);
  }
  ctx.save();
  ctx.globalCompositeOperation = 'difference';
  const wire = '#ffffffcc';
  polygon(line,[[0,253],[-244,-135],[244,-135]],wire,1.35);
  line([[-268,-46],[262,-46]],'#ffffff93',.9);
  line([[0,-291],[0,266]],'#ffffff4f',.9);
  for (const [x,y] of [[0,253],[-244,-135],[244,-135]]) circle(x,y,4,wire,0,true);
  circle(0,-46,17,wire,1);
  ctx.restore();
  if (preview) return;

  // Fine horizontal registration marks and breaks in the print.
  ctx.fillStyle = ink;
  ctx.fillRect(-236,-63,80,2);
  ctx.fillRect(138,-27,59,3);
  ctx.fillStyle = ground;
  ctx.fillRect(56,-66,138,3);
  for (let i=0;i<36;i++) {
    const x = i%2 ? 91+rnd()*76 : -208+rnd()*90;
    ctx.fillStyle = (i%3?ink:ground)+'9c';
    ctx.fillRect(x,-70+rnd()*52,rnd()*58,rnd()*1.8);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = ink;
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Λ   Η   Θ   Η',0,284);
  fracture(ctx,[[-154,3,-11],[-60,4,-14-24*slip],[-36,3,19+13*slip],[84,2,12],[151,5,-8]]);
  if (slip>0) fracture(ctx,[[11,6,slip*22],[-112,3,-slip*27]]);
}
