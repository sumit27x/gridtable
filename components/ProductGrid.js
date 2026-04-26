'use client'

import dynamic from 'next/dynamic'

const ProductGrid = dynamic(() => import('./ProductGridClient'), {
  ssr: false,
  loading: () => (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      Loading grid...
    </div>
  ),
})

export default ProductGrid