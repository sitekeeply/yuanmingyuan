import { MeshoptSimplifier as opt } from 'meshoptimizer'
import { readFileSync } from 'node:fs'
await opt.ready
const buffer = readFileSync(0)
const count = buffer.readUInt32LE(0), target=buffer.readUInt32LE(4)
const points = new Float32Array(buffer.buffer,buffer.byteOffset+8,3*count)
const faces = new Uint32Array(buffer.buffer,buffer.byteOffset+8+12*count,(buffer.length-8-12*count)/4)
const [small] = opt.simplify(faces, points, 3, target*3,.5,['Prune','RegularizeLight'])
process.stdout.write(Buffer.from(small.buffer,small.byteOffset,small.byteLength))
