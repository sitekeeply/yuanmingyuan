"""Build the distant sight lines from the N40E116 and N39E116 Skadi tiles.
Global SRTM terrain courtesy of the U.S. Geological Survey via Mapzen.
Usage: python western_hills.py /directory/containing/uncompressed/hgt
"""
from pathlib import Path
from scipy.ndimage import gaussian_filter
from clay import np, pack, struct, subprocess
import sys

def area(folder):
    def read(row):
        grid=np.memmap(Path(folder)/f'N{row}E116.hgt',dtype='>i2',mode='r',shape=(3601,3601))
        return grid
    data=np.vstack([read(40)[1910:-1,:1960],read(39)[:481,:1960]]).astype(np.float32)
    data[data<0]=45
    step=2
    elevation=gaussian_filter(data,.853)[::step,::step]
    rows,columns=elevation.shape
    ix,iz=np.meshgrid(np.arange(columns)*step,np.arange(rows)*step+1910)
    # Tangent plane near 40° N. The model gardens themselves are schematic.
    x=(ix-1104.4)*23.72
    z=(iz-3556.7)*30.842
    radius=np.hypot(x,z)
    earth=radius**2/14850000
    height=elevation-46-earth
    # Filter small isolated modern buildings from the suburban plain.
    relief=gaussian_filter(height,5.5)
    foot=np.clip((relief-27)/64,0,1)
    border=np.minimum(np.minimum(ix,1959-ix),np.minimum(iz-1910,4080-iz))
    height=height*foot+np.minimum(relief-8,22)*(1-foot)
    height=height*np.clip((radius-2240)/2118,0,1)*np.clip(border/45,0,1)
    height=np.where(height>2,height,-3.2)
    verts=np.stack([1200+x,height,911+z],axis=-1).reshape(-1,3)
    k=np.arange(columns*rows).reshape(rows,columns)[:-1,:-1].ravel()[:,None]
    faces=np.concatenate((k+[0,columns,columns+1],k+[0,columns+1,1]))
    faces=faces[np.max(verts[:,1][faces],axis=1)>1]
    raw=struct.pack('<II',len(verts),83800)+verts.astype('<f4').tobytes()+faces.astype('<u4').tobytes()
    script=Path(__file__).with_name("compress.mjs")
    out=subprocess.run(['node',str(script)],input=raw,stdout=subprocess.PIPE,check=True)
    selected,idx=np.unique(np.frombuffer(out.stdout,'<u4'),return_inverse=True)
    v=verts[selected]
    pack('hills',v,idx.reshape(-1,3),np.ones(len(v)),np.zeros(len(v)))

if __name__=='__main__': area(sys.argv[1])
