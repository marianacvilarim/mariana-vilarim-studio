/* the address is put together here, so it never sits in the HTML */
(() => {
const box = document.querySelector('#cmail'); if (!box) return;
const addr = ['marianacvilarim', 'gmail.com'].join('@'), [, a, b, s] = box.children;
a.textContent = addr; a.href = 'mailto:' + addr; box.hidden = false;
b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(addr); s.textContent = 'Address copied.'; } catch (e) { s.textContent = 'Select the address to copy it.'; } });
})();
