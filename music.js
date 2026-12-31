(()=>{
 const audio=document.querySelector('#song'),button=document.querySelector('#audio');
 let wanted=true,attempt=0;
 try{wanted=localStorage.getItem('town27-muted')!=='1'}catch{}
 window.musicWanted=()=>wanted;
 audio.volume=.42;
 function paint(){
   button.classList.toggle('playing',!audio.paused);
   button.ariaLabel=button.title=audio.paused?'播放音乐':'暂停音乐';
   if(!audio.paused||!wanted)button.classList.remove('waiting')
 }
 async function play(e){
   if(document.body.classList.contains("lite")||!wanted||document.hidden||e?.target?.closest?.('#audio,#card27 .controls button:last-child')||!audio.paused)return;
   const id=++attempt;
   try{await audio.play()}catch(err){
     if(id!==attempt||!wanted||!audio.paused||document.hidden)return;
     button.dataset.note=err.name==='NotAllowedError'?'轻触开启音乐':'点此重试音乐';
     button.classList.add('waiting')
   }
   paint()
 }
 for(const event of ['play','pause','playing'])audio.addEventListener(event,paint);
 for(const event of ['pointerdown','pointerup','touchend','click','keydown','WeixinJSBridgeReady'])document.addEventListener(event,play,true);
 button.onclick=()=>{
   wanted=audio.paused;
   try{localStorage.setItem('town27-muted',wanted?'0':'1')}catch{}
   if(wanted){if(audio.error)audio.load();play()}
   else{attempt++;audio.autoplay=false;audio.pause()}
   paint()
 };
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){attempt++;audio.pause();document.querySelector('#baa').pause()}
   else play()
 });
 window.addEventListener('pageshow',()=>play());
 paint();play()
})();
