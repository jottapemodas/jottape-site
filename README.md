# Jottapê modas: catálogo

## 1. Logo
Copie `C:\Users\SAR\Pictures\Jottape\logo.png` para a raiz do projeto (ao lado do `index.html`).

### Fotos de fundo (opcionais)
- `fundo.jpg`, na raiz: foto da loja para o topo do site.
- `banners/camisetas.jpg`, `regatas.jpg`, `bermudas.jpg`, `calcas.jpg`, `inverno.jpg`, `acessorios.jpg`, `calcados.jpg`: capas das categorias. Sem elas, o site usa a foto de um produto.

## 2. Banco (Supabase)
1. Crie um projeto em supabase.com.
2. SQL Editor: cole todo o `supabase.sql` e execute.
3. Authentication > Users > Add user: e-mail `admin@jottape.app`, a senha definida no seu prompt, marcando "Auto Confirm User".
4. Nas configurações de Authentication, desative o cadastro de novos usuários (sign ups).
5. Em Project Settings > API, copie a Project URL e a chave `anon` (pública). Nunca use a `service_role`.

## 3. Publicar na Vercel
1. Envie a pasta para um repositório no GitHub e importe na Vercel (Framework: Other, sem build).
2. Em Settings > Environment Variables, crie `SUPABASE_URL` e `SUPABASE_ANON_KEY`.
3. Faça um Redeploy.

## 4. Rodar localmente
    npm i -g vercel
    vercel link
    vercel env pull
    vercel dev

Sem banco configurado, o site mostra 1 item de demonstração (constante `DEMO` em `app.js`).

## 5. Usar o painel
Acesse `/admin.html`, entre com o usuário `admin` e a sua senha.

## Categorias
A árvore de categorias fica em `common.js` (`CATS`).
