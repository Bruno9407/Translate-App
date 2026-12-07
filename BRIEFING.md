# Aplicativo de Tradução

## 1. Visão geral

Desenvolver uma aplicação web interativa de tradução de textos, utilizando **React** e a API pública **MyMemory**. O usuário poderá inserir um texto, escolher os idiomas de origem e destino, solicitar a tradução e interagir com os textos por meio de cópia e reprodução em áudio.

## 2. Objetivos do projeto

- Construir uma interface de tradução que corresponda ao design de referência fornecido no desafio.
- Integrar uma API externa para realizar traduções.
- Praticar desenvolvimento frontend com React, HTML, CSS e JavaScript.
- Implementar interações e atualizações eficientes da interface.
- Oferecer recursos de acessibilidade e conveniência, como leitura em voz alta e cópia de texto.

## 3. Escopo funcional

### 3.1. Interface de tradução

A página deverá apresentar:
- Uma área de texto para o conteúdo que será traduzido.
- Uma área para exibir o resultado da tradução.
- Seletores dos idiomas de origem e destino.
- Um botão **Traduzir**.
- Controles para alternar os idiomas, ouvir os textos e copiá-los.
- Deve ser uma interface bonita de se ver, não parecer feita por uma IA e bem profissional e moderno.

A disposição visual deverá seguir o design de referência mencionado no desafio. Como a referência visual não foi incluída no briefing, detalhes específicos de layout ainda precisam ser definidos.

### 3.2. Texto de origem

- O texto inicial deverá ser **“Olá, como vai você?”**.
- O campo deverá aceitar edição pelo usuário.
- O limite máximo será de **500 caracteres**.
- A interface deverá permitir visualizar o texto digitado e, opcionalmente, indicar a quantidade de caracteres utilizada.

### 3.3. Idiomas

A aplicação deverá oferecer, no mínimo, as seguintes opções:
- **Detectar idioma** (para o idioma de origem).
- **Inglês**.
- **Francês**.

O comportamento inicial esperado pelo desafio é traduzir o texto padrão para francês. Portanto, a configuração inicial deverá usar:
- Idioma de origem: detectar idioma (ou português, caso a implementação opte por definir explicitamente a origem).
- Idioma de destino: francês.

A opção “Detectar idioma” deve ser tratada como uma opção de origem, não como idioma de destino, a menos que a API e a experiência definida justifiquem outro comportamento.

### 3.4. Tradução

- A tradução deverá ser solicitada quando o usuário clicar em **Traduzir**.
- O resultado deverá ser apresentado na área de texto traduzido.
- O desafio permite, como melhoria opcional, atualizar a tradução em tempo real.
- Caso seja implementada tradução automática durante a digitação, utilizar **debounce** ou **throttling** para evitar requisições excessivas.
- A interface deverá tratar estados de carregamento, erros de rede e respostas sem tradução válida.

### 3.5. Alternância de idiomas

O usuário deverá poder inverter os idiomas de origem e destino por meio de um controle de alternância.

Ao alternar:
- O idioma de origem passa a ser o idioma de destino anterior.
- O idioma de destino passa a ser o idioma de origem anterior.
- Os textos dos campos devem ser trocados de forma coerente, quando houver conteúdo disponível.
- A opção “Detectar idioma” exige tratamento especial: após a alternância, pode ser necessário selecionar explicitamente o idioma que antes era detectado, caso ele tenha sido identificado pela API.

### 3.6. Texto para fala

Disponibilizar controles para ouvir:
- O texto original.
- O texto traduzido.

A implementação poderá utilizar a **Web Speech API**, especialmente `SpeechSynthesis` e `SpeechSynthesisUtterance`, disponíveis nos navegadores compatíveis.

A voz/idioma da reprodução deverá corresponder ao idioma do texto sempre que possível. A disponibilidade de vozes depende do navegador e do sistema operacional.

### 3.7. Cópia de texto

Disponibilizar uma ação de cópia para:
- O texto original.
- O texto traduzido.

A implementação poderá utilizar `navigator.clipboard.writeText()`. A aplicação deverá fornecer retorno visual ao usuário após a cópia e tratar falhas ou indisponibilidade da API.

## 4. Integração com a API

