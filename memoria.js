/* Jogo da Memória */
Object.assign(Jg,{
  /* ---------- MEMÓRIA ---------- */
  memIni(s){ const pares=Jg.rod(s.id,s.pares,6,p=>p[0]), cartas=[];
    pares.forEach((p,i)=>{ cartas.push({k:i,t:p[0],def:false}); cartas.push({k:i,t:p[1],def:true}); }); Jg.shuffle(cartas);
    Jg.g={tipo:'mem',s:s,pares:pares,cartas:cartas,aberta:[],feitas:0,tent:0,trava:false,vistas:new Set(),err:new Set(),ne:0,t0:Date.now(),cb:0,mcb:0,antes:Jg.nivel()};
    Jg.tela('<div class="jg-hud"><div class="jg-pp" id="jg-pp" aria-hidden="true">'+pares.map(()=>'<i></i>').join('')+'</div><span class="jg-cb" id="jg-cb" hidden></span><span class="jg-chip" id="jg-t">0 tentativas</span><span class="jg-chip" id="jg-tm">0:00</span></div>'+
      '<p class="jg-dica" id="jg-m" role="status" aria-live="polite"></p>'+
      '<div class="jg-grid jg-mm">'+cartas.map((c,i)=>'<button type="button" class="jg-c'+(c.def?' d':'')+'" id="jg-c'+i+'" data-jg="c:'+i+'" aria-label="Carta fechada '+(i+1)+'"><span class="jg-ci"><span class="jg-f" aria-hidden="true">'+Jg.mancha(i*37+Math.floor(Math.random()*999),'#fff',.9)+'<small>'+(c.def?'Definição':'Termo')+'</small></span><span class="jg-v'+(c.t.length>46?' lg':'')+'" aria-hidden="true">'+UI.esc(c.t)+'</span></span></button>').join('')+'</div>');
    Jg.memObs();
    clearInterval(Jg._iv); Jg._iv=setInterval(()=>{ const g=Jg.g, e=document.getElementById('jg-tm'); if(!g||g.tipo!=='mem'||!e||Jg.pz) return; const s=Math.floor((Date.now()-g.t0)/1000); e.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); },1000); },
  /* a grade ocupa o espaço que sobra da tela; o texto longo diminui até caber */
  memObs(){ if(Jg._ro) Jg._ro.disconnect(); Jg._ro=null; requestAnimationFrame(Jg.memAjusta);
    const b=document.getElementById('jg-b'); if(!b||!window.ResizeObserver) return; Jg._ro=new ResizeObserver(()=>requestAnimationFrame(Jg.memAjusta));
    setTimeout(()=>{ if(!Jg._ro) return; Jg._ro.observe(b); [...b.children].forEach(e=>{ if(!e.classList.contains('jg-mm')) Jg._ro.observe(e); }); },60); },
  memAjusta(){ const b=document.getElementById('jg-b'), e=b&&b.querySelector('.jg-mm'); if(!e) return;
    const W=e.clientWidth, br=b.getBoundingClientRect(), cols=(innerHeight<500&&innerWidth>innerHeight)?6:W>=600?4:3, lin=Math.ceil(e.children.length/cols), gap=cols===4?12:8;
    const H=br.bottom-e.getBoundingClientRect().top-b.scrollTop-parseFloat(getComputedStyle(b).paddingBottom), cw=(W-gap*(cols-1))/cols, ch=Math.max(72,Math.min(cw*1.3,Math.floor((H-gap*(lin-1))/lin)));
    e.style.gap=gap+'px'; e.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))'; e.style.gridTemplateRows='repeat('+lin+','+ch+'px)';
    e.querySelectorAll('.jg-v').forEach(v=>{ v.style.fontSize=''; let f=parseFloat(getComputedStyle(v).fontSize); while(f>10&&(v.scrollHeight>v.clientHeight||v.scrollWidth>v.clientWidth)){ f-=.5; v.style.fontSize=f+'px'; } }); },
  memPinta(i){ const g=Jg.g, c=g.cartas[i], e=document.getElementById('jg-c'+i); if(!e) return; const ab=g.aberta.includes(i)||c.feita;
    e.classList.toggle('on',ab&&!c.feita); e.classList.toggle('ok',!!c.feita); if(c.n) e.querySelector('.jg-v').dataset.n=c.n; e.setAttribute('aria-label',ab?(c.feita?'Par feito: ':'Carta aberta: ')+c.t:'Carta fechada '+(i+1)); },
  memVira(i){ const g=Jg.g; if(!g||g.tipo!=='mem'||g.trava) return; const c=g.cartas[i]; if(!c||c.feita||g.aberta.includes(i)) return;
    if(g.aberta.length===1&&g.cartas[g.aberta[0]].def===c.def){ const d=document.getElementById('jg-m'); d.className='jg-dica'; d.textContent='Agora vire uma carta de '+(c.def?'termo':'definição')+'.'; return; }
    g.aberta.push(i); Jg.memPinta(i); Jg.som('tick'); if(g.aberta.length<2) return;
    g.tent++; document.getElementById('jg-t').textContent=D.plural(g.tent,'tentativa','tentativas'); const ia=g.aberta[0], ib=g.aberta[1], a=g.cartas[ia], b=g.cartas[ib], m=document.getElementById('jg-m');
    if(a.k===b.k){ a.feita=b.feita=true; g.feitas++; a.n=b.n=g.feitas; g.cb++; g.mcb=Math.max(g.mcb,g.cb); g.aberta=[]; Jg.memPinta(ia); Jg.memPinta(ib);
      const pp=document.querySelectorAll('#jg-pp i'); if(pp[g.feitas-1]) pp[g.feitas-1].className='f';
      m.className='jg-dica ok'; m.innerHTML=Jg.svg('check','jg-ck')+'<span><b>'+UI.esc(g.pares[a.k][0])+'</b> = '+UI.esc(g.pares[a.k][1])+'</span>';
      const cb=document.getElementById('jg-cb'); if(g.cb>=2){ cb.hidden=false; cb.innerHTML=Jg.svg('flame')+'Combo x'+g.cb; cb.classList.remove('pop'); void cb.offsetWidth; cb.classList.add('pop'); }
      Jg.som('ok'); setTimeout(()=>{ Jg.burst(document.getElementById('jg-c'+ia),9); Jg.burst(document.getElementById('jg-c'+ib),9); },380);
      if(g.feitas===g.pares.length) Jg._to=Jg.to(Jg.memFim,1100); }
    else{ g.trava=true; g.cb=0; document.getElementById('jg-cb').hidden=true; m.className='jg-dica no'; Jg.som('no');
      /* só é erro quando a carta certa já tinha aparecido */
      const par=g.cartas.findIndex((x,j)=>j!==ia&&x.k===a.k), erro=g.vistas.has(par); if(erro){ g.ne++; g.err.add(a.k); Jg.memCartao(g,a.k); }
      g.vistas.add(ia); g.vistas.add(ib);
      m.innerHTML='<span>'+(erro?'Não é um par. O certo já tinha aparecido.':'Ainda não é um par.')+'</span>';
      [ia,ib].forEach(x=>{ const e=document.getElementById('jg-c'+x); if(e) e.classList.add('mal'); });
      /* as cartas desviram sozinhas; Jg.to respeita a pausa */
      Jg._to=Jg.to(Jg.memSegue,2000); } },
  memSegue(){ const g=Jg.g; if(!g||g.tipo!=='mem'||!g.trava||Jg.pz) return; const l=g.aberta; g.aberta=[]; g.trava=false;
    l.forEach(x=>{ Jg.memPinta(x); const e=document.getElementById('jg-c'+x); if(e) e.classList.remove('mal'); });
    const m=document.getElementById('jg-m'); m.className='jg-dica'; m.textContent='';
    const f=document.getElementById('jx-ch'); if(f&&f.dataset.m==='sad') f.dataset.m='idle'; },
  memCartao(g,k){ const p=g.pares[k]; if(g.cartoes&&g.cartoes.has(k)) return; (g.cartoes=g.cartoes||new Set()).add(k);
    Jg.cartaoErro('jg_'+g.s.id+'_mem_'+p[0],p[0],p[1],g.s.a||''); Store.save(); },
  memFim(){ const g=Jg.g; if(!g) return; clearInterval(Jg._iv); const erros=g.ne, nfc=g.err.size, xp=20+Math.max(0,30-5*erros)+Math.min(10,g.mcb*2), seg=Math.round((Date.now()-g.t0)/1000), est=erros<=1?3:erros<=3?2:1;
    const rec=Jg.grava(g.s.id,erros,true,xp); Jg.g=null;
    Jg.fimTela({titulo:est===3?'Memória afiada':est===2?'Bom trabalho':'Boa tentativa',est:est,xp:xp,rec:rec,antes:g.antes,de:'mem:'+g.s.id,nota:[nfc?D.plural(nfc,'par foi','pares foram')+' para os seus flashcards.':'',g.s.nota||''].filter(Boolean).join(' '),reverT:'Os pares desta rodada',
      stats:[['erros',erros],['tentativas',g.tent],['maior combo','x'+Math.max(1,g.mcb)],['tempo',Math.floor(seg/60)+':'+String(seg%60).padStart(2,'0')]],
      rever:g.pares.map((p,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(p[0])+'</b><span>'+UI.esc(p[1])+'</span></li>').join('')}); },

});
