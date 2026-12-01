document.addEventListener("DOMContentLoaded",async()=>{
 const root=document.getElementById("articleGrid"),search=document.getElementById("articleSearch");let items=[];
 try{const response=await fetch("../data/articles.json");if(!response.ok)throw new Error("Article index unavailable");items=await response.json();}
 catch(error){root.textContent="Unable to load articles.";return;}
 function render(lang=localStorage.getItem("maziq_language")||"bn"){
  const q=search.value.toLocaleLowerCase(),filtered=items.filter(x=>x.status==="published"&&(x.bn.title+x.bn.excerpt+x.en.title+x.en.excerpt+x.category).toLocaleLowerCase().includes(q));
  root.innerHTML=filtered.map(x=>{const item=x[lang];return '<article class="article-card"><span class="article-meta">'+x.category+' · '+x.date+'</span><h3>'+item.title+'</h3><p>'+item.excerpt+'</p><a class="text-link" href="../'+item.file+'">'+(lang==="bn"?"লেখাটি পড়ুন ↗":"Read article ↗")+'</a></article>';}).join("")||'<p class="muted">'+(lang==="bn"?"কোনো লেখা পাওয়া যায়নি।":"No articles found.")+'</p>';
 }
 search.addEventListener("input",()=>render());render();document.addEventListener("maziq:languagechange",e=>render(e.detail.lang));
});