/* Solar Supplier v7 - home sections: scroll reveal, counters, calculator, day / night scene */
(function(){
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var $=function(i){return document.getElementById(i)};

  /* reveal + counters */
  function fmt(el,v){el.textContent=el.dataset.dec?(v/10).toFixed(1):Math.round(v).toLocaleString('en-US')}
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
  },{threshold:.15});
  document.querySelectorAll('.reveal').forEach(function(el){io.observe(el)});

  /* calculator */
  var bill=$('bill'),batt=$('batt');
  if(bill){
    var usd=function(n){return '$'+Math.round(n).toLocaleString('en-US')};
    var run=function(){
      var b=+bill.value,hasB=batt.checked;
      var usage=b/0.17*12,kw=Math.max(3,usage/1450);
      var net=(kw*2600+(hasB?9500:0))*0.7,yearly=b*12*(hasB?1:.85);
      bill.style.setProperty('--p',((b-bill.min)/(bill.max-bill.min)*100)+'%');
      $('billOut').textContent=usd(b);
      $('oSave').textContent=usd(yearly*7);
      $('oBill').textContent=hasB?'$0':usd(b*.15);
      $('oPay').textContent=(net/yearly).toFixed(1)+' yrs';
      $('oKw').textContent=kw.toFixed(1)+' kW';
      $('oCo').textContent=(usage*.386/1000).toFixed(1)+' t';
    };
    bill.addEventListener('input',run);batt.addEventListener('change',run);run();
  }

  /* day / night scene */
  var sec=$('daynight');
  if(sec){
    var D={
      day:{solar:'6.4 kW',st:'producing',bat:'82%',bt:'charging',w:'82%',txt:'Your panels power the whole house, and the extra charges your battery so nothing goes to waste.'},
      night:{solar:'0 kW',st:'sun is down',bat:'64%',bt:'powering your home',w:'64%',txt:'When the sun sets, the battery takes over. Lights, fridge and AC keep running with no grid bill.'}
    };
    var set=function(m){
      var d=D[m];sec.dataset.mode=m;
      sec.querySelectorAll('.d-toggle button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.m===m)});
      $('dSolar').textContent=d.solar;$('dSolarT').textContent=d.st;
      $('dBat').textContent=d.bat;$('dBatT').textContent=d.bt;$('dBatBar').style.width=d.w;$('dText').textContent=d.txt;
    };
    sec.querySelectorAll('.d-toggle button').forEach(function(b){b.addEventListener('click',function(){set(b.dataset.m)})});
    set('day');
  }
})();