### 4.1. Serviço

- **Provedor:** MyMemory
- **Endpoint de consulta:** `https://api.mymemory.translated.net/get`
- **Método informado no exemplo:** `POST`
- **Formato do corpo sugerido:** JSON
- **Content-Type:** `application/json`

> O briefing também apresenta `https://mymemory.translated.net/doc/spec.php`, que é a página de documentação, enquanto o exemplo de implementação utiliza o endpoint `/get`. A integração deverá utilizar o endpoint de consulta e validar o formato de requisição aceito pela API.

### 4.2. Parâmetros

O exemplo do desafio indica os seguintes dados:

| Parâmetro | Descrição |
|---|---|
| `q` | Texto que será traduzido |
| `langpair` | Par de idiomas no formato `origem|destino` |

Exemplo conceitual de corpo:

```json
{
  "q": "Olá, como vai você?",
  "langpair": "pt|fr"
}
```

Para detecção automática, deverá ser verificado o formato aceito pelo MyMemory. Não presumir que a API aceite diretamente um valor como `auto` sem validar a documentação.

### 4.3. Processamento da resposta

A aplicação deverá:
1. Enviar a solicitação à API.
2. Verificar se a resposta HTTP foi bem-sucedida.
3. Interpretar o JSON retornado.
4. Extrair o texto traduzido do campo apropriado da resposta.
5. Atualizar o estado da interface.
6. Tratar erros de rede, respostas inválidas ou ausência de tradução.

A estrutura exata da resposta deverá ser confirmada na documentação ou por meio de uma requisição de teste.

## 5. Tecnologias e APIs do navegador

### Obrigatórias

- **React**: construção da interface e gerenciamento de estado.
- **JavaScript**: lógica da aplicação e integração HTTP.
- **HTML**: estrutura semântica.
- **CSS**: estilização e responsividade.
- **Fetch API**: comunicação com o serviço MyMemory.

### Recursos recomendados

- **Web Speech API**: reprodução dos textos em voz alta.
- **Clipboard API**: cópia dos textos.
- **Debounce**: controle de frequência de requisições, caso exista tradução automática.

## 6. Organização dos componentes

O desafio solicita dois componentes principais.

### `TranslateApp`

Responsabilidades:
- Renderizar a estrutura principal da página.
- Organizar os elementos da aplicação.
- Incorporar o formulário de tradução.
- Manter elementos globais da interface, se necessário.

### `TranslateForm`

Responsabilidades:
- Gerenciar o texto de origem.
- Gerenciar o texto traduzido.
- Controlar os idiomas selecionados.
- Executar a solicitação de tradução.
- Exibir o resultado e os estados de carregamento/erro.
- Permitir alternar os idiomas.
- Disponibilizar ações de cópia e reprodução de áudio.

A divisão final de responsabilidades poderá ser refinada durante a implementação, sem deixar de contemplar os dois componentes pedidos no desafio.

## 7. Requisitos funcionais

| ID | Requisito | Prioridade |
|---|---|---|
| RF-01 | Exibir uma página de aplicativo de tradução conforme o design de referência | Obrigatório |
| RF-02 | Preencher inicialmente o texto “Olá, como vai você?” | Obrigatório |
| RF-03 | Definir francês como idioma de destino inicial | Obrigatório |
| RF-04 | Permitir editar o texto de origem | Obrigatório |
| RF-05 | Limitar o texto de origem a 500 caracteres | Obrigatório |
| RF-06 | Oferecer as opções Detectar idioma, Inglês e Francês | Obrigatório |
| RF-07 | Executar a tradução ao clicar em Traduzir | Obrigatório |
| RF-08 | Exibir o resultado da tradução | Obrigatório |
| RF-09 | Permitir alternar os idiomas | Obrigatório |
| RF-10 | Permitir ouvir o texto original | Obrigatório |
| RF-11 | Permitir ouvir o texto traduzido | Obrigatório |
| RF-12 | Permitir copiar o texto original | Obrigatório |
| RF-13 | Permitir copiar o texto traduzido | Obrigatório |
| RF-14 | Atualizar a tradução em tempo real com debounce/throttling | Opcional |

## 8. Requisitos não funcionais

