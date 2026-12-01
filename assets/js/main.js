(() => {
const langKey="maziq_language";let lang=localStorage.getItem(langKey)||"bn";
function applyLanguage(next){lang=next;localStorage.setItem(langKey,lang);document.documentElement.lang=lang;
document.querySelectorAll("[data-i18n]").forEach(el=>{const v=MAZIQ_I18N[lang]?.[el.dataset.i18n];if(v!==undefined)el.textContent=v});
document.querySelectorAll("[data-i18n-html]").forEach(el=>{const v=MAZIQ_I18N[lang]?.[el.dataset.i18nHtml];if(v!==undefined)el.innerHTML=v});
const toggle=document.getElementById("languageToggle");if(toggle)toggle.textContent=lang==="bn"?"EN":"বাংলা";
document.querySelectorAll("[data-lang-bn][data-lang-en]").forEach(el=>el.textContent=el.dataset[lang==="bn"?"langBn":"langEn"]);
}
window.MAZIQ_setLanguage=applyLanguage;document.addEventListener("DOMContentLoaded",()=>{
applyLanguage(lang);document.getElementById("languageToggle")?.addEventListener("click",()=>applyLanguage(lang==="bn"?"en":"bn"));
const menu=document.getElementById("mobileMenu"),nav=document.getElementById("nav");menu?.addEventListener("click",()=>nav.classList.toggle("open"));nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));
const year=document.getElementById("year");if(year)year.textContent=new Date().getFullYear();
const grid=document.getElementById("serviceGrid");if(grid)fetch("data/services.json").then(r=>r.json()).then(items=>{grid.innerHTML=items.slice(0,4).map((x,i)=>`<article class="service-card"><span class="num">0${i+1}</span><div class="ico">${x.icon}</div><h3>${x[lang].title}</h3><p>${x[lang].description}</p><a href="pages/inquiry.html?service=${encodeURIComponent(x.slug)}">${lang==="bn"?"আলোচনা করুন ↗":"Discuss your needs ↗"}</a></article>`).join("")}).catch(()=>{grid.innerHTML="<p>Service information is temporarily unavailable.</p>"});
});
})();