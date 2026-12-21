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
 assert len({x['id'] for x in catalog})>=200
 for i,x in enumerate(catalog):
  p.goto(url+'#editor/'+x['id'])
  p.wait_for_function("id=>document.querySelector('main a[href^=\"#playground/\"]')?.hash.endsWith('/'+id)",arg=x['id'],timeout=6000)
  f=p.frame_locator('.canvas iframe')
  try:
   f.locator('body > *').first.wait_for(state="attached",timeout=1800)
   if i in range(9,22):
    f.locator('button').first.evaluate('(e)=>e.click()',timeout=1500)
   if not x['js'] and ':hover' not in x['css'] and 'transition' not in x['css'] and not f.locator('body').evaluate('b=>b.ownerDocument.getAnimations().length'):
    errors.append('no motion '+x['id'])
   logs=p.locator('#console').inner_text()
   if logs:errors.append(x['id']+logs)
  except Exception as e: errors.append(x['id']+' '+str(e)[:120])
  if i%20==0: print(i,errors,flush=True)
 print(len(catalog),errors)
 assert not errors
