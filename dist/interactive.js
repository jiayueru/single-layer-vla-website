// Present each real-robot task in its own aligned panel while retaining the original vector artwork.
const robotPlot = document.querySelector('.original-interactive[data-plot="robot"]');
if (robotPlot) {
  const source = robotPlot.querySelector('.original-plot svg');
  const original = robotPlot.querySelector('.original-plot');
  const headings = robotPlot.querySelector('.robot-task-headings');
  if (source && original && headings) {
    const grid = document.createElement('div');
    grid.className = 'robot-task-plot-grid';
    ['Scissors manipulation','Screw insertion','Box opening'].forEach((name, i) => {
      const card = document.createElement('div'); card.className = 'robot-task-plot';
      const title = document.createElement('h4'); title.textContent = name;
      const body = document.createElement('div'); body.className = 'original-plot';
      const svg = source.cloneNode(true); svg.setAttribute('viewBox', `${i * 172.1713} 0 172.1713 198.75`);
      svg.setAttribute('width', '172.1713'); svg.setAttribute('height', '198.75');
      body.append(svg); card.append(title, body); grid.append(card);
    });
    headings.replaceWith(grid); original.remove();
  }
}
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
    if (method) {
      element.style.cursor = 'pointer';
      element.addEventListener('click', () => method.click());
      if (plot.dataset.plot === 'robot' && element.tagName.toLowerCase() === 'path' && element.getAttribute('stroke')) {
        const hit = element.cloneNode(false);
        hit.removeAttribute('id');
        hit.setAttribute('stroke', 'transparent');
        hit.setAttribute('stroke-width', '8');
        hit.setAttribute('fill', 'none');
        hit.style.pointerEvents = 'stroke';
        hit.style.cursor = 'pointer';
        hit.addEventListener('click', () => method.click());
        element.parentNode.appendChild(hit);
      }
    }
  });
  buttons.forEach(button => {
    button.addEventListener('click', () => {
      const selected = button.getAttribute('aria-pressed') === 'true' ? null : button.dataset.color;
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.color === selected)));
      graphics.forEach(element => {
        const isMethod = buttons.some(item => matchColor(element,item.dataset.color));
        element.classList.toggle('dimmed-method',Boolean(selected) && isMethod && !matchColor(element,selected));
        element.classList.toggle('selected-method', Boolean(selected) && matchColor(element,selected));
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


const robotFinal = document.querySelector('.robot-final-chart');
if (robotFinal) {
  const buttons = [...robotFinal.querySelectorAll('[data-robot-method]')];
  const bars = [...robotFinal.querySelectorAll('[data-robot-bar]')];
  buttons.forEach(button => button.addEventListener('click', () => {
    const selected = button.getAttribute('aria-pressed') === 'true' ? null : button.dataset.robotMethod;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.robotMethod === selected)));
    bars.forEach(bar => {
      bar.classList.toggle('robot-bar-dim', selected !== null && bar.dataset.robotBar !== selected);
      bar.classList.toggle('robot-bar-selected', selected !== null && bar.dataset.robotBar === selected);
    });
  }));
  bars.forEach(bar => {
    const button = buttons.find(item => item.dataset.robotMethod === bar.dataset.robotBar);
    if (!button) return;
    bar.setAttribute('tabindex', '0');
    bar.setAttribute('role', 'button');
    const title = bar.querySelector('title');
    bar.setAttribute('aria-label', title?.textContent || button.textContent.trim());
    if (title) title.remove();
    bar.addEventListener('click', () => button.click());
    bar.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); button.click(); }
    });
  });
}
