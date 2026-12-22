// Optional private rehearsal adapter for a Vite development server on loopback.
// Give this file no DFW credentials. Only the separate local Python process uses them.
export function cruiseControl({port=4780}={}) {
  if(!Number.isInteger(port)||port<1024||port>65535) throw Error('Invalid local runner port')
  const origin='http://127.0.0.1:'+port
  return {
    name:'dfw-cruise-control',
    apply:'serve',
    configureServer(server) {
      server.middlewares.use(async (req,res,next)=>{
        if(!['/__cc/idea','/__cc/state'].includes(req.url)) return next()
        const reply=(code,data)=>{
          res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'})
          res.end(JSON.stringify(data))
        }
        const host=req.headers.host
        if(!/^(localhost|127\.0\.0\.1):[0-9]+$/.test(host) ||
            !['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress))
          return reply(403,{})
        try {
          if(req.url==='/__cc/state' && req.method==='GET'){
            const r=await fetch(origin+'/state',{signal:AbortSignal.timeout(3000)})
            const {settings,version,history,project,demo}=await r.json()
            return reply(200,{settings,version,active:history.some(([,s])=>s==='applied'),project,demo})
          }
          if(req.url!=='/__cc/idea'||req.method!=='POST'||req.headers.origin!=='http://'+host||
              req.headers['content-type']!=='application/json') return reply(403,{})
          let body=''
          req.setEncoding('utf8')
          for await(const chunk of req) {
            body+=chunk
            if(body.length>12000) return reply(413,{})
          }
          const {text,key}=JSON.parse(body)
          if(typeof text!=='string'||!text.startsWith('/dfw ')||typeof key!=='string')return reply(400,{})
          const r=await fetch(origin+'/idea',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},
            body:JSON.stringify({text,key}),signal:AbortSignal.timeout(15000)})
          return reply(r.status,await r.json())
        } catch {return reply(503,{})}
      })
    }
  }
}
