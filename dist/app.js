const stacks = {
  gemma: {title:'Gemma backbone', description:'One Transformer block in the multimodal backbone is trained; the Action Expert and the remaining base VLA parameters stay frozen.', params:'110.10M'},
  action: {title:'Action Expert', description:'One Transformer block in the Action Expert is trained; Gemma and the remaining base VLA parameters stay frozen.', params:'23.60M'}
};
document.querySelectorAll('.study-tab').forEach(button => button.addEventListener('click', () => {
  const data = stacks[button.dataset.stack];
  document.querySelectorAll('.study-tab').forEach(tab => { const active=tab===button; tab.classList.toggle('active',active); tab.setAttribute('aria-pressed',String(active)); });
  document.querySelector('#stack-title').textContent=data.title;
  document.querySelector('#stack-description').textContent=data.description;
  document.querySelector('#stack-params').textContent=data.params;
}));
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelectorAll('video[autoplay]').forEach(video => {video.autoplay=false;video.pause();});
