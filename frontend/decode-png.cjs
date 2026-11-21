const fs = require('fs');
const zlib = require('zlib');

function decodePNG(filePath) {
  const buf = fs.readFileSync(filePath);
  let pos = 8; // skip PNG signature
  let width, height, bitDepth, colorType, compressionMethod, filterMethod, interlaceMethod;
  let idatBuffers = [];

  while (pos < buf.length) {
    const length = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.slice(pos + 8, pos + 8 + length);
    pos += 12 + length;

    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data.readUInt8(8);
      colorType = data.readUInt8(9);
      console.log({ width, height, bitDepth, colorType });
    } else if (type === 'IDAT') {
      idatBuffers.push(data);
    } else if (type === 'IEND') {
      break;
    }
  }

  const compressed = Buffer.concat(idatBuffers);
  const decompressed = zlib.inflateSync(compressed);
  console.log('Decompressed length:', decompressed.length);
  return { width, height, colorType, decompressed };
}

decodePNG('C:/Users/anjal/.gemini/antigravity/scratch/careerpilot-ai/frontend/public/logo.png');
