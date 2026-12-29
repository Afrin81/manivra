// Sends an order to Google Sheets. A sheet problem never stops an order.
export async function sendToSheet(order) {
  const { SHEET_WEBHOOK_URL: url, SHEET_SECRET: secret } = process.env
  if (!url) return console.log('Sheet: SHEET_WEBHOOK_URL is missing in .env')
  try {
    const res = await fetch(url, {
      method: 'POST',
      body: JSON.stringify({
        secret,
        row: [
          order.orderNo,
          order.createdAt.toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' }),
          order.name,
          order.phone,
          order.address,
          order.area === 'inside' ? 'Inside Dhaka' : 'Outside Dhaka',
          order.items.map((i) => `${i.name}${i.size ? ` (${i.size})` : ''} x ${i.qty}`).join(', '),
          order.deliveryCharge,
          order.total,
          order.status,
          order.note,
          order.code,
        ],
      }),
      signal: AbortSignal.timeout(15000),
    })
    const text = await res.text()
    if (text !== 'ok') throw new Error(text.slice(0, 100))
    console.log(`Sheet: order #${order.orderNo} sent`)
  } catch (error) {
    console.error(`Order #${order.orderNo} not sent to sheet:`, error.message)
  }
}
