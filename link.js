'use strict';
/* 連線：讓兩台裝置互相找到對方。遊戲只用 join、send、ping、leave，以後要換別的連線方式，改這個檔案就好。
   現在用 Trystero：先透過公開的中繼站交換一次加密過的地址，接上之後，資料就在兩台裝置之間直接傳。 */
const Link={
  ok:!window.claude&&!!window.RTCPeerConnection&&!!(window.crypto&&crypto.subtle),
  at:['bucket.coracle.social','nostr.overmind.lol','no.str.cr','nostr.azzamo.net','nostr.data.haus','nostr-01.yakihonne.com','relay.primal.net','relay.nostr.net'],       // 只要有一個還開著，就找得到彼此
  load(){return this.p||(this.p=new Promise((y,n)=>{if(window.ISLE_NET)return y();const s=document.createElement('script');s.src='net.lib.js'+VQ;s.onload=()=>y();s.onerror=()=>{this.p=null;s.remove();n(new Error('net'))};document.head.append(s)}))},
  /* h：ready(線)、join(誰)、leave(誰)、data(內容,誰)、error(原因) */
  async join(code,h){await this.load();let on=true;const R=ISLE_NET.joinRoom({appId:'pkbdemo.github.io/slow-island',password:'慢慢來'+code,identity:'none',relayConfig:{urls:this.at.map(u=>'wss://'+u),warnOnRelayFailure:false}},'port'+code),m=R.makeAction('m');
    h.ready({send(d,to){if(on)m.send(d,to?{target:to}:undefined).catch(()=>{})},ping:p=>R.ping(p),leave(){if(on){on=false;Promise.resolve(R.leave()).catch(()=>{})}}});
    m.onMessage((d,c)=>{if(on)try{h.data(d,c.peerId)}catch(e){console.error(e)}});R.onPeerJoin(c=>{if(on)h.join(c.peerId)},{replay:true});R.onPeerLeave(c=>{if(on)h.leave(c.peerId)});R.onError(e=>{if(on)h.error(e&&e.code||'')})},
  qr(t){const q=ISLE_NET.qrcode(0,'M');q.addData(t);q.make();return q}};
