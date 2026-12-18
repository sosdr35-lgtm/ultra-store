(function(){
  var T={
    ar:{dir:'rtl',btn:'EN',sub:'الصفحة الرسمية لتحميل تطبيقاتي مباشرة من مكان واحد.',search:'ابحث عن تطبيق...',all:'الكل',get:'تحميل',
        empty:'لا توجد تطبيقات بعد. ترقبوا الجديد!',noresult:'لا توجد نتائج مطابقة.',err:'تعذر تحميل القائمة. حاول لاحقا.',
        ver:'الإصدار',size:'الحجم',upd:'آخر تحديث',dls:'التحميلات',note:'إذا طلب أندرويد السماح بالتثبيت من المتصفح، وافق ثم افتح الملف.',
        share:'نسخ رابط التطبيق',copied:'تم نسخ الرابط',priv:'سياسة الخصوصية',contact:'تواصل',apps:'تطبيق'},
    en:{dir:'ltr',btn:'عربي',sub:'The official page to download my apps directly from one place.',search:'Search apps...',all:'All',get:'Get',
        empty:'No apps yet. Stay tuned!',noresult:'No matching apps.',err:'Could not load the list. Try again later.',
        ver:'Version',size:'Size',upd:'Updated',dls:'Downloads',note:'If Android asks, allow your browser to install apps, then open the file.',
        share:'Copy app link',copied:'Link copied',priv:'Privacy Policy',contact:'Contact',apps:'apps'}
  };
  var lang=(navigator.language||'en').indexOf('ar')===0?'ar':'en';
  try{var s=localStorage.getItem('lang');if(s&&T[s])lang=s}catch(e){}

  var $=function(id){return document.getElementById(id)};
  var data={apps:[]},counts={},cat='*',ready=false,failed=false;

  function t(k){return T[lang][k]}
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
  function fmtSize(b){if(!b)return '-';return b>=1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB'}
  function fmtDate(d){try{return new Date(d).toLocaleDateString(lang==='ar'?'ar-DZ':'en-GB',{year:'numeric',month:'short',day:'numeric'})}catch(e){return d||'-'}}
  function hue(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%360;return h}

  function setIcon(box,a){
    box.textContent='';box.style.background='';
    if(a.icon){
      var img=new Image();img.alt='';img.src=a.icon;
      img.onerror=function(){fallback()};box.appendChild(img);
    }else fallback();
    function fallback(){
      box.textContent=(a.name||'?').trim().charAt(0).toUpperCase();
      var h=hue(a.id||a.name||'');
      box.style.background='linear-gradient(135deg,hsl('+h+',80%,60%),hsl('+((h+40)%360)+',75%,40%))';
    }
  }

  function applyLang(){
    var d=T[lang];
    document.documentElement.lang=lang;document.documentElement.dir=d.dir;
    document.querySelectorAll('[data-i]').forEach(function(n){n.textContent=t(n.getAttribute('data-i'))});
    document.querySelectorAll('[data-ph]').forEach(function(n){n.placeholder=t(n.getAttribute('data-ph'))});
    $('lang').textContent=d.btn;
    $('m-share').textContent=t('share');
    render();
  }

  function render(){
    var grid=$('grid'),chips=$('chips'),empty=$('empty');
    grid.textContent='';chips.textContent='';
    if(!ready){for(var i=0;i<4;i++)grid.appendChild(el('div','skel'));$('count').textContent='';return}
    if(failed){empty.hidden=false;empty.textContent=t('err');return}

    var apps=(data.apps||[]).slice().sort(function(a,b){return (b.date||'').localeCompare(a.date||'')});
    var cats=[];apps.forEach(function(a){if(a.category&&cats.indexOf(a.category)<0)cats.push(a.category)});
    if(cats.length>1){
      [['*',t('all')]].concat(cats.map(function(c){return [c,c]})).forEach(function(p){
        var b=el('button','chip'+(cat===p[0]?' on':''),p[1]);b.type='button';
        b.onclick=function(){cat=p[0];render()};chips.appendChild(b);
      });
    }else cat='*';

    var q=($('q').value||'').trim().toLowerCase();
    var list=apps.filter(function(a){
      if(cat!=='*'&&a.category!==cat)return false;
      return !q||((a.name||'')+' '+(a.desc||'')+' '+(a.category||'')).toLowerCase().indexOf(q)>-1;
    });

    $('count').textContent=list.length?list.length+' '+t('apps'):'';
    empty.hidden=list.length>0;
    if(!list.length)empty.textContent=apps.length?t('noresult'):t('empty');

    list.forEach(function(a,i){
      var card=el('div','app');card.style.animationDelay=(i*60)+'ms';
      var ic=el('div','icon');setIcon(ic,a);
      var m=el('div','meta');
      m.appendChild(el('h3',null,a.name));
      m.appendChild(el('p',null,a.desc||a.category||''));
      m.appendChild(el('small',null,'v'+a.version+' · '+fmtSize(a.size)));
      var g=el('button','get',t('get'));g.type='button';
      card.appendChild(ic);card.appendChild(m);card.appendChild(g);
      card.onclick=function(){openApp(a)};
      grid.appendChild(card);
    });
  }

  function dlCount(a){var n=counts[a.apk];return typeof n==='number'?n.toLocaleString(lang==='ar'?'ar-DZ':'en-US'):'-'}

  function openApp(a){
    setIcon($('m-icon'),a);
    $('m-name').textContent=a.name;
    $('m-cat').textContent=a.category||'';$('m-cat').hidden=!a.category;
    $('m-desc').textContent=a.desc||'';
    $('m-ver').textContent=a.version;
    $('m-size').textContent=fmtSize(a.size);
    $('m-date').textContent=fmtDate(a.date);
    $('m-dl').textContent=dlCount(a);
    var g=$('m-get');g.href=a.apk;g.textContent=t('get')+' APK';
    $('m-share').onclick=function(){
      var u=location.href.split('#')[0]+'#'+a.id;
      var done=function(){$('m-share').textContent=t('copied');setTimeout(function(){$('m-share').textContent=t('share')},1600)};
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(done,done);else done();
    };
    $('modal').hidden=false;document.body.style.overflow='hidden';
    try{history.replaceState(null,'','#'+a.id)}catch(e){}
  }
  function closeApp(){
    $('modal').hidden=true;document.body.style.overflow='';
    try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  }

  function openFromHash(){
    var id=location.hash.slice(1);if(!id)return;
    (data.apps||[]).forEach(function(a){if(a.id===id)openApp(a)});
  }

  function init(){
    $('lang').onclick=function(){
      lang=lang==='ar'?'en':'ar';
      try{localStorage.setItem('lang',lang)}catch(e){}
      applyLang();
    };
    $('q').addEventListener('input',render);
    $('close').onclick=closeApp;
    $('modal').addEventListener('click',function(e){if(e.target===$('modal'))closeApp()});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')closeApp()});

    var nav=$('nav');
    var sc=function(){nav.classList.toggle('scrolled',window.scrollY>20)};
    window.addEventListener('scroll',sc,{passive:true});sc();

    var glow=document.querySelector('.glow');
    if(glow&&window.matchMedia('(hover:hover) and (pointer:fine)').matches){
      window.addEventListener('mousemove',function(e){glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px'},{passive:true});
    }

    applyLang();

    fetch('apps.json?v='+Date.now()).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){
      data=j;ready=true;render();openFromHash();
      if(j.owner&&j.repo){
        fetch('https://api.github.com/repos/'+j.owner+'/'+j.repo+'/releases?per_page=100').then(function(r){return r.ok?r.json():[]}).then(function(rs){
          rs.forEach(function(rel){(rel.assets||[]).forEach(function(as){counts[as.browser_download_url]=as.download_count})});
        }).catch(function(){});
      }
    }).catch(function(){ready=true;failed=true;render()});
  }
  init();
})();
