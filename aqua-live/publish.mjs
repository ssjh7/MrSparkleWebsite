// Publish the approved static Aqua screens as static pages for both direct and npm builds.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const source=fileURLToPath(new URL('.',import.meta.url));
const out=join(source,'..','public');
const target=join(out,'aqua-live','pages');
mkdirSync(target,{recursive:true});
if(!existsSync(join(out,'aqua-live','pool-repair-reel.mp4')))throw Error('Missing repair video');
const redirects=[];
const base=readFileSync(join(source,'index.html'),'utf8');
const pages={'':'Brisbane Pool Cleaning & Maintenance','pool-shop':'Pool Shop',services:'Pool Services','service-areas':'Pool Service Areas & Prices','your-pool':'Your Pool Volume Calculator','equipment-shed':'Equipment Shed','water-lab':'Water Lab',work:'Pool Renovations and Repairs',account:'Customer Account',staff:'Staff Portal',contact:'Request a Visit','book-online':'Request a Visit'};
for(const [slug,title] of Object.entries(pages)){
 const doc=base.replace(/<title>.*?<\/title>/,'<title>'+title.replaceAll('&','&amp;')+' | Mr Sparkle Swimming Pool Services</title>').replace('rel="canonical" href="https://www.mrsparklepools.com.au/"','rel="canonical" href="https://www.mrsparklepools.com.au/'+(slug==='book-online'?'contact':slug)+'"').replace('</head>',(['staff','account','book-online'].includes(slug)?'<meta name="robots" content="noindex,nofollow">':'')+'</head>');
 const page = slug||'home';
 writeFileSync(join(target,page+'.html'),doc);
 redirects.push('/'+slug+' /aqua-live/pages/'+page+' 200');
 if(slug)redirects.push('/'+slug+'/ /aqua-live/pages/'+page+' 200');
}
redirects.push('/sitemap.xml /aqua-live/pages/map.xml 200');
writeFileSync(join(out,'_redirects'),redirects.join('\n')+'\n');
writeFileSync(join(out,'_routes.json'),JSON.stringify({version:1,include:['/api/portal/*'],exclude:[]}));
writeFileSync(join(out,'_headers'),`/*
  Referrer-Policy: strict-origin-when-cross-origin
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=()
/aqua-live/images/*
  Cache-Control: public, max-age=31536000, immutable
`);
writeFileSync(join(target,'map.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...Object.keys(pages),'about','products-innovation'].filter(slug=>!['staff','account','book-online'].includes(slug)).map(slug=>'<url><loc>https://www.mrsparklepools.com.au/'+slug+'</loc></url>').join('')+'</urlset>');
console.log('Published Aqua routes and media.');
