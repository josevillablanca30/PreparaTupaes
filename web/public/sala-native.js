(()=>{
 const sdk=new window.CachasteCompetitionClient.CompetitionClient(window.CACHASTE_COMPETITION_CONFIG).sdk;
 window.CachasteRoomTransport={
  pagePath:location.pathname,
  accountUrl:'competencia.html#perfil',
  inviteUrl:code=>'https://sitecacho.cl/sala.html?sala='+encodeURIComponent(code),
  async call(action,data){
   if(!sdk)throw Error('ROOM_UNAVAILABLE');
   const {data:{session}}=await sdk.auth.getSession();
   if(!session)throw Error('AUTH_REQUIRED');
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
   try{
    const result=await sdk.rpc('cachaste_friend_room',{action,data}).abortSignal(controller.signal);
    if(result.error)throw Error(result.error.code==='PGRST202'?'ROOM_UNAVAILABLE':result.error.message);
    return result.data;
   }finally{clearTimeout(timer);}
  }
 };
})();
