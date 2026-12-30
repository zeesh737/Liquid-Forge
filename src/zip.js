const encoder = new TextEncoder();

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < table.length; i++) {
    let value = i;
    for (let bit = 0; bit < 8; bit++)
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    table[i] = value >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let value = 0xffffffff;
  for (const byte of bytes)
    value = crcTable[(value ^ byte) & 0xff] ^ (value >>> 8);
  return (value ^ 0xffffffff) >>> 0;
}

function u16(view, offset, value) {
  view.setUint16(offset, value, true);
}

function u32(view, offset, value) {
  view.setUint32(offset, value, true);
}

export function createZip(files) {
  const localParts = [];
  const directoryParts = [];
  let offset = 0;

  for (const file of files) {
    const name = encoder.encode(file.name);
    const data = encoder.encode(file.content);
    const checksum = crc32(data);
    const local = new Uint8Array(30 + name.length);
    const localView = new DataView(local.buffer);
    u32(localView, 0, 0x04034b50);
    u16(localView, 4, 20);
    u16(localView, 6, 0x0800);
    u16(localView, 8, 0);
    u16(localView, 10, 0);
    u16(localView, 12, 0);
    u32(localView, 14, checksum);
    u32(localView, 18, data.length);
    u32(localView, 22, data.length);
    u16(localView, 26, name.length);
    u16(localView, 28, 0);
    local.set(name, 30);
    localParts.push(local, data);

    const directory = new Uint8Array(46 + name.length);
    const directoryView = new DataView(directory.buffer);
    u32(directoryView, 0, 0x02014b50);
    u16(directoryView, 4, 20);
    u16(directoryView, 6, 20);
    u16(directoryView, 8, 0x0800);
    u16(directoryView, 10, 0);
    u16(directoryView, 12, 0);
    u16(directoryView, 14, 0);
    u32(directoryView, 16, checksum);
    u32(directoryView, 20, data.length);
    u32(directoryView, 24, data.length);
    u16(directoryView, 28, name.length);
    u16(directoryView, 30, 0);
    u16(directoryView, 32, 0);
    u16(directoryView, 34, 0);
    u16(directoryView, 36, 0);
    u32(directoryView, 38, 0);
    u32(directoryView, 42, offset);
    directory.set(name, 46);
    directoryParts.push(directory);
    offset += local.length + data.length;
  }

  const directorySize = directoryParts.reduce((size, part) => size + part.length, 0);
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  u32(endView, 0, 0x06054b50);
  u16(endView, 4, 0);
  u16(endView, 6, 0);
  u16(endView, 8, files.length);
  u16(endView, 10, files.length);
  u32(endView, 12, directorySize);
  u32(endView, 16, offset);
  u16(endView, 20, 0);

  return new Blob([...localParts, ...directoryParts, end], {
    type: "application/zip",
  });
}
