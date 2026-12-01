# Fulfillment OS · deploy com senha (Vercel ou Netlify)

```
public/index.html   tela de senha (o que vai ao ar)
src/app.html        o case completo (NÃO é publicado)
build.mjs           criptografa o case com SITE_PASSWORD durante o deploy
vercel.json         config da Vercel
netlify.toml        config do Netlify
```

No deploy, o `build.mjs` lê a variável `SITE_PASSWORD` e criptografa o case (AES-256-GCM, chave derivada por PBKDF2 com 310 mil iterações). O resultado vai em `public/app.enc.json`. Só a tela de senha e o arquivo criptografado ficam públicos. O build nunca derruba o deploy: se faltar alguma coisa, o motivo aparece na tela de senha.

## Vercel

1. Crie o projeto subindo a pasta descompactada:
   - pelo **Vercel Drop** (vercel.com/drop, logado na conta), ou
   - por **Git**: suba a pasta num repositório e importe na Vercel, ou
   - pela **CLI**, dentro da pasta: `npx vercel` e depois `npx vercel --prod`.
2. Em **Settings → Environment Variables**, adicione `SITE_PASSWORD` com a senha (10 caracteres ou mais), marcando Production (e Preview, se quiser).
3. Faça um **Redeploy**. A variável só entra em builds feitos depois de criada.

Não precisa configurar nada além disso. O `vercel.json` já define o build command (`node build.mjs`) e a output directory (`public`).

## Netlify

1. Em **Project configuration → Environment variables**, crie `SITE_PASSWORD` (scope: Builds).
2. Arraste a pasta descompactada inteira para o projeto, logado na conta. Também funciona por Git, ou pela CLI com `npx netlify-cli deploy --build --prod`.

## Uso

- O acesso fica lembrado por 7 dias naquele navegador.
- Para bloquear de novo, abra o site com `?lock` no final do endereço.
- Trocar a senha exige um novo deploy. A senha antiga para de funcionar.
- A proteção depende da força da senha. Use 10 caracteres ou mais, misturados.
