document.addEventListener("DOMContentLoaded",async()=>{
 const root=document.getElementById("faqList"),search=document.getElementById("faqSearch");let items=[];
 try{const response=await fetch("../data/faq.json");if(!response.ok)throw new Error("FAQ load failed");items=await response.json();}
 catch(error){root.textContent="Unable to load FAQ.";return;}
 function render(lang=localStorage.getItem("maziq_language")||"bn"){
  const q=search.value.toLocaleLowerCase();
  root.innerHTML=items.filter(x=>(x.q+x.a+x.bnq+x.bna).toLocaleLowerCase().includes(q)).map(x=>'<div class="faq-item"><button class="faq-q" type="button">'+(lang==="bn"?x.bnq:x.q)+'<span aria-hidden="true">＋</span></button><div class="faq-a">'+(lang==="bn"?x.bna:x.a)+'</div></div>').join("")||'<p class="muted">'+(lang==="bn"?"কোনো মিল পাওয়া যায়নি।":"No matching questions found.")+'</p>';
  root.querySelectorAll(".faq-q").forEach(button=>button.addEventListener("click",()=>{const item=button.parentElement;item.classList.toggle("open");button.querySelector("span").textContent=item.classList.contains("open")?"−":"＋";button.setAttribute("aria-expanded",String(item.classList.contains("open")));}));
 }
 search.addEventListener("input",()=>render());render();document.addEventListener("maziq:languagechange",e=>render(e.detail.lang));
});