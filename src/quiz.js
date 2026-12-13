import {saveAnswer} from './progress';
const id = Number(location.pathname.match(/branches\/(\d+)/)?.[1]);
const answer = {};
let finishing = false;
  const style = document.createElement('style');
  style.textContent = `
    @font-face{font-family:Montserrat;src:url(/assets/montserrat.woff2) format("woff2");font-weight:100 900;font-display:swap}
    #confirm,#morphButton{display:none!important}
    body:has(.screen-one) .portfolio-back,body:has(.question-screen) .portfolio-back{color:#34434a!important;mix-blend-mode:normal;opacity:.88}
    body:has(.screen-one) .meta{top:50px;left:28px}
    .question-screen.is-dissolving{pointer-events:none;opacity:0;transition:opacity .48s ease .26s}
    .body-hotspot span{color:#ecf8ff;opacity:.96;text-shadow:0 1px 4px #000,0 0 8px #001423}
    @media(min-width:761px) and (max-width:1200px){
      .body-hotspot span{width:17vw;white-space:normal;left:54px;text-align:left}
      .body-hotspot--hear span{left:auto;right:50px;text-align:right}
    }
    .gallery-screen.is-visible .image-card{cursor:pointer}
    .gallery-header{padding-top:24px}
    #choices .choice.active{text-shadow:0 1px 4px #001429,0 0 12px #001429,0 0 20px #001429}
    #mainTitle,#secondQuestion,.masthead h1,#opening-question,#gallery-question,#question,.question,.first-title,.second-title{max-width:min(92vw,980px)!important;font-family:"Montserrat",Arial,sans-serif!important;font-size:clamp(17px,2.15vw,30px)!important;font-weight:600!important;line-height:1.22!important;letter-spacing:.025em!important;white-space:normal!important;word-break:normal!important;overflow-wrap:normal!important;text-wrap:balance!important;font-kerning:normal!important;font-variant-ligatures:none!important}
    #mainTitle{white-space:nowrap!important;transform:translateY(18px)}
    .masthead h1{transform:translateY(18px)}
    .body-kicker{max-width:min(90vw,390px)!important;color:var(--ink)!important;font-family:"Montserrat",Arial,sans-serif!important;font-size:clamp(15px,1.45vw,21px)!important;font-weight:600!important;line-height:1.3!important;letter-spacing:.025em!important;white-space:normal!important}
    #opening-question{position:relative;top:clamp(26px,5vh,52px);width:100%;margin-inline:auto!important;text-align:center!important}
    #gallery-question,#question{position:relative;top:clamp(18px,3vh,34px)}
    #question{font-size:clamp(22px,3.1vw,42px)!important}
    .question{top:clamp(86px,14vh,132px)!important;width:min(92vw,980px)!important}
    .first-title{transform:translateY(22px)}
    .second-title{top:clamp(62px,9vh,96px)!important;width:min(88vw,760px)!important;text-align:center!important}
    .screen-one .choice,.screen-two .answer,.sense-nav button,.body-hotspot span,.question-screen .choice,.image-card h2,#choices .choice,.shape-label,.first .choice,.depth-choice{font-family:"Montserrat",Arial,sans-serif!important;font-size:clamp(12px,1.05vw,15px)!important;font-weight:600!important;line-height:1.3!important;letter-spacing:.04em!important;font-kerning:normal!important;font-variant-ligatures:none!important}
    .sense-word{font-family:"Montserrat",Arial,sans-serif!important;font-size:clamp(22px,2.4vw,34px)!important;font-weight:600!important;line-height:1.2!important;letter-spacing:.04em!important}
    .question-screen .choice{min-height:58px;padding:14px 10px!important;white-space:normal!important}
    .question-screen .choice-grid{column-gap:clamp(16px,4vw,56px);row-gap:clamp(12px,2vh,28px)}
    #choices .choice{width:min(86vw,720px)!important;max-width:min(86vw,720px)!important;white-space:normal!important;font-size:clamp(18px,1.9vw,28px)!important;line-height:1.2!important}
    .label-list{left:clamp(18px,3vw,44px)!important;width:max-content!important;max-width:42vw}
    .shape-label{width:auto!important;max-width:none!important;white-space:nowrap!important;font-size:clamp(9px,.9vw,13px)!important}
    .first .choice,.depth-choice{white-space:normal!important}
    .first .question-block{width:min(92vw,1160px)!important;transform:translateY(-2vh)!important;text-align:center!important}
    #first-question{margin-inline:auto!important;text-align:center!important}
    .first .choices{grid-template-columns:repeat(4,minmax(0,1fr))!important;align-items:stretch!important;width:min(92vw,1100px);margin-inline:auto;gap:clamp(8px,2vw,28px)!important}
    .first .choice{display:flex;align-items:center;justify-content:center;min-height:68px;text-align:center!important}
    .second .cosmos{top:37%!important}
    .second .city{top:47%!important}
    @media(max-width:700px){.first .choices{grid-template-columns:repeat(2,minmax(0,1fr))!important}.first .choice{min-height:54px}.second-title{width:min(88vw,620px)!important}}
    @media(max-width:760px){
      body:has(.screen-one) .meta{top:40px;left:18px}
      .controls .choice{background:linear-gradient(90deg,#f5f5f5cc,transparent);text-shadow:0 0 3px white}
      .body-hotspot span{width:29vw;white-space:normal;left:43px;text-align:left;padding:4px;font-size:11px!important;background:#030f1cb3;border-radius:4px}
      .body-hotspot--hear span{left:auto;right:43px;text-align:right}
      .body-hotspot--touch span,.body-hotspot--move span{width:28vw}
      .body-panel.is-visible{width:88vw;bottom:6vh}
      .second .depth-choice{max-width:43vw;--scale:1;padding:10px;line-height:1.35!important}
      .second .person{left:26%}.second .cosmos{left:74%}
      .second .earth{left:73%}.second .city{left:27%}
      .label-list .shape-label{font-size:11px!important;min-height:34px}
      .label-list{max-width:91vw!important;bottom:6vh}
      body:has(#choices) main{padding-top:47px}
      .gallery-header #gallery-question{top:0}
    }
  `;
  document.head.append(style);


