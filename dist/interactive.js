const plots = document.querySelectorAll('.original-interactive');
function rgb(hex) { return [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)); }
function matchColor(element, color) {
  const expected = rgb(color);
  return ['stroke','fill'].some(attribute => {
    const value = element.getAttribute(attribute);
    if (!value || !/^#[0-9a-f]{6}$/i.test(value)) return false;
    return rgb(value).every((number,index) => Math.abs(number-expected[index]) <= 2);
  });
}
plots.forEach(plot => {
  const buttons = [...plot.querySelectorAll('button[data-color]')];
  const graphics = [...plot.querySelectorAll('.original-plot path,.original-plot polygon,.original-plot polyline,.original-plot use')];
  graphics.forEach(element => {
    const method = buttons.find(button => matchColor(element, button.dataset.color));
    if (method) { element.style.cursor = 'pointer'; element.addEventListener('click', () => method.click()); }
  });
  buttons.forEach(button => {
    button.addEventListener('click', () => {
      const selected = button.getAttribute('aria-pressed') === 'true' ? null : button.dataset.color;
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.color === selected)));
      graphics.forEach(element => {
        const isMethod = buttons.some(item => matchColor(element,item.dataset.color));
        element.classList.toggle('dimmed-method',Boolean(selected) && isMethod && !matchColor(element,selected));
      });
    });
  });
});

const attentionMap = document.querySelector('.attention-map');
const attentionInfo = document.querySelector('.attention-info');
const attentionSelection = document.querySelector('.attention-selection');
const attentionGroups = ['Base image', 'Left wrist', 'Language', 'Action'];
const attentionColumns = [0.0794, 0.2943, 0.5090, 0.7241];
const attentionRows = [
  {top:0.0564, height:0.3688, name:'Action Expert', layers:18},
  {top:0.4364, height:0.3688, name:'Gemma Expert', layers:18},
  {top:0.8166, height:0.0595, name:'Full FT', layers:1}
];
attentionMap.addEventListener('click', event => {
  const bounds = attentionMap.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width;
  const y = (event.clientY - bounds.top) / bounds.height;
  const width = 0.1883;
  const column = attentionColumns.findIndex(left => x >= left && x < left + width);
  const row = attentionRows.find(item => y >= item.top && y < item.top + item.height);
  if (column < 0 || !row) return;
  const measured = Math.min(17, Math.floor((x - attentionColumns[column]) / width * 18));
  const layer = row.layers === 1 ? null : 17 - Math.min(17, Math.floor((y - row.top) / row.height * 18));
  const top = row.top + (layer === null ? 0 : (17 - layer) * row.height / 18);
  const selectedHeight = row.height / row.layers;
  const rowLeft = attentionColumns[0];
  const rowRight = attentionColumns[3] + width;
  const dimTop = attentionMap.querySelector('.attention-dim-top');
  const dimBottom = attentionMap.querySelector('.attention-dim-bottom');
  Object.assign(dimTop.style, {display:'block', left:`${rowLeft * 100}%`, top:`${attentionRows[0].top * 100}%`, width:`${(rowRight - rowLeft) * 100}%`, height:`${(top - attentionRows[0].top) * 100}%`});
  Object.assign(dimBottom.style, {display:'block', left:`${rowLeft * 100}%`, top:`${(top + selectedHeight) * 100}%`, width:`${(rowRight - rowLeft) * 100}%`, height:`${(attentionRows[2].top + attentionRows[2].height - top - selectedHeight) * 100}%`});
  Object.assign(attentionSelection.style, {
    display:'block', left:`${rowLeft * 100}%`, top:`${top * 100}%`,
    width:`${(rowRight - rowLeft) * 100}%`, height:`${selectedHeight * 100}%`
  });
  attentionInfo.textContent = `${attentionGroups[column]} · ${layer === null ? 'Full FT' : `${row.name} updated layer ${layer}`} · measured layer ${measured}`;
});


