import { chromium, devices } from 'playwright';
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const sizes=[['desk',{viewport:{width:1366,height:900}}],['iph14',{...devices['iPhone 14']}],['se',{...devices['iPhone SE']}],['w320',{viewport:{width:320,height:640},isMobile:true,hasTouch:true}]];
const steps=['feed','replay:demo-lea-f0','log','explore','club','record'];
for(const [n,o] of sizes){for(const lang of ['de','en']){
  const p=await (await b.newContext(o)).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(`http://localhost:5180${lang==='de'?'/de/':'/'}`);await p.locator('#demo').scrollIntoViewIfNeeded();
  await p.click('[data-demo-start]');await p.waitForTimeout(3500);
  const fr=p.frames().find(f=>f.url().includes('app-demo'));
  for(const st of steps){
    await p.evaluate(to=>document.querySelector('[data-demo-screen] iframe').contentWindow.postMessage({dw:'go',to},location.origin),st);await p.waitForTimeout(st.startsWith('replay')?2500:1300);
    const box=await p.evaluate(()=>{const v=document.querySelector('[data-demo-screen]').getBoundingClientRect(),f=document.querySelector('[data-demo-screen] iframe').getBoundingClientRect(),ph=document.querySelector('.demo-phone').getBoundingClientRect();return{dw:Math.round(f.width-v.width),dh:Math.round(f.height-v.height),phoneRight:Math.round(ph.right),vw:innerWidth}});
    const inside=await fr.evaluate(()=>{const W=innerWidth,H=innerHeight,bad=[];
      const scrollX=el=>{for(let e=el.parentElement;e;e=e.parentElement){const cs=getComputedStyle(e);if((cs.overflowX==='auto'||cs.overflowX==='scroll'||cs.overflowX==='hidden'||cs.overflow==='hidden')&&e!==document.body&&e!==document.documentElement)return true}return false};
      for(const el of document.querySelectorAll('#app *, header *, #tabbar *')){const r=el.getBoundingClientRect();if(!r.width||!el.getClientRects().length)continue;if((r.right>W+1||r.left<-1)&&!scrollX(el))bad.push((el.className||el.tagName)+'@'+Math.round(r.left)+'-'+Math.round(r.right))}
      const tb=document.querySelector('#tabbar').getBoundingClientRect();
      return{W,H,sw:document.documentElement.scrollWidth,tab:[Math.round(tb.top),Math.round(tb.bottom)],bad:[...new Set(bad)].slice(0,6)}});
    const ok=box.dw===0&&box.dh===0&&box.phoneRight<=box.vw&&inside.sw<=inside.W&&inside.tab[1]<=inside.H&&!inside.bad.length;
    console.log(ok?'OK ':'BAD',n,lang,st.padEnd(20),JSON.stringify({...box,...inside}));
    if(n==='se'&&lang==='de'||!ok)await p.locator('.demo-phone').screenshot({path:`/tmp/fit-${n}-${lang}-${st.split(':')[0]}.png`});
  }
  if(errs.length)console.log('errors',errs);await p.context().close()}}
await b.close();
