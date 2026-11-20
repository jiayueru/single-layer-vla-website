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
