// Builds the Chrome Web Store upload: a zip with only the files the extension needs at
// runtime (no src/, node_modules/, dev/ or legacy/). Output: ../bookmarks-explorer-<version>.zip
const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");

const extensionDir = path.resolve(__dirname, "..");
const { version } = JSON.parse(fs.readFileSync(path.join(extensionDir, "manifest.json"), "utf8"));
const INCLUDE = ["manifest.json", "background.js", "manager.html", "manager.css", "manager.js", "icons"];

function collect(entry) {
  const full = path.join(extensionDir, entry);
  if (fs.statSync(full).isDirectory()) {
    return fs.readdirSync(full).flatMap(child => collect(path.join(entry, child)));
  }
  return [entry.split(path.sep).join("/")];
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

// Minimal zip writer (deflate), enough for a flat set of small files.
const locals = [];
const centrals = [];
let offset = 0;
for (const name of INCLUDE.flatMap(collect)) {
  const data = fs.readFileSync(path.join(extensionDir, name));
  const compressed = zlib.deflateRawSync(data, { level: 9 });
  const nameBuffer = Buffer.from(name, "utf8");
  const crc = crc32(data);

  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0x0800, 6); // UTF-8 names
  local.writeUInt16LE(8, 8); // deflate
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(compressed.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(nameBuffer.length, 26);
  locals.push(local, nameBuffer, compressed);

  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(0x0800, 8);
  central.writeUInt16LE(8, 10);
  central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(compressed.length, 20);
  central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(nameBuffer.length, 28);
  central.writeUInt32LE(offset, 42);
  centrals.push(central, nameBuffer);
  offset += local.length + nameBuffer.length + compressed.length;
}
const centralSize = centrals.reduce((sum, buffer) => sum + buffer.length, 0);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(centrals.length / 2, 8);
end.writeUInt16LE(centrals.length / 2, 10);
end.writeUInt32LE(centralSize, 12);
end.writeUInt32LE(offset, 16);

const outFile = path.resolve(extensionDir, "..", `bookmarks-explorer-${version}.zip`);
fs.writeFileSync(outFile, Buffer.concat([...locals, ...centrals, end]));
console.log(`Wrote ${path.basename(outFile)} (${centrals.length / 2} files, ${(fs.statSync(outFile).size / 1024).toFixed(0)} KB)`);
