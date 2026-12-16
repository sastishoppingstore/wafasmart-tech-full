const fs = require('node:fs');
const path = require('node:path');
const QR = require('qrcode');
const ssid = 'Wafa_tech_studio1';
const escapeHTML = str => str.replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const escapeWifi = str => str.replace(/[\\;,":]/g, '\\$&');
async function main() {
  const password = process.env.WAFA_GUEST_WIFI_PASSWORD;
  if (!password || password.length < 8 || password.length > 63 || /[\x00-\x1f]/.test(password)) throw new Error('A valid guest password must be configured before publishing.');
  const file = process.argv[2] || path.join(process.cwd(),'dist/wifi.html');
  const template = fs.readFileSync(file,'utf8');
  if (template.split('__GUEST_PASSWORD__').length !== 2 || template.split('__GUEST_QR_DATA__').length !== 2) throw new Error('Unrendered Wi-Fi template missing.');
  const qr = await QR.toDataURL(`WIFI:T:WPA;S:${escapeWifi(ssid)};P:${escapeWifi(password)};H:false;;`,{margin:4,width:328,errorCorrectionLevel:'M'});
  fs.writeFileSync(file, template.replace('__GUEST_PASSWORD__',()=>escapeHTML(password)).replace('__GUEST_QR_DATA__',()=>qr));
}
main().catch(error=>{console.error(error.message);process.exitCode=1});
