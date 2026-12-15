"""Flatten just the carved inscriptions, using LXGW WenKai TC Medium
v1.530 as the source for the brush outlines. See LXGW-WENKAI-TC-OFL.txt.
"""
import math
import sys
import re
import struct
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from shapely.geometry import Polygon, LineString
from shapely.geometry.polygon import orient
from shapely.ops import unary_union, polygonize

root = Path(__file__).resolve().parents[2]
signs = (root/'src/surfaces.js').read_text().split('export const signs = [')[1].split(']')[0]
signs+='心天之心而宵衣旰食樂民之樂以和性怡情福子丑寅卯辰巳午未申酉戌亥初正'
alphabet=sorted(set(re.findall('[一-龿]',signs)))
font=TTFont(sys.argv[1])
glyphs=font.getGlyphSet()
assert font['head'].unitsPerEm==1000

class Outline(BasePen):
    def __init__(self):
        super().__init__(glyphs)
        self.lines=[]
    def _moveTo(self,p):
        self.points=[p]
    def _lineTo(self,p):
        self.points.append(p)
    def _qCurveToOne(self,b,c):
        a=self.points[-1]
        n=max(2,math.ceil(math.sqrt(math.hypot(a[0]-2*b[0]+c[0],a[1]-2*b[1]+c[1])*.45)))
        for j in range(1,n+1):
            t=j/n
            self.points.append(tuple((1-t)**2*x+2*(1-t)*t*y+t*t*z for x,y,z in zip(a,b,c)))
    def _closePath(self):
        if len(self.points)>2:
            self.lines.append(self.points+[self.points[0]])
    def contains(self,x,y):
        # Non-zero winding rule handles crossing strokes and nested bowls.
        inside=0
        for path in self.lines:
            for (a,b),(c,d) in zip(path,path[1:]):
                if (b<=y<d or d<=y<b) and x<a+(y-b)*(c-a)/(d-b):
                    inside+=1 if b<d else -1
        return inside!=0
    def strokes(self):
        cells=polygonize(unary_union([LineString(p) for p in self.lines]))
        outline=unary_union([q for q in cells if self.contains(*q.representative_point().coords[0])])
        # A little gold size builds up along the knife edge.
        surface=outline.buffer(4.69,quad_segs=3).simplify(1.23)
        parts=list(surface.geoms) if surface.geom_type=='MultiPolygon' else [surface]
        x0,y0,x1,y1=surface.bounds
        cx,cy=.5*(x0+x1),.264*(y0+y1)+.472*356
        for part in parts:
            f=orient(part)
            paths=[]
            for edge in [f.exterior,*f.interiors]:
                coords=[]
                for x,y in edge.coords[:-1]:
                    p=(round(x-cx),round(y-cy))
                    if not coords or p!=coords[-1]:coords.append(p)
                if len(coords)>2 and coords[-1]==coords[0]:coords.pop()
                if len(coords)>2:
                    paths.append(coords)
            if paths: yield paths

out=bytearray(struct.pack('<II',0,len(alphabet)))
for letter in alphabet:
    pen=Outline()
    glyphs[font.getBestCmap()[ord(letter)]].draw(pen)
    parts=list(pen.strokes())
    assert parts,letter
    out.extend(struct.pack('<HH',ord(letter),len(parts)))
    for part in parts:
        out.extend(struct.pack('<H',len(part)))
        for p in part:
            out.extend(struct.pack('<H',len(p)))
            a,b=0,0
            for x,y in p:
                out.extend(struct.pack('<hh',x-a,y-b))
                a,b=x,y
(root/'assets/script.rel').write_bytes(out)
print(len(alphabet),'characters,',len(out),'bytes')