- **Usabilidade:** controles claros e feedback para ações do usuário.
- **Responsividade:** interface utilizável em diferentes tamanhos de tela.
- **Desempenho:** evitar requisições desnecessárias à API.
- **Confiabilidade:** apresentar mensagens adequadas em caso de falha na tradução.
- **Acessibilidade:** utilizar rótulos, foco visível e nomes acessíveis nos controles; não depender exclusivamente de ícones.
- **Compatibilidade:** considerar diferenças de suporte à Clipboard API e à Web Speech API entre navegadores.

## 9. Estados e tratamento de erros

A interface deverá considerar, no mínimo:
- Estado inicial, antes de qualquer tradução.
- Tradução em andamento.
- Tradução concluída.
- Campo de origem vazio.
- Limite de caracteres atingido.
- Falha de conexão ou indisponibilidade da API.
- Resposta inválida ou sem conteúdo traduzido.
- Falha ao copiar ou ausência de suporte à área de transferência.
- Ausência de voz compatível ou falha na reprodução de áudio.

Durante uma tradução em andamento, recomenda-se desabilitar temporariamente o botão ou indicar visualmente o processamento. Também é recomendável impedir que uma resposta antiga sobrescreva o resultado de uma solicitação mais recente.

## 10. Critérios de aceite

O projeto poderá ser considerado funcional quando:
- [ ] A aplicação React iniciar e renderizar a página de tradução.
- [ ] O texto inicial for “Olá, como vai você?”.
- [ ] O idioma de destino inicial for francês.
- [ ] O usuário conseguir editar o texto até o limite de 500 caracteres.
- [ ] Os idiomas mínimos exigidos estiverem disponíveis.
- [ ] O botão Traduzir realizar uma chamada à API e apresentar o resultado.
- [ ] O usuário conseguir inverter os idiomas.
- [ ] O texto original e o traduzido puderem ser reproduzidos em áudio.
- [ ] O texto original e o traduzido puderem ser copiados.
- [ ] Erros e estados de carregamento forem comunicados adequadamente.
- [ ] A interface funcionar em telas menores.

## 11. Plano sugerido de implementação

1. Criar e configurar o projeto React.
2. Implementar a estrutura visual de `TranslateApp`.
3. Criar `TranslateForm` e os campos de texto.
4. Implementar seletores de idioma e valores iniciais.
5. Integrar o endpoint MyMemory com `fetch`.
6. Implementar estados de carregamento, sucesso e erro.
7. Implementar a alternância entre idiomas e textos.
8. Implementar cópia de texto com Clipboard API.
9. Implementar leitura em voz alta com Web Speech API.
10. Ajustar responsividade, acessibilidade e detalhes visuais.
11. Testar os critérios de aceite e os cenários de falha.

## 12. Pontos em aberto e decisões técnicas

- **Design de referência:** o briefing menciona um design fornecido, mas a imagem ou especificação visual não foi incluída. É necessário obtê-la para reproduzir a interface com fidelidade.
- **Método HTTP:** o exemplo utiliza `POST`, mas deve-se confirmar se o endpoint `/get` aceita esse método e corpo JSON. A documentação da API deve prevalecer sobre o exemplo caso haja divergência.
- **Detecção de idioma:** confirmar como a API identifica automaticamente o idioma de origem e como essa informação deve ser enviada.
- **Idiomas adicionais:** o mínimo exigido é Detectar idioma, Inglês e Francês. A inclusão de outros idiomas é uma melhoria opcional.
- **Atualização em tempo real:** é opcional. A tradução sob demanda, pelo botão, atende ao requisito principal.
- **Ferramenta de inicialização:** o desafio pede Create React App. Como a ferramenta e a configuração do projeto não foram definidas além dessa instrução, deve-se seguir o requisito do desafio ou registrar formalmente qualquer alternativa adotada.

## 13. Fora do escopo inicial

Não há exigência explícita de:
- Cadastro ou autenticação de usuários.
- Histórico persistente de traduções.
- Banco de dados ou backend próprio.
- Tradução de arquivos ou imagens.
- Aplicativo mobile nativo.

Esses recursos não devem ser incluídos na primeira versão sem uma decisão adicional de escopo.
