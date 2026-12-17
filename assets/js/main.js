(function () {
  'use strict';
  document.documentElement.classList.add('js');

  // SP menu
  var menu = document.getElementById('sp-menu');
  var openBtn = document.querySelector('.menu-btn');
  var closeBtn = document.querySelector('.sp-menu__close');
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    if (openBtn) openBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && closeBtn) closeBtn.focus();
    if (!open && openBtn) openBtn.focus();
  }
  if (openBtn) openBtn.addEventListener('click', function () { setMenu(true); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu && menu.classList.contains('is-open')) setMenu(false);
  });

  // Accordions (SP menu / footer)
  document.querySelectorAll('[data-acc]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('li, dl');
      var open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      var icon = btn.querySelector('.acc-list__icon');
      if (icon) icon.textContent = open ? '－' : '＋';
    });
  });

  // Tabs (TOP news / contact)
  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = list.querySelectorAll('[role="tab"]');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute('aria-selected', String(on));
          var panel = document.getElementById(t.getAttribute('aria-controls'));
          if (panel) panel.hidden = !on;
        });
        var filter = tab.getAttribute('data-filter');
        if (filter !== null) {
          var target = document.getElementById(list.getAttribute('data-target'));
          if (target) {
            var lim = parseInt(target.getAttribute('data-limit') || '0', 10), n = 0;
            target.querySelectorAll('[data-cat]').forEach(function (li) {
              var ok = filter === 'all' || li.getAttribute('data-cat').indexOf(filter) !== -1;
              if (ok) n++;
              li.hidden = !ok || (lim > 0 && n > lim);
            });
          }
        }
      });
    });
  });

  // Local nav: keep current item visible (SP horizontal scroll)
  var ln = document.querySelector('.local-nav');
  var cur = ln && ln.querySelector('[aria-current="page"]');
  if (ln && cur && ln.scrollWidth > ln.clientWidth) {
    ln.scrollLeft = cur.offsetLeft - 20;
  }

  // Page top
  var pt = document.querySelector('.page-top');
  if (pt) {
    window.addEventListener('scroll', function () {
      pt.classList.toggle('is-show', window.scrollY > 600);
    }, { passive: true });
  }

  // Fade in
  var fades = document.querySelectorAll('.fade');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    fades.forEach(function (el) { io.observe(el); });
  } else {
    fades.forEach(function (el) { el.classList.add('is-in'); });
  }
})();

/* news: year filter + pager */
(function(){
  var btns=document.querySelectorAll('.year-filter__btn');
  var sel=document.querySelector('[data-year-select]');
  var list=document.querySelector('.news-box .news-list');
  if(!list)return;
  var empty=document.querySelector('.news-empty');
  var pager=document.querySelector('[data-news-pager]');
  var PER=10, year='all', page=1;
  var items=[].slice.call(list.querySelectorAll('li'));
  function render(scroll){
    var hit=items.filter(function(li){var t=li.querySelector('time');return year==='all'||(t&&t.getAttribute('datetime').slice(0,4)===year);});
    var pages=Math.max(1,Math.ceil(hit.length/PER)); if(page>pages)page=pages;
    items.forEach(function(li){li.hidden=true;});
    hit.slice((page-1)*PER,page*PER).forEach(function(li){li.hidden=false;});
    if(empty)empty.hidden=hit.length>0;
    btns.forEach(function(b){var on=b.dataset.year===year;b.classList.toggle('is-active',on);b.setAttribute('aria-pressed',on?'true':'false');});
    if(sel)sel.value=year;
    if(pager){
      var h='<li>'+(page>1?'<a class="pager__txt" href="#" data-page="'+(page-1)+'">← PREV</a>':'<span class="pager__txt pager__txt--off">← PREV</span>')+'</li>';
      for(var i=1;i<=pages;i++)h+='<li>'+(i===page?'<span class="is-current" aria-current="page">'+i+'</span>':'<a href="#" data-page="'+i+'">'+i+'</a>')+'</li>';
      h+='<li>'+(page<pages?'<a class="pager__txt" href="#" data-page="'+(page+1)+'">NEXT →</a>':'<span class="pager__txt pager__txt--off">NEXT →</span>')+'</li>';
      pager.innerHTML=h; pager.hidden=hit.length===0;
    }
    if(scroll){var top=document.querySelector('.tabs')||list;window.scrollTo({top:top.getBoundingClientRect().top+window.pageYOffset-100,behavior:'smooth'});}
  }
  btns.forEach(function(b){b.addEventListener('click',function(){year=b.dataset.year;page=1;render();});});
  if(sel)sel.addEventListener('change',function(){year=sel.value;page=1;render();});
  if(pager)pager.addEventListener('click',function(e){var a=e.target.closest('[data-page]');if(!a)return;e.preventDefault();page=+a.getAttribute('data-page');render(true);});
  render();
})();
