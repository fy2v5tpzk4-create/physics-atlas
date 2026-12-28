// DOCX is an OPC package. Our sheet has 3–5 fixed internal paths and no
// user-provided file names. Stored entries work offline without a ZIP library.
const crcTable = Uint32Array.from({ length: 256 }, (_, i) => {
  for (let n = 0; n < 8; n++) i = (i >>> 1) ^ (i & 1 ? 0xedb88320 : 0);
  return i;
});
function crc32(bytes: Uint8Array) {
  let c = 0xffffffff;
  for (const b of bytes) c = crcTable[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

type Bytes = Uint8Array<ArrayBuffer>;
export function pack(entries: Record<string, string | Bytes>) {
  const body: Bytes[] = [],
    directory: Bytes[] = [];
  const encode = new TextEncoder();
  let offset = 0,
    size = 0;
  for (const [name, input] of Object.entries(entries)) {
    const path = encode.encode(name);
    const data = typeof input === "string" ? encode.encode(input) : input;
    const crc = crc32(data);
    const make = (central: boolean) => {
      const bytes = new Uint8Array((central ? 46 : 30) + path.length);
      const header = new DataView(bytes.buffer);
      header.setUint32(0, central ? 0x02014b50 : 0x04034b50, true);
      if (central) {
        header.setUint16(4, 20, true);
        header.setUint32(42, offset, true);
      }
      const p = central ? 6 : 4;
      header.setUint16(p, 20, true);
      header.setUint16(p + 2, 0x800, true);
      header.setUint16(p + 8, 33, true); // DOS date 1980-01-01
      header.setUint32(p + 10, crc, true);
      header.setUint32(p + 14, data.byteLength, true);
      header.setUint32(p + 18, data.byteLength, true);
      header.setUint16(p + 22, path.length, true);
      bytes.set(path, bytes.length - path.length);
      return bytes;
    };
    const head = make(false),
      info = make(true);
    body.push(head, data);
    directory.push(info);
    offset += head.length + data.length;
    size += info.length;
  }
  const end = new Uint8Array(22);
  const footer = new DataView(end.buffer);
  footer.setUint32(0, 0x06054b50, true);
  footer.setUint16(8, directory.length, true);
  footer.setUint16(10, directory.length, true);
  footer.setUint32(12, size, true);
  footer.setUint32(16, offset, true);
  return new Blob([...body, ...directory, end], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
}
