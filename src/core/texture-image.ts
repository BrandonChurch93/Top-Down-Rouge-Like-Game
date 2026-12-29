/** An embedded player can have an opaque origin even for relative URLs.
 * Ask for CORS before loading so both the image and canvases painted from
 * it can be uploaded to WebGL. Denied requests use the usual art fallback. */
export function textureImage(url: string): HTMLImageElement {
  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.src = url;
  return image;
}
