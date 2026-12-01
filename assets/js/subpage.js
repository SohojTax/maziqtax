(() => {
 const key="maziq_language",getLang=()=>localStorage.getItem(key)||"bn";
 function apply(lang){localStorage.setItem(key,lang);document.documentElement.lang=lang;
  document.querySelectorAll("[data-lang-bn][data-lang-en]").forEach(el=>el.textContent=el.getAttribute(lang==="bn"?"data-lang-bn":"data-lang-en"));
  document.querySelectorAll("[data-lang-html-bn][data-lang-html-en]").forEach(el=>el.innerHTML=el.getAttribute(lang==="bn"?"data-lang-html-bn":"data-lang-html-en"));
  const toggle=document.getElementById("languageToggle");if(toggle)toggle.textContent=lang==="bn"?"EN":"বাংলা";
  document.dispatchEvent(new CustomEvent("maziq:languagechange",{detail:{lang}}));
 }
 document.addEventListener("DOMContentLoaded",()=>{document.getElementById("languageToggle")?.addEventListener("click",()=>apply(getLang()==="bn"?"en":"bn"));apply(getLang());});
 window.MAZIQ_applySubpageLanguage=apply;
})();