'use strict';
const $ = sel => document.querySelector(sel);
const cards = [...document.querySelectorAll('.card')];
const theme=$('#theme');
theme.setAttribute('aria-pressed',String(document.documentElement.classList.contains('night')));
theme.onclick=()=>{
  const dark=document.documentElement.classList.toggle('night');
  theme.setAttribute('aria-pressed',String(dark));
  try{localStorage.setItem('theme',dark?'dark':'light')}catch{}
};
const menu = $('#menu');
function toggleMenu(open){
  $('#nav').classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click',event=>{
  if(!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){
    toggleMenu(false);
    menu.focus();
  }
});

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function reveal(el){
  if(!reduced.matches) el.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:310,easing:'ease-out'});
}
const filters = document.querySelectorAll('.filters button');
filters.forEach(btn=>btn.onclick=()=>{
  filters.forEach(other=>other.setAttribute('aria-pressed',String(btn===other)));
  const label = btn.textContent;
  $('.more').hidden = label!=='All';
  cards.forEach(card=>{
    card.hidden = label!=='All' && !card.dataset.group.split(' ').includes(label);
    if(!card.hidden) reveal(card);
  });
  $('#work sup').textContent = String(cards.filter(card=>!card.hidden).length).padStart(2,'0');
});

// Reuse the card artwork, titles and canonical fragments in the gallery.
const slides = [$('.card.drone'), ...cards.filter(item=>!item.matches('.drone'))];
let index = 0;
const illustration = $('#illustration');
const caption = $('#caption');
function changeSlide(step){
  index = (index+step+slides.length)%slides.length;
  const card = slides[index];
  const title = card.querySelector('h3 a');
  caption.href = illustration.href = title.hash;
  caption.querySelector('span').textContent = 'Fig. 0'+(index+1);
  caption.childNodes[1].textContent = ' '+title.textContent.trim()+' ';
  illustration.setAttribute('aria-label','View '+title.textContent.trim());
  const img = card.querySelector('img').cloneNode();
  img.loading = 'eager';
  img.alt = title.textContent.trim()+' illustration';
  illustration.replaceChildren(img);
  reveal(img);
}
$('#prev').onclick = ()=>changeSlide(-1);
$('#next').onclick = ()=>changeSlide(1);
let swipe;
illustration.addEventListener('touchstart',e=>swipe=e.touches[0],{passive:true});
illustration.addEventListener('touchend',e=>{
  if(!swipe) return;
  const dx=e.changedTouches[0].clientX-swipe.clientX;
  const dy=e.changedTouches[0].clientY-swipe.clientY;
  if(Math.abs(dx)>55 && Math.abs(dy)<40) changeSlide(dx>0?-1:1);
  swipe=null;
});

// Seconds per arrival, from the Signal Lab benchmark table.
const policies = [
  ['Fixed',[103.75,34.54,156.19,113.72]],
  ['Greedy',[41.09,34.56,38.33,49.37]],
  ['Hill climbing',[47.70,33.95,37.17,69.65]],
  ['Lagged greedy',[78.32,34.62,105.40,90.39]]
];
function updateChart(){
  const period=$('#period').selectedIndex;
  const bars=policies.map(([label,values])=>{
    const row=document.createElement('div');
    row.innerHTML='<span>'+label+'</span><strong>'+values[period].toFixed(2)+' s</strong><i></i>';
    row.lastChild.style.width=(values[period]/160*100)+'%';
    return row;
  });
  $('#bars').replaceChildren(...bars);
}

const dialog = $('dialog');
const detail = $('#detail');
function showProject(){
  const template = document.getElementById(location.hash.slice(1));
  if(!(template instanceof HTMLTemplateElement)){
    dialog.close();
    return;
  }
  detail.replaceChildren(template.content.cloneNode(true));
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
  if($('#period')){
    $('#period').onchange=updateChart;
    updateChart();
  }
  reveal(detail);
}
document.addEventListener('click',event=>{
  const a=event.target.closest('a[href^="#project-"]');
  if(!a || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.pushState({project:true},'',a.hash);
  showProject();
});
function dismiss(){
  if(history.state?.project) history.back();
  else {
    history.replaceState(null,'',location.pathname+location.search);
    dialog.close();
  }
}
$('#close').onclick=dismiss;
dialog.oncancel=e=>{e.preventDefault();dismiss()};
dialog.onclick=e=>{if(e.target===dialog) dismiss()};
window.addEventListener('hashchange',showProject);
showProject();

async function copyText(text,output){
  const original = output.innerHTML;
  try{
    await navigator.clipboard.writeText(text);
    output.textContent='Copied!';
    setTimeout(()=>output.innerHTML=original,1600);
  } catch {
    window.prompt('Copy this text',text);
  }
}
$('#copy').onclick=()=>copyText($('.email a').textContent,$('.email small'));
$('#share').onclick=()=>copyText(location.href,$('#share'));
