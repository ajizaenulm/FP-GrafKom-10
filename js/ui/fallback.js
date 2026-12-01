export function showPhotoFallback(container, product) {
  if (!product.photo) return;
  const photo = document.createElement('img');
  photo.className = 'product-photo';
  photo.src = product.photo;
  photo.alt = `Foto asli ${product.name}`;
  photo.loading = 'lazy';
  photo.addEventListener('error', () => {
    const message = document.createElement('p');
    message.textContent = 'Foto produk belum tersedia.';
    photo.replaceWith(message);
  }, { once: true });
  container.append(photo);
}
