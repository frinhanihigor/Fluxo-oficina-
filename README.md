# Fluxo Oficina

Aplicativo web instalável para acompanhar o fluxo de veículos da oficina pelo celular.

## Funções

- Aguardando orçamento
- Em andamento
- Aguardando peças
- Pronto para entrega
- Prioridade alta ou normal
- Busca por placa, cliente, veículo e responsável
- Instalação no celular como aplicativo
- Modo local funcionando imediatamente
- Sincronização opcional em tempo real com Firebase

## Publicar no GitHub pelo celular

1. Abra o repositório no GitHub.
2. Toque em **Add file** > **Upload files**.
3. Extraia este ZIP no aplicativo Arquivos do iPhone.
4. Envie todos os arquivos e pastas para o repositório.
5. Confirme em **Commit changes**.
6. No GitHub, abra **Settings** > **Pages**.
7. Em **Build and deployment**, escolha **Deploy from a branch**.
8. Selecione a branch **main** e a pasta **/(root)**.
9. Salve e aguarde alguns minutos.

O endereço ficará parecido com:

`https://SEU-USUARIO.github.io/Fluxo-oficina-/`

## Instalar no iPhone

Abra o endereço publicado no Safari, toque em **Compartilhar** e depois em **Adicionar à Tela de Início**.

## Ativar sincronização entre celulares

1. Crie um projeto no Firebase.
2. Ative o Firestore Database.
3. Cadastre um aplicativo Web.
4. Copie os dados de configuração para `firebase-config.js`.
5. No Firestore, crie a coleção `vehicles` ou deixe o aplicativo criar os documentos.

### Regras iniciais para teste

No Firestore > Rules, use temporariamente:

```txt
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /vehicles/{document=**} {
      allow read, write: if true;
    }
  }
}
```

Essas regras são apenas para teste. Depois, ative autenticação e regras restritas antes do uso definitivo.
