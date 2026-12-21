const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const page = fs.readFileSync(process.argv[2], 'utf8');
const block = page.split('id="website-estimate"')[1].split('</script>')[0];
const items = Array.from(block.matchAll(/value="(\d+)" data-label="([^"]+)"/g),
  m => ({value:m[1], dataset:{label:m[2]}}));
assert.equal(items.length, 7);
const select = {selectedOptions:[items[0]]}, output = {}, a = {};
let calculate, extras = [];
const box = {
  querySelector: key => ({select, output, a})[key],
  querySelectorAll: () => extras,
  addEventListener: (name, fn) => {assert.equal(name, 'change'); calculate = fn;}
};
vm.runInNewContext(block.split('<script>')[1], {document:{getElementById:()=>box}}, {timeout:1000});
for (let i=0; i<5; i++) {
  for (let mask=0; mask<4; mask++) {
    select.selectedOptions = [items[i]];
    extras = items.slice(5).filter((x,j) => mask & (1<<j));
    calculate();
    const total = [12000,14000,20000,20000,25000][i] + [0,4000,3000,7000][mask];
    assert.equal(output.textContent, 'PKR ' + total.toLocaleString('en-US'));
    const url = new URL(a.href);
    assert.equal(url.origin + url.pathname, 'https://wa.me/923246627054');
    assert(url.searchParams.get('text').includes(output.textContent));
    assert(url.searchParams.get('text').includes(items[i].dataset.label));
  }
}
console.log('All 20 combinations produce matching totals and WhatsApp drafts.');
