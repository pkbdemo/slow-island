'use strict';
/* 搬家：把進度變成一段文字，貼到另一台手機、電腦或另一個網址就能接著玩。 */
const SOLO=window.top===window.self;                    // 自己開在一個分頁裡（不是嵌在別的頁面）
const Move={
  b64:u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
  un64:s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),
  async pipe(u,T){return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer())},
  async code(){const u=new TextEncoder().encode(Save.pack());return window.CompressionStream?'慢慢島1'+this.b64(await this.pipe(u,new CompressionStream('deflate-raw'))):'慢慢島0'+this.b64(u)},
  async read(t){const m=String(t).replace(/\s+/g,'').match(/慢慢島([01])([\w-]+)/);if(!m)return null;try{let u=this.un64(m[2]);if(m[1]=='1')u=await this.pipe(u,new DecompressionStream('deflate-raw'));const o=JSON.parse(new TextDecoder().decode(u));return o&&o.v&&o.flags&&o.flags.intro==2&&o.res?fix(o):null}catch(e){return null}},
  async copy(t,box){try{await navigator.clipboard.writeText(t);return true}catch(e){}try{box.focus();box.select();box.setSelectionRange(0,t.length);return document.execCommand('copy')}catch(e){return false}},
  async open(){const b=UI.sheet('搬家'),live=S.flags.intro==2;b.append(el('p','',live?'把這座島的進度，帶到另一台手機、電腦，或另一個網址。':'在原本的島上，打開選單的「設定」，按「搬家」就能複製搬家碼。'));if(live)b.append(el('p','sec','從這裡搬走'));
    const a=el('textarea','code');a.readOnly=true;a.rows=3;a.setAttribute('aria-label','這座島的搬家碼');a.onclick=()=>a.select();const c=el('button','btn m','複製搬家碼');c.disabled=true;if(live)b.append(a,c);
    b.append(el('p','sec',live?'搬進來':'把島搬過來'));const q=el('textarea','code');q.rows=3;q.placeholder='把搬家碼貼在這裡';q.setAttribute('aria-label','貼上搬家碼');q.spellcheck=false;const n=el('p','',''),g=el('button','btn m','用這份進度');g.disabled=true;b.append(q,n,g);
    let got=null;q.oninput=async()=>{const v=q.value;const o=v.trim()?await this.read(v):null;if(q.value!==v)return;got=o;g.disabled=!o;g.textContent='用這份進度';delete g.dataset.y;n.textContent=o?`找到${o.name}的島：住了 ${o.flags.days||1} 天，釣了 ${o.tot.fish} 條魚，有 ${o.money.toLocaleString()} 貝幣。`:v.trim()?'這段文字不完整，回去再複製一次看看。':''};
    g.onclick=()=>{if(!got)return;if(live&&!g.dataset.y){g.dataset.y=1;g.textContent='這裡原本的進度會換掉，確定嗎？再按一次';return}UI.close();Save.adopt(got).then(()=>UI.toast(`歡迎回來，${S.name}`,'h_home',3200))};
    if(!live)return;const t=await this.code();a.value=t;c.disabled=false;c.onclick=async()=>{const ok=await this.copy(t,a);UI.toast(ok?'複製好了，到新的地方貼上':'沒有複製成功，請長按上面的文字複製','i_letter',3000)}},
  share(b){const x=el('button','btn m','把這座島介紹給朋友');x.onclick=async()=>{const u=location.href.split(/[?#]/)[0];try{if(navigator.share){await navigator.share({title:'慢慢島',text:'不急，慢慢來。',url:u});return}}catch(e){if(e&&e.name=='AbortError')return}const i=el('textarea');i.value=u;document.body.append(i);const ok=await this.copy(u,i);i.remove();UI.toast(ok?'網址複製好了':u,'i_letter',3000)};const r=el('div','row');r.style.marginTop='14px';r.append(x);b.append(r)}};