const layerCurves = JSON.parse(document.getElementById('layer-curve-data').textContent);
const layerSvgNS = 'http://www.w3.org/2000/svg';
function layerElement(name, attributes) {
  const element = document.createElementNS(layerSvgNS, name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
}
function renderLayerChart(detail) {
  const task = detail.closest('.layer-task').dataset.task;
  const curves = layerCurves[task][detail.dataset.layer];
  const chart = detail.querySelector('.layer-chart');
  if (chart.dataset.ready) return;
  chart.dataset.ready = 'true';
  const legend = document.createElement('div');
  legend.className = 'layer-legend';
  const svg = layerElement('svg', {viewBox:'0 0 720 300', role:'img', 'aria-label':`Task ${task}, layer ${detail.dataset.layer} learning curves`});
  const maxX = Math.max(...curves.flatMap(curve => curve.x));
  const x = value => 58 + value / maxX * 635;
  const y = value => 245 - value / 100 * 215;
  const text = (left, top, label, attributes={}) => {
    const element = layerElement('text', {x:left, y:top, ...attributes});
    element.textContent = label;
    svg.appendChild(element);
  };
  for (let value=0; value<=100; value+=20) {
    svg.appendChild(layerElement('line',{x1:58,y1:y(value),x2:693,y2:y(value),class:'layer-grid'}));
    text(49,y(value)+4,value,{'text-anchor':'end',class:'layer-axis'});
  }
  const step=maxX<=60?10:maxX<=150?50:100;
  for (let value=0; value<=maxX; value+=step) text(x(value),263,value,{'text-anchor':'middle',class:'layer-axis'});
  text(375,292,'Environment steps (k)',{'text-anchor':'middle',class:'layer-axis'});
  text(14,137,'Success rate (%)',{'text-anchor':'middle',class:'layer-axis',transform:'rotate(-90 14 137)'});
  let selected = null;
  const elements = [];
  const buttons = [];
  function select(name) {
    selected = selected === name ? null : name;
    elements.forEach(item => item.element.classList.toggle('layer-muted', Boolean(selected) && item.name !== selected));
    buttons.forEach(item => item.button.setAttribute('aria-pressed',String(item.name === selected)));
  }
  curves.forEach(curve => {
    const group=layerElement('g',{'data-curve':curve.name});
    const upper=curve.x.map((value,i)=>`${x(value)},${y(curve.high[i])}`);
    const lower=curve.x.map((value,i)=>`${x(value)},${y(curve.low[i])}`).reverse();
    group.appendChild(layerElement('polygon',{points:[...upper,...lower].join(' '),fill:curve.color,opacity:'.10'}));
    group.appendChild(layerElement('polyline',{points:curve.x.map((value,i)=>`${x(value)},${y(curve.y[i])}`).join(' '),fill:'none',stroke:curve.color,'stroke-width':'2.2','stroke-dasharray':curve.dash?'7 5':'none','vector-effect':'non-scaling-stroke'}));
    group.addEventListener('click',()=>select(curve.name));
    svg.appendChild(group);elements.push({element:group,name:curve.name});
    const button=document.createElement('button');button.type='button';button.setAttribute('aria-pressed','false');
    const swatch=document.createElement('span');swatch.style.backgroundColor=curve.color;button.append(swatch,document.createTextNode(curve.name));
    button.addEventListener('click',()=>select(curve.name));legend.appendChild(button);buttons.push({button,name:curve.name});
  });
  chart.append(legend,svg);
}
const layerIndex = document.getElementById('layer-index');
const layerComparison = document.querySelector('.layer-comparison');
function showLayerComparison() {
  layerComparison.replaceChildren();
  ['2','28','29','60','79'].forEach(task => {
    const panel = document.createElement('article');
    panel.className = 'layer-task layer-comparison-panel';
    panel.dataset.task = task;
    const heading = document.createElement('h4');
    heading.textContent = `Task ${task}`;
    const detail = document.createElement('div');
    detail.className = 'layer-detail';
    detail.dataset.layer = layerIndex.value;
    const chart = document.createElement('div');
    chart.className = 'layer-chart';
    detail.appendChild(chart);
    panel.append(heading, detail);
    layerComparison.appendChild(panel);
    renderLayerChart(detail);
  });
}
layerIndex.addEventListener('change', showLayerComparison);
showLayerComparison();
