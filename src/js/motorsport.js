// Original vector illustrations in local coordinates, shared by the hero and picker.
function paint(ctx) {
  return (path, fill, stroke, width = 1) => {
    const shape = new Path2D(path);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(shape);
    }
    if (stroke) {
      ctx.lineWidth = width;
      ctx.strokeStyle = stroke;
      ctx.stroke(shape);
    }
  };
}

function circle(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.fill();
}

export function apex(ctx, width, height, dark, preview, time = 0) {
  const mobile = width <= 768 && !preview;
  const size = preview ? width * .92 : Math.min(width * (mobile ? .92 : .48), height * (mobile ? .45 : .81));
  const path = paint(ctx);
  const red = '#f53722';
  const line = dark ? '#ffffff30' : '#10141e2b';
  ctx.translate(width * (preview || mobile ? .5 : .735), height * (preview ? .5 : mobile ? .74 : .53));
  ctx.scale(size / 560, size / 560);
  ctx.rotate(.53);

  if (!preview) {
    const fade = ctx.createLinearGradient(0, -475, 0, 475);
    fade.addColorStop(0, 'transparent');
    fade.addColorStop(.4, line);
    fade.addColorStop(.65, line);
    fade.addColorStop(1, 'transparent');
    for (const x of [-167,-129,0,129,167]) path('M'+x+' -475v950', null, fade);
    for (let y = -330; y <= 330; y += 10) {
      path('M167 '+y+'h'+(y % 50 ? 5 : 14), null, fade, 1.4);
    }
    path('M-167 -225h40M-167 -225v-40M-167 235h40M-167 235v40M128 -225h39M128 235h39', null, line, 2);
    path('M-139 -176h278M-139 180h278', null, line);
    for (const y of [-88,-67,-46]) path('M-186 '+y+'h36v12h-36Z', red);
  }

  // Two passes through the same geometry keep the drafting view in register.
  const cut = 42 * Math.sin(time * .58);
  const pencil = dark ? '#e4e5ed' : '#282934';
  ctx.save();
  ctx.beginPath();
  ctx.rect(-300,-330,300+cut,660);
  ctx.clip();
  car(ctx, size, true);
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.rect(cut,-330,300-cut,660);
  ctx.clip();
  for (let x=-60; x<=160; x+=20) path('M'+x+' -280v560',null,pencil+'18');
  for (let y=-280; y<=280; y+=20) path('M-60 '+y+'h220',null,pencil+'18');
  car(ctx, size, false, pencil);
  ctx.restore();
  path('M'+cut+' -288v576',null,red,preview ? 8 : 1.6);
  for (const y of [-288,288]) circle(ctx,cut,y,3,red);
}

