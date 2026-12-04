#!/usr/bin/env python3
"""Convert a Sponge schematic (.schem v2 or v3) into vanilla structure files (.nbt) that `/place template` can load.

The build is cut into tiles of TILE x height x TILE blocks, so no single placement is too big for one server tick.
Air is left out (a structure without air keeps what is already there: in a void dimension, that is air).
DataVersion is copied from the schematic, so the game upgrades old block names and block entities on load.

Usage: import_schem.py <file.schem> <name> <out_dir> [tile]
Writes <out_dir>/<name>_<i>_<k>.nbt and prints a JSON summary (size, tiles, block counts per layer).

Third-party builds are NOT committed to this repo: the .nbt output goes to the server's world/generated folder only.
"""
import gzip, io, json, struct, sys, os

# ---------------------------------------------------------------- typed NBT
END, BYTE, SHORT, INT, LONG, FLOAT, DOUBLE, BYTES, STRING, LIST, COMPOUND, INTS, LONGS = range(13)

class Tag:
    __slots__ = ('t', 'v')
    def __init__(self, t, v): self.t, self.v = t, v

def read_nbt(data):
    b = memoryview(data); i = 0
    def u(fmt):
        nonlocal i
        v = struct.unpack_from('>' + fmt, b, i); i += struct.calcsize('>' + fmt); return v[0]
    def s():
        nonlocal i
        n = u('H'); v = bytes(b[i:i + n]).decode('utf8', 'replace'); i += n; return v
    def tag(t):
        nonlocal i
        if t == BYTE: return u('b')
        if t == SHORT: return u('h')
        if t == INT: return u('i')
        if t == LONG: return u('q')
        if t == FLOAT: return u('f')
        if t == DOUBLE: return u('d')
        if t == BYTES:
            n = u('i'); v = bytes(b[i:i + n]); i += n; return v
        if t == STRING: return s()
        if t == LIST:
            et = u('b'); n = u('i'); return (et, [tag(et) for _ in range(n)])
        if t == COMPOUND:
            d = {}
            while True:
                tt = u('b')
                if tt == END: return d
                k = s(); d[k] = Tag(tt, tag(tt))
        if t == INTS:
            n = u('i'); v = list(struct.unpack_from('>%di' % n, b, i)); i += 4 * n; return v
        if t == LONGS:
            n = u('i'); v = list(struct.unpack_from('>%dq' % n, b, i)); i += 8 * n; return v
        raise ValueError('bad tag %d' % t)
    t = u('b'); s(); return Tag(t, tag(t))

def write_nbt(root):
    out = io.BytesIO(); w = out.write
    def s(x):
        e = x.encode('utf8'); w(struct.pack('>H', len(e))); w(e)
    def tag(t, v):
        if t == BYTE: w(struct.pack('>b', v))
        elif t == SHORT: w(struct.pack('>h', v))
        elif t == INT: w(struct.pack('>i', v))
        elif t == LONG: w(struct.pack('>q', v))
        elif t == FLOAT: w(struct.pack('>f', v))
        elif t == DOUBLE: w(struct.pack('>d', v))
        elif t == BYTES: w(struct.pack('>i', len(v))); w(v)
        elif t == STRING: s(v)
        elif t == LIST:
            et, items = v; w(struct.pack('>bi', et if items else (et or END), len(items)))
            for x in items: tag(et, x)
        elif t == COMPOUND:
            for k, x in v.items(): w(struct.pack('>b', x.t)); s(k); tag(x.t, x.v)
            w(b'\x00')
        elif t == INTS: w(struct.pack('>i', len(v))); w(struct.pack('>%di' % len(v), *v))
        elif t == LONGS: w(struct.pack('>i', len(v))); w(struct.pack('>%dq' % len(v), *v))
    w(struct.pack('>b', COMPOUND)); s(''); tag(COMPOUND, root)
    return gzip.compress(out.getvalue())

# ---------------------------------------------------------------- schematic -> blocks
def varints(b):
    out = []; v = 0; sh = 0
    for x in b:
        v |= (x & 0x7f) << sh
        if x & 0x80: sh += 7
        else: out.append(v); v = 0; sh = 0
    return out

