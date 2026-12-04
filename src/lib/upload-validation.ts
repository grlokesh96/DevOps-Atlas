export function validPdfSignature(bytes: Uint8Array): boolean {
  return bytes.length >= 5 && [37, 80, 68, 70, 45].every((byte, index) => bytes[index] === byte);
}
