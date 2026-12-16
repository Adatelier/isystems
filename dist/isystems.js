/* iSystems | Shoptet product comparison | v2 theme-aware */
(() => {
  'use strict';
  if (window.__isystemsCompareV1) return;
  window.__isystemsCompareV1 = true;
  const MAX = 4, KEY = 'isystems-compare-v1', PREFIX = 'isy-cmp-', origin = location.origin;
  const norm = s => String(s ?? '').replace(/\s+/g,' ').trim();
  const fold = s => norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[:：]\s*$/,'');
  function url(s, base = origin) { if (!s) return ''; try { const u = new URL(s,base); return u.origin === origin && /^https?:$/.test(u.protocol) ? u.origin + u.pathname.replace(/\/?$/,'/') : ''; } catch { return ''; } }
  function imageUrl(s, base = origin) { if(!s)return ''; try {const u=new URL(s,base);return /^https?:$/.test(u.protocol)?u.href:'';}catch{return '';} }
  const slug = s => {try{return new URL(s,origin).pathname.replace(/^\/+|\/+$/g,'');}catch{return '';}};
  const groups = [
    'kamerove-systemy ip-kamery termokamery analogove-kamery fotopasce objektivy specialne-aplikacie akcne-kamerove-sety zaznamove-zariadenia skryte-kamery prislusenstvo-ku-kameram ip-kamerove-sety bezdrotove-kamerove-sety hdcvi-kamerove-sety analogove-kamerove-sety hdtvi-kamerove-sety zaznamove-zariadenie-ip zaznamove-zariadenie-hybridne',
    'poplachove-systemy jablotron-100 perimetricka-ochrana eldes zbernicove-prvky bezdrotove-prvky ustredne-a-komunikatory',
    'pristupove-a-branove-systemy dochadzkove-systemy videovratniky systemy-pre-parkovanie branove-systemy pristupove-systemy domove-zamky rozpoznavanie-ecv',
    'poziarna-bezpecnost hsp eps autonomne-systemy adresovatelne-systemy konvencne--systemy detekcia-plynu',
    'sietove-a-it-technologie nas sietove-komponenty serverove-komponenty ulozisko monitory poe-switche switche routre bezdrotovy-prenos rackove-skrine pevne-disky-a-diskove-polia',
    'napajanie-a-montaz akumulatory-a-ups montazne-prislusenstvo solarne-systemy ups napajacie-zdroje baterie kable-a-konektory',
    'inteligentny-dom loxone eufy', 'tv-sat-a-ozvucenie ozvucenie tv-sat',
    'zabezpecenie-vozidiel jablotron kamery-a-cierne-skrinky gps-monitoring'
  ].map(s=>s.split(' '));
  const groupOf = u => groups.find(g=>g.includes(slug(u)))?.[0] || '';
  const make = (tag, cls='', txt) => {const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
  const button = (label, fn, cls='') => {const b=make('button',cls,label);b.type='button';b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();fn(e);});return b;};
  const link = (href,label,cls='') => {const a=make('a',cls,label);a.href=href;return a;};
  function icon(){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('width','19');s.setAttribute('height','19');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.65');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d','M12 3v18M7 21h10M4 6l8-2 8 2M4 6l-3 7h6L4 6ZM20 6l-3 7h6l-3-7ZM1 13a3 3 0 0 0 6 0m10 0a3 3 0 0 0 6 0');s.append(p);return s;}
  function image(src){const i=make('img');i.alt='';i.loading='lazy';i.decoding='async';if(imageUrl(src))i.src=imageUrl(src);else i.hidden=true;return i;}
  function srcOf(i,base){return i?imageUrl(i.getAttribute('data-src')||i.getAttribute('data-original')||i.getAttribute('src'),base):'';}
  let items=[];try{const raw=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(raw))items=raw.filter(x=>x&&url(x.url)===x.url&&typeof x.name==='string').filter((x,i,a)=>a.findIndex(y=>y.url===x.url)===i).slice(0,MAX);}catch{}
  let dialog,bar,notice,noticeTimer,onlyDiff=false,seq=0,previousFocus=null;
  const cache=new Map();
  function category(doc,base){const crumbs=[...doc.querySelectorAll('.breadcrumbs a[href],#breadcrumbs a[href],[itemtype*="BreadcrumbList"] a[href]')].map(a=>({url:url(a.getAttribute('href'),base),name:norm(a.textContent)})).filter(a=>a.url&&a.url!==origin+'/'&&a.url!==url(base));const known=crumbs.find(c=>groupOf(c.url));return {url:crumbs.at(-1)?.url||'',group:known?groupOf(known.url):'',name:crumbs.at(-1)?.name||''};}
  function listing(){if(!document.body.classList.contains('type-category'))return {};const u=url(location.href);return {url:u,group:groupOf(u)||category(document,location.href).group,name:norm(document.querySelector('#content h1,main h1')?.textContent)};}
  function parse(doc,base){
    if(!doc.querySelector('#product-detail-form,.p-detail-inner,.p-info-wrapper')&&!doc.body.classList.contains('type-detail'))throw Error('Nie je detail produktu');
    const rows=new Map();
    const add=(label,value)=>{label=norm(label).replace(/[:：]\s*$/,'');value=norm(value);const k=fold(label);if(!k||!value||/^(?:—|–|-)$/.test(value))return;const old=rows.get(k);if(!old)rows.set(k,{label,value});else if(!old.value.split(' · ').includes(value))old.value+=' · '+value;};
    const roots='.detail-parameters,.extended-description,.p-parameters,.p-detail-parameters,.param-table,[data-testid="productParameters"],#product-detail-form .parameters,#product-detail-form .filtering-parameters,.filtering-parameters,.filter-parameters,.product-parameters';
    for(const root of doc.querySelectorAll(roots)){
      for(const tr of root.querySelectorAll('tr')){const cells=[...tr.children].filter(e=>/^(TH|TD)$/.test(e.tagName));if(cells.length>=2)add(cells[0].textContent,cells.slice(1).map(c=>norm(c.textContent)).join(' '));}
      for(const dt of root.querySelectorAll('dt'))if(dt.nextElementSibling?.tagName==='DD')add(dt.textContent,dt.nextElementSibling.textContent);
    }
    const get=s=>norm(doc.querySelector(s)?.textContent);
    add('Kód produktu',get('.p-info-wrapper .p-code,.p-detail-inner .p-code,.product-code'));
    add('Cena',get('.p-info-wrapper .price-final,.p-final-price-wrapper .price-final,#product-detail-form .price-final'));
    add('Cena bez DPH',get('.p-info-wrapper .price-additional,.p-final-price-wrapper .price-additional,#product-detail-form .price-additional'));
    add('Dostupnosť',get('.p-info-wrapper .availability-value,.p-detail-inner .availability-value,.p-info-wrapper .availability'));
    return {url:url(base),name:get('.p-info-wrapper h1,#content h1,main h1'),image:srcOf(doc.querySelector('.p-image img,.p-image-wrapper img,.p-main-image img'),base),category:category(doc,base),rows:[...rows.values()]};
  }
  async function detail(item){if(cache.has(item.url))return cache.get(item.url);const p=(async()=>{if(url(location.href)===item.url&&document.body.classList.contains('type-detail'))return parse(document,location.href);const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),12000);try{const r=await fetch(item.url,{credentials:'same-origin',signal:controller.signal});if(!r.ok||url(r.url)!==item.url)throw Error('Detail nedostupný');return parse(new DOMParser().parseFromString(await r.text(),'text/html'),r.url);}finally{clearTimeout(timeout);}})();cache.set(item.url,p);try{return await p;}catch(e){cache.delete(item.url);throw e;}}
  function toast(msg){if(!notice){notice=make('div',PREFIX+'notice');notice.setAttribute('role','status');document.body.append(notice);}notice.textContent=msg;notice.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>notice.hidden=true,5500);}
  function persist(){try{localStorage.setItem(KEY,JSON.stringify(items));}catch{}sync();}
  function remove(u){items=items.filter(x=>x.url!==u);persist();}
  function clear(){items=[];onlyDiff=false;persist();}
  function toggle(item){if(items.some(x=>x.url===item.url)){remove(item.url);return;}if(items.length>=MAX){toast('Porovnať môžete najviac 4 produkty.');return;}
    const known=item.category?.group;if(known&&items.some(x=>x.category?.group&&x.category.group!==known)){toast('Vyberte produkty z rovnakej hlavnej kategórie alebo vymažte aktuálny výber.');return;}
    const selected={...item};items.push(selected);persist();
    detail(selected).then(p=>{if(!items.includes(selected))return;const group=selected.category?.group||p.category.group;if(group&&items.some(x=>x!==selected&&x.category?.group&&x.category.group!==group)){remove(selected.url);toast('Tento produkt patrí do inej hlavnej kategórie.');return;}selected.name=p.name||selected.name;selected.image=p.image||selected.image;selected.category={...p.category,...Object.fromEntries(Object.entries(selected.category||{}).filter(([,v])=>v)),group};persist();}).catch(()=>{});
  }
  function toggleButton(item){const b=button('',()=>toggle(item),PREFIX+'toggle');b.dataset.isyCmpUrl=item.url;b.append(icon(),make('span','','Porovnať'));b.setAttribute('aria-pressed','false');return b;}
  // Match the existing Shoptet card and conversion button instead of imposing a new theme.
  let themeCard=null, themeCTA=null;
  function readTheme(){
    const card=document.querySelector('.products .product .p,.products-block .product .p,.products .product');
    const cta=card?.querySelector('.btn-conversion,.btn-cart,.add-to-cart-button')||card?.querySelector('.p-tools .btn-primary,.p-tools .btn')||document.querySelector('#product-detail-form .add-to-cart-button,.p-info-wrapper .btn-conversion');
    if(card===themeCard&&cta===themeCTA)return;
    themeCard=card;themeCTA=cta;
    const root=document.documentElement.style, set=(key,value)=>{if(value)root.setProperty('--isys-ui-'+key,value);};
    const opaque=value=>value&&value!=='transparent'&&!/^rgba\([^)]*,\s*0(?:\.0+)?\s*\)$/.test(value);
    if(card){const s=getComputedStyle(card);set('card-radius',s.borderRadius);set('radius',s.borderRadius);set('ink',s.color);if(opaque(s.backgroundColor))set('surface',s.backgroundColor);if(s.borderTopStyle!=='none'&&parseFloat(s.borderTopWidth)>0&&opaque(s.borderTopColor))set('border',s.borderTopColor);}
    if(cta){const s=getComputedStyle(cta);set('radius',s.borderRadius);if(opaque(s.backgroundColor)){set('accent',s.backgroundColor);set('on-accent',s.color);} }
  }
  const imagePositions=new WeakMap();
  const imageObserver=typeof ResizeObserver==='function'?new ResizeObserver(entries=>{for(const entry of entries)imagePositions.get(entry.target)?.();}):null;
  function placeImageToggle(card,b){
    const a=card.querySelector('a.image[href],.p-image a[href]');
    if(!a||!a.parentElement){card.append(b);return;}
    const host=a.parentElement;
    if(getComputedStyle(host).position==='static')host.classList.add(PREFIX+'image-host');
    b.classList.add(PREFIX+'image-toggle');
    host.append(b);
    const position=()=>{
      if(!a.isConnected||!b.isConnected)return;
      const h=host.getBoundingClientRect(),r=a.getBoundingClientRect();
      if(!r.width||!r.height)return;
      b.style.setProperty('--isy-image-top',Math.max(0,r.top-h.top-host.clientTop)+'px');
      b.style.setProperty('--isy-image-right',Math.max(0,host.clientWidth-(r.right-h.left-host.clientLeft))+'px');
    };
    imagePositions.set(a,position);imageObserver?.observe(a);position();
  }
  // Keep the native Shoptet controls in one flow layout, not independent absolute offsets.
  function placeHeader(){
    const header=document.querySelector('#header');if(!header)return;
    const nav=header.querySelector('.navigation-buttons');
    const excluded='.login-window,.login-wrapper,#login,.popup-widget,.cart-widget,.cart-widget-content,.top-navigation-bar .dropdown-menu';
    const visible=el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden'&&!el.closest(excluded);
    const isLogin=el=>el.matches('.login-toggle,.top-nav-button-login,.navigation-button-login,[data-testid="signin"],[data-testid="loginButton"],[data-target="login"],[data-target="account"],[href="#login"],[href="/prihlasenie/"],[href="/klient/"]')||/^(prihlásenie|prihlásiť sa|môj účet|moje konto|account)$/i.test(norm(el.textContent)||norm(el.getAttribute('aria-label')));
    const isCart=el=>el.matches('.cart-count,.cart-button,.navigation-button-cart,[data-testid="headerCart"],[data-testid="cart"],[data-target="cart"],[href="#cart"],[href="/kosik/"]')||/^nákupný košík\b/i.test(norm(el.textContent)||norm(el.getAttribute('aria-label')));
    const find=(scope,predicate)=>scope&&[...scope.querySelectorAll('button,a,[role="button"]')].find(el=>predicate(el)&&visible(el));
    const login=find(nav,isLogin)||find(header,isLogin);
    const cart=find(nav,isCart)||find(header,isCart);
    if(!nav&&!login&&!cart)return;
    let b=header.querySelector('.'+PREFIX+'header');
    if(!b){b=button('',open,PREFIX+'header');b.append(icon(),make('span',PREFIX+'count'));b.title='Porovnanie produktov';}
    // Use the existing navigation container where possible, keeping its native selectors.
    const childOf=(el,parent)=>{while(el&&el.parentElement!==parent)el=el.parentElement;return el;};
    const group=nav||login?.parentElement||cart?.parentElement;
    if(!group)return;
    const safeUnit=el=>{
      if(!el)return null;
      if(group.contains(el)){
        const unit=childOf(el,group);
        // Do not relocate a wrapper containing both account and cart.
        if(unit&&!(login&&cart&&unit.contains(login)&&unit.contains(cart)))return unit;
        return el;
      }
      // Move only an existing dedicated control (or single-control list item).
      const li=el.parentElement;
      return li?.matches('li')&&li.querySelectorAll('button,a,[role="button"]').length===1?li:el;
    };
    if(login&&cart&&login!==cart){
      let host=group;
      let accountUnit=safeUnit(login),cartUnit=safeUnit(cart);
      // A shared native inner wrapper can stay intact; use it as the flex host.
      if(group.contains(login)&&group.contains(cart)){
        const l=childOf(login,group),k=childOf(cart,group);
        if(l&&l===k){
          let common=login.parentElement;
          while(common&&!common.contains(cart))common=common.parentElement;
          if(common&&common!==header){
            host=common;accountUnit=childOf(login,host);cartUnit=childOf(cart,host);
          }
        }
      }
      if(accountUnit&&cartUnit&&accountUnit!==cartUnit){
        for(const old of header.querySelectorAll('.'+PREFIX+'actions'))if(old!==host)old.classList.remove(PREFIX+'actions');
        host.classList.add(PREFIX+'actions');
        for(const el of [accountUnit,cartUnit,login,cart])el.classList.add(PREFIX+'native-item');
        accountUnit.classList.add(PREFIX+'account-item');cartUnit.classList.add(PREFIX+'cart-item');
        let compareUnit=b;
        if(host.matches('ul,ol')){
          let li=b.closest('li.'+PREFIX+'header-item');
          if(!li){li=make('li',PREFIX+'header-item');li.append(b);}
          compareUnit=li;
        }else if(b.parentElement?.matches('li.'+PREFIX+'header-item')){
          const old=b.parentElement;b.remove();old.remove();
        }
        // Keep the three nodes contiguous; moving the original nodes preserves listeners and IDs.
        if(accountUnit.parentElement!==host)host.append(accountUnit);
        if(cartUnit.parentElement!==host)host.append(cartUnit);
        if(compareUnit.parentElement!==host||compareUnit.nextElementSibling!==accountUnit)accountUnit.before(compareUnit);
        if(accountUnit.nextElementSibling!==cartUnit)accountUnit.after(cartUnit);
        const s=getComputedStyle(login);b.style.setProperty('--isy-header-color',s.color);
        const h=login.getBoundingClientRect().height;if(h)b.style.setProperty('--isy-header-size',Math.min(48,Math.max(36,h))+'px');
        return;
      }
    }
    // A mobile/header variant may omit a control. Do not force hidden controls to appear.
    const anchor=login||cart;
    if(anchor&&anchor.parentElement&&!anchor.parentElement.matches('ul,ol')){
      if(b.nextElementSibling!==anchor||b.parentElement!==anchor.parentElement)anchor.before(b);
    }else if(b.parentElement!==group)group.append(b);
  }
  function enhance(){
    readTheme();
    for(const card of document.querySelectorAll('.products .product .p,[id^="products-"] .product .p,.products .product')){
      if(card.matches('.product')&&card.querySelector('.p'))continue;
      if(card.querySelector('.'+PREFIX+'toggle'))continue;
      const a=card.querySelector('a.name[href],.p-name a[href],a.image[href]');const u=a&&url(a.getAttribute('href'));if(!u)continue;
      const name=norm(card.querySelector('.name,.p-name')?.textContent)||norm(a.textContent)||norm(a.querySelector('img')?.alt);if(!name)continue;
      const b=toggleButton({url:u,name,image:srcOf(card.querySelector('.image img,.p-image img')),category:listing()});placeImageToggle(card,b);
    }
    if(document.body.classList.contains('type-detail')){
      const box=document.querySelector('.p-detail-inner .p-info-wrapper,.p-info-wrapper');
      const h=box?.querySelector('h1')||document.querySelector('#content h1');
      if(box&&h){
        const form=box.closest('#product-detail-form')||document.querySelector('#product-detail-form');
        const scope=form||box;
        const askSelector='a[href*=":otazka"],a[href*=":dotaz"],a[data-target="question"],.link-icon.chat,.link-icon.question';
        const watchSelector='a[href*=":strazit-cenu"],a[href*=":hlidat-cenu"],a[href*=":strazit"],a[data-target="watchdog"],.link-icon.watchdog';
        const ask=box.querySelector(askSelector)||scope.querySelector(askSelector);
        const watch=box.querySelector(watchSelector)||scope.querySelector(watchSelector);
        const actions=[ask,watch].filter(Boolean);
        let b=scope.querySelector('.'+PREFIX+'toggle:not(.'+PREFIX+'image-toggle)')||box.querySelector('.'+PREFIX+'toggle:not(.'+PREFIX+'image-toggle)');
        if(!b)b=toggleButton({url:url(location.href),name:norm(h.textContent),image:srcOf(document.querySelector('.p-image img,.p-image-wrapper img')),category:category(document,location.href)});
        b.classList.add(PREFIX+'detail-action');
        if(actions.length){
          let host=actions[0].parentElement;
          while(host&&!actions.every(a=>host.contains(a)))host=host.parentElement;
          const nativeTools=actions[0].closest('.p-tools,.p-detail-tools,.social-buttons,.p-tools-wrapper');
          if(nativeTools&&actions.every(a=>nativeTools.contains(a)))host=nativeTools;
          if(host&&host!==scope&&host!==box&&!host.matches('form,table,tbody,tr,td,th')){
            const branch=el=>{while(el&&el.parentElement!==host)el=el.parentElement;return el;};
            const units=actions.map(branch).filter(Boolean);
            // Keep native action nodes and their event handlers; insert only our own button.
            const last=units.sort((a,z)=>a===z?0:a.compareDocumentPosition(z)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1).at(-1);
            host.classList.add(PREFIX+'detail-actions');
            // Only style the custom comparison action, using an untouched native link as reference.
            const reference=ask||watch;
            if(reference){
              const style=getComputedStyle(reference);
              const iconNode=reference.querySelector('svg,img,i,[class*="icon-"]:not(a)');
              const before=getComputedStyle(reference,'::before'),after=getComputedStyle(reference,'::after');
              const exists=s=>s.content!=='none'&&s.content!=='normal'&&s.content!=='""'&&s.display!=='none';
              const pseudo=exists(before)?before:exists(after)?after:null;
              const iconStyle=iconNode?getComputedStyle(iconNode):pseudo;
              const r=iconNode?.getBoundingClientRect();
              const size=v=>{const n=parseFloat(v);return Number.isFinite(n)&&n>=8&&n<=64?n:0;};
              const fontSize=size(iconStyle?.fontSize)||size(style.fontSize)||16;
              const w=size(r?.width)||size(iconStyle?.width)||fontSize;
              const h=size(r?.height)||size(iconStyle?.height)||fontSize;
              const vertical=(style.display.includes('flex')&&style.flexDirection.startsWith('column'))||(!style.display.includes('flex')&&pseudo?.display==='block'&&pseudo.position!=='absolute');
              const props=['font-family','font-size','font-weight','font-style','line-height','letter-spacing','text-transform','text-decoration-line','color','padding-top','padding-right','padding-bottom','padding-left','margin-top','margin-right','margin-bottom','margin-left','border-radius','background-color'];
              for(const prop of props){const value=style.getPropertyValue(prop);if(value)b.style.setProperty('--isy-action-'+prop,value);}
              b.style.setProperty('--isy-action-icon-width',w+'px');
              b.style.setProperty('--isy-action-icon-height',h+'px');
              b.style.setProperty('--isy-action-direction',vertical?'column':'row');
              const gap=parseFloat(vertical?iconStyle?.marginBottom:iconStyle?.marginRight);
              b.style.setProperty('--isy-action-gap',Number.isFinite(gap)&&gap>0?gap+'px':'5px');
              b.style.setProperty('--isy-action-icon-color',iconStyle?.color||style.color);
              // When a native icon is absolutely positioned, mirror that layout only on comparison.
              const absolute=pseudo?.position==='absolute'&&!iconNode;
              b.classList.toggle(PREFIX+'absolute-action-icon',!!absolute);
              if(absolute){for(const prop of ['top','right','bottom','left','transform'])b.style.setProperty('--isy-action-icon-'+prop,pseudo.getPropertyValue(prop));}
            }
            if(host.matches('ul,ol')){
              let li=b.closest('li.'+PREFIX+'detail-action-item');
              if(!li){li=make('li',PREFIX+'detail-action-item');li.append(b);}
              if(li.previousElementSibling!==last||li.parentElement!==host)last.after(li);
            }else{
              const oldLi=b.closest('li.'+PREFIX+'detail-action-item');
              if(b.previousElementSibling!==last||b.parentElement!==host)last.after(b);
              oldLi?.remove();
            }
          }else if(!b.isConnected){const anchor=box.querySelector('.p-tools,.add-to-cart');if(anchor)anchor.after(b);else box.append(b);}
        }else if(!b.isConnected){
          const tools=box.querySelector('.p-tools,.p-detail-tools');
          if(tools&&!tools.matches('ul,ol')){tools.classList.add(PREFIX+'detail-actions');tools.append(b);}
          else{const anchor=box.querySelector('.add-to-cart');if(anchor)anchor.after(b);else box.append(b);}
        }
      }
    }
    placeHeader();
    syncButtons();
  }
  function syncButtons(){for(const b of document.querySelectorAll('[data-isy-cmp-url]')){const on=items.some(x=>x.url===b.dataset.isyCmpUrl);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'Odstrániť z porovnania':'Pridať do porovnania');b.title=on?'Odstrániť z porovnania':'Porovnať';const s=b.querySelector('span');if(s)s.textContent=on?'V porovnaní':'Porovnať';}for(const b of document.querySelectorAll('.'+PREFIX+'header')){b.setAttribute('aria-label','Porovnanie produktov: '+items.length);const n=b.querySelector('.'+PREFIX+'count');n.textContent=items.length;n.hidden=!items.length;}}
  function sync(){syncButtons();if(!bar){bar=make('aside',PREFIX+'bar');bar.setAttribute('aria-label','Vybrané produkty na porovnanie');document.body.append(bar);}bar.hidden=!items.length||!!dialog?.open;bar.replaceChildren();if(items.length){const title=make('div',PREFIX+'bar-title');title.append(make('strong','','Porovnanie'),make('small','',items.length+' / '+MAX+' produktov'));const slots=make('div',PREFIX+'slots');for(let i=0;i<MAX;i++){const slot=make('div',PREFIX+'slot'),p=items[i];if(p){const a=link(p.url,'');a.title=p.name;a.setAttribute('aria-label',p.name);if(p.image)a.append(image(p.image));else a.append(make('span','',String(i+1)));const x=button('×',()=>remove(p.url),PREFIX+'remove');x.setAttribute('aria-label','Odstrániť '+p.name);slot.append(a,x);}else slot.append(make('span','','+'));slots.append(slot);}const go=button('Porovnať ('+items.length+')',open,PREFIX+'primary');go.disabled=items.length<2;bar.append(title,slots,button('Vymazať',clear,PREFIX+'text'),go);}if(dialog?.open)render();}
  function open(){if(!dialog){dialog=make('dialog',PREFIX+'dialog');dialog.setAttribute('aria-label','Porovnanie produktov');dialog.addEventListener('close',()=>{seq++;if(bar)bar.hidden=!items.length;if(previousFocus?.isConnected)previousFocus.focus();});document.body.append(dialog);}if(!dialog.open){previousFocus=document.activeElement;dialog.showModal();if(bar)bar.hidden=true;}render();}
  function section(label){const k=fold(label);if(/cena|dostupnost|sklad|kod produktu|vyrobca|znacka/.test(k))return 'Základné informácie';if(/rozlisen|objektiv|ohnisk|senzor|suhol|prisvit|nocn|zoom|obraz|video|wdr|fps|snimac/.test(k))return 'Obraz a snímanie';if(/siet|wi.fi|ethernet|poe|protokol|port|konektiv|bluetooth|onvif|rozhrani/.test(k))return 'Konektivita a rozhrania';if(/napaj|prikon|spotreb|napatie|bateri|akumulator/.test(k))return 'Napájanie';if(/rozmer|hmotnost|kryti|odolnos|teplot|material|montaz|farba|ip[0-9]/.test(k))return 'Konštrukcia a montáž';return 'Ďalšie technické a filtračné parametre';}
  async function render(){const token=++seq,snapshot=items.slice();const wrap=make('div',PREFIX+'page'),head=make('div',PREFIX+'head');const close=button('×',()=>dialog.close(),PREFIX+'close');close.setAttribute('aria-label','Zavrieť porovnanie');head.append(make('h2','','Porovnanie produktov'),close);wrap.append(head);dialog.replaceChildren(wrap);if(!snapshot.length){wrap.append(make('p','','Zatiaľ nemáte vybrané žiadne produkty. Kliknite na Porovnať pri produkte.'),button('Pokračovať v nákupe',()=>dialog.close(),PREFIX+'primary'));return;}
    const controls=make('div',PREFIX+'controls'),label=make('label',PREFIX+'switch'),checkbox=make('input');checkbox.type='checkbox';checkbox.checked=onlyDiff&&snapshot.length>1;checkbox.disabled=snapshot.length<2;label.append(checkbox,make('span','','Len rozdiely'));controls.append(label,button('Vymazať porovnanie',clear,PREFIX+'text'));wrap.append(controls);if(snapshot.length===1)wrap.append(make('p','','Pridajte ešte aspoň jeden produkt.'));
    const status=make('p',PREFIX+'status','Načítavam parametre produktov…');status.setAttribute('role','status');wrap.append(status);
    const results=await Promise.allSettled(snapshot.map(detail));if(token!==seq||!dialog.open)return;
    const models=results.map((r,i)=>r.status==='fulfilled'?r.value:{...snapshot[i],rows:[],error:true});
    const scroller=make('div',PREFIX+'scroll'),table=make('table',PREFIX+'table'),thead=make('thead'),header=make('tr'),first=make('th','','Parameter');first.scope='col';header.append(first);
    for(let i=0;i<models.length;i++){const p=models[i],th=make('th'),card=make('div',PREFIX+'product'),x=button('×',()=>remove(snapshot[i].url),PREFIX+'remove');th.scope='col';x.setAttribute('aria-label','Odstrániť '+snapshot[i].name);card.append(x);const a=link(p.url,'',PREFIX+'image');a.setAttribute('aria-label',p.name||snapshot[i].name);a.append(image(p.image||snapshot[i].image));card.append(a,link(p.url,p.name||snapshot[i].name,PREFIX+'name'),link(p.url,'Detail produktu',PREFIX+'primary'));if(p.error)card.append(make('small','','Parametre sa nepodarilo načítať.'));th.append(card);header.append(th);}
    thead.append(header);table.append(thead);const keys=new Map();for(const p of models)for(const r of p.rows)if(!keys.has(fold(r.label)))keys.set(fold(r.label),r.label);
    const sections=['Základné informácie','Obraz a snímanie','Konektivita a rozhrania','Napájanie','Konštrukcia a montáž','Ďalšie technické a filtračné parametre'];const grouped=[];
    for(const sectionName of sections){const body=make('tbody'),heading=make('tr',PREFIX+'group'),th=make('th','',sectionName);th.colSpan=models.length+1;th.scope='rowgroup';heading.append(th);body.append(heading);const rows=[];for(const [key,name] of keys){if(section(name)!==sectionName)continue;const values=models.map(p=>p.rows.find(r=>fold(r.label)===key)?.value||'');const differs=new Set(values.map(fold)).size>1||models.some(p=>p.error);const row=make('tr',differs?PREFIX+'different':'');const h=make('th','',name);h.scope='row';row.append(h);for(const v of values)row.append(make('td','',v||'—'));body.append(row);rows.push({row,differs});}if(rows.length){table.append(body);grouped.push({body,rows});}}
    scroller.append(table);wrap.append(scroller,make('p',PREFIX+'foot','Pomlčka znamená, že údaj nie je dostupný. Hodnoty sa načítavajú z detailov produktov.'));
    function apply(){let hidden=0;for(const g of grouped){for(const x of g.rows){x.row.hidden=onlyDiff&&snapshot.length>1&&!x.differs;if(x.row.hidden)hidden++;}g.body.hidden=g.rows.every(x=>x.row.hidden);}status.textContent=(models.some(p=>p.error)?'Niektoré parametre sa nepodarilo načítať. ':'')+(!keys.size?'Nie sú dostupné žiadne parametre.':hidden?'Skryté zhodné parametre: '+hidden+'.':'');}
    checkbox.addEventListener('change',()=>{onlyDiff=checkbox.checked;apply();});apply();
  }
  function installCSS(){}
  function start(){installCSS();enhance();sync();let timer;const schedule=()=>{clearTimeout(timer);timer=setTimeout(enhance,90);};window.addEventListener('resize',schedule,{passive:true});for(const ev of ['ShoptetDOMPageContentLoaded','ShoptetDOMPageMoreProductsLoaded','ShoptetDOMCartContentLoaded'])document.addEventListener(ev,schedule);if(window.jQuery)window.jQuery(document).on('ShoptetDOMPageContentLoaded ShoptetDOMPageMoreProductsLoaded ShoptetDOMCartContentLoaded',schedule);new MutationObserver(records=>{if(records.some(r=>r.target.nodeType===1&&!r.target.closest('.isy-cmp-bar,.isy-cmp-dialog,.isy-cmp-toggle,.isy-cmp-header,.isy-cmp-notice')&&[...r.addedNodes].some(n=>n.nodeType===1&&!String(n.className).includes(PREFIX))))schedule();}).observe(document.body,{childList:true,subtree:true});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* iSystems category navigation and technology tiles, v2: camera vocabulary */
(()=>{
'use strict';
if(window.__isystemsExtrasV1)return;window.__isystemsExtrasV1=true;
const icons={
'kamerove-systemy':'<path d="M3 5h14v9H3zM17 7l4-2v9l-4-2M7 14v4h6M10 18v3"/>',
'poplachove-systemy':'<path d="M12 3 3.5 6.5V12c0 4.5 3.5 7.5 8.5 9 5-1.5 8.5-4.5 8.5-9V6.5L12 3Z M8 12l3 3 5-6"/>',
'pristupove-a-branove-systemy':'<path d="M3 21h18M5 21V3h14v18M5 3l10 3v15M11 12h.01"/>',
'poziarna-bezpecnost':'<path d="M12 22c-4.5 0-7-3-7-7 0-4 3-6 4-8 0 3 2 4 2 4 3-4 3-7 2-9 5 4 7 8 7 13 0 4-3 7-8 7Z M12 22c-2 0-3.5-1.5-3.5-3.5 0-1.5 1-3 3.5-5 2.5 2 3.5 3.5 3.5 5 0 2-1.5 3.5-3.5 3.5Z"/>',
'sietove-a-it-technologie':'<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M12 8v4M5 16v-4h14v4"/>',
'napajanie-a-montaz':'<path d="m13 2-9 12h7l-1 8 10-12h-8l1-8Z"/>',
'inteligentny-dom':'<path d="m3 10 9-7 9 7M5 9v12h14V9M8 13a6 6 0 0 1 8 0M10 16a3 3 0 0 1 4 0M12 19h.01"/>',
'tv-sat-a-ozvucenie':'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m8 2 4 3 4-3M8 22h8M12 19v3"/>',
'zabezpecenie-vozidiel':'<path d="m5 11 2-6h10l2 6M3 11h18v8H3zM5 19v2M19 19v2M6 15h2M16 15h2"/>',
'znacka':'<path d="M3 3h8l10 10-8 8L3 11V3Z"/><circle cx="7.5" cy="7.5" r="1"/>'
};
const menuSelector='#categories,.sidebar,.sidebar-inner,.sidebar-left,.sidebar-menu,.category-menu,.categories-menu,#category-menu,#navigation,.navigation-in,.menu-level-1';
const svg=(p)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+p+'</svg>';
function sameUrl(s){if(!s)return '';try{const u=new URL(s,location.href);return u.origin===location.origin?u.origin+u.pathname:'';}catch{return '';}}
function menu(){for(const a of document.querySelectorAll('a[href]')){const u=sameUrl(a.getAttribute('href'));if(!u||!a.closest(menuSelector)||!a.textContent.trim()||a.querySelector('img,.isystems-category-icon'))continue;const slug=new URL(u).pathname.replace(/^\/+|\/+$/g,'');if(!Object.hasOwn(icons,slug))continue;const s=document.createElement('span');s.className='isystems-category-icon';s.setAttribute('aria-hidden','true');s.innerHTML=svg(icons[slug]);a.prepend(s);}}
const shape={
zoom:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
sd:'<path d="M7 2h10l4 4v16H3V6l4-4Z M8 2v6m4-6v6m4-6v6M7 17h10"/>',
microSD:'<path d="M8 3h12v18H5v-8l3-3V3Z M11 3v5m3-5v5m3-5v5M9 17h7"/>',
ipcam:'<rect x="2.5" y="4" width="13" height="9" rx="1.5"/><circle cx="9" cy="8.5" r="2"/><path d="m15.5 6 5-2v9l-5-2M9 13v4h9m0 0v3m-3 0h6"/>',
resolution:'<rect x="2" y="4" width="20" height="15" rx="2"/><path d="M6 11V8h3m6 0h3v3M6 12v3h3m6 0h3v-3M8 22h8m-4-3v3"/>',
daynight:'<path d="M12 3v18M9 7a5 5 0 0 0 0 10M5 5l2 2M2 12h3m0 7 2-2M15 5a8 8 0 0 0 6 13 9 9 0 0 1-6-13Z"/>',
noise:'<path d="M3 5h18M3 12h18M3 19h18"/><circle cx="8" cy="5" r="2" fill="white"/><circle cx="16" cy="12" r="2" fill="white"/><circle cx="11" cy="19" r="2" fill="white"/>',
contrast:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18Z" fill="currentColor" stroke="none"/>',
digitalContrast:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18M3 12h18M12 12h9v9h-9zM3 3h9v9H3z" fill="currentColor" stroke="none"/>',
ethernet:'<path d="M5 3h14v10h-3v3H8v-3H5zM8 3v5m4-5v5m4-5v5M12 16v5m-3 0h6"/>',
extendedPower:'<path d="M2 5h5v5H2zM17 14h5v5h-5zM7 7h8a3 3 0 0 1 0 6h-6a3 3 0 0 0 0 6h8M13 2l-3 5h4l-3 5"/>',
hybrid:'<rect x="2" y="5" width="9" height="14" rx="2"/><rect x="13" y="5" width="9" height="14" rx="2"/><circle cx="6.5" cy="12" r="2"/><path d="M15 15c2-3 0-4 3-7 0 3 3 4 2 7"/>',
ptz:'<path d="M3 8a9 9 0 0 1 18 0v2H3zM6 10v4a6 6 0 0 0 12 0v-4M2 19h6m-6 0 2-2m-2 2 2 2m18-2h-6m6 0-2-2m2 2-2 2"/><circle cx="12" cy="13" r="2"/>',
black:'<circle cx="12" cy="12" r="8" fill="#222" stroke="#222"/><path d="M8 8h.01" stroke="white" stroke-width="2.5"/>',
white:'<circle cx="12" cy="12" r="8" fill="#fff" stroke="#9b9b9b"/>',
tag:'<path d="M3 3h8l10 10-8 8L3 11V3Z"/><circle cx="7.5" cy="7.5" r="1"/>',
ai:'<rect x="5" y="5" width="14" height="14" rx="3"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M9 15l3-6 3 6m-5-2h4"/>',
moon:'<path d="M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z"/><path d="M17 3v4m-2-2h4"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
wifi:'<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0M12 20h.01"/>',
person:'<circle cx="12" cy="6" r="3"/><path d="M6 21v-4a6 6 0 0 1 12 0v4M3 3h3m12 0h3v3M3 18v3h3m12 0h3v-3"/>',
mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3m-4 0h8"/>',
speaker:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
shield:'<path d="m12 3 8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6zM8 12l3 3 5-6"/>',
lens:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5 6 4 4m6 4 4 4"/>',
video:'<rect x="3" y="5" width="13" height="14" rx="2"/><path d="m16 9 5-3v12l-5-3"/>',
bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-8z"/>',
network:icons['sietove-a-it-technologie'],
storage:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8m-8 5h8m-8 5h.01M16 17h.01"/>',
target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
car:icons['zabezpecenie-vozidiel'],
water:'<path d="M12 2C8 8 5 11 5 15a7 7 0 0 0 14 0c0-4-3-7-7-13Z"/>',
compress:'<path d="M3 3h6v6M21 3h-6v6M3 21h6v-6m12 6h-6v-6M3 3l6 6m12-6-6 6M3 21l6-6m12 6-6-6"/>',
temp:'<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0Z M12 10v7"/>',
grid:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M3 15h18M9 3v18m6-18v18"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>'
};
const terms=[
[/^full[\s-]*color[\s-]*starlight$/i,'Full Color','sun','Farebný obraz aj pri veľmi slabom osvetlení. Pri úplnej tme môže byť potrebné doplnkové svetlo.'],
[/^ai[\s-]*series$/i,'AI Series','ai','Produktový rad s inteligentnou analýzou obrazu. Konkrétne funkcie, napríklad rozlišovanie osôb a vozidiel, závisia od modelu.'],
[/^e[\s-]*poe$/i,'ePoE','extendedPower','Rozšírené napájanie cez sieťový kábel od Dahua. Umožňuje prenášať dáta aj napájanie na väčšiu vzdialenosť než bežné PoE pri použití kompatibilného vybavenia.'],
[/^dwdr$/i,'DWDR','digitalContrast','Digitálne vyrovnáva príliš svetlé a tmavé miesta obrazu, aby boli lepšie viditeľné detaily aj pri protisvetle.'],
[/^wdr$/i,'WDR','contrast','Pomáha zachytiť detaily v tmavých aj jasných častiach záberu súčasne, napríklad pri vchode oproti slnku.'],
[/^hdr$/i,'HDR','contrast','Rozširuje rozsah zachytených jasov, aby boli lepšie viditeľné svetlé aj tmavé oblasti obrazu.'],
[/^ip$/i,'IP','ipcam','Sieťová kamera, ktorá prenáša obraz digitálne cez počítačovú sieť. S kompatibilným vybavením možno obraz sledovať aj na diaľku.'],
[/^(?:day[\s/–-]*night|de[nň][\s/–-]*noc|d\s*\/\s*n|icr)$/i,'Deň/noc','daynight','Kamera sa prispôsobuje denným a nočným svetelným podmienkam. V noci môže prepnúť do citlivejšieho čiernobieleho režimu.'],
[/^(?:[23]d[\s-]*)?dnr$/i,'DNR','noise','Redukcia digitálneho šumu. Pomáha vytvoriť čistejší obraz, najmä večer a pri slabom svetle.'],
[/^(?:sd[\s/–-]*micro[\s-]*sd|micro[\s-]*sd(?:hc|xc)?|sd(?:hc|xc)?[\s-]*(?:karta|card)?)$/i,'microSD','microSD','Podpora pamäťovej karty umožňuje ukladať záznam priamo v kamere. Presný typ karty a maximálna kapacita závisia od modelu.'],
[/^full[\s-]*hd$|^fhd$|^1080p$/i,'Full HD','resolution','Rozlíšenie videa 1920 × 1080 pixelov, približne 2 megapixely. Poskytuje detailnejší obraz než bežné HD.'],
[/^hd$|^720p$/i,'HD','resolution','Vysoké rozlíšenie obrazu. Pri označení HD ide zvyčajne o 1280 × 720 pixelov; presné rozlíšenie overte v parametroch modelu.'],
[/^4[\s-]*k$|^uhd$/i,'4K','resolution','Veľmi detailné video, pri kamerách zvyčajne 3840 × 2160 pixelov. Vhodné na zachytenie väčšieho množstva detailov v zábere.'],
[/^hybrid$/i,'Hybrid','hybrid','Kombinuje viac technológií snímania. Pri hybridnej termokamere ide typicky o klasický obraz a termovíziu; presnú kombináciu uvádza detail produktu.'],
[/^zoom$|^(?:optick[ýy]|optical|digit[aá]ln[ýy]|digital)[\s-]*zoom$|^\d+(?:[.,]\d+)?\s*[x×]\s*zoom$/i,'Zoom','zoom','Umožňuje priblížiť vzdialené objekty. Optický zoom využíva objektív, digitálny zväčšuje výrez obrazu. Typ a rozsah priblíženia závisia od kamery.'],
[/^ptz$/i,'PTZ','ptz','Kameru možno na diaľku otáčať, nakláňať a približovať obraz. Rozsah pohybu a typ zoomu závisia od modelu.'],
[/^mikrof[oó]n$|^microphone$/i,'Mikrofón','mic','Kamera podporuje snímanie zvuku. Či má vstavaný mikrofón alebo potrebuje externý mikrofón, uvádza špecifikácia produktu.'],
[/^(?:[cč]ierna|black)(?:[\s-]*(?:farba|color|colour))?$/i,'Čierna','black','Kamera je v čiernom farebnom vyhotovení.'],
[/^(?:biela|white)(?:[\s-]*(?:farba|color|colour))?$/i,'Biela','white','Kamera je v bielom farebnom vyhotovení.'],
[/^termov[ií]zia$/i,'Termo','temp','Kamera sníma tepelné žiarenie, takže môže zobraziť teplotné rozdiely aj bez viditeľného svetla. Možnosť presného merania teploty závisí od modelu.'],
[/^poe(?:\+{1,2})?$/i,'PoE','ethernet','Jediným kompatibilným sieťovým káblom možno prenášať obraz aj napájať kameru. Potrebný je vhodný PoE switch alebo injektor.'],
[/acu\s*sense/i,'AcuSense','ai','Analytika obrazu Hikvision, ktorá pri podporovaných funkciách pomáha rozlišovať osoby a vozidlá od iných pohybov.'],
[/color\s*vu/i,'ColorVu','sun','Technológia Hikvision pre farebný obraz pri slabom osvetlení. Podmienky a potreba doplnkového svetla závisia od modelu.'],
[/dark\s*fighter/i,'DarkFighter','moon','Technológia Hikvision na zlepšenie obrazu pri slabom osvetlení.'],
[/dark\s*light/i,'DarkLight','moon','Technológia zlepšenia obrazu v náročných svetelných podmienkach; konkrétne vlastnosti závisia od modelu.'],
[/wiz\s*sense/i,'WizSense','ai','Analytické funkcie Dahua založené na umelej inteligencii, vrátane klasifikácie osôb a vozidiel pri podporovaných zariadeniach.'],
[/wiz\s*mind/i,'WizMind','ai','Rad pokročilých analytických funkcií Dahua. Rozsah analýzy závisí od zariadenia.'],
[/full[\s-]*color/i,'Full Color','sun','Farebné snímanie pri slabom osvetlení, často s možnosťou doplnkového bieleho svetla.'],
[/starlight/i,'Starlight','moon','Technológia určená na zlepšenie citlivosti a obrazu pri slabom osvetlení.'],
[/smart[\s-]*dual[\s-]*light|hybrid[\s-]*light|dual[\s-]*light/i,'Hybrid Light','sun','Kombinácia infračerveného a viditeľného prisvietenia. Režimy a automatické prepínanie závisia od modelu.'],
[/\b(smd|smart motion detection)\b/i,'SMD','person','Inteligentná detekcia pohybu, ktorá môže obmedziť falošné upozornenia pomocou klasifikácie objektov.'],
[/\b(iv[s]|vca|perimeter|perimetr)\b/i,'IVS / VCA','target','Analytika videa, napríklad prekročenie virtuálnej čiary alebo vstup do nastavenej zóny.'],
[/\b(ai|deep learning|umel[áa] inteligencia)\b/i,'AI','ai','Algoritmy umelej inteligencie určené na analýzu obrazu alebo udalostí.'],
[/\b(wdr|dwdr|hdr)\b/i,'WDR','sun','Vyrovnávanie rozdielov medzi svetlými a tmavými časťami obrazu.'],
[/\b(ir|infrared|infr[aá])\b|infra[cč]erven/i,'IR','moon','Infračervený prísvit umožňuje snímanie v tme, spravidla v čiernobielom režime.'],
[/\bpoe\b/i,'PoE','bolt','Napájanie a prenos dát prostredníctvom kompatibilného ethernetového kábla.'],
[/\bwi[\s-]?fi\b|wireless/i,'Wi-Fi','wifi','Bezdrôtové sieťové pripojenie. Podporované frekvencie a štandardy závisia od modelu.'],
[/\bptz\b/i,'PTZ','target','Diaľkové ovládanie otáčania, nakláňania a priblíženia kamery.'],
[/\b(anpr|lpr|alpr)\b|rozpozn[aá]vanie e[cč]v/i,'ANPR','car','Automatické rozpoznávanie evidenčných čísel vozidiel pri vhodných podmienkach.'],
[/\b(onvif)\b/i,'ONVIF','network','Štandard komunikácie sieťových bezpečnostných zariadení. Kompatibilita závisí od podporovaného profilu.'],
[/h[ .-]?265|h[ .-]?264/i,'Kodek','compress','Formát kompresie videa, ktorý ovplyvňuje dátový tok a nároky na úložisko.'],
[/mikrof[oó]n|microphone|audio in/i,'Audio','mic','Zariadenie podporuje snímanie alebo vstup zvuku podľa konkrétnej špecifikácie.'],
[/two[\s-]*way audio|obojsmern|reproduktor/i,'Audio','speaker','Obojsmerný zvuk alebo zvukový výstup podľa konkrétnej špecifikácie.'],
[/\bip\s*6[5-9]\b|\bik\s*10\b/i,'Krytie','shield','Trieda ochrany zariadenia pred vonkajšími vplyvmi alebo mechanickým nárazom.'],
[/\b4g\b|\blte\b|\b5g\b/i,'LTE / 5G','wifi','Mobilné dátové pripojenie. Vyžaduje kompatibilnú sieť a spravidla SIM kartu.'],
[/\btherm|term[oá]/i,'Termo','temp','Snímanie tepelného žiarenia; možnosti merania teploty závisia od typu zariadenia.']
];
const fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
function resolveTerm(name){
 const value=norm(name);
 const mp=value.match(/^(\d+(?:[.,]\d+)?)\s*(?:mpx?|megapixel(?:ov|y|s)?)$/i);
 if(mp){const n=mp[1].replace('.',',');return [null,n+' Mpx','resolution','Rozlíšenie snímača približne '+n+' megapixelov. Vyššie rozlíšenie môže zachytiť viac detailov; výsledok ovplyvňuje aj objektív, svetlo a kompresia.'];}
 return terms.find(t=>t[0].test(value));
}
const key='isys-svg-tech-v1:',ttl=3600000,cache=new Map(),queue=[],seen=new WeakMap();let active=0,dialog;
function parse(doc){const all=[];const add=e=>{if(!e)return;const c=e.cloneNode(true);for(const br of c.querySelectorAll('br'))br.replaceWith(';');for(const li of c.querySelectorAll('li'))li.append(';');for(const t of c.textContent.split(/[,;|\n]+/)){const v=norm(t);if(v&&!all.some(x=>fold(x)===fold(v)))all.push(v);}};
for(const tr of doc.querySelectorAll('tr')){const cells=[...tr.children].filter(e=>/^(TH|TD)$/.test(e.tagName));if(cells.length>=2&&/^technologi(?:e|a|es|y)$/.test(fold(cells[0].textContent).replace(/:$/,'')))cells.slice(1).forEach(add);}
for(const dt of doc.querySelectorAll('dt'))if(/^technologi(?:e|a|es|y)$/.test(fold(dt.textContent).replace(/:$/,''))&&dt.nextElementSibling?.tagName==='DD')add(dt.nextElementSibling);
return all.slice(0,40);}
function load(url){if(cache.has(url))return cache.get(url);try{const x=JSON.parse(sessionStorage.getItem(key+url)||'null');if(x&&Date.now()-x.t<ttl&&Array.isArray(x.v))return Promise.resolve(x.v);}catch{}
const p=new Promise((resolve,reject)=>{queue.push({url,resolve,reject});pump();});cache.set(url,p);p.catch(()=>cache.delete(url));return p;}
function pump(){while(active<3&&queue.length){const job=queue.shift();active++;const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);fetch(job.url,{credentials:'same-origin',signal:controller.signal}).then(r=>{if(!r.ok||sameUrl(r.url)!==job.url)throw Error('Product unavailable');return r.text();}).then(html=>{const doc=new DOMParser().parseFromString(html,'text/html');if(!doc.querySelector('#product-detail-form,.p-detail-inner,.p-info-wrapper'))throw Error('Not product detail');const v=parse(doc);try{sessionStorage.setItem(key+job.url,JSON.stringify({t:Date.now(),v}));}catch{}job.resolve(v);}).catch(job.reject).finally(()=>{clearTimeout(timeout);active--;pump();});}}
function popup(name,term){if(!dialog){dialog=document.createElement('dialog');dialog.className='isys-tech-popup';dialog.setAttribute('aria-label','Vysvetlenie technológie');dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});document.body.append(dialog);}
const close=document.createElement('button');close.type='button';close.className='isys-tech-popup-close';close.textContent='×';close.setAttribute('aria-label','Zavrieť');close.onclick=()=>dialog.close();const h=document.createElement('h2');h.textContent=name;const p=document.createElement('p');p.textContent=term?term[3]:'Pre tento parameter zatiaľ nemáme samostatné vysvetlenie. Jeho presný význam si môžete overiť v technických údajoch produktu alebo v slovníku.';const a=document.createElement('a');a.href='/technicke-pojmy/';a.target='_blank';a.rel='noopener';a.textContent='Technické pojmy';dialog.replaceChildren(close,h,p,a);if(!dialog.open)dialog.showModal();}
function render(card,values){const image=card.querySelector('a.image');if(!image||!values.length||card.querySelector('.isys-tech-grid'))return;const grid=document.createElement('div');grid.className='isys-tech-grid';grid.setAttribute('aria-label','Technológie produktu');
for(const name of values){const term=resolveTerm(name);const b=document.createElement('button');b.type='button';b.className='isys-tech-icon';b.dataset.techName=name;b.title=term?name+' — '+term[3]:name;b.setAttribute('aria-label','Vysvetlenie: '+name);b.innerHTML=svg(shape[term?.[2]||'tag']);const s=document.createElement('span');s.textContent=term?.[1]||name;b.append(s);b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();popup(name,term);});grid.append(b);}image.after(grid);}
function process(card){const a=card.querySelector('a.name[href],a.image[href]');const u=a&&sameUrl(a.getAttribute('href'));if(!u||seen.get(card)===u)return;seen.set(card,u);load(u).then(v=>{if(card.isConnected&&sameUrl(card.querySelector('a.name[href],a.image[href]')?.getAttribute('href'))===u)render(card,v);}).catch(()=>{seen.delete(card);});}
const io='IntersectionObserver' in window?new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){io.unobserve(e.target);process(e.target);}}, {rootMargin:'250px'}):null;
function scan(){menu();for(const card of document.querySelectorAll('.products .product,.products-block .product')){if(card.querySelector('.isys-tech-grid'))continue;const u=sameUrl(card.querySelector('a.name[href],a.image[href]')?.getAttribute('href'));if(!u||seen.get(card)===u)continue;io?io.observe(card):process(card);}}
function start(){scan();let timer;const schedule=()=>{clearTimeout(timer);timer=setTimeout(scan,100);};for(const e of ['ShoptetDOMPageContentLoaded','ShoptetDOMPageMoreProductsLoaded','ShoptetDOMCartContentLoaded'])document.addEventListener(e,schedule);if(window.jQuery)window.jQuery(document).on('ShoptetDOMPageContentLoaded ShoptetDOMPageMoreProductsLoaded ShoptetDOMCartContentLoaded',schedule);new MutationObserver(ms=>{if(ms.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&!n.closest('.isys-tech-grid,.isystems-category-icon,.isys-tech-popup,[class^="isy-cmp-"]'))))schedule();}).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();


