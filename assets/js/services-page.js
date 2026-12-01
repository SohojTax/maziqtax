document.addEventListener("DOMContentLoaded",async()=>{
 const root=document.getElementById("services");let list=[];
 try{const response=await fetch("../data/services.json");if(!response.ok)throw new Error("HTTP "+response.status);list=await response.json();}
 catch(error){root.textContent="Service list unavailable. Please contact MAZIQ TAX.";return;}
 function render(lang=localStorage.getItem("maziq_language")||"bn"){
  root.innerHTML=list.map((x,i)=>'<article class="service-card"><span class="num">0'+(i+1)+'</span><div class="ico" aria-hidden="true">'+x.icon+'</div><h3>'+x[lang].title+'</h3><p>'+x[lang].description+'</p><a href="inquiry.html?service='+encodeURIComponent(x.slug)+'">'+(lang==="bn"?"এই সেবা সম্পর্কে জানুন ↗":"Enquire about this service ↗")+'</a></article>').join("");
 }
 render();document.addEventListener("maziq:languagechange",e=>render(e.detail.lang));
});