// Lethe uses a 600-unit square, centered at the origin.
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
