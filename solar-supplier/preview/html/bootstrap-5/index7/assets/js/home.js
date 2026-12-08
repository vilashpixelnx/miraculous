/* Solar Supplier v7 - home sections: scroll reveal + counters */
(function(){
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function fmt(el,v){
    var dec=el.dataset.dec; el.textContent=dec?(v/10).toFixed(1):Math.round(v).toLocaleString('en-US');
  }
  function count(el){
    var to=+el.dataset.to; if(calm){fmt(el,to);return}
    var t0=performance.now(),dur=1800;
    (function step(t){var x=Math.min(1,(t-t0)/dur);fmt(el,to*(1-Math.pow(1-x,3)));if(x<1)requestAnimationFrame(step)})(t0);
  }
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting)return;
      e.target.classList.add('in');
      e.target.querySelectorAll('.count').forEach(count);
      io.unobserve(e.target);
    });
  },{threshold:.2});
  document.querySelectorAll('.reveal').forEach(function(el){io.observe(el)});
})();
