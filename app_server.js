const http = require('http');
const { SUPPORTED_LANGS, CHANNELS, buildContentPack } = require('./content_bot.js');

const PORT = process.env.PORT || 3080;

const html = `<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AI Content Studio</title><style>body{font-family:system-ui,sans-serif;background:#0f1117;color:#f3f4f6;margin:0;padding:16px}.wrap{max-width:720px;margin:0 auto}.card{background:#181b24;border:1px solid #262b38;border-radius:12px;padding:14px;margin-bottom:12px}select,input,button{width:100%;padding:10px;border-radius:8px;border:1px solid #323848;background:#11141c;color:#fff;margin-bottom:10px}button{background:#2563eb;border:none;font-weight:600}.blk{margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid #232836}.lbl{font-size:12px;color:#60a5fa;font-weight:600}.val{font-size:14px;white-space:pre-wrap}</style></head><body><div class="wrap"><h2>AI Content Studio</h2><div class="card"><select id="lang"><option value="kk">Kazakh (kk)</option><option value="ru">Russian (ru)</option><option value="en">English (en)</option></select><select id="ch"><option value="cinevault">CineVault Studio</option><option value="legend_history">Legend History</option><option value="legend_football">Legend Football</option></select><input id="tp" value="Vizualnaya studiya II-presetov #templatesai - GTA stil"><button id="btn">Generate</button></div><div class="card" id="out"></div></div><script>async function go(){const r=await fetch('/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lang:lang.value,channel:ch.value,topic:tp.value})});const d=await r.json();out.innerHTML=Object.entries(d.blocks||{}).map(([k,v])=>'<div class="blk"><div class="lbl">'+k+'</div><div class="val">'+v+'</div></div>').join('');}btn.onclick=go;go();</script></body></html>`;

http.createServer(async (q, p) => {
  if (q.method === 'GET' && q.url === '/') {
    p.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    p.end(html);
    return;
  }
  if (q.method === 'POST' && q.url === '/api/generate') {
    let b = '';
    q.on('data', (x) => { b += x; });
    q.on('end', async () => {
      try {
        const j = JSON.parse(b || '{}');
        const pack = await buildContentPack(
          CHANNELS[j.channel] ? j.channel : 'cinevault',
          j.topic,
          { lang: SUPPORTED_LANGS.includes(j.lang) ? j.lang : undefined }
        );
        p.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        p.end(JSON.stringify(pack));
      } catch (e) {
        p.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        p.end(JSON.stringify({ error: e.message }));
      }
    });
    return;
  }
  p.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  p.end('Not found');
}).listen(PORT, '0.0.0.0', () => {
  console.log('AI Content Studio running on port ' + PORT);
});