function finish(delay=100) {
  if (finishing) return;
  try {
    if (!saveAnswer(id,answer)) return;
  } catch {
    const error = document.createElement('p');
    error.setAttribute('role','alert');
    error.style.cssText='position:fixed;inset:auto 5% 4%;z-index:10000;background:white;color:#123;padding:12px;text-align:center';
    error.textContent='Progress could not be saved. Allow site storage to continue.';
    document.body.append(error);
    return;
  }
  finishing=true;
  setTimeout(()=>location.replace('/?chapter=observations&index='+(id-1)+'#observations'),delay);
}
if (id===2) {
  document.addEventListener('sense-confirmed', e=>{answer.sense=e.detail;});
  document.addEventListener('body-confirmed', e=>{answer.body=e.detail;finish();});
}
if (id===4) {
  document.addEventListener('society-confirmed', ({detail})=>{
    if (detail.phase===0) answer.position=detail.choice;
    else {answer.connection=detail.choice;finish();}
  });
}
if (id===3) {
  document.addEventListener('keydown',e=>{
    if(e.target.matches('.image-card') && ['Enter',' '].includes(e.key)){
      e.preventDefault();
      e.target.click();
    }
  });
}
let originTimer;
document.addEventListener('click',event=>{
  if(finishing || !(event.target instanceof Element))return;
  const pick = selector=>event.target.closest(selector);
  if(id===1){
    if(pick('.screen-one .choice')){
      clearTimeout(originTimer);
      originTimer=setTimeout(()=>{
        const active=document.querySelector('.screen-one .choice.active');
        answer.origin=active.textContent.replace(/^\s*\d+\s*/,'').trim();
        document.querySelector('#confirm').click();
      },matchMedia('(prefers-reduced-motion: reduce)').matches?40:700);
    }
    const instinct=pick('.screen-two.active .answer');
    if(instinct){answer.instinct=instinct.textContent.trim();finish();}
  }
  if(id===3){
    const environment=pick('.question-screen .choice');
    if(environment && !answer.environment)answer.environment=environment.dataset.choice;
    const place=pick('.gallery-screen.is-visible .image-card');
    if(place){answer.place=place.dataset.label;finish();}
  }
  if(id===5){
    const trace=pick('.shape-label');
    if(trace){
      answer.trace=trace.textContent.trim();
      answer.confirmed=true;
      finish(690);
    }
  }
  if(id===6){
    const place=pick('.first .choice');
    if(place)answer.place=place.textContent.trim();
    const scale=pick('.second:not([hidden]) .depth-choice');
    if(scale){answer.scale=scale.textContent.trim();finish();}
  }
},true);