function car(ctx, size, detailed, pencil) {
  const draw = paint(ctx);
  const path = pencil ? (d,fill) => draw(d,null,pencil,Math.max(280 / size, fill ? 1.25 : .8)) : draw;
  const ink = '#15171e';
  const white = '#fffaf0';
  let red = '#f53722';
  if (detailed) {
    red = ctx.createLinearGradient(-84,0,84,0);
    for (const [offset,color] of [[0,'#ac150a'],[.16,'#f42310'],[.38,'#ff5942'],
      [.5,'#ff301b'],[.68,'#ce190d'],[.9,'#f43417'],[1,'#91140d']]) red.addColorStop(offset,color);
  }
  // Floor, wing elements and suspension.
  ctx.shadowColor = pencil ? 'transparent' : '#0005';
  ctx.shadowBlur = size * .035;
  ctx.shadowOffsetY = size * .022;
  path('M-17 -245H17L23 -83L88 -57L91 111L48 142L44 220H-44L-48 142L-91 111L-88 -57L-23 -83Z', ink);
  ctx.shadowColor = 'transparent';
  path('M-112 -260Q0 -287 112 -260L108 -212Q0 -236 -108 -212Z', ink, '#454753');
  path('M-90 216H90V264H-90Z', ink, '#474a51');
  for (const side of [-1,1]) {
    ctx.save();
    ctx.scale(side,1);
    for (const y of [-249,-238,-227]) path('M14 '+y+'l91 11', null, '#696c75', 2);
    path('M17 -272L110 -260L110 -244L77 -253L20 -256Z',red);
    path('M82 -248L105 -240V-232L82 -238Z',white);
    path('M109 -264h5v54h-5ZM86 212h6v55h-6Z',red);
    path('M18 -206L87 -164L19 -129M19 -175L86 -170M46 134L90 174L35 204M44 171L82 182',null,ink,7);
    path('M18 -206L87 -164L19 -129M46 134L90 174L35 204',null,'#60616a',1.5);
    for (const y of [-169,175]) {
      const w = y < 0 ? 53 : 63;
      const rubber = ctx.createLinearGradient(64,0,64+w,0);
      for (const [stop,color] of [[0,'#06070b'],[.12,'#26272d'],[.58,'#38393e'],[.94,'#17171c'],[1,'#06070b']]) rubber.addColorStop(stop,color);
      ctx.fillStyle = rubber;
      ctx.beginPath();
      ctx.roundRect(64,y-39,w,78,9);
      if (pencil) {
        ctx.strokeStyle = pencil;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        for (let k=0;k<7;k++) path('M69 '+(y-29+k*10)+'h'+(w-10),null,pencil);
      } else {
        ctx.fill();
      }
      path('M66 '+(y-30)+'v60M'+(62+w)+' '+(y-30)+'v60',null,detailed ? '#ffc343' : '#e64932',2);
      path('M79 '+(y-38)+'v76M85 '+(y-38)+'v76',null,'#13141944');
    }
    path('M17 -115L44 -69L83 -55L62 65L27 134L18 188L0 202V-125Z',red);
    path('M28 -60L73 -48L43 -28L34 68L22 113Z','#a71716');
    path('M37 -44L67 -46L54 -15L39 -18Z',ink);
    path('M74 -37L53 64L27 133L41 69Z',white);
    path('M37 -78L60 -84L68 -80L65 -74L41 -72Z',ink);
    path('M45 -81L64 -84L68 -78L45 -76Z',red);
    for (let i=0;i<6;i++) path('M49 '+(i*6)+'l12 -6', null,'#6b0d11',2);
    if (detailed) {
      path('M87 -253L17 -263M21 -119L47 -68L80 -55',null,'#ffc4a7',1.5);
      path('M80 -49L61 62L34 117L68 66Z','#820e0b');
      path('M85 -47L66 64L37 124',null,'#ff6739',1.6);
      path('M31 147L44 113L46 137L26 196H19Z','#34363f');
      path('M10 205L13 168L30 205Z','#51525c');
      for (let j=0;j<5;j++) path('M'+(47+j*6)+' 212v-12',null,'#767781',2);
      path('M113 -256v33M89 218v43',null,white,2);
    }
    ctx.restore();
  }
  path('M-10 -273H10L16 -135L29 -84L23 55L0 198L-23 55L-29 -84L-16 -135Z',red);
  path('M-7 -263H7L9 -152H-9Z',white);
  path('M-4 -146H4L2 -101H-2Z',ink);
  path('M0 -92C33 -87 34 -9 17 13H-17C-34 -9 -33 -87 0 -92',ink,'#97151b',3);
  circle(ctx,0,-24,16,pencil || white);
  path('M-15 -29Q0 -39 15 -29L13 -21Q0 -29 -13 -21Z','#204553');
  path('M-26 -15Q-32 -75 0 -73Q32 -75 26 -15M0 -89V-72',null,'#4a4b52',6);
  path('M-14 14H14L0 146Z','#b91918');
  path('M0 20V145',null,'#ff8365',3);
  path('M-81 224H81V250H-81Z',red);
  ctx.fillStyle = pencil || white;
  ctx.font = 'italic 900 21px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('M C',0,245);
  path('M-76 256H76',null,'#777882',2);
  if (detailed) {
    // A sky-blue helmet stripe and the driver's monogram echo the portfolio.
    path('M-12 -17Q0 -23 12 -17L9 -12Q0 -16 -9 -12Z','#72c4f4');
    path('M-25 -42Q-21 -69 -2 -70',null,'#bfc2c9',2);
    path('M-9 -245L-10 -145L-23 -83M-18 43L-2 163',null,'#ffb197',1.6);
    path('M12 -245L16 -133L27 -87M19 44L3 162',null,'#9f0e06',2);
    path('M-14 12Q0 6 14 12L9 26H-9Z',ink,'#ff947a',1.2);
    path('M-9 30H9L5 66H-5Z',white);
    ctx.save();
    ctx.translate(0,-206);
    ctx.rotate(-Math.PI/2);
    ctx.fillStyle = ink;
    ctx.font = 'italic 900 14px Arial, sans-serif';
    ctx.fillText('MC',0,5);
    ctx.restore();
    for (const side of [-1,1]) {
      for (let j=0;j<3;j++) {
        const x = side*(34+j*11);
        path('M'+x+' 229l-6 15',null,white,3);
      }
    }
  }
}
