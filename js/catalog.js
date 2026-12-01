// Path aset dalam JSON relatif terhadap index.html, bukan terhadap file JSON.
export async function loadProducts(url = new URL('../data/products.json', import.meta.url)) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Data katalog gagal dimuat (${response.status}).`);
  const products = await response.json();
  if (!Array.isArray(products)) throw new Error('Data katalog harus berupa array produk.');
  const ids = new Set();
  for (const product of products) {
    if (!product || typeof product.id !== 'string' || !product.id || typeof product.name !== 'string' || !product.name || typeof product.model !== 'string' || !product.model) {
      throw new Error('Setiap produk memerlukan id, name, dan model berupa teks yang tidak kosong.');
    }
    if (ids.has(product.id)) throw new Error(`ID produk duplikat: ${product.id}`);
    ids.add(product.id);
  }
  return products;
}
