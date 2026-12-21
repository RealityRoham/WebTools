import os
from playwright.sync_api import sync_playwright
url=os.getenv("BASE","http://127.0.0.1:8123/")
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME'))
 p=b.new_page()
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(url)
 catalog=p.evaluate("fetch('data/motion.json').then(r=>r.json())")
 for i,x in enumerate(catalog):
  p.goto(url+'#react/'+x['id'])
  p.wait_for_function("id=>document.querySelector('main a[href^=\"#playground/\"]')?.hash.endsWith('/'+id)",arg=x['id'],timeout=6000)
  f=p.frame_locator('.canvas iframe')
  try:
   f.locator('#root .wt-root > *').first.wait_for(state="attached",timeout=4500)
   logs=p.locator('#console').inner_text()
   if logs: errors.append(x['id']+logs)
  except Exception as e: errors.append(x['id']+' '+p.locator('#console').inner_text()[:120])
  if i%20==0: print(i,errors,flush=True)
 print(len(catalog),errors)
 assert not errors
