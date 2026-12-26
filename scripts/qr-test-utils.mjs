import assert from 'node:assert/strict';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';

// Browser canvas PNG'sini bağımsız bir decoder ile doğrula.
export function decodeQRDataURL(dataURL) {
  assert.match(dataURL, /^data:image\/png;base64,/);
  const png = PNG.sync.read(Buffer.from(dataURL.slice(dataURL.indexOf(',') + 1), 'base64'));
  const decoded = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  assert(decoded, 'Oluşturulan PNG QR kodu çözülemiyor');
  return decoded.data;
}
