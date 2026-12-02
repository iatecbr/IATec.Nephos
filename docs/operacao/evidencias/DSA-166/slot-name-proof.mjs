import { chromium } from 'playwright';
const html = `<script>
class B extends HTMLElement{constructor(){super();this.attachShadow({mode:'open'}).innerHTML=
'<button part="c" aria-describedby="d"><slot></slot></button><span id="d" hidden>Salva o rascunho</span>';}}
customElements.define('x-button',B);
</script>
<x-button id="a">Salvar</x-button>
<x-button id="b"><span>Enviar</span> pedido</x-button>`;
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html);
const cdp = await page.context().newCDPSession(page);
await cdp.send('Accessibility.enable');
const { nodes } = await cdp.send('Accessibility.getFullAXTree');
for (const n of nodes) if (n.role?.value === 'button') console.log(JSON.stringify({ role: n.role.value, name: n.name?.value, nameSource: n.name?.sources?.find(s=>s.value)?.type, description: n.description?.value }));
await browser.close();
