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