def parse_state(key):
    if '[' not in key: return key, {}
    name, rest = key.split('[', 1)
    props = dict(p.split('=', 1) for p in rest.rstrip(']').split(',') if '=' in p)
    return name, props

def load_schem(path):
    root = read_nbt(gzip.decompress(open(path, 'rb').read())).v
    if 'Schematic' in root: root = root['Schematic'].v  # v3
    W, H, L = root['Width'].v, root['Height'].v, root['Length'].v
    dv = root['DataVersion'].v
    if 'Blocks' in root and root['Blocks'].t == COMPOUND:  # v3
        blk = root['Blocks'].v
        pal = {k: x.v for k, x in blk['Palette'].v.items()}
        data = varints(blk['Data'].v)
        bes = blk.get('BlockEntities', Tag(LIST, (COMPOUND, []))).v[1]
        bents = []
        for be in bes:
            pos = be['Pos'].v; d = dict(be.get('Data', Tag(COMPOUND, {})).v); d['id'] = be['Id']
            bents.append((tuple(pos), d))
    else:  # v2
        pal = {k: x.v for k, x in root['Palette'].v.items()}
        data = varints(root['BlockData'].v)
        bes = root.get('BlockEntities', Tag(LIST, (COMPOUND, []))).v[1]
        bents = []
        for be in bes:
            d = {k: x for k, x in be.items() if k not in ('Pos', 'Id')}; d['id'] = be['Id']
            bents.append((tuple(be['Pos'].v), d))
    inv = {v: k for k, v in pal.items()}
    return W, H, L, dv, [inv[i] for i in data], dict(bents)

AIR = {'minecraft:air', 'minecraft:cave_air', 'minecraft:void_air', 'minecraft:structure_void'}

def main():
    path, name, out_dir = sys.argv[1], sys.argv[2], sys.argv[3]
    tile = int(sys.argv[4]) if len(sys.argv) > 4 else 48
    W, H, L, dv, names, bents = load_schem(path)
    os.makedirs(out_dir, exist_ok=True)
    layers = [0] * H
    tiles = []
    for ti, x0 in enumerate(range(0, W, tile)):
        for tk, z0 in enumerate(range(0, L, tile)):
            w, l = min(tile, W - x0), min(tile, L - z0)
            palette, index, blocks = [], {}, []
            for y in range(H):
                for z in range(z0, z0 + l):
                    row = (y * L + z) * W
                    for x in range(x0, x0 + w):
                        key = names[row + x]
                        bname = key.split('[', 1)[0]
                        if bname in AIR: continue
                        layers[y] += 1
                        if key not in index:
                            index[key] = len(palette)
                            n, props = parse_state(key)
                            st = {'Name': Tag(STRING, n)}
                            if props: st['Properties'] = Tag(COMPOUND, {k: Tag(STRING, v) for k, v in props.items()})
                            palette.append(st)
                        b = {'pos': Tag(LIST, (INT, [x - x0, y, z - z0])), 'state': Tag(INT, index[key])}
                        be = bents.get((x, y, z))
                        if be is not None:
                            b['nbt'] = Tag(COMPOUND, be)
                        blocks.append(b)
            if not blocks: continue
            root = {
                'DataVersion': Tag(INT, dv),
                'size': Tag(LIST, (INT, [w, H, l])),
                'palette': Tag(LIST, (COMPOUND, palette)),
                'blocks': Tag(LIST, (COMPOUND, blocks)),
                'entities': Tag(LIST, (COMPOUND, [])),
            }
            fn = f'{name}_{ti}_{tk}'
            open(os.path.join(out_dir, fn + '.nbt'), 'wb').write(write_nbt(root))
            tiles.append({'id': fn, 'dx': x0, 'dz': z0, 'blocks': len(blocks)})
    print(json.dumps({'name': name, 'size': [W, H, L], 'dataVersion': dv, 'tiles': tiles, 'layers': layers}))

if __name__ == '__main__':
    main()
