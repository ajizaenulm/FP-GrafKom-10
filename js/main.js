import { loadProducts } from './catalog.js';
import { renderCatalog, renderProductDetails } from './ui/catalog-ui.js';
import { showStatus, reportError } from './utils/errors.js';

let viewer = null;
let viewerTask = null;
let selectedProductId = null;

async function selectProduct(product) {
  selectedProductId = product.id;
  renderProductDetails(document.querySelector('#product-details'), product);
  document.querySelectorAll('[data-product-id]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.productId === product.id));
  });
  const status = document.querySelector('#viewer-status');
  try {
    showStatus(status, 'Memuat model produk…');
    await viewerTask;
    if (selectedProductId !== product.id) return;
    if (!viewer) throw new Error('Penampil 3D belum tersedia. Foto dan informasi produk tetap dapat dilihat.');
    if (await viewer.showProduct(product)) showStatus(status, 'Model siap dijelajahi.');
  } catch (error) {
    if (selectedProductId === product.id) reportError(status, error);
  }
}

async function start() {
  const status = document.querySelector('#app-status');
  // Import grafika secara dinamis agar katalog tetap bekerja saat CDN/WebGL gagal.
  viewerTask = import('./viewer.js').then(({ createViewer }) => {
    viewer = createViewer(document.querySelector('#viewer'));
    showStatus(document.querySelector('#viewer-status'), 'Penampil siap. Pilih produk untuk memuat model.');
    for (const id of ['reset-view', 'rotate-x', 'rotate-y']) document.getElementById(id).disabled = false;
    document.querySelector('#reset-view').addEventListener('click', () => viewer.reset());
    document.querySelector('#rotate-x').addEventListener('click', () => viewer.rotate('x', Math.PI / 2));
    document.querySelector('#rotate-y').addEventListener('click', () => viewer.rotate('y', Math.PI / 2));
  }).catch((error) => reportError(document.querySelector('#viewer-status'), error));
  try {
    const products = await loadProducts();
    renderCatalog(document.querySelector('#product-list'), products, selectProduct);
    showStatus(status, products.length ? `${products.length} produk tersedia.` : 'Belum ada produk yang ditambahkan.');
    if (products.length) await selectProduct(products[0]);
  } catch (error) {
    reportError(status, error);
  }
  window.addEventListener('pagehide', () => viewer?.dispose(), { once: true });
}

start();
