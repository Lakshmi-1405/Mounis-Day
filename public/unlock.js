"use strict";
const form=document.querySelector("#unlockForm"),password=document.querySelector("#password"),button=document.querySelector("#unlockButton"),error=document.querySelector("#error");
let payload=null;
function base64Bytes(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
async function unlock(code){
 if(!payload){const response=await fetch("scrapbook.bin",{cache:"no-store"});if(!response.ok)throw new Error("Download failed");payload=new Uint8Array(await response.arrayBuffer())}
 const salt=payload.slice(0,16),nonce=payload.slice(16,28),encrypted=payload.slice(28);
 const keyBase=await crypto.subtle.importKey("raw",new TextEncoder().encode(code),"PBKDF2",false,["deriveKey"]);
 const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:230000,hash:"SHA-256"},keyBase,{name:"AES-GCM",length:256},false,["decrypt"]);
 const clear=await crypto.subtle.decrypt({name:"AES-GCM",iv:nonce},key,encrypted);
 const bundle=JSON.parse(new TextDecoder().decode(clear)),urls={};
 for(const [name,file] of Object.entries(bundle.assets))urls[name]=URL.createObjectURL(new Blob([base64Bytes(file.bytes)],{type:file.mime}));
 const cssUrl=URL.createObjectURL(new Blob([bundle.css],{type:"text/css"}));
 const jsSource="const ASSET_URLS="+JSON.stringify(urls)+";\n"+bundle.js.replaceAll('"assets/"+name+".webp"','ASSET_URLS[name+".webp"]');
 const scriptUrl=URL.createObjectURL(new Blob([jsSource],{type:"text/javascript"}));
 const html=bundle.html.replace(/src="assets\/([^"]+)"/g,(_,name)=>'src="'+urls[name]+'"').replace('href="style.css"','href="'+cssUrl+'"').replace('src="app.js"','src="'+scriptUrl+'"');
 document.open();document.write(html);document.close();
}
form.addEventListener("submit",async e=>{e.preventDefault();const code=password.value.trim();if(!/^\d{4}$/.test(code)){error.textContent="Four digits, Mouni ♡";return}button.disabled=true;button.textContent="Opening your memories…";error.textContent="";
 try{await unlock(code)}catch(e){error.textContent=e.name==="OperationError"?"Not quite! Try your birthday again.": "Couldn't open the scrapbook. Please try again.";button.disabled=false;button.textContent="Unlock my scrapbook ♡";password.select()}
});
