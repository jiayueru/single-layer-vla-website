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

const pipelineDescriptions = {
  vla:'The pretrained VLA proposes action chunks and learns from replayed actions through flow matching. One selected transformer block is updated.',
  edit:'The edit policy produces residual corrections to VLA action proposals.',
  critic:'The critic estimates candidate action values, helping the system select an action for execution.',
  environment:'The selected action is executed, producing the observations and reward used for online learning.',
  replay:'The replay buffer stores collected experience for VLA, edit policy, and critic updates.'
};
const pipelineButtons = [...document.querySelectorAll('[data-stage]')];
const pipelineDetail = document.querySelector('.pipeline-detail');
function showPipelineStage(stage) {
  pipelineDetail.textContent = pipelineDescriptions[stage];
  pipelineButtons.forEach(button => {
    const selected = button.dataset.stage === stage;
    button.classList.toggle('pipeline-selected', selected);
    if (button.hasAttribute('aria-pressed')) button.setAttribute('aria-pressed', String(selected));
  });
}
pipelineButtons.forEach(button => button.addEventListener('click', () => showPipelineStage(button.dataset.stage)));
