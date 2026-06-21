// ===== قائمة الجوال =====
function toggleMenu(){
  document.getElementById('mainMenu').classList.toggle('open');
}
document.addEventListener('click',function(e){
  var menu=document.getElementById('mainMenu');
  var burger=document.getElementById('burger');
  if(menu&&menu.classList.contains('open')&&!menu.contains(e.target)&&e.target!==burger&&!burger.contains(e.target)){
    menu.classList.remove('open');
  }
});

// ===== تمييز الصفحة الحالية في القائمة =====
(function(){
  var path=location.pathname.split('/').pop()||'index.html';
  document.querySelectorAll('.menu a').forEach(function(a){
    var href=a.getAttribute('href');
    if(href===path||(path===''&&href==='index.html')){a.classList.add('active');}
  });
})();

// ===== ظهور العناصر عند التمرير =====
(function(){
  var els=document.querySelectorAll('.card,.efeat,.year-block,.split img,.quote');
  els.forEach(function(el){el.style.opacity='0';el.style.transform='translateY(24px)';el.style.transition='opacity .6s ease, transform .6s ease';});
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){en.target.style.opacity='1';en.target.style.transform='none';io.unobserve(en.target);}
    });
  },{threshold:.12});
  els.forEach(function(el){io.observe(el);});
})();

// ===== عداد الإحصاءات =====
(function(){
  var nums=document.querySelectorAll('.stat .num[data-count]');
  if(!nums.length)return;
  var done=false;
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting&&!done){
        done=true;
        nums.forEach(function(n){
          var target=parseInt(n.getAttribute('data-count'),10);
          var suffix=n.getAttribute('data-suffix')||'';
          var cur=0, step=Math.max(1,Math.ceil(target/40));
          var t=setInterval(function(){
            cur+=step; if(cur>=target){cur=target;clearInterval(t);}
            n.textContent=cur+suffix;
          },28);
        });
      }
    });
  },{threshold:.4});
  io.observe(document.querySelector('.stats'));
})();

// ===== نموذج التسجيل =====
function submitRegistration(e){
  e.preventDefault();
  var form=e.target;
  var msg=document.getElementById('formSuccess');
  if(msg){
    msg.style.display='block';
    var name=form.querySelector('[name="fullname"]');
    msg.innerHTML='✅ تم استلام طلب التسجيل بنجاح'+(name&&name.value?'، أهلاً بك '+name.value:'')+'. سيتواصل معك المشرفون قريباً عبر الرقم الذي زوّدتنا به بإذن الله.';
    form.reset();
    msg.scrollIntoView({behavior:'smooth',block:'center'});
  }
  return false;
}
