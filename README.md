# Nosso ano, nosso amor

Retrospectiva de casal em formato de programa de TV em pixel art, com foco em celulares. O álbum tem um apresentador personalizável, diálogos de RPG, fotos com legendas e trilha sonora por memória.

## Rodar localmente

O código completo está em [dist/index.html](dist/index.html). O arquivo contém o HTML, o CSS e o JavaScript. Não há etapa de compilação.

Com Python 3 instalado, execute na raiz do repositório

```bash
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Abra [localhost:8080](http://127.0.0.1:8080/) e toque em **Iniciar**. Depois das falas de abertura, use **Editar álbum** para personalizar o conteúdo.

## Guardar e compartilhar

O editor salva as mudanças no navegador, separadas por endereço do site. Para continuar em outro dispositivo ou endereço, use **Guardar e compartilhar** para exportar e importar um backup. Para entregar a apresentação, use **Baixar álbum final (.html)**. Músicas do YouTube dependem de internet e da permissão de incorporação do vídeo.

Este repositório é público. Guarde os backups, os álbuns personalizados e as mídias pessoais fora dele.

## Hospedagem

Para hospedagem estática, use `dist/` como diretório público. O vínculo com o projeto privado do Sites fica fora deste repositório. Publicar o código aqui não ativa o GitHub Pages.

## Versão para espectadores na Vercel

A pasta `vercel-viewer/` contém a função que exige autenticação HTTP Basic no navegador. O arquivo exportado é protegido localmente com AES-256-GCM e scrypt e enviado apenas para a hospedagem. O usuário da janela é `amor`. A senha e o conteúdo do álbum ficam fora do repositório.

Para publicar uma atualização no mesmo endereço, edite o álbum no navegador de origem ou importe um backup no editor. Baixe o HTML final e guarde-o fora do repositório. Use Node.js 24 e uma pasta de saída exclusiva. Exemplo com PowerShell 7 na raiz do projeto, ajustando o nome do arquivo baixado antes de executar

```powershell
$arquivo = Join-Path $HOME 'Downloads/nosso-album-2026.html'
Read-Host 'Senha do álbum' -MaskInput | node vercel-viewer/prepare.mjs "$arquivo" aa-recap-2026
if ($LASTEXITCODE -eq 0) {
    npx vercel deploy ./aa-recap-2026 --prod --project aa-recap-2026
}
```

Confirme a conta e o projeto de destino na Vercel. Use sempre o mesmo projeto e domínio de produção para preservar o QR Code. A publicação é manual. Alterações no editor só chegam aos espectadores depois de exportar e publicar a nova versão. Não faça upload do HTML original, do JSON ou da pasta gerada para o GitHub.
