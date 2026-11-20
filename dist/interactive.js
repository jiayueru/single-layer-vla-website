const chart = document.querySelector('.curve-chart');
const buttons = [...document.querySelectorAll('.curve-legend button')];
let selected = null;
function selectMethod(method) {
  selected = selected === method ? null : method;
  chart.querySelectorAll('[id^="curve-"]').forEach(curve => {
    const active = !selected || curve.id.startsWith(`curve-${selected}-`);
    curve.classList.toggle('muted-curve', !active);
    curve.classList.toggle('active-curve', Boolean(selected) && active);
  });
  buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.method === selected)));
}
buttons.forEach(button => button.addEventListener('click', () => selectMethod(button.dataset.method)));
chart.querySelectorAll('[id^="curve-"]').forEach(curve => {
  curve.addEventListener('click', () => selectMethod(curve.id.split('-')[1]));
});

const plotData = JSON.parse(document.getElementById('plot-data').textContent);
const ns = 'http://www.w3.org/2000/svg';
function svgElement(tag, attributes = {}) {
  const element = document.createElementNS(ns, tag);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
}
function addText(svg, x, y, text, extra = {}) {
  const element = svgElement('text', {x, y, ...extra});
  element.textContent = text;
  svg.appendChild(element);
}
function drawPanel(panel) {
  const card = document.createElement('article');
  card.className = 'curve-card';
  const title = document.createElement('h3');
  title.textContent = panel.title;
  card.appendChild(title);
  const svg = svgElement('svg', {viewBox:'0 0 400 245', role:'img', 'aria-label':`${panel.title}, ${panel.y} by ${panel.x}`});
  const values = panel.lines.flatMap(line => [...line.low, ...line.high]);
  const minValue = Math.max(0, Math.floor((Math.min(...values)-4)/10)*10);
  const maxValue = Math.min(100, Math.ceil((Math.max(...values)+2)/10)*10);
  const maxX = Math.max(...panel.lines.flatMap(line => line.x));
  const x = v => 49 + v / maxX * 333;
  const y = v => 192 - (v-minValue)/(maxValue-minValue || 1)*170;
  svg.appendChild(svgElement('path',{d:'M 49 22 V 192 H 382',fill:'none',stroke:'#aebbb1','stroke-width':'1'}));
  for (let i=0; i<=4; i++) {
    const value = minValue+(maxValue-minValue)*i/4;
    addText(svg, 43, y(value)+4, Math.round(value), {'text-anchor':'end', class:'chart-tick'});
    const xv=maxX*i/4;
    addText(svg, x(xv), 209, Math.round(xv), {'text-anchor':'middle',class:'chart-tick'});
  }
  addText(svg, 215, 237, panel.x, {'text-anchor':'middle',class:'chart-axis'});
  addText(svg, 13, 107, panel.y, {'text-anchor':'middle',transform:'rotate(-90 13 107)',class:'chart-axis'});
  panel.lines.forEach(line => {
    const group = svgElement('g',{'data-line-method':line.name,tabindex:'0',role:'button','aria-label':line.name});
    const upper=line.x.map((v,i)=>`${x(v)},${y(line.high[i])}`);
    const lower=line.x.map((v,i)=>`${x(v)},${y(line.low[i])}`).reverse();
    group.appendChild(svgElement('polygon',{points:[...upper,...lower].join(' '),fill:line.color,opacity:'.11'}));
    group.appendChild(svgElement('polyline',{points:line.x.map((v,i)=>`${x(v)},${y(line.y[i])}`).join(' '),fill:'none',stroke:line.color,'stroke-width':'2','stroke-dasharray':line.dash?'5 4':'none','vector-effect':'non-scaling-stroke'}));
    group.addEventListener('click',()=>highlight(card.closest('.interactive-group'),line.name));
    group.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();highlight(card.closest('.interactive-group'),line.name);}});
    svg.appendChild(group);
  });
  card.appendChild(svg);
  return card;
}
function highlight(group, method) {
  const selected=group.dataset.selected===method?'':method;
  group.dataset.selected=selected;
  group.querySelectorAll('[data-line-method]').forEach(line=>line.classList.toggle('muted-curve',Boolean(selected)&&line.dataset.lineMethod!==selected));
  group.querySelectorAll('.curve-legend button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.method===selected)));
}
document.querySelectorAll('.interactive-group').forEach(group=>{
  const panels=plotData[group.dataset.group];
  const methods=new Map();
  panels.forEach(panel=>panel.lines.forEach(line=>methods.set(line.name,line)));
  const legend=group.querySelector('.curve-legend');
  methods.forEach((line,name)=>{
    const button=document.createElement('button');button.type='button';button.dataset.method=name;button.setAttribute('aria-pressed','false');
    const swatch=document.createElement('i');swatch.style.setProperty('--line',line.color);if(line.dash)swatch.className='dashed';button.append(swatch,document.createTextNode(name));button.addEventListener('click',()=>highlight(group,name));legend.appendChild(button);
  });
  panels.forEach(panel=>group.querySelector('.chart-grid').appendChild(drawPanel(panel)));
});
