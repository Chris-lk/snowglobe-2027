(()=>{
 const audio=document.querySelector('#song'),button=document.querySelector('#audio');
 let wanted=true,attempt=0,timer,playing=false,retries=0,blocked=false;
 window.musicWanted=()=>wanted;
 audio.volume=.42;
 function paint(note=''){
   button.classList.toggle('playing',playing);
   button.classList.toggle('waiting',!!note);
   button.classList.toggle('prompt',note==='开音乐'||note==='重试音乐');
   if(note==='开音乐')note='点这里开启音乐';
   button.dataset.note=note;
   button.ariaLabel=button.title=playing?'暂停音乐':note||'播放音乐'
 }
 function stop(){
   ++attempt;clearTimeout(timer);playing=blocked=false;audio.autoplay=false;audio.pause();paint()
 }
 function stalled(){
   if(!wanted||document.hidden||playing)return;
   if(retries++<1){audio.load();play()}
   else{stop();paint('重试音乐')}
 }
 function buffering(){
   if(!wanted||document.hidden)return;
   playing=false;paint('加载中');
   clearTimeout(timer);timer=setTimeout(stalled,8000)
 }
 async function play(){
   if(!wanted||document.hidden||playing)return;
   const id=++attempt;
   blocked=false;
   if(audio.error)audio.load();
   buffering();
   try{await audio.play()}catch(err){
     if(id!==attempt||!wanted||document.hidden||playing)return;
     clearTimeout(timer);
     if(err.name==='NotAllowedError'){blocked=true;paint('开音乐')}
     else{paint('重试音乐');timer=setTimeout(stalled,1200)}
   }
 }
 audio.addEventListener('playing',()=>{
   if(!wanted||document.hidden){stop();return}
   clearTimeout(timer);blocked=false;playing=true;retries=0;paint()
 });
 audio.addEventListener('waiting',()=>{if(!audio.paused)buffering()});
 audio.addEventListener('progress',()=>{if(!playing&&!audio.paused)buffering()});
 audio.addEventListener('pause',()=>{if(audio.paused){playing=false;paint(wanted?'开音乐':'')}});
 audio.addEventListener('error',()=>{
   if(!wanted||document.hidden)return;
   playing=false;paint('重试音乐');clearTimeout(timer);timer=setTimeout(stalled,1200)
 });
 function unlock(e){
   if(!wanted||playing||e.target?.closest?.('#audio,#card27 .controls button:last-child'))return;
   if(retries>1){retries=0;audio.load()}
   if(audio.paused||blocked||e.type==='WeixinJSBridgeReady'||e.type==='touchend'||e.type==='click')play()
 }
 for(const event of ['pointerdown','pointerup','touchend','click','keydown','WeixinJSBridgeReady'])document.addEventListener(event,unlock,true);
 // A slow stream can start between touch-down and click.
 let pressedPlaying;
 button.onpointerdown=()=>{pressedPlaying=playing};
 button.onpointercancel=()=>{pressedPlaying=undefined};
 button.onclick=e=>{
   wanted=!(e.detail?(pressedPlaying??playing):playing);
   pressedPlaying=undefined;retries=0;
   if(wanted)play();else stop()
 };
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){stop();document.querySelector('#baa').pause()}
   else play()
 });
 window.addEventListener('pageshow',e=>{if(e.persisted){retries=0;play()}});
 paint();play()
})();
