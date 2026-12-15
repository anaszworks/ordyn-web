// Rendered dimensions in the approved 1440px composition. Reserve each
// fragment's intrinsic aspect ratio even before lazy images arrive.
const sizes = {
  'dashboard': [1152, 523],
  'order': [528, 294],
  'reservation': [528, 273],
  'physical': [510, 84],
  'available': [510, 84],
  'totals': [364, 144],
  'converted': [353, 58],
  'linked': [352, 40],
  'verification': [524, 173],
  'dispatch': [568, 148],
  'sales-heading': [636, 124],
  'chart': [568, 229],
  'stock-status': [394, 271],
  'active-reservations': [284, 121],
  'orders-to-prepare': [284, 121],
  'workflow-order': [426, 238],
  'workflow-stock': [533, 176],
} as const

export function ProductImage({ asset, alt }: { asset: keyof typeof sizes, alt: string }) {
  const [width, height] = sizes[asset]
  return <img className={'fragment ' + asset} src={'/product/' + asset + '.webp'}
    width={width} height={height} loading="lazy" alt={alt} />
}