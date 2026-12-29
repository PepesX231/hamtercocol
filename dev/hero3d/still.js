// the still picture that shows before the scene runs / without WebGL: the scene's own first frame, transparent below the falls
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
await Promise.all([[1600,900,1.25,'wide'],[430,932,2,'tall']].map(async([w,h,d,n])=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:d,reducedMotion:'reduce'});const p=await c.newPage();
await p.goto('http://localhost:8791/hamtercocol/next/home2026/',{waitUntil:'commit'});await p.waitForSelector('.hs[data-live]',{timeout:50000});await p.waitForFunction(()=>!document.getElementById('hhL'),null,{timeout:50000});
await p.addStyleTag({content:'*{visibility:hidden!important;background:none!important}.hs-stage{visibility:visible!important;opacity:1!important;transition:none!important}html,body{overflow:visible!important}'});await p.setViewportSize({width:w,height:h});await p.waitForTimeout(800);
await p.screenshot({path:__dirname+'/still-'+n+'.png',omitBackground:true,clip:{x:0,y:0,width:w,height:Math.round(h*1.24)},fullPage:true})}));await b.close()})()
