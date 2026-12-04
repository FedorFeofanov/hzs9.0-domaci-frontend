export function imageSource(image: string) {
  if (image.startsWith('data:image/')) return image

  const mime = image.startsWith('/9j/') ? 'image/jpeg'
    : image.startsWith('UklGR') ? 'image/webp'
      : image.startsWith('R0lGOD') ? 'image/gif'
        : 'image/png'
  return 'data:' + mime + ';base64,' + image
}
