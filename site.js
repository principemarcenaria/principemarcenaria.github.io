(function(){
  var NUM="5521983979044";
  // o pedido entra no aplicativo da marcenaria; se falhar, a pessoa continua pelo WhatsApp
  var APP="https://script.google.com/macros/s/AKfycbwhhvXh2P5FJ-xxEer7WphjPDqpS7Gu8kgU5TzNiuDUdDRm8bVkWcGAqaU39yW1-gzJtA/exec";
  function link(msg){return "https://wa.me/"+NUM+"?text="+encodeURIComponent(msg)}
  document.querySelectorAll(".wa").forEach(function(a){
    a.href=link(a.getAttribute("data-msg")||"Olá! Quero um orçamento de marcenaria.");
    a.target="_blank"; a.rel="noopener";
  });
  var h=document.querySelector("header");
  function sc(){h.classList.toggle("scrolled",window.scrollY>40)} sc(); window.addEventListener("scroll",sc,{passive:true});
  // o botão flutuante sai da frente quando o formulário está na tela
  var fab=document.querySelector(".fab"), frm=document.getElementById("qf");
  if("IntersectionObserver" in window) new IntersectionObserver(function(es){fab.classList.toggle("some",es[0].isIntersecting)}).observe(frm);
  // pedido de orçamento
  var bt=document.getElementById("qbt"), st=document.getElementById("qst"), zap=document.getElementById("qsend"), g=function(i){return document.getElementById(i)}, v=function(i){return g(i).value.trim()}, ocupado=false, chave="";
  if(frm.dataset.amb) g("amb").value=frm.dataset.amb;
  function msg(){ var m="Olá! Vim pelo site e quero um orçamento."+(v("nome")?"\nMeu nome: "+v("nome"):"")+"\nAmbiente: "+g("amb").value+"\nCidade/bairro: "+(v("cid")||"___"); if(v("med")) m+="\nMedidas: "+v("med"); if(v("det")) m+="\nO que tenho em mente: "+v("det"); return m }
  function upd(){ zap.href=link(msg()) }
  zap.target="_blank"; zap.rel="noopener"; frm.addEventListener("input",upd); frm.addEventListener("change",upd); upd();
  function manda(d){ var c=window.AbortController?new AbortController():null, tm=setTimeout(function(){if(c)c.abort()},60000);
    return fetch(APP,{method:"POST",credentials:"omit",redirect:"follow",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({fn:"pedidoSite",args:[d]}),signal:c?c.signal:undefined}).then(function(r){return r.json()}).then(function(r){clearTimeout(tm);if(!r||r.__erroPonte)throw new Error("ponte");return r},function(e){clearTimeout(tm);throw e}) }
  function menor(f){ return new Promise(function(ok,no){ var u=URL.createObjectURL(f), i=new Image(); i.onerror=function(){URL.revokeObjectURL(u);no(new Error("foto"))}; i.onload=function(){ var k=Math.min(1,1600/Math.max(i.naturalWidth,i.naturalHeight)), c=document.createElement("canvas"); c.width=Math.round(i.naturalWidth*k); c.height=Math.round(i.naturalHeight*k); c.getContext("2d").drawImage(i,0,0,c.width,c.height); URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg",.8).split(",")[1]) }; i.src=u }) }
  window.addEventListener("beforeunload",function(e){ if(ocupado){e.preventDefault();e.returnValue=""} });
  function pronto(falhou){ var d=document.createElement("div"), h=document.createElement("h3"), p=document.createElement("p"), a=document.createElement("a"); d.className="qok"; d.setAttribute("role","status"); d.tabIndex=-1;
    h.textContent="Pedido recebido!"; p.textContent="A Príncipe Marcenaria já está com o seu pedido e vai responder pelo seu WhatsApp."+(falhou?" "+(falhou>1?falhou+" fotos não foram":"1 foto não foi")+". Se puder, mande pelo WhatsApp.":""); a.className="btn btn-wa"; a.href=link(msg()); a.target="_blank"; a.rel="noopener"; a.textContent="Falar agora no WhatsApp"; d.append(h,p,a); frm.replaceWith(d); d.focus() }
  frm.addEventListener("submit",async function(e){ e.preventDefault(); if(ocupado) return;
    if(v("nome").length<2){st.textContent="Escreva o seu nome.";g("nome").focus();return}
    if(!/^(55)?[1-9]\d{9,10}$/.test(v("fone").replace(/\D/g,""))){st.textContent="Confira o seu WhatsApp, com DDD.";g("fone").focus();return}
    chave=chave||(Date.now().toString(36)+Math.random().toString(36).slice(2,10)); ocupado=true; bt.disabled=true; st.textContent="Enviando… não feche a página.";
    var fs=[].slice.call(g("fotos").files,0,6), r, ruim=0;
    try{ r=await manda({acao:"pedir",chave:chave,nome:v("nome"),fone:v("fone"),ambiente:g("amb").value,bairro:v("cid"),medidas:v("med"),texto:v("det"),empresa:g("empresa").value}) }catch(x){ r={ok:false,erro:"A internet falhou. Tente de novo ou toque em Falar no WhatsApp."} }
    if(!r.ok){ ocupado=false; bt.disabled=false; st.textContent=r.erro; return }
    if(r.t) for(var i=0;i<fs.length;i++){ st.textContent="Enviando a foto "+(i+1)+" de "+fs.length+"… não feche a página."; try{ var b=await menor(fs[i]), x=await manda({acao:"foto",t:r.t,arquivo:{b64:b,mime:"image/jpeg"}}); if(!x.ok) ruim++ }catch(y){ ruim++ } }
    ocupado=false; pronto(ruim) });
  document.getElementById("yr").textContent=new Date().getFullYear();
  var els=document.querySelectorAll(".rv");
  if("IntersectionObserver" in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.12});
    els.forEach(function(e){io.observe(e)});
  } else els.forEach(function(e){e.classList.add("in")});
})();
