const ENV = window.ENV || {};
const db = ENV.url && ENV.key && window.supabase ? supabase.createClient(ENV.url, ENV.key) : null;
const CATS = {
  'Camisetas': ['Padrão','Peruanas','Cristãs','Over dizer','Gola polo','Oversized','Futebol Dry Fit','Texturizada'],
  'Regatas': ['Machão','Time'],
  'Bermudas': ['Jeans','Jogador','Sarja','Tactel','Maurício','Cargo'],
  'Calças': ['Tactel','Sarja','Jeans','Jogger','Jogador','Chimpa'],
  'Inverno': ['Blusa moletom','Calça moletom'],
  'Acessórios': ['Bonés','Meias'],
  'Calçados': ['Sandália','Tênis']
};
const $ = s => document.querySelector(s);
const brl = n => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const lista = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean);
