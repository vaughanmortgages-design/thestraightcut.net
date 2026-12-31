/* Public banner inventory. No customer emails, invoices, or credentials here.
   Add an approved, paid campaign only after confirming available dates.
   start/end use ISO UTC dates YYYY-MM-DD; end is EXCLUSIVE.
   Example (not active):
   {slot:"compact", advertiser:"Example", image:"/assets/ads/example.webp",
    alt:"Example business", url:"https://example.com/", start:"2027-01-01", end:"2027-01-31"}
   Only one campaign per slot may be active at a time. */
(function(){
"use strict";
const campaigns = [];
const slots = new Set(["compact","content","premium"]);
function day(value){
  if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return NaN;
  const t=Date.parse(value+"T00:00:00Z");
  return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===value?t:NaN;
}
function eligible(c,now){
  if(!c||!slots.has(c.slot)||typeof c.advertiser!=="string"||!c.advertiser.trim()||typeof c.alt!=="string"||!c.alt.trim()||typeof c.image!=="string"||!/^\/assets\/ads\/[a-zA-Z0-9_-]+\.(png|jpe?g|webp|gif)$/i.test(c.image))return false;
  try { const u=new URL(c.url);if(u.protocol!=="https:"||u.username||u.password)return false; } catch {return false;}
  const from=day(c.start),until=day(c.end);
  return Number.isFinite(from)&&Number.isFinite(until)&&from<until&&now>=from&&now<until;
}
const regions=[...document.querySelectorAll("[data-es-ad-slot]")].map(el=>({el,key:el.dataset.esAdSlot,initial:[...el.childNodes].map(node=>node.cloneNode(true)),initialHidden:el.hidden,current:null}));
function refresh(){
  const now=Date.now();
  for(const r of regions){
    const valid=campaigns.filter(c=>c.slot===r.key&&eligible(c,now));
    const c=valid.length===1?valid[0]:null;
    if(c===r.current)continue;
    r.current=c;
    r.el.replaceChildren();
    if(!c){
      r.el.append(...r.initial.map(node=>node.cloneNode(true)));
      r.el.hidden=r.initialHidden;continue;
    }
    const label=document.createElement("span");label.className="es-ad-label";label.textContent="Advertisement · "+c.advertiser;
    const link=document.createElement("a");link.href=c.url;link.rel="sponsored nofollow noopener noreferrer";link.target="_blank";link.className="es-ad-paid-link";
    const img=document.createElement("img");img.src=c.image;img.alt=c.alt;img.loading="lazy";img.decoding="async";
    link.append(img);r.el.append(label,link);r.el.hidden=false;
  }
}
refresh();if(regions.length)window.setInterval(refresh,60000);
})();