// The bridge to the iPhone and iPad app. In a browser everything here does nothing.
window.Native=(()=>{
 const C=window.Capacitor,on=!!C?.isNativePlatform?.()&&!!C.nativePromise;
 const call=(plugin,method,o={})=>on?C.nativePromise(plugin,method,o).catch(()=>null):Promise.resolve(null);
 let timer=0;
 return{on,call,
  /** iOS may clear web storage when space is short, so progress is also kept in the app's own storage. */
  keep(key,value){if(!on)return;clearTimeout(timer);timer=setTimeout(()=>call('Preferences','set',{key,value}),document.hidden?0:400)},
  async restore(key){if(!on)return;try{if(localStorage.getItem(key))return;const r=await Promise.race([call('Preferences','get',{key}),new Promise(f=>setTimeout(f,2000))]);if(r?.value)localStorage.setItem(key,r.value)}catch(e){/* start fresh */}}};
})();
