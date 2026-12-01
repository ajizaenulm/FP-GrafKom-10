export function showStatus(element, message, isError = false) {
  element.textContent = message;
  element.dataset.error = String(isError);
}

export function reportError(element, error) {
  console.error(error);
  showStatus(element, error instanceof Error ? error.message : 'Terjadi kesalahan pemuatan.', true);
}
