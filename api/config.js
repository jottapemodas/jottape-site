// Entrega ao navegador só as chaves PÚBLICAS do Supabase (a segurança vem do RLS).
export default function handler(req, res) {
  res.setHeader('Content-Type', 'application/javascript');
  res.send(`window.ENV=${JSON.stringify({ url: process.env.SUPABASE_URL || '', key: process.env.SUPABASE_ANON_KEY || '' })}`);
}
