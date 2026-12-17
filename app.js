const $ = selector => document.querySelector(selector);
const dialog = $('dialog');
const icons = [
  ['#e5ecff','#2951ec','<path d="M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>'],
  ['#ffebe2','#db4b16','<path d="M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18"/>'],
  ['#e0f3ff','#0076bf','<path d="M5 3h14l-2 16-5 2-5-2zM8 7h8l-1 9-3 1-3-1M9 11h6"/>'],
  ['#f0e5ff','#7436d4','B'],['#fff2b9','#604600','JS']
];
topics.forEach(([name, slug, description], i) => {
  const [bg, color, icon] = icons[i];
  const art = i<3 ? '<svg width="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8">'+icon+'</svg>' : icon;
  const card = document.createElement('button');
  card.innerHTML = `<span class="icon" aria-hidden="true" style="background:${bg};color:${color}">${art}</span><strong>${name}</strong><p>${description}</p><b>Try example</b>`;
  card.onclick = () => openTopic(i);
  $('.cards').append(card);
  $('#downloads').insertAdjacentHTML('beforeend', `<a download href="reports/${slug}.docx">${name}<span>Download .docx</span></a>`);
});
$('#theme').onclick = e => {
  const dark = document.body.classList.toggle('dark');
  e.currentTarget.setAttribute('aria-pressed', dark);
  e.currentTarget.innerHTML = dark ? '☀' : '<svg viewBox="0 0 24 24" width="21" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/></svg>';
};
function highlight() {
  const current = window.scrollY+innerHeight>=document.documentElement.scrollHeight-2 ? '#reports' : $('#topics').getBoundingClientRect().top<120 ? '#topics':'#home';
  document.querySelectorAll('.links a').forEach(a=>a.classList.toggle('active',a.hash===current));
}
addEventListener('scroll',highlight);
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
const workshops=['HTML','CSS','JavaScript'];
const demos=[booking,signup,layout,framework,planner];
function openTopic(i){
  const [name,slug,,question,intro,h1,p1,h2,p2,test,code,ref,url]=topics[i];
  $('#title').textContent=name;
  $('article').innerHTML=`<h2>${question}</h2><p>${intro}</p><div class="demo"></div><h3>Try it yourself</h3><p>${test}</p><h3>${h1}</h3><p>${p1}</p><pre></pre><h3>${h2}</h3><p>${p2}</p><a href="${url}" target="_blank" rel="noopener">${ref}</a><a href="reports/${slug}.docx" download>Download Word report</a>`;
  $('pre').textContent=code;
  dialog.showModal();
  dialog.scrollTop=0;
  demos[i]($('.demo'));
}
// The optional local server opens the page with ?api=1.
const live=['127.0.0.1','localhost'].includes(location.hostname) && new URLSearchParams(location.search).get('api')==='1';
const seats=new Map();
function booking(box){
  box.innerHTML=`<strong>${live?'Live Python API · SQLite':'Browser simulation · In-memory storage'}</strong><form><label for="workshop">Choose a workshop (one seat each)</label><select id="workshop">${workshops.map(w=>'<option>'+w+'</option>').join('')}</select> <button>Reserve seat</button></form><output>Choose a session to see the request and response.</output>`;
  const result=box.querySelector('output');
  box.querySelector('form').onsubmit=async e=>{
    e.preventDefault();
    const topic=$('#workshop').value;
    const body=JSON.stringify({topic});
    const button=e.submitter;
    button.disabled=true;
    try{
      let status, message;
      if(live){
        const res=await fetch('/api/bookings',{method:'POST',headers:{'Content-Type':'application/json'},body});
        status=res.status;
        message=(await res.json()).message;
      }else if(seats.has(topic)){
        status=409; message='Conflict · Seat already taken';
      }else{
        seats.set(topic,seats.size+1);
        status=201; message='Created · Booking #'+seats.get(topic);
      }
      result.textContent='POST /api/bookings '+body+' → '+status+' '+message;
    }catch{result.textContent='No valid response. Check the local server before retrying.'}
    finally{button.disabled=false}
  };
}
function signup(box){
  box.innerHTML='<form><label for="email">HTML workshop · Email address</label><input id="email" name="email" type="email" required> <button>Preview sign-up</button><output></output></form>';
  const form=box.querySelector('form');
  form.oninput=()=>form.querySelector('output').textContent='';
  form.onsubmit=e=>{
    e.preventDefault();
    form.querySelector('output').textContent='Preview for '+new FormData(form).get('email')+'. No email sent.';
  };
}
function layout(box){
  box.innerHTML='<div class="controls"><label>Width (px)<input id="width" type="range" min="160" max="700" value="420"></label><label>Gap (px)<input id="gap" type="range" min="0" max="40" value="16"></label></div><output></output><div class="grid"><b>HTML</b><b>CSS</b><b>JavaScript</b></div>';
  const grid=$('.grid');
  function update(){
    grid.style.width=$('#width').value+'px';
    grid.style.setProperty('--gap',$('#gap').value+'px');
    box.querySelector('output').textContent=grid.clientWidth+' px wide · '+$('#gap').value+' px gap';
  }
  box.oninput=update;
  const observer=new ResizeObserver(update);
  observer.observe(grid);
  dialog.addEventListener('close',()=>observer.disconnect(),{once:true});
  update();
}
function framework(box){
  box.innerHTML='<strong>Preview width</strong><div><button>360 px</button><button>600 px</button><button>800 px</button></div><div class="viewport"><iframe src="schedule.html" width="360" title="Bootstrap timetable"></iframe></div>';
  box.querySelectorAll('button').forEach(button=>button.onclick=()=>box.querySelector('iframe').width=parseInt(button.textContent));
}
function planner(box){
  box.innerHTML='<form><strong>Plan your workshops</strong>'+workshops.map((w,i)=>{
    const n=[30,45,60][i];
    return `<label><input type="checkbox" data-minutes="${n}"> ${w} · ${n} min</label>`;
  }).join('')+'<output></output><button type="button">Clear plan</button></form>';
  const form=box.querySelector('form');
  function total(){
    const selected=Array.from(form.querySelectorAll(':checked'));
    const minutes=selected.reduce((sum, item) => sum + Number(item.dataset.minutes), 0);
    form.querySelector('output').textContent='Total time · '+minutes+' minutes';
  }
  form.onchange=total;
  form.querySelector('button').onclick=()=>{form.reset();total()};
  total();
}
