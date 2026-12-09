const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:900,height:900}});
const font=fs.readFileSync('/home/claude/baghe-hefz/fonts/scheherazade-new-regular.woff2').toString('base64');
const L={ba:'ب',ta:'ت',tha:'ث',jim:'ج',ha:'ح',kha:'خ',dal:'د',dhal:'ذ',zay:'ز',sin:'س',shin:'ش',sad:'ص',dad:'ض',ta_heavy:'ط',za:'ظ',ayn:'ع',ghayn:'غ',fa:'ف',qaf:'ق',kaf:'ك',ha_soft:'ه'};
for(const [k,ch] of Object.entries(L)){
 await pg.setContent(`<style>@font-face{font-family:S;src:url(data:font/woff2;base64,${font})}body{margin:0;background:#fff}div{font-family:S;font-size:560px;line-height:900px;text-align:center;height:900px;color:#000;direction:rtl}</style><div>${ch}</div>`);
 await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(200);await pg.screenshot({path:k+'.png'})}
await b.close()})();
