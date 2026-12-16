export default function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');

  const value = req.headers['x-vercel-ip-country'];
  const country = typeof value === 'string' && /^[A-Z]{2}$/i.test(value)
    ? value.toUpperCase()
    : null;

  return res.status(200).json({ country_code: country });
}
