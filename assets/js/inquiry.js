document.addEventListener("DOMContentLoaded",()=>{
 const form=document.getElementById("inquiry"),params=new URLSearchParams(location.search),service=document.getElementById("service");
 if(params.get("service")&&service)service.value=params.get("service");
 form.addEventListener("submit",event=>{
  event.preventDefault();if(!form.reportValidity())return;
  const value=id=>document.getElementById(id)?.value||"";
  const lang=localStorage.getItem("maziq_language")||"bn",recipient=value("contactNumber")||"8801343499977";
  const labels=lang==="bn"?{intro:"আসসালামু আলাইকুম, MAZIQ TAX-এর সেবা সম্পর্কে জানতে চাই।",name:"নাম",phone:"ফোন",profession:"পেশা",service:"সেবা",details:"প্রয়োজন",privacy:"আমি কোনো সংবেদনশীল ব্যক্তিগত বা কর-তথ্য দিইনি।"}:{intro:"Assalamu Alaikum, I would like to enquire about MAZIQ TAX services.",name:"Name",phone:"Phone",profession:"Profession",service:"Service",details:"Requirements",privacy:"I have not included sensitive personal or tax information."};
  const selected=service.options[service.selectedIndex]?.text||value("service");
  const message=[labels.intro,labels.name+": "+value("name"),labels.phone+": "+value("phone"),labels.profession+": "+value("profession"),labels.service+": "+selected,labels.details+": "+(value("details")||(lang==="bn"?"আলোচনার মাধ্যমে জানাব":"To be discussed")),labels.privacy].join("\n");
  window.open("https://wa.me/"+recipient+"?text="+encodeURIComponent(message),"_blank","noopener");
 });
});