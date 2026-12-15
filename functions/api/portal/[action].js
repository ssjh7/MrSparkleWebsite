// The browser stays on Mr Sparkle. Only the portal's own session is sent onwards.
const actions = new Set(['state','register','login','setup','logout','chat','pool','staff','staff-reply','staff-status','visit'])
const main = ['https://www.mrsparklepools.com.au','https://mrsparklepools.com.au']
export async function onRequest({request,params}) {
  const reply = (error,status) => Response.json({error},{status,headers:{'cache-control':'no-store'}})
  const path = params.action
  if(!actions.has(path))return reply('Unknown request.',404)
  const {origin}=new URL(request.url)
  if(!main.includes(origin))return reply('Sign in and message us on www.mrsparklepools.com.au.',403)
  const method=request.method
  if(!['GET','POST'].includes(method))return reply('Method unavailable.',405)
  if(method==='POST' && request.headers.get('origin')!==origin)return reply('Open this page on the Mr Sparkle website.',403)
  const headers=new Headers({accept:'application/json',origin})
  for(const name of ['user-agent','dnt','sec-gpc']) {
    const item=request.headers.get(name)
    if(item)headers.set(name,item)
  }
  const session=(request.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('__Host-ms_portal='))
  if(session&&path!=='visit')headers.set('cookie',session)
  let body
  if(method==='POST'){
    if(!/^application\/json(?:;|$)/i.test(request.headers.get('content-type')||''))return reply('JSON required.',415)
    if(Number(request.headers.get('content-length'))>16384)return reply('Please shorten your message.',413)
    body=await request.arrayBuffer()
    if(body.byteLength>16384)return reply('Please shorten your message.',413)
    headers.set('content-type','application/json')
  }
  try{
    const upstream=await fetch('https://mr-sparkle-portal.vercel.app/api/portal/'+path,{method,headers,body,redirect:'manual'})
    if(!upstream.headers.get('content-type')?.includes('application/json'))throw new Error('Unavailable')
    const responseHeaders=new Headers({'content-type':'application/json; charset=utf-8','cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-frame-options':'DENY'})
    const auth=upstream.headers.get('set-cookie')
    if(auth?.startsWith('__Host-ms_portal='))responseHeaders.set('set-cookie',auth)
    return new Response(upstream.body,{status:upstream.status,headers:responseHeaders})
  }catch{
    return reply('We couldn’t reach the team inbox. Call 0487 569 095 or email sales@mrsparklepools.com.au.',503)
  }
}
