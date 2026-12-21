import os
from playwright.sync_api import sync_playwright
base=os.getenv('BASE','http://127.0.0.1:8123/')
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME'))
 p=b.new_page(reduced_motion='reduce')
 p.goto(base+'#editor/audio-wave')
 p.set_default_timeout(5000)
 p.locator('.CodeMirror').wait_for()
 assert p.locator('.canvas iframe').get_attribute('sandbox')=='allow-scripts'
 def setcode(file,text):
  p.click('[data-file='+file+']')
  p.evaluate('(v)=>document.querySelector(".CodeMirror").CodeMirror.setValue(v)',text)
 setcode('js','try { console.log(parent.document.title) } catch(e){ console.log(e.name) }')
 p.locator('#console').get_by_text('SecurityError').wait_for()
 setcode('js','')
 setcode('html','<button class="control" style="color: red" onclick="this.textContent=123">Click me</button>')
 p.goto(base+'#react/audio-wave')
 f=p.frame_locator('.canvas iframe')
 f.get_by_text('Click me').click()
 f.get_by_text('123').wait_for()
 assert f.locator('button').evaluate('b=>getComputedStyle(b).color')=='rgb(255, 0, 0)'
 print('sandbox, inline click and style conversion passed')
