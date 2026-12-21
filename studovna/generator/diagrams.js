'use strict';

// All lengths come from the same measurements as the question, never its key.
export function drawDiagram(data, box = document.getElementById('diagram')) {
  box.hidden = !data?.length;
  box.replaceChildren();
  if (box.hidden) return;
  const [kind, a, b, c, d] = data;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox','0 0 456 230');
  svg.setAttribute('aria-hidden','true');
  const ink = '#242424', focus = '#7a4125', fill = '#e9e9e9', light = '#fff';
  function shape(tag, attrs, content) {
    const node = document.createElementNS(svg.namespaceURI,tag);
    for (const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
    if (content !== undefined) node.textContent = content;
    svg.append(node);
    return node;
  }
  function line(x1,y1,x2,y2,stroke=ink,dash='none') {
    shape('line',{x1,y1,x2,y2,stroke,'stroke-width':2,'stroke-dasharray':dash});
  }
  function path(d, color=fill, stroke=ink) {
    shape('path',{d,fill:color,stroke,'stroke-width':2,'stroke-linejoin':'round'});
  }
  function label(x,y,text,color=ink,anchor='middle') {
    shape('text',{x,y,fill:color,'text-anchor':anchor,'dominant-baseline':'central',
      'font-size':16,'font-weight':600, stroke:light,'stroke-width':4,'paint-order':'stroke'},text);
  }
  function rect(x,y,width,height,color,stroke=ink) {
    shape('rect',{x,y,width,height,fill:color,stroke,'stroke-width':2});
  }
  function circle(cx,cy,r,color,stroke=ink) {
    shape('circle',{cx,cy,r,fill:color,stroke,'stroke-width':2});
  }
  function fit(w,h) {
    const k=Math.min(284/w,151/h);
    return {k, x:222-w*k/2, y:112-h*k/2, w:w*k, h:h*k};
  }
  let caption='';
  if (kind==='diameter' || kind==='radius') {
    path('M76 184 A152 152 0 0 1 380 184 Z');
    line(kind==='diameter'?76:228,184,380,184,focus);
    circle(228,184,3,ink);
    label(228,162,'S');
    label(kind==='diameter'?228:304,205, kind==='diameter'?a+' m':a+' cm',focus);
    caption = kind==='diameter' ? 'Půlkruh s vyznačeným průměrem' : 'Půlkruh s vyznačeným poloměrem';
  } else if (kind==='ring') {
    const inner = 94*a/b;
    circle(218,115,94,fill);
    circle(218,115,inner,light);
    circle(218,115,3,ink);
    line(218,115,312,115);
    line(218,115,218-inner,115,focus);
    label(218,134,'S');
    label(204,93,a+' cm',focus,'end');
    label(240,93,b+' cm',ink,'start');
    caption = 'Mezikruží a poloměry obou kružnic';
  } else if (kind==='garden' || kind==='cutout') {
    const {x,y,w,h,k} = fit(a,b);
    const u=c*k, v=d*k, unit=kind==='garden'?' m':' cm';
    label(x+w/2,y+h+20,a+unit);
    label(x-10,y+h/2,b+unit,ink,'end');
    if (kind==='garden') {
      rect(x,y,w,h,'#fae3c9');
      rect(x+u,y+v,w-2*u,h-2*v,fill);
      line(x,y+h/2,x+u,y+h/2,focus);
      line(x+w/2,y,x+w/2,y+v,focus);
      label(x+w/2,y-18,d+unit,focus);
      // Mark the same width on the right, with a callout beyond the frame.
      line(x+w-u,y+h/2,x+w,y+h/2,focus);
      label(x+w+10,y+h/2,c+unit,focus,'start');
      caption='Vnější rozměry a šířka pásů podél okrajů';
    } else {
      path(`M${x} ${y} h${w-u} v${v} h${u} v${h-v} h${-w} Z`);
      line(x+w-u,y,x+w,y,focus,'5 4');
      line(x+w,y,x+w,y+v,focus,'5 4');
      label(x+w-u/2,y-18,c+unit,focus);
      label(x+w+10,y+v/2,d+unit,focus,'start');
      caption='Přerušovaná čára vyznačuje původní roh';
    }
  } else if (kind==='yard' || kind==='triangle' || kind==='ladder') {
    const ladder=kind==='ladder', yard=kind==='yard';
    const width=ladder?a:b, height=ladder?Math.sqrt(b*b-a*a):a;
    const {x,y,w,h} = fit(width,height);
    if (yard) rect(x,y,w,h,fill);
    else path(`M${x} ${y} v${h} h${w} Z`);
    path(`M${x} ${y+h-12} h12 v12`,'none');
    line(x,y,x+w,y+h,focus, yard?'7 4':'none');
    const unit=ladder?' dm':yard?' m':' cm';
    label(x+w/2,y+h+21,width+unit);
    if (ladder) label(x+w/2+20,y+h/2,b+unit,focus,'start');
    else label(x-10,y+h/2,height+unit,ink,'end');
    caption=ladder?'Žebřík, stěna a vodorovná zem':yard?'Cesta mezi protilehlými rohy nádvoří':'Pravoúhlý trojúhelník s vyznačenými odvěsnami';
  } else {
    box.hidden=true;
    return;
  }
  const note=document.createElement('figcaption');
  note.textContent=caption;
  box.append(svg,note);
}
