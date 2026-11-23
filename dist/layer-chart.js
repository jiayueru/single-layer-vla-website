(() => {
  const data = window.layerCurveData, container = document.querySelector('.layer-original');
  const select = document.getElementById('layer-index');
  if (!data || !container || !select) return;
  const methods = [['Gemma','Gemma Expert','#1f5fbf'],['Action Expert','Action Expert','#2e8b3e'],['Full FT','Full FT','#333333']];
  const tasks = [2,28,29,60,79], budgets = {2:50,28:140,29:200,60:110,79:120};
  const limits = {2:[58,102],28:[38,102],29:[38,102],60:[38,102],79:[35,102]};
  let selected = null;
  container.innerHTML = '<div class="curve-legend layer-method-legend" role="group" aria-label="Highlight a method"></div><div class="layer-exact-plot"></div>';
  const legend=container.querySelector('.layer-method-legend'), panel=container.querySelector('.layer-exact-plot');
  methods.forEach(([key,label,color]) => {const b=document.createElement('button');b.type='button';b.dataset.method=key;b.setAttribute('aria-pressed','false');b.innerHTML=`<i style="--line:${color}"></i>${label}`;b.addEventListener('click',()=>{selected=selected===key?null:key;update()});legend.append(b)});
  const ns='http://www.w3.org/2000/svg';
  function add(parent,tag,attrs,text){const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));if(text!==undefined)e.textContent=text;parent.append(e);return e;}
  function render(){panel.replaceChildren();const svg=add(panel,'svg',{viewBox:'0 0 1406.461 330',role:'img','aria-label':`Learning curves for layer ${select.value} across five tasks`});const layer=data[select.value];
    tasks.forEach((task,i)=>{const left=66+i*274, right=left+224.4, top=33.5, bottom=227.6;const [low,high]=limits[task];const x=v=>left+v/budgets[task]*(right-left),y=v=>bottom-(v-low)/(high-low)*(bottom-top);
      add(svg,'text',{x:(left+right)/2,y:24,'text-anchor':'middle',class:'layer-title'},`Task ${task}`);
      add(svg,'path',{d:`M${left} ${top}V${bottom}H${right}`,class:'layer-axes'});
      const yt=task===2?[60,80,100]:[50,75,100];yt.forEach(v=>{add(svg,'path',{d:`M${left-5} ${y(v)}H${left}`,class:'layer-axes'});add(svg,'text',{x:left-9,y:y(v)+5,'text-anchor':'end',class:'layer-tick'},v)});
      const xt=task===2?[0,20,40]:task===29?[0,100,200]:[0,50,100];xt.filter(v=>v<=budgets[task]).forEach(v=>{add(svg,'path',{d:`M${x(v)} ${bottom}v5`,class:'layer-axes'});add(svg,'text',{x:x(v),y:bottom+22,'text-anchor':'middle',class:'layer-tick'},v)});
      methods.forEach(([key,label,color])=>{const points=layer[task][key];if(!points.length)return;const group=add(svg,'g',{'data-layer-method':key,class:'layer-series',role:'button',tabindex:'0','aria-label':`Highlight ${label}`});let hi=points.map(p=>`${x(p[0])},${y(p[3])}`),lo=points.slice().reverse().map(p=>`${x(p[0])},${y(p[2])}`);add(group,'polygon',{points:hi.concat(lo).join(' '),fill:color,opacity:'.13'});const coords=points.map(p=>`${x(p[0])},${y(p[1])}`).join(' ');add(group,'polyline',{points:coords,fill:'none',stroke:color,'stroke-width':'1.35','stroke-dasharray':key==='Full FT'?'5 3':'none'});add(group,'polyline',{points:coords,fill:'none',stroke:'transparent','stroke-width':'12','pointer-events':'stroke'});const toggle=()=>{selected=selected===key?null:key;update()};group.addEventListener('click',toggle);group.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}})});
    });add(svg,'text',{x:18,y:130,transform:'rotate(-90 18 130)','text-anchor':'middle',class:'layer-axis-label'},'Success rate (%)');add(svg,'text',{x:703,y:293,'text-anchor':'middle',class:'layer-axis-label'},'Environment steps (k)');update();
  }
  function update(){legend.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.method===selected)));panel.querySelectorAll('[data-layer-method]').forEach(g=>g.classList.toggle('layer-dim',selected!==null&&g.dataset.layerMethod!==selected));}
  select.addEventListener('change',render);render();
})();
