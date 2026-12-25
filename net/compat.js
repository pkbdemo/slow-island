// 舊一點的瀏覽器（iOS 17.4、Chrome 119 之前）沒有這兩個，補上
if(!Promise.withResolvers)Promise.withResolvers=function(){let resolve,reject;const promise=new Promise((y,n)=>{resolve=y;reject=n});return{promise,resolve,reject}}
if(window.AbortSignal&&!AbortSignal.any)AbortSignal.any=list=>{const c=new AbortController();for(const s of list){if(s.aborted){c.abort(s.reason);break}s.addEventListener('abort',()=>c.abort(s.reason),{once:true})}return c.signal}
