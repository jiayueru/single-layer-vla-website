(()=>{
 const root=document.querySelector('.policy-interactive'); if(!root)return;
 const buttons=[...root.querySelectorAll('button[data-policy-mode]')];
 const curves=[...root.querySelectorAll('[data-policy-curve]')];
 let selected=null;
 function select(mode){selected=selected===mode?null:mode;for(const node of curves)node.classList.toggle('policy-muted',!!selected&&node.dataset.policyCurve!==selected);for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.policyMode===selected))}
 for(const button of buttons)button.addEventListener('click',()=>select(button.dataset.policyMode));
 for(const node of curves){node.style.cursor='pointer';node.addEventListener('click',()=>select(node.dataset.policyCurve))}
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected)select(selected)});
})();
