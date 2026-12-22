// Dev-only integration. Import this module from the game's chat registration.
export function attachChat(log, notify) {
  const original = log.getAttribute('style')
  let active = true, last, retry
  const reset = () => original===null ? log.removeAttribute('style') : log.setAttribute('style',original)
  async function poll(){
    try {
      const response=await fetch('/__cc/state',{cache:'no-store'})
      if(!response.ok) return
      const data=await response.json()
      if(!active) return
      if(!data.active){if(last)reset(); last=null;return}
      const {size,height,color}=data.settings
      if(!Number.isInteger(size)||size<12||size>26||!Number.isInteger(height)||height<100||height>320||
         !/^#[0-9a-f]{6}$/i.test(color)) return
      const next=JSON.stringify([size,height,color])
      if(last===next) return
      last=next
      Object.assign(log.style,{fontSize:size+'px',height:height+'px',color})
      // Override channel defaults only for this log.
      log.style.setProperty('--cc-chat-color',color)
      notify('DFW: CC · Chat updated · '+size+'px · '+color)
    } catch { /* The optional local runner may be stopped. */ }
  }
  const timer=setInterval(poll,1800)
  poll()
  return {
    async submit(text){
      if(!/^\/dfw\s+\S/.test(text))return notify('Usage: /dfw followed by an idea')
      if(!retry||retry.text!==text)retry={text,key:crypto.randomUUID()}
      const sent=retry
      try{
        const res=await fetch('/__cc/idea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(sent)})
        if(!res.ok)throw Error()
        const {reference}=await res.json()
        if(retry===sent)retry=null
        if(active)notify('DFW: CC · Sent for review · '+reference.slice(0,8))
      }catch{if(active)notify('DFW: CC · Could not confirm. Retry the same idea.')}
    },
    dispose(){active=false;clearInterval(timer);reset()}
  }
}
