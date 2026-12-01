import { showPhotoFallback } from './fallback.js';

export function renderCatalog(container, products, onSelect) {
  container.replaceChildren();
  if (!products.length) {
    const message = document.createElement('p');
    message.textContent = 'Koleksi akan ditampilkan setelah data dan aset produk tersedia.';
    container.append(message);
    return;
  }
  for (const product of products) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'product-card';
    button.dataset.productId = product.id;
    button.setAttribute('aria-pressed', 'false');
    showPhotoFallback(button, product);
    const name = document.createElement('strong');
    name.textContent = product.name;
    button.append(name);
    button.addEventListener('click', () => onSelect(product));
    container.append(button);
  }
}

export function renderProductDetails(container, product) {
  container.replaceChildren();
  const heading = document.createElement('h2');
  heading.textContent = product.name;
  container.append(heading);
  showPhotoFallback(container, product);
  for (const [label, value] of [['Deskripsi', product.description], ['Cerita motif', product.story], ['Bahan', product.fabric], ['Ukuran', product.dimensions], ['Ketersediaan', product.availability]]) {
    if (!value) continue;
    const paragraph = document.createElement('p');
    const title = document.createElement('strong');
    title.textContent = `${label}: `;
    paragraph.append(title, document.createTextNode(String(value)));
    container.append(paragraph);
  }
}
