/* Plataforma dos Jogos (visual arcade): página inicial, catálogo e barra própria.
   Só muda a apresentação: regras dos jogos, progresso e nuvem continuam os mesmos. */
(function(){
'use strict';
const E=UI.esc;
/* sempre escuro aqui, sem gravar em estudo:tema (que também vale para os Estudos) */
Tema.get=()=>'noite'; Tema.alterna=()=>{}; Tema.aplica();

const tab=Data.tabs.find(t=>t.id==='jogos');
tab.subs=[['inicio','Início'],['jogos','Jogos'],['trilha','Trilha'],['placar','Conquistas']];

const CATS=[['Cartas e raciocínio',['jandira','mem','tri','ord','qua']],['Palavras',['for','cac','qso']],
  ['Perguntas',['ter','duelo','des']],['Ação',['nav','chu','cor']],['Desafios',['bos','tb','imp','sus']]];
const TOTAL=CATS.reduce((n,c)=>n+c[1].length,0);
const icone=t=>'<img class="gi ar-ic" src="ic-'+t+'.webp" alt="" width="92" height="92">';
const nome=t=>t==='jandira'?'Jandira':Jg.NOME[t];
/* o Quebra-cabeça só aparece quando há quadro preenchido */
const visivel=t=>t!=='qua'||((Jg.quaSets&&Jg.quaSets())||[]).length>0;
const tile=t=>{ const dentro=icone(t)+'<small>'+E(nome(t))+'</small>';
  return t==='jandira'?'<a class="ar-tl" href="Jandira.html">'+dentro+'</a>':'<button type="button" class="ar-tl" data-ar="jogo:'+t+'">'+dentro+'</button>'; };
const titulo=(t,x)=>'<h3 class="ar-h">'+t+(x?'<span>'+x+'</span>':'')+'</h3>';
const linha=(t,id,rot,sub)=>'<button type="button" class="ar-row" data-jg="abrir:'+t+':'+id+'">'+icone(t)+'<span><b>'+E(rot)+'</b><small>'+E(sub)+'</small></span><i class="ar-play">'+Jg.svg('play')+'</i></button>';

/* listas de temas e demais telas usam o mesmo ícone do catálogo (o desenho antigo fica só em "Minha conta") */
const giAntigo=Jg.gi;
Jg.gi=function(t,cls){ return CATS.some(c=>c[1].includes(t))?'<img class="gi ar-ic'+(cls?' '+cls:'')+'" src="ic-'+t+'.webp" alt="">':giAntigo.apply(this,arguments); };

/* tela de assuntos (a antiga aba Jogar), sem o destaque e os desafios, que agora ficam no Início */
const antiga=Screens.jogos.inicio;
function porAssunto(){ S.sel.jde=''; const d=document.createElement('div'); d.innerHTML=antiga.apply(Screens.jogos,[]).body;
  d.querySelectorAll('.jx-hoje,.jd-g').forEach(x=>x.remove()); return d.innerHTML; }

Screens.jogos.inicio=function(){
  const j=Jg.est(), nv=Jg.nivel(), d=Jg.dia(), u=j.ult&&Jg.achar(j.ult.t,j.ult.id);
  let h='<p class="ar-nv">Nível '+nv.n+' · '+j.xp+' XP</p>';
  if(d) h+='<section class="ar-hero"><span>Jogo do dia</span><h2>'+E(d.s.nome)+'</h2><p>'+E(nome(d.t))+'</p><div><button type="button" class="ar-go" data-jg="abrir:'+d.t+':'+d.s.id+'">'+Jg.svg('play')+'Jogar</button><button type="button" class="ar-tr" data-ht="1">Trocar</button></div></section>';
  if(u) h+=titulo('Continuar jogando')+linha(j.ult.t,j.ult.id,u.nome,nome(j.ult.t));
  h+=titulo('Em destaque')+'<a class="ar-row ar-dest" href="Jandira.html">'+icone('jandira')+'<span><b>Jandira</b><small>Jogo de cartas estilo pife sobre teorias da psicologia.</small></span></a>';
  h+=titulo('Desafios')+'<div class="ar-gr">'+CATS[4][1].map(tile).join('')+'</div>';
  h+='<p class="ar-pe"><a href="../concursopsico/">Abrir o site de Estudos</a></p>';
  return {body:h};
};

Screens.jogos.jogos=function(){
  const t=S.sel.arj, modo=S.sel.arm||'jogo';
  if(t){ const L=Jg.lista(t)||[], fav=Jg.est().fav;
    return {body:'<button type="button" class="ar-tr ar-volta" data-ar="jogo:">← Todos os jogos</button><div class="ar-cab">'+icone(t)+'<div><h2>'+E(nome(t))+'</h2><p>Escolha um tema</p></div></div>'+
      (L.length?'<ul class="jg-l">'+L.map(s=>Jg.jrow(t,s,fav)).join('')+'</ul>':'<p class="sub">Ainda não há temas disponíveis para este jogo.'+(t==='qua'?' O Quebra-cabeça usa os seus quadros, preenchidos no site de Estudos.':'')+'</p>')}; }
  const seg='<div class="ar-seg">'+[['jogo','Por jogo'],['assunto','Por assunto']].map(o=>'<button type="button" data-ar="modo:'+o[0]+'" aria-pressed="'+(modo===o[0])+'">'+o[1]+'</button>').join('')+'</div>';
  return {body:seg+(modo==='assunto'?porAssunto():CATS.map(c=>titulo(c[0],c[1].filter(visivel).length+' jogos')+'<div class="ar-gr">'+c[1].filter(visivel).map(tile).join('')+'</div>').join('')+'<p class="ar-pe">'+CATS.reduce((n,c)=>n+c[1].filter(visivel).length,0)+' jogos</p>')};
};

const placar=Screens.jogos.placar;
Screens.jogos.placar=function(){ const r=placar.apply(this,arguments);
  r.body+='<button type="button" class="ar-row" data-ar="conta:">'+giAntigo.call(Jg,'qso')+'<span><b>Minha conta</b><small>Entrar, sincronizar e backup</small></span></button>'; return r; };

const BARRA={inicio:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',jogos:'<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  trilha:'<path d="M6 3a3 3 0 0 1 1 5.800V12h10a1 1 0 0 1 1 1v2.200a3 3 0 1 1-2 0V14H7v1.200a3 3 0 1 1-2 0V8.800A3 3 0 0 1 6 3z"/>',placar:'<path d="M7 3h10v2h4v3a4 4 0 0 1-4.300 4A5 5 0 0 1 13 14.900V18h4v3H7v-3h4v-3.100A5 5 0 0 1 7.300 12 4 4 0 0 1 3 8V5h4z"/>'};
const barra=document.createElement('nav'); barra.id='ar-bar'; barra.setAttribute('aria-label','Abas principais');
barra.innerHTML=tab.subs.map(s=>'<button type="button" data-ar="aba:'+s[0]+'"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'+BARRA[s[0]]+'</svg>'+s[1]+'</button>').join('');
document.body.appendChild(barra);
const marca=()=>{ barra.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',String(S.tab==='jogos'&&b.dataset.ar==='aba:'+S.sub.jogos))); };
const desenha=App.render; App.render=function(){ const r=desenha.apply(this,arguments); marca(); return r; };

document.addEventListener('click',ev=>{ const b=ev.target.closest&&ev.target.closest('[data-ar]'); if(!b) return;
  const [c,v]=b.dataset.ar.split(':');
  if(c==='jogo'){ S.sel.arj=v; App.go('jogos','jogos'); window.scrollTo(0,0); }
  else if(c==='modo'){ S.sel.arm=v; App.render(true); }
  else if(c==='aba'){ if(v==='jogos') S.sel.arj=''; App.go('jogos',v); window.scrollTo(0,0); }
  else if(c==='conta'){ App.go('perfil','dados'); window.scrollTo(0,0); } });

/* antes da partida: como jogar e começar (um grupo de jogos por vez). "Começar" usa a mesma ação do "Jogar de novo". */
const COMO={
  mem:['Vire um termo e uma definição e ache os pares.','Só conta erro quando a carta certa já tinha aparecido.','3 estrelas com até 1 erro.'],
  tri:['Toque na caixa certa antes de o tempo acabar.','Você tem 3 vidas e o ritmo acelera com os acertos.','3 estrelas: terminar com vida e acertar 85% ou mais.'],
  ord:['Toque num item e depois na posição para onde ele vai.','Use "Conferir a ordem" quando terminar.','3 estrelas acertando na primeira conferência.']};
const age=Jg.act;
Jg.act=function(a){ const [c,t,id]=a.split(':');
  const s=c==='abrir'&&COMO[t]&&Jg.achar(t,id); if(!s) return age.apply(this,arguments);
  Jg.som('tick'); Jg.abre(Jg.NOME[t],s.nome);
  Jg.tela('<div class="ar-como">'+icone(t)+'<h3>Como jogar</h3><ul>'+COMO[t].map(x=>'<li>'+E(x)+'</li>').join('')+'</ul><p>'+E(Jg.recTxt(t,s.id))+'</p>'+
    '<div class="jg-bt"><button type="button" class="jg-btn" data-foco data-jg="ini:'+t+':'+s.id+'">Começar</button><button type="button" class="jg-btn g" data-jg="x">Voltar</button></div></div>');
  const p=document.getElementById('jg-pb'); if(p) p.hidden=true; };

const css=document.createElement('style'); css.textContent=`
html[data-tema=noite]{--bg:#0F0B24;--card:#1C1640;--line:#2E2663;--txt:#F4F2FF;--txt2:#A9A2D6;--txt2d:#C3BDEB;--pri:#8B78F5;--pri-soft:#2A2158;--seg-bg:#1C1640;--seg-on:#34286E}
html body #nav .sec,html body #nav .mais,html body #nav .mais-pop,html body #nav .brand,html[data-area=jogos] body .subtabs{display:none!important}
@media(max-width:899px){html body #nav{display:none!important}}
@media(min-width:900px){html body #nav{display:none!important}html body main{margin-left:0!important}}
#ar-bar{position:fixed;left:0;right:0;bottom:0;z-index:30;display:flex;justify-content:center;background:#0F0B24;border-top:1px solid #2E2663;padding:6px 6px calc(6px + env(safe-area-inset-bottom))}
#ar-bar button{flex:1;max-width:160px;min-height:52px;border:0;background:none;color:#A9A2D6;font:600 12px/1.2 inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}
#ar-bar svg{width:24px;height:24px}#ar-bar button[aria-current=true]{color:#D4F25A}
[data-act="tema"]{display:none!important}
.ar-nv{display:inline-block;margin:0 0 12px;padding:7px 14px;border-radius:99px;background:var(--card);border:1px solid var(--line);font-weight:700;font-size:13px}
.ar-hero{border-radius:24px;padding:20px;color:#fff;background:linear-gradient(135deg,#1D1260,#5F46E7)}.ar-hero>span{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#D4F25A}
.ar-hero h2{margin:6px 0 4px;font-size:22px;color:#fff}.ar-hero p{margin:0;opacity:.85}.ar-hero div{display:flex;gap:10px;margin-top:16px}
.ar-go{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;min-height:50px;border:0;border-radius:99px;background:#D4F25A;color:#140D3F;font:800 16px inherit}.ar-go svg{width:18px;height:18px}
.ar-tr{min-height:44px;padding:0 18px;border-radius:99px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:inherit;font:700 14px inherit}
.ar-h{display:flex;justify-content:space-between;align-items:baseline;margin:22px 0 12px;font-size:16px}.ar-h span{font-size:12px;font-weight:500;color:var(--txt2)}
.ar-row{display:flex;align-items:center;gap:14px;width:100%;min-height:72px;margin:0 0 10px;padding:12px;border-radius:18px;border:1px solid var(--line);background:var(--card);color:var(--txt);font:inherit;text-align:left;text-decoration:none}
.ar-row>span:not(.gi){flex:1;min-width:0}.ar-row b,.ar-row small{display:block}.ar-row small{margin-top:3px;color:var(--txt2);font-size:13px}.ar-dest{border:2px solid #D4F25A}
.ar-play{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:#D4F25A;color:#140D3F;flex:none}.ar-play svg{width:18px;height:18px}
.ar-gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:18px 8px}
.ar-tl{display:flex;flex-direction:column;align-items:center;gap:8px;padding:0;border:0;background:none;color:var(--txt);font:inherit;text-align:center;text-decoration:none}.ar-tl small{font-size:13px;line-height:1.25}
.ar-tl .gi,.ar-row .gi,.ar-cab .gi{display:grid;place-items:center;width:92px;height:92px;border-radius:26px;flex:none;box-shadow:0 0 20px -2px color-mix(in srgb,var(--c1) 50%,transparent)}
.ar-row .gi{width:68px;height:68px;border-radius:20px}.ar-tl .gi svg,.ar-row .gi svg,.ar-cab .gi svg{width:58%;height:58%}
.ar-tl img.gi,.ar-row img.gi,.ar-cab img.gi{object-fit:cover;box-shadow:none}
.ar-seg{display:flex;gap:4px;padding:4px;margin:0 0 6px;border-radius:99px;background:var(--seg-bg)}.ar-seg button{flex:1;min-height:42px;border:0;border-radius:99px;background:none;color:var(--txt2);font:700 14px inherit}.ar-seg button[aria-pressed=true]{background:var(--seg-on);color:#D4F25A}
.ar-volta{border-color:var(--line);background:var(--card)}.ar-cab{display:flex;align-items:center;gap:14px;margin:16px 0}.ar-cab h2,.ar-cab p{margin:0}.ar-cab p{color:var(--txt2)}
.ar-pe{text-align:center;margin:24px 0 0;font-size:13px;color:var(--txt2)}.ar-pe a{color:#D4F25A;font-weight:700}
.ar-como{max-width:460px;margin:0 auto;text-align:center}.ar-como img.gi{display:block;margin:0 auto;width:92px;height:92px;border-radius:26px}.ar-como ul{list-style:none;padding:0;margin:0 0 14px;text-align:left}.ar-como li{margin:0 0 8px;padding:12px 14px;border-radius:16px;border:1px solid var(--line);background:var(--card);line-height:1.4}.ar-como p{color:var(--txt2)}
html body img.gi.ar-ic{object-fit:cover;background:none;box-shadow:none}html body img.gi.ar-ic.sm{width:52px;height:52px;border-radius:15px;flex:none}
/* partidas de Memória, Triagem e Ordem certa: mesmo estilo dos ícones; só aparência */
html body #jogo .jg-mm .jg-f{background:linear-gradient(135deg,#B4A6FF,#4A35D0);border-radius:18px}
html body #jogo .jg-mm .jg-v{border-radius:18px;border:2px solid #8B78F5}
html body #jogo .jg-mm .jg-c.ok .jg-v{border-color:#D4F25A;box-shadow:0 0 18px -4px #D4F25A}
html body #jogo .jg-bin{border-radius:22px;border:0;color:#140D3F;font-weight:800;background:linear-gradient(135deg,color-mix(in srgb,var(--c) 55%,#fff),var(--c));box-shadow:0 0 20px -4px var(--c)}
html body #jogo .jg-item{border-radius:20px;border:2px solid #8B78F5;background:#1C1640;color:#F4F2FF;box-shadow:0 0 22px -4px #8B78F5}
html body #jogo .jg-oi{border-radius:18px;border-width:2px}
html body #jogo .jg-btn:not(.g){border:0;border-radius:99px;background:#D4F25A;color:#140D3F;font-weight:800}
@media(min-width:700px) and (min-height:600px){
html body #jogo .jg-dica,html body #jogo .oc-crit{font-size:18px}
html body #jogo .jg-bin{min-height:120px;font-size:20px}
html body #jogo .jg-item{font-size:22px}
html body #jogo .jg-ord{max-width:720px;margin-left:auto;margin-right:auto}
html body #jogo .jg-oi{min-height:64px;font-size:18px}
}`;
document.head.appendChild(css);

/* personagens em imagem no lugar dos desenhos: mascotes, chefão e nave */
/* expressões: feliz, triste e preocupado de cada mascote */
const AR_EXP=['mente','lila','aqua','pipo','bolt'];
Jg.jxChar=function(k,m,cls){ const c=['mente','bolt','aqua','pipo','lila'].includes(k)?k:'mente';
  const img=(e)=>'<img class="ar-mc '+(e?'ar-'+e:'ar-normal')+'" src="m-'+c+(e?'-'+e:'')+'.webp" alt="">';
  return '<span class="jx-ch'+(cls?' '+cls:'')+'"'+(AR_EXP.includes(c)?' data-exp':'')+' data-m="'+(m||'idle')+'">'+img('')+(AR_EXP.includes(c)?['feliz','triste','preocupado'].map(img).join(''):'')+'</span>'; };
Jg.bosSvg=function(){ return '<span class="bs-svg ar-bs" aria-hidden="true">'+['1','2','3','v'].map(f=>'<img class="f'+f+'" src="chefao-'+f+'.webp" alt="">').join('')+'</span>'; };
/* Construa o SUS: a cidade com os prédios em imagem (obra ainda não erguida continua tracejada, com o número) */
Jg.susSvg=function(novo){ const s=Jg.susCid(), N=Jg.SUS_N, H=118; let g='';
  const txt=(x,y,t,extra)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor"'+(extra||'')+'>'+t+'</text>';
  for(let r=0;r<3;r++) g+='<text x="6" y="'+(r*H+13)+'" font-size="10" font-weight="700" letter-spacing=".9" fill="currentColor" opacity=".85">'+Jg.SUS_FAIXAS[r].toUpperCase()+'</text>';
  for(let i=0;i<N;i++){ const cx=(i%4)*90+45, y0=Math.floor(i/4)*H, o=s.p[i], d=Jg.SUS_OB[o||Jg.SUS_PLANO[i]], prox=i===s.p.length;
    if(o) g+='<g'+(novo&&i===s.p.length-1?' class="su-new"':'')+'><image href="sus-'+o+'.webp" x="'+(cx-43)+'" y="'+(y0+16)+'" width="86" height="86"/></g>'+txt(cx,y0+113,d[3]);
    else g+='<g'+(prox?' class="su-next"':'')+'><rect x="'+(cx-32)+'" y="'+(y0+55)+'" width="64" height="44" rx="10" fill="none" stroke="'+(prox?'#D4F25A':'currentColor')+'" stroke-width="2" stroke-dasharray="5 4" opacity="'+(prox?1:.35)+'"/>'+txt(cx,y0+82,i+1,' opacity="'+(prox?1:.75)+'"')+'</g>'+txt(cx,y0+113,d[3],' opacity="'+(prox?1:.75)+'"'); }
  return '<svg class="su-city" viewBox="0 0 360 '+(H*3)+'" role="img" aria-label="Cidade com '+s.p.length+' de '+N+' obras">'+g+'</svg>'; };

const cssP=document.createElement('style'); cssP.textContent=`
.jx-ch .ar-mc{display:block;width:100%;height:100%;object-fit:contain;transform-origin:50% 100%;animation:arBoia 2.6s ease-in-out infinite}
.jx-ch .ar-feliz,.jx-ch .ar-triste,.jx-ch .ar-preocupado{display:none}
.jx-ch .ar-mc:not(.ar-normal){width:125%;height:125%;max-width:none;margin:-12.5%}
.jx-ch[data-exp]:is([data-m=happy],[data-m=cheer],[data-m=sad],[data-m=think],[data-m=worry]) .ar-normal{display:none}
.jx-ch:is([data-m=happy],[data-m=cheer]) .ar-feliz,.jx-ch[data-m=think] .ar-triste,.jx-ch:is([data-m=sad],[data-m=worry]) .ar-preocupado{display:block}
.jx-ch[data-m=happy] .ar-mc{animation:arPula .75s ease}
.jx-ch[data-m=cheer] .ar-mc{animation:arDanca .8s ease-in-out infinite}
.jx-ch[data-m=sad] .ar-mc{animation:arMurcha .7s ease forwards}
.jx-ch[data-m=worry] .ar-mc{animation:arTreme .22s linear infinite}
.jx-ch[data-m=sleep] .ar-mc{animation:arBoia 4s ease-in-out infinite;filter:brightness(.7)}
@keyframes arBoia{50%{transform:translateY(-4px)}}
@keyframes arPula{35%{transform:translateY(-14px) scale(.96,1.06)}70%{transform:scale(1.08,.92)}}
@keyframes arDanca{25%{transform:rotate(-10deg) translateY(-6px)}75%{transform:rotate(10deg) translateY(-6px)}}
@keyframes arMurcha{to{transform:scale(1.04,.86)}}
@keyframes arTreme{25%{transform:translateX(-2px)}75%{transform:translateX(2px)}}
.ar-bs{display:block;aspect-ratio:1}html body .bs-arena .ar-bs{filter:none}
.ar-bs img{display:none;width:100%;height:100%;object-fit:contain}.ar-bs .f1{display:block}
[data-f="2"] .ar-bs .f1,[data-f="3"] .ar-bs .f1,[data-f="v"] .ar-bs .f1{display:none}
[data-f="2"] .ar-bs .f2,[data-f="3"] .ar-bs .f3,[data-f="v"] .ar-bs .fv{display:block}
html body #jogo .jg-mm .jg-f{background:linear-gradient(135deg,#2A2158,#4A35D0)}
html body #jogo .jg-mm .jg-f svg{display:none}
html body #nv-ship svg{display:none}
html body #nv-ship::after{content:"";position:absolute;left:0;top:-10px;width:56px;height:76px;background:url(nave.webp) center/contain no-repeat;animation:arBoia 1.2s ease-in-out infinite}
html body #jogo svg.su-city{display:block;flex:none;width:100%;max-width:460px;height:auto;min-height:250px;margin:6px auto 14px}
@media(prefers-reduced-motion:reduce){.ar-mc,#nv-ship::after{animation:none!important}}`;
document.head.appendChild(cssP);
})();
