import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { shop } from '../siteData'
import { useSettings } from '../settings'

export default function OrderSuccess() {
  const { state: order } = useLocation()
  const { content } = useSettings()
  const slip = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Turn the slip into a picture and save it as a PDF file
  async function download() {
    setBusy(true)
    setError('')
    try {
      const [{ toPng }, { jsPDF }] = await Promise.all([import('html-to-image'), import('jspdf')])
      const node = slip.current
      const image = await toPng(node, { pixelRatio: 2, backgroundColor: '#ffffff' })
      const pdf = new jsPDF({ unit: 'mm', format: 'a4' })
      const scale = Math.min(190 / node.offsetWidth, 277 / node.offsetHeight)
      pdf.addImage(image, 'PNG', 10, 10, node.offsetWidth * scale, node.offsetHeight * scale)
      pdf.save(`${shop.name}-${order.code}.pdf`)
    } catch {
      setError('Could not download. Please take a screenshot of your slip.')
    }
    setBusy(false)
  }

  if (!order?.items) {
    return (
      <div className="min-h-[60vh] py-24 text-center">
        <p className="font-display text-3xl">No recent order</p>
        <Link to="/" className="underline">Continue shopping</Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <p className="no-print mb-6 text-center font-display text-3xl">Thank you for your order!</p>
      <div ref={slip} className="border border-gold bg-white p-6">
        <div className="flex justify-between gap-4 border-b border-gold pb-4">
          <div>
            <img src={content.logo} alt={shop.name} className="h-20" />
          </div>
          <div className="text-right text-sm">
            <h1 className="font-display text-2xl">Order slip</h1>
            <p>Order {order.code}</p>
            <p>{new Date(order.createdAt).toLocaleString('en-GB')}</p>
          </div>
        </div>
        <p className="mt-4"><b>{order.name}</b><br />{order.phone}<br />{order.address}</p>
        <table className="mt-5 w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gold"><th className="py-2">Item</th><th>Qty</th><th>Price</th><th className="text-right">Amount</th></tr>
          </thead>
          <tbody>
            {order.items.map((i) => (
              <tr key={i.productId + i.size} className="border-b border-champagne">
                <td className="py-2">{i.name} {i.size && `(${i.size})`}</td><td>{i.qty}</td><td>৳{i.price}</td><td className="text-right">৳{i.price * i.qty}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-4 text-right">
          <p>Subtotal: ৳{order.subtotal}</p>
          <p>Delivery: ৳{order.deliveryCharge}</p>
          <p className="text-xl font-medium">Total: ৳{order.total}</p>
        </div>
        <p className="mt-4 border-t border-gold pt-4 text-center text-sm">Payment: Cash on Delivery. Please pay when you receive your parcel.</p>
      </div>
      <div className="no-print mt-6 flex flex-wrap justify-center gap-4">
        <button onClick={download} disabled={busy} className="cursor-pointer bg-espresso px-8 py-3 text-ivory">
          {busy ? 'Preparing…' : 'Download slip'}
        </button>
        <Link to="/" className="border border-gold px-8 py-3">Continue shopping</Link>
      </div>
      {error && <p role="alert" className="mt-4 text-center">{error}</p>}
    </div>
  )
}
