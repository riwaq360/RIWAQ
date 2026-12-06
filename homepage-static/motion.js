"use strict";
const q=(selector)=>document.querySelector(selector);
const root=document.documentElement;
root.classList.add("js");
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const small=matchMedia("(max-width: 760px)");
if("IntersectionObserver" in window){
 const observer=new IntersectionObserver((items)=>{for(const item of items)if(item.isIntersecting){item.target.classList.add("in-view");observer.unobserve(item.target);}}, {threshold:0,rootMargin:"0px 0px -6% 0px"});
 document.querySelectorAll(".reveal").forEach(el=>observer.observe(el));
}else document.querySelectorAll(".reveal").forEach(el=>el.classList.add("in-view"));
const viewer=q(".viewer"), figure=q(".hero-figure"), steps=[...document.querySelectorAll("[data-step]")], story=q("[data-story]");
const switches=[...document.querySelectorAll("[data-goto]")], chapters=[...document.querySelectorAll(".scene-chapters li")];
const stages=[
 ["Visite guidée","Faites visiter en direct","Montrez les espaces utiles au prospect."],
 ["Questions du prospect","Montrez le détail demandé","Un accès, une configuration ou un angle de vue."],
 ["Suite du dossier","Décidez de la prochaine étape","Un devis ou une visite sur place si le projet s’y prête."]
];
let stage=0, pending=false;
const setStage=(i)=>{
 if(i===stage)return;
 stage=i;viewer.dataset.stage=i;viewer.style.setProperty("--stage-progress",String((i+1)/3));
 q("#stage-label").textContent=stages[i][0];q("#stage-title").textContent=stages[i][1];q("#stage-caption").textContent=stages[i][2];
 steps.forEach((el,j)=>el.classList.toggle("is-current",j===i));
 switches.forEach((el,j)=>el.setAttribute("aria-pressed",String(j===i)));
 chapters.forEach((el,j)=>el.classList.toggle("is-active",j===i));
 const info=q(".scene-info");info.classList.remove("swap");if(!reduced.matches){void info.offsetWidth;info.classList.add("swap");}
};
const clamp=(n)=>Math.max(0,Math.min(1,n));
const render=()=>{
 const y=window.scrollY,h=window.innerHeight;
 root.style.setProperty("--page",String(clamp(y/Math.max(1,document.documentElement.scrollHeight-h))));
 if(!reduced.matches){
  const t=clamp(y/h);
  figure.style.setProperty("--hero-zoom",String(1+t*(small.matches?.04:.12)));
  figure.style.setProperty("--hero-drift",(-t*(small.matches?3:13))+"px");
 }else{
  figure.style.removeProperty("--hero-zoom");figure.style.removeProperty("--hero-drift");
 }
 if(!small.matches&&!reduced.matches){
  const r=story.getBoundingClientRect(), trigger=h*.56;
  if(r.bottom>-1&&r.top<h){
   let n=0;
   for(let i=1;i<steps.length;i++)if(steps[i].getBoundingClientRect().top<trigger)n=i;
   setStage(n);
   viewer.style.setProperty("--story-scrub",String(clamp((trigger-r.top)/Math.max(1,r.height-h*.35))));
   const block=steps[n].getBoundingClientRect();
   viewer.style.setProperty("--scene-drift",((clamp((trigger-block.top)/block.height)-.5)*18)+"px");
  }
 }else{
  viewer.style.removeProperty("--story-scrub");viewer.style.removeProperty("--scene-drift");
 }
};
const schedule=()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;render();});};
addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule,{passive:true});reduced.addEventListener?.("change",schedule);
switches.forEach((el,i)=>el.addEventListener("click",()=>setStage(i)));
render();
