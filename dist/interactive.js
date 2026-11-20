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
  Object.assign(attentionSelection.style, {
    display:'block', left:`${(attentionColumns[column] + measured * width / 18) * 100}%`,
    top:`${top * 100}%`, width:`${width / 18 * 100}%`, height:`${row.height / row.layers * 100}%`
  });
  attentionInfo.textContent = `${attentionGroups[column]} · ${layer === null ? 'Full FT' : `${row.name} updated layer ${layer}`} · measured layer ${measured}`;
});