/* iSystems v6: show all informational top-bar links on desktop. */
(()=>{
'use strict';
if(window.__isysTopLinksV1)return;window.__isysTopLinksV1=true;
const required=['/kontakty/','/o-nas/','/referencie/','/obchodne-podmienky/'];
const cls='isys-top-links', rootClass='isys-top-links-root';
const normalize=s=>String(s||'').replace(/\s+/g,' ').trim();
const pathOf=a=>{try{return new URL(a.href,location.href).pathname.replace(/\/?$/,'/');}catch{return '';}};
const isLink=a=>{const href=a.getAttribute('href')||'';return !a.closest('.'+cls)&&normalize(a.textContent)&&!href.startsWith('#')&&/^https?:$/.test(a.protocol);};
const anchors=root=>[...root.querySelectorAll('a[href]')].filter(isLink);
const containsRequired=root=>required.every(p=>anchors(root).some(a=>pathOf(a)===p));
function findRoot(){
 const bars=[...document.querySelectorAll('.top-navigation-bar,.top-navigation,.header-top,#top-navigation')];
 const known=[...document.querySelectorAll('.top-navigation-menu')];
 for(const root of known)if(containsRequired(root)&&!root.querySelector('a[href^="tel:"],a[href^="mailto:"],form'))return root;
 for(const bar of bars){
   const first=anchors(bar).find(a=>pathOf(a)===required[0]);
   for(let p=first?.parentElement;p&&p!==bar;p=p.parentElement){
     if(!containsRequired(p))continue;
     if(!p.querySelector('a[href^="tel:"],a[href^="mailto:"],form')&&!p.querySelector('.navigation-buttons,.search,.site-name'))return p;
   }
 }
 return null;
}
function alignTopBar(root){
 const bar=root.closest('.top-navigation-bar,.top-navigation,.header-top,#top-navigation');
 const scopes=[...new Set([bar,...(bar?[...bar.parentElement?.querySelectorAll('.top-navigation-bar,.top-navigation,.header-top,#top-navigation')||[]]:[]),...document.querySelectorAll('.top-navigation-bar,.top-navigation,.header-top,#top-navigation')].filter(Boolean))];
 const phone=scopes.flatMap(scope=>[...scope.querySelectorAll('a[href^="tel:"]')]).find(a=>a.getClientRects().length&&!root.contains(a));
 if(!phone)return;
 let row=root.parentElement;
 while(row&&!row.contains(phone))row=row.parentElement;
 if(!row||row===document.body||row===document.documentElement||row.querySelector('.navigation-buttons,.site-name,form'))return;
 const branch=(el)=>{while(el&&el.parentElement!==row)el=el.parentElement;return el;};
 const menu=branch(root),support=branch(phone);
 if(!menu||!support||menu===support)return;
 for(const el of document.querySelectorAll('.isys-top-row,.isys-top-support,.isys-top-menu-branch')){
   if(el!==row)el.classList.remove('isys-top-row');
   if(el!==support)el.classList.remove('isys-top-support');
   if(el!==menu)el.classList.remove('isys-top-menu-branch');
 }
 row.classList.add('isys-top-row');support.classList.add('isys-top-support');menu.classList.add('isys-top-menu-branch');
}
function render(){
 const root=findRoot();if(!root)return;
 alignTopBar(root);
 const existing=[...root.children].find(e=>e.classList.contains(cls));
 const seen=new Set(), links=anchors(root).filter(a=>{const key=a.href;if(seen.has(key))return false;seen.add(key);return true;});
 if(links.length<required.length)return;
 const signature=JSON.stringify(links.map(a=>[a.href,normalize(a.textContent),a.target,a.getAttribute('aria-current')]));
 if(existing?.dataset.signature===signature)return;
 const sample=links.find(a=>a.getClientRects().length)||links[0];
 const style=getComputedStyle(sample);
 const flat=document.createElement(root.matches('ul,ol')?'li':'nav');
 flat.className=cls;flat.dataset.signature=signature;flat.setAttribute('aria-label','Informačné menu');
 for(const prop of ['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','textTransform','color'])flat.style[prop]=style[prop];
 for(const source of links){
   const a=document.createElement('a');a.href=source.href;a.textContent=normalize(source.textContent);
   for(const name of ['target','rel','title','aria-current'])if(source.hasAttribute(name))a.setAttribute(name,source.getAttribute(name));
   if(a.target==='_blank'&&!a.rel)a.rel='noopener';
   flat.append(a);
 }
 if(existing)existing.replaceWith(flat);else root.append(flat);
 root.classList.add(rootClass);
}
function start(){render();let timer;const schedule=()=>{clearTimeout(timer);timer=setTimeout(render,100);};
 document.addEventListener('ShoptetDOMPageContentLoaded',schedule);
 window.addEventListener('resize',schedule,{passive:true});
 new MutationObserver(records=>{if(records.some(r=>r.target.nodeType===1&&r.target.closest('.top-navigation-bar,.top-navigation-menu,.top-navigation,.header-top,#top-navigation')&&[...r.addedNodes].some(n=>n.nodeType===1&&!n.classList.contains(cls))))schedule();}).observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();


/* iSystems v9 — product detail UX, preserving Shoptet's native purchase form. */
(()=>{
'use strict';
if(window.__isysDetailUXV1)return;window.__isysDetailUXV1=true;
const P='isys-pdp-', norm=s=>String(s||'').replace(/\s+/g,' ').trim();
const fold=s=>norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/:\s*$/,'');
const q=(root,sel)=>root?.querySelector(sel);
const all=(root,sel)=>[...root.querySelectorAll(sel)];
const mark=(el,cls)=>{if(el)el.classList.add(P+cls);return el;};
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=P+cls;if(text!==undefined)e.textContent=text;return e;};
const hasContent=el=>!!el&&(!!norm(el.textContent)||!!q(el,'img[src],video,iframe,svg,button,input,select,a[href]'));
const emptyValue=v=>!v||/^(?:[-–—]+|n\/a|neuveden[eé])$/i.test(v);
const rowData=table=>all(table,'tr').map(row=>{const cells=[...row.children].filter(e=>e.matches('th,td'));return {row,label:norm(cells[0]?.textContent).replace(/:$/,''),value:norm(cells[1]?.textContent),cells};}).filter(r=>r.cells.length===2&&r.label);
function parameterTable(){
 const candidates=all(document,'.extended-description table,.detail-parameters table,table.detail-parameters,.p-detail-parameters table,table.p-detail-parameters,.param-table,[data-testid="productParameters"] table');
 const headings=all(document,'#description h2,#description h3,#description h4,.extended-description h2,.extended-description h3,.extended-description h4,.p-detail-tabs-wrapper h2,.p-detail-tabs-wrapper h3');
 for(const h of headings){if(/^(dodatocne|technicke|produktove|dopl[nň]ujuce) parametre$/.test(fold(h.textContent))){
   let el=h.nextElementSibling;
   for(let i=0;el&&i<3;i++,el=el.nextElementSibling){const t=el.matches('table')?el:q(el,'table');if(t&&rowData(t).length){mark(h,'param-heading');return t;}}
 }}
 return candidates.filter(t=>rowData(t).length>=1&&!t.closest('.isy-cmp-dialog,.products')).sort((a,b)=>rowData(b).length-rowData(a).length)[0]||null;
}
function setupParameters(table){
 if(!table)return;
 mark(table,'parameters');
 const parent=table.closest('.extended-description,.detail-parameters,.p-detail-parameters')||table.parentElement;
 if(parent!==table&&!parent.matches('form,td,th'))mark(parent,'param-section');
 let heading=parent===table?null:all(parent,'h2,h3,h4').find(h=>/parametr/i.test(h.textContent));
 if(!heading){
   const prev=table.previousElementSibling;
   if(prev?.matches('h2,h3,h4'))heading=prev;
 }
 if(heading){mark(heading,'param-heading');if(!heading.id)heading.id='isys-technical-parameters';}
 else if(!table.id)table.id='isys-technical-parameters';
 const description=table.closest('.extended-description');
 if(description&&description.parentElement){
   const layout=description.parentElement;
   const basic=[...layout.children].find(e=>e.matches('.basic-description'));
   if(basic){mark(layout,'description-layout');mark(basic,'description-main');mark(description,'description-params');}
 }
 const rows=rowData(table);
 for(const {cells} of rows){
   if(cells[0].matches('th')&&!cells[0].hasAttribute('scope'))cells[0].scope='row';
 }
 // A search for larger specification tables, leaving the original native rows in place.
 let tools=table.previousElementSibling;
 if(!tools?.classList.contains(P+'param-tools'))tools=null;
 if(rows.length>=12&&!tools){
   tools=make('div','param-tools');
   const label=make('label','param-search-label','Nájsť parameter');
   const input=make('input','param-search');input.type='search';input.placeholder='Napr. rozlíšenie, Wi-Fi, napájanie';input.autocomplete='off';input.id='isys-pdp-param-search';label.htmlFor=input.id;
   const status=make('span','param-count');status.setAttribute('aria-live','polite');
   tools.append(label,input,status);table.before(tools);
   const apply=()=>{const words=fold(input.value).split(/\s+/).filter(Boolean);let n=0;for(const r of rowData(table)){
     const match=words.every(word=>fold(r.label+' '+r.value).includes(word));r.row.classList.toggle(P+'filtered',!match);if(match)n++;
   }status.textContent=n+' / '+rowData(table).length+' parametrov';};
   input.addEventListener('input',apply);apply();
 }else if(tools){const input=q(tools,'input');if(input)input.dispatchEvent(new Event('input'));}
}
const priorities=[
 [/^(maximalne rozlisenie|rozlisenie|rozlisenie snimaca)$/,'Rozlíšenie'],
 [/^(objektiv|ohniskova vzdialenost)$/,'Objektív'],
 [/^(dosah prisvietenia|ir dosah|dosah ir)$/,'Nočné videnie'],
 [/^(typ pamate|pamatova karta|lokalne ulozisko)$/,'Úložisko'],
 [/^(prostredie|umiestnenie|stupen krytia|krytie)$/,'Prostredie / krytie'],
 [/^(wifi specifikacia|wi-fi|wifi|sietove pripojenie)$/,'Wi-Fi'],
 [/^(kapacita|kapacita disku|vykon|pocet portov|pocet kanalov|napajanie|rozmery)$/,'']
];
function highlights(table,info,short,form){
 if(!table||!info)return;
 let host=q(info,'.'+P+'highlights');
 const rows=rowData(table), chosen=[];
 for(const [rx,label] of priorities){
   const r=rows.find(x=>rx.test(fold(x.label))&&!emptyValue(x.value)&&x.value.length<=85);
   if(r&&!chosen.some(x=>x.row===r.row))chosen.push({...r,title:label||r.label});
   if(chosen.length===4)break;
 }
 if(chosen.length<2){host?.remove();return;}
 const signature=JSON.stringify(chosen.map(r=>[r.title,r.value]));
 if(host?.dataset.signature===signature)return;
 if(!host)host=make('section','highlights');
 host.dataset.signature=signature;host.setAttribute('aria-label','Kľúčové parametre');
 const title=make('div','highlights-title','Kľúčové parametre');
 const grid=make('dl','highlights-grid');
 for(const r of chosen){const item=make('div','highlight');item.append(make('dt','highlight-label',r.title),make('dd','highlight-value',r.value));grid.append(item);}
 const more=make('button','params-link','Všetky technické parametre');more.type='button';
 more.addEventListener('click',()=>{
   // Use the existing description tab if parameters are in an inactive tab.
   const panel=table.closest('.tab-pane,[role="tabpanel"]');
   if(panel&&panel.id&&!table.getClientRects().length){
     const tab=all(document,'a[href],button[data-target],button[aria-controls]').find(el=>el.getAttribute('href')==='#'+panel.id||el.getAttribute('data-target')==='#'+panel.id||el.getAttribute('aria-controls')===panel.id);
     tab?.click();
   }
   const target=table.closest('.'+P+'param-section')||table;
   requestAnimationFrame(()=>requestAnimationFrame(()=>target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})));
 });
 host.replaceChildren(title,grid,more);
 if(!host.isConnected){
   const shortValid=short&&hasContent(short)&&short.parentElement===info;
   const buy=all(info,'.p-final-price-wrapper,.p-price,.prices,.price-final,.availability,.availability-value,.add-to-cart').find(e=>!e.closest('.'+P+'highlights'));
   let anchor=buy;while(anchor&&anchor.parentElement!==info)anchor=anchor.parentElement;
   if(shortValid)short.after(host);
   else if(anchor)anchor.before(host);
   else if(form&&info.contains(form))form.before(host);
   else info.append(host);
 }
}
let stickyGallery=null,stickyHeader=null,stickyObserver=null;
function updateGalleryOffset(){
 if(!stickyGallery?.isConnected)return;
 let offset=20;
 if(stickyHeader?.isConnected){
   const parts=[stickyHeader,...stickyHeader.querySelectorAll('.header-top,.header-bottom,.navigation-wrapper,.navigation-buttons,.top-navigation-bar,.header-inner')];
   for(const el of parts){
     const s=getComputedStyle(el),r=el.getBoundingClientRect();
     if((s.position==='fixed'||s.position==='sticky')&&r.height>0&&r.top<=Math.max(0,parseFloat(s.top)||0)+2&&r.bottom>0&&r.bottom<window.innerHeight*.55)offset=Math.max(offset,Math.ceil(r.bottom)+16);
   }
 }
 const height=stickyGallery.getBoundingClientRect().height;
 const top=Math.min(offset,Math.max(16,window.innerHeight-height-16));
 stickyGallery.style.setProperty('--isys-gallery-top',top+'px');
}
function setupStickyGallery(gallery,info){
 if(!gallery||!info||gallery.contains(info)||info.contains(gallery))return;
 let row=gallery.parentElement;
 while(row&&!row.contains(info))row=row.parentElement;
 if(!row||row===document.body||row===document.documentElement||!row.closest('#product-detail-form,.p-detail-inner,.p-detail,.p-detail-wrapper'))return;
 const branch=el=>{while(el&&el.parentElement!==row)el=el.parentElement;return el;};
 const left=branch(gallery),right=branch(info);
 if(!left||!right||left===right)return;
 if(stickyGallery!==left){
   stickyGallery?.classList.remove(P+'sticky-gallery');
   for(const el of document.querySelectorAll('.'+P+'sticky-row,.'+P+'sticky-unclip'))el.classList.remove(P+'sticky-row',P+'sticky-unclip');
   stickyObserver?.disconnect();
   stickyGallery=left;stickyHeader=document.querySelector('#header');
   mark(row,'sticky-row');mark(left,'sticky-gallery');
   // A non-scrolling overflow wrapper otherwise becomes the sticky containing scrollport.
   for(let el=row;el&&el!==document.body;el=el.parentElement){
     if(!el.closest('#product-detail-form,.p-detail-inner,.p-detail,.p-detail-wrapper,#content,.content-wrapper'))break;
     const s=getComputedStyle(el);
     if(/hidden|auto|scroll/.test(s.overflowX+' '+s.overflowY)&&el.scrollHeight<=el.clientHeight+2&&el.scrollWidth<=el.clientWidth+2)mark(el,'sticky-unclip');
   }
   if(typeof ResizeObserver==='function'){
     stickyObserver=new ResizeObserver(updateGalleryOffset);stickyObserver.observe(left);
     if(stickyHeader)stickyObserver.observe(stickyHeader);
   }
 }
 updateGalleryOffset();
}
function groupPurchase(info,form,nativeBuy,price){
 if(!info||!nativeBuy)return;
 const final=q(info,'.price-final')||q(form,'.price-final');
 if(!final)return;
 // Prefer the native price wrapper containing both VAT-inclusive and VAT-exclusive values.
 let priceNode=final.closest('.p-final-price-wrapper,.p-price,.prices,.p-price-wrapper')||price||final;
 if(!info.contains(priceNode))return;
 const secondary=q(info,'.price-additional');
 if(secondary&&!priceNode.contains(secondary)){
   let p=priceNode.parentElement;
   while(p&&p!==info&&!p.contains(secondary))p=p.parentElement;
   if(p&&p!==info&&!p.contains(nativeBuy)&&!p.querySelector('h1,.p-short-description,.isys-pdp-highlights,.p-tools'))priceNode=p;
 }
 const status=q(info,'.availability-wrapper,.availability-value,.availability,.p-availability,[data-testid="productAvailability"]');
 let availability=status?.closest('.availability-wrapper,.p-availability,.availability-row,.availability')||status;
 // Keep the stock quantity with the original availability message.
 if(availability&&availability.parentElement!==info&&availability.parentElement?.querySelector('.availability-amount,.availability-count,.stock-amount')&&!availability.parentElement.contains(nativeBuy)&&!availability.parentElement.contains(priceNode))availability=availability.parentElement;
 const nodes=[priceNode,availability,nativeBuy].filter(e=>e&&info.contains(e));
 let parent=nodes[0].parentElement;
 while(parent&&!nodes.every(e=>parent.contains(e)))parent=parent.parentElement;
 if(!parent||!info.contains(parent))return;
 const dangerous='h1,.p-short-description,.short-description,.isys-pdp-highlights,.p-tools,.isy-cmp-detail-actions,.p-image-wrapper,.p-image,.products,form';
 const previous=parent.closest('.'+P+'purchase-panel');
 if(previous&&nodes.every(n=>previous.contains(n)))return;
 // Reuse a dedicated native purchase container when it already holds all required controls.
 if(parent!==info&&!parent.matches('table,tbody,tr,td,th,ul,ol,form')&&!parent.querySelector(dangerous)&&(!form||!form.contains(parent)||nodes.every(n=>n.closest('form')===form))){
   mark(parent,'purchase-panel');parent.setAttribute('role','group');parent.setAttribute('aria-label','Cena, dostupnosť a nákup');
   return;
 }
 if(parent.matches('table,tbody,tr,td,th,ul,ol,select'))return;
 const branch=el=>{while(el&&el.parentElement!==parent)el=el.parentElement;return el;};
 const units=[...new Set(nodes.map(branch).filter(Boolean))];
 if(!units.length)return;
 const children=[...parent.children], indices=units.map(el=>children.indexOf(el));
 const range=children.slice(Math.min(...indices),Math.max(...indices)+1);
 // Do not move unrelated sections, native forms, or the short description.
 if(range.some(el=>el.matches(dangerous)||el.querySelector(dangerous)))return;
 const panel=make('div','purchase-panel');panel.setAttribute('role','group');panel.setAttribute('aria-label','Cena, dostupnosť a nákup');
 range[0].before(panel);
 // Move original DOM nodes, never clone prices or inputs. Their native form and listeners remain intact.
 for(const el of range)panel.append(el);
}
function setupBuy(){
 const form=document.querySelector('#product-detail-form');
 const info=document.querySelector('.p-detail-inner .p-info-wrapper,.p-info-wrapper');
 if(!info)return;
 mark(info,'info');
 const heading=q(info,'h1')||document.querySelector('#content h1');mark(heading,'title');
 const short=q(info,'.p-short-description,.short-description,[data-testid="productShortDescription"]');
 if(short){short.classList.toggle(P+'empty',!hasContent(short));mark(short,'short');}
 const gallery=document.querySelector('.p-detail-inner .p-image-wrapper,.p-detail-inner .p-image,.p-image-wrapper');mark(gallery,'gallery');
 const detail=document.querySelector('.p-detail-inner');mark(detail,'hero');
 setupStickyGallery(gallery,info);
 const nativeBuy=q(info,'.add-to-cart')||q(form,'.add-to-cart');
 const mainButton=q(nativeBuy,'.add-to-cart-button,.btn-conversion,button[type="submit"]')||q(info,'.add-to-cart-button');
 if(nativeBuy&&mainButton){mark(nativeBuy,'buy');mark(mainButton,'cta');mark(q(nativeBuy,'.quantity'), 'quantity');}
 const price=q(info,'.p-final-price-wrapper,.p-price,.prices')||q(form,'.p-final-price-wrapper,.p-price,.prices');mark(price,'price-block');
 for(const el of all(info,'.price-final,.price-additional,.availability-value,.availability,.p-code,.p-manufacturer,.p-tools,.stars-wrapper')){
   if(el.closest('.products,.isy-cmp-dialog'))continue;
   if(el.matches('.price-final'))mark(el,'price-main');
   if(el.matches('.price-additional'))mark(el,'price-secondary');
   if(el.matches('.availability-value,.availability'))mark(el,'availability');
   if(el.matches('.p-code,.p-manufacturer,.stars-wrapper'))mark(el,'meta');
   if(el.matches('.p-tools'))mark(el,'tools');
 }
 // Empty placeholder tables / unit-price lines only in the main detail, never hide real variant controls or data.
 for(const t of all(info,'table'))if(!hasContent(t)&&!t.closest('.'+P+'highlights'))mark(t,'empty');
 for(const el of all(info,'.price-measure,.price-per-unit,.unit-price,.price-unit,.price-measure-wrapper')){
   const empty=/^jednotkova cena\s*:?$/.test(fold(el.textContent))&&!q(el,'input,select,button,img');
   el.classList.toggle(P+'empty',empty);
 }
 const table=parameterTable();
 setupParameters(table);
 highlights(table,info,short,form);
 groupPurchase(info,form,nativeBuy,price);
}
function start(){if(!document.body.classList.contains('type-detail')&&!document.querySelector('#product-detail-form'))return;
 setupBuy();let timer,stickyFrame=0;
 const scheduleSticky=()=>{if(!stickyFrame)stickyFrame=requestAnimationFrame(()=>{stickyFrame=0;updateGalleryOffset();});};
 window.addEventListener('scroll',scheduleSticky,{passive:true});
 window.addEventListener('resize',scheduleSticky,{passive:true});
 const schedule=()=>{clearTimeout(timer);timer=setTimeout(setupBuy,120);};
 for(const ev of ['ShoptetDOMPageContentLoaded','ShoptetDOMPageMoreProductsLoaded','ShoptetVariantChange','ShoptetDOMCartContentLoaded'])document.addEventListener(ev,schedule);
 if(window.jQuery)window.jQuery(document).on('ShoptetDOMPageContentLoaded ShoptetVariantChange ShoptetDOMCartContentLoaded',schedule);
 new MutationObserver(rs=>{if(rs.some(r=>r.target.nodeType===1&&!r.target.closest('.'+P+'highlights,.'+P+'param-tools,.isy-cmp-dialog,.isy-cmp-bar')&&[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!String(n.className).includes(P))))schedule();}).observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* iSystem: pin tall filter panels at their lower edge, within the content row. */
(() => {
  function initSidebar() {
    if (!document.body.matches('.type-category, .type-detail') ||
        document.getElementById('isy-sidebar-style')) return;
    const style = document.createElement('style');
    style.id = 'isy-sidebar-style';
    style.textContent = `
      @media (min-width: 992px) {
        body:is(.type-category,.type-detail) .overall-wrapper:has(.isy-pin-sidebar) {
          overflow-x: clip !important;
          overflow-y: visible !important;
        }
        .content-wrapper-in > aside.sidebar-left:has(> .isy-pin-sidebar) {
          align-self: stretch;
        }
        aside.sidebar-left > .sidebar-inner.isy-pin-sidebar {
          position: sticky;
          /* Keep flyouts above the sticky product gallery and its zoom overlay. */
          z-index: 10;
          top: min(var(--isy-menu-top), calc(100vh - var(--isy-menu-height) - 16px));
          top: min(var(--isy-menu-top), calc(100dvh - var(--isy-menu-height) - 16px));
        }
      }`;
    document.head.appendChild(style);
    const desktop = matchMedia('(min-width: 992px)');
    let panel, frame;
    function measure() {
      frame = 0;
      if (!panel?.isConnected || !desktop.matches) return;
      const height = Math.ceil(panel.getBoundingClientRect().height);
      if (!height) return;
      let top = document.body.classList.contains('admin-logged') ? 56 : 16;
      for (const el of document.querySelectorAll('#header, #header .header-top, #header .header-bottom, .top-navigation-bar, #header .navigation-wrapper')) {
        const s = getComputedStyle(el);
        if (s.position !== 'fixed' && s.position !== 'sticky') continue;
        const r = el.getBoundingClientRect();
        if (r.height && r.bottom > 0 && r.bottom < innerHeight * .55)
          top = Math.max(top, Math.ceil(r.bottom) + 16);
      }
      panel.style.setProperty('--isy-menu-height', height + 'px');
      panel.style.setProperty('--isy-menu-top', top + 'px');
      panel.classList.add('isy-pin-sidebar');
    }
    function schedule() {
      if (!frame && desktop.matches) frame = requestAnimationFrame(measure);
    }
    const observer = new ResizeObserver(schedule);
    function bind() {
      observer.disconnect();
      panel = document.querySelector('.content-wrapper-in > aside.sidebar-left > .sidebar-inner');
      if (!panel || !desktop.matches) return;
      observer.observe(panel);
      const header = document.querySelector('#header');
      if (header) observer.observe(header);
      schedule();
    }
    desktop.addEventListener('change', bind);
    window.addEventListener('resize', schedule, {passive:true});
    document.addEventListener('ShoptetDOMPageContentLoaded', bind);
    new MutationObserver(() => {
      if (panel && !panel.isConnected) bind();
      else if (!panel && document.querySelector('aside.sidebar-left > .sidebar-inner')) bind();
    }).observe(document.body, {subtree:true, childList:true});
    bind();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSidebar, {once:true});
  else initSidebar();
})();

/* Catalogue view preference and Orion cart icon */
(() => {
  const key = 'isy.catalog.view';
  const modes = ['5','4','3','list'];
  let view = '5';
  try {
    const saved = localStorage.getItem(key);
    if (modes.includes(saved)) view = saved;
  } catch {}
  const root = document.documentElement;
  root.dataset.isyView = view;
  const style = document.createElement('style');
  style.textContent = `
    .isy-views {display:none}
    .products .p-tools button.add-to-cart-button[data-testid="buttonAddToCart"] > span {
      position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap;
    }
    .products .p-tools button.add-to-cart-button[data-testid="buttonAddToCart"] {
      align-items:center; justify-content:center; padding-inline:6px; min-width:42px;
    }
    .products .p-tools button.add-to-cart-button[data-testid="buttonAddToCart"]::before {
      content:""; display:block; position:static; flex:none; margin:0; width:24px; height:24px;
      background:var(--isy-cart-icon,url("https://cdn.myshoptet.com/usr/shoptet.tomashlad.eu/user/documents/extras/orion/img/cart.svg?v6")) center/contain no-repeat;
      filter:brightness(0) invert(1);
    }
    @media(min-width:1200px){
      #category-header .isy-views {display:flex;align-items:center;gap:3px;margin-left:16px;flex:none}
      .isy-views button {display:grid;place-items:center;width:36px;height:34px;padding:0;border:1px solid #dce5ef;border-radius:5px;background:white;color:#435368}
      .isy-views button:hover {color:#2174ca;border-color:#297cdb}
      .isy-views button[aria-pressed=true] {color:white;background:#297cdb;border-color:#297cdb}
      .isy-views button:focus-visible {outline:2px solid #143a64;outline-offset:2px}
      html[data-isy-view="4"] {--isy-column:25%}
      html[data-isy-view="3"] {--isy-column:calc(100% / 3)}
      html[data-isy-view="list"] {--isy-column:100%}
      html[data-isy-view] #products.products-page.products-block > .product {
        flex:0 0 var(--isy-column,20%);width:var(--isy-column,20%);max-width:var(--isy-column,20%);
      }
      html[data-isy-view=list] #products .product .p {flex-direction:row;align-items:center;padding:12px 8px;gap:18px;height:auto;min-height:0}
      html[data-isy-view=list] #products .p > .image {flex:0 0 158px;width:158px;height:136px;padding:0;margin:0}
      html[data-isy-view=list] #products .p > .image img {width:100%;height:100%;object-fit:contain}
      html[data-isy-view=list] #products .p > .p-in {flex:1;min-width:0;display:grid;grid-template-columns:minmax(0,1fr) 225px;align-items:center;gap:18px;padding:0 10px 0 0}
      html[data-isy-view=list] #products .p-in-in {align-items:flex-start;text-align:left;min-width:0}
      html[data-isy-view=list] #products .p-in-in .name {display:block;text-align:left;height:auto;max-height:none;overflow-wrap:anywhere}
      html[data-isy-view=list] #products .p-bottom {width:100%;margin:0}
      html[data-isy-view=list] #products .isys-tech-grid {margin-inline:0;justify-content:start}
      html[data-isy-view=list] #products .p > .isy-cmp-image-toggle {left:8px!important;right:auto!important;top:8px!important}
    }
  `;
  document.head.append(style);
  function mount(){
    const header = document.querySelector('#category-header');
    if (!header || !document.querySelector('#products.products-block') || header.querySelector('.isy-views')) return;
    const group = document.createElement('div');
    group.className='isy-views';
    group.setAttribute('role','group');
    group.setAttribute('aria-label','Zobrazenie produktov');
    for (const mode of modes) {
      const btn=document.createElement('button');
      btn.type='button';
      btn.title=mode==='list'?'Riadkové zobrazenie':mode==='5'?'5 produktov v riadku':mode+' produkty v riadku';
      btn.setAttribute('aria-label',btn.title);
      btn.setAttribute('aria-pressed',String(mode===view));
      const bars=mode==='list' ? '<path d="M1 3h22M1 9h22M1 15h22" stroke="currentColor" stroke-width="3"/>' :
        Array.from({length:Number(mode)},(_,i)=>'<rect x="'+(i*25/Number(mode))+'" y="1" width="'+(25/Number(mode)-1.5)+'" height="16" rx=".7"/>').join('');
      btn.innerHTML='<svg aria-hidden="true" width="22" height="18" viewBox="0 0 24 18" fill="currentColor">'+bars+'</svg>';
      btn.addEventListener('click',()=>{
        root.dataset.isyView=view=mode;
        try {localStorage.setItem(key,mode)} catch {}
        for (const item of group.children) item.setAttribute('aria-pressed',String(item===btn));
      });
      group.append(btn);
    }
    header.append(group);
  }
  function init(){
    const cart=document.querySelector('header .cart-count');
    const icon=cart && getComputedStyle(cart,'::before').backgroundImage;
    if(icon && icon.startsWith('url(')) root.style.setProperty('--isy-cart-icon',icon);
    mount();
    document.addEventListener('ShoptetDOMPageContentLoaded',mount);
    if(window.jQuery) window.jQuery(document).on('ShoptetDOMPageContentLoaded',mount);
    const parent=document.querySelector('#category-header')?.parentElement;
    if(parent) new MutationObserver(mount).observe(parent,{childList:true});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
