// the flat plank: three browns and the mascots' line, no texture
const {chromium}=require('playwright');const L='#332b63',M='#955a34',H='#c98a52',D='#7a4527';
const svg=(w,h,body,top,bot,face,grain,s)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><clipPath id="c"><path d="${body}"/></clipPath></defs>
<path d="${body}" fill="${M}"/><g clip-path="url(#c)"><path d="${top}" fill="${H}"/><path d="${bot}" fill="${D}"/></g>${grain.map(d=>`<path d="${d}" fill="none" stroke="${D}" stroke-width="${s*.8}" stroke-linecap="round"/>`).join('')}
${face}<path d="${body}" fill="none" stroke="${L}" stroke-width="${s}" stroke-linejoin="round"/></svg>`;
const s=8;
// wide 1900 x 340
const bw="M70 40 C40 42 22 62 26 88 C29 108 50 116 84 118 C52 122 14 136 14 172 C14 204 44 214 78 216 C50 222 34 240 38 268 C43 300 72 310 110 309 C300 303 420 320 620 315 C860 309 1010 324 1240 317 C1450 311 1620 322 1790 314 C1850 309 1884 246 1884 172 C1884 96 1852 32 1792 28 C1600 22 1470 38 1250 31 C1010 24 850 40 610 32 C420 26 250 42 70 40 Z";
const tw="M0 0 H1900 V52 C1700 46 1470 64 1250 57 C1010 50 850 66 610 58 C420 52 250 68 0 66 Z", dw="M0 340 H1900 V290 C1700 300 1450 286 1240 293 C1010 300 860 285 620 291 C420 296 300 279 0 285 Z";
const fw=`<path d="M1792 28 C1740 32 1706 96 1706 172 C1706 250 1740 312 1790 314 C1850 309 1884 246 1884 172 C1884 96 1852 32 1792 28 Z" fill="${H}" stroke="${L}" stroke-width="${s}"/><path d="M1795 84 C1766 86 1748 124 1748 172 C1748 222 1766 258 1795 259 C1826 257 1844 220 1844 172 C1844 124 1826 86 1795 84 Z" fill="none" stroke="${D}" stroke-width="7"/><path d="M1796 138 C1782 139 1775 154 1775 173 C1775 192 1783 206 1796 206 C1810 206 1817 191 1817 173 C1817 154 1810 139 1796 138 Z" fill="none" stroke="${D}" stroke-width="7"/>`;
const gw=["M84 118 C112 119 134 124 160 122","M78 216 C104 215 122 220 142 218"];
// tall 1100 x 431
const bt="M74 34 C40 38 20 64 26 100 C30 124 54 134 92 137 C48 144 14 166 14 206 C14 244 46 258 86 260 C50 268 26 292 32 332 C38 376 78 396 124 394 C280 387 400 407 560 401 C720 395 850 408 980 398 C1040 392 1074 364 1070 324 C1066 296 1044 284 1008 281 C1054 274 1086 250 1086 214 C1086 176 1056 160 1014 157 C1052 150 1074 128 1070 92 C1064 50 1028 30 984 30 C840 26 720 42 560 35 C400 28 250 42 74 34 Z";
const tt="M0 0 H1100 V60 C840 54 720 70 560 63 C400 56 250 70 0 62 Z", dt="M0 431 H1100 V368 C850 380 720 367 560 373 C400 379 280 359 0 366 Z";
const gt=["M92 137 C116 137 130 142 150 140","M86 260 C108 259 122 264 138 262","M1014 157 C992 156 980 161 962 159","M1008 281 C988 281 976 285 958 283"];
(async()=>{const b=await chromium.launch();for(const [n,w,h,x] of [['log-wide',1900,340,svg(1900,340,bw,tw,dw,fw,gw,s)],['log-tall',1100,431,svg(1100,431,bt,tt,dt,'',gt,s)]]){const p=await b.newPage({viewport:{width:w,height:h}});await p.setContent('<style>*{margin:0}svg{display:block}</style>'+x);await p.screenshot({path:n+'.png',omitBackground:true})}await b.close()})()
