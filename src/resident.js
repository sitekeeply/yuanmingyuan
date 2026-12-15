// A lost WebGL context restarts the offline document, including all its
// immutable assets. After the first upload we keep counts, layout, and
// bounding volumes only. Never use these for streamed attributes, picking,
// editable meshes, or fields read by navigation after the initial draw.
function releaseVertices() {
  this.array = null
}
export function fixedGeometry(geometry) {
  for (const attr of Object.values(geometry.attributes)) attr.onUpload(releaseVertices)
  geometry.index?.onUpload(releaseVertices)
  return geometry
}
export function fixedTexture(texture) {
  texture.onUpdate = (t) => {
    t.onUpdate = null
    if (t.image.data) t.image.data = null
    else t.image.close?.()
  }
  return texture
}
