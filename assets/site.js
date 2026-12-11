  // Fade sections in as they scroll into view
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  // Close mobile menu after tapping a link
  document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => document.getElementById('nav').classList.remove('open')));
// Current page highlight
(function(){
  var here=(location.pathname.split('/').pop()||'index.html');
  document.querySelectorAll('.nav-links a').forEach(function(a){
    if(a.getAttribute('href')===here){a.setAttribute('aria-current','page');}
  });
})();
// News filter
document.querySelectorAll('.filters button,.nw-filters button').forEach(function(b){
  b.addEventListener('click',function(){
    document.querySelectorAll('.filters button,.nw-filters button').forEach(function(x){x.classList.remove('on')});
    b.classList.add('on');
    var f=b.dataset.f;
    document.querySelectorAll('.card[data-cat],.nw-item[data-cat]').forEach(function(c){c.hidden=(f!=='all'&&c.dataset.cat!==f);});
  });
});
// Contact form: opens the visitor's email app with the message filled in (swap for a real form service later)
var cf=document.getElementById('contact-form');
if(cf){cf.addEventListener('submit',function(e){
  e.preventDefault();
  var d=new FormData(cf);
  var body='Name: '+d.get('name')+'\nOrganization: '+d.get('org')+'\nInterest: '+d.get('topic')+'\n\n'+d.get('msg');
  location.href='mailto:contact@example.com?subject='+encodeURIComponent('Bamboo Silica inquiry: '+d.get('topic'))+'&body='+encodeURIComponent(body);
});}

var td=document.getElementById('today');if(td){td.textContent=new Date().toLocaleDateString('en-PH',{month:'long',year:'numeric'});}
