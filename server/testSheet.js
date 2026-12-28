// Checks the Google Sheet connection without placing an order
const url = process.env.SHEET_WEBHOOK_URL
const secret = process.env.SHEET_SECRET

console.log('URL found:', Boolean(url))
console.log('URL ends with /exec:', Boolean(url?.endsWith('/exec')))
console.log('Secret found:', Boolean(secret))

if (url) {
  try {
    const row = [0, 'test', 'Test row', '01700000000', 'Delete this row', '', '', 0, 0, 'test', '']
    const res = await fetch(url, { method: 'POST', body: JSON.stringify({ secret, row }) })
    const text = await res.text()
    console.log('Status:', res.status)
    console.log('Answer:', text === 'ok' || text === 'wrong secret' ? text : (text.match(/<title>(.*?)<\/title>|(\w*Error[^<]{0,150})/)?.[0] ?? text.slice(0, 200)))
  } catch (error) {
    console.log('Could not connect:', error.message, error.cause?.code ?? '')
  }
}