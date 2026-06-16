/* ============================================================
   MODELOS ATÔMICOS — Dados do livro
   ============================================================
   Este arquivo contém a estrutura de dados do livro.
   O conteúdo de cada capítulo/página será preenchido em etapas
   conforme o autor fornecer os textos.

   ESTRUTURA DE UM CAPÍTULO:
   {
     id: "cap1",                  // identificador único
     num: 1,                      // número do capítulo (exibido)
     title: "Título do Capítulo",
     desc: "Breve descrição que aparece no card do índice.",
     pages: [                     // páginas internas navegáveis
       {
         title: "Título opcional da página",
         // conteúdo HTML da página — pode usar tags como:
         // <p>, <h3>, <h4>, <strong>, <em>, <blockquote>,
         // <ul>/<ol>/<li>, <figure><img><figcaption>,
         // <div class="sim">…</div> para simulações
         html: `
           <h3>Subtítulo</h3>
           <p>Parágrafo de exemplo...</p>
         `
       }
     ],
     quiz: [                      // questões do quiz do capítulo
       {
         q: "Enunciado da pergunta?",
         options: ["A", "B", "C", "D"],
         answer: 0,               // índice da resposta correta
         feedback: "Explicação mostrada após responder."
       }
     ]
   }
   ============================================================ */

const BOOK = {
  title: "Modelos Atômicos",
  subtitle: "Uma jornada pela evolução das ideias sobre a matéria",

  chapters: [
    // ------------------------------------------------------------
    // CAPÍTULO 1 — PLACEHOLDER (aguardando conteúdo)
    // ------------------------------------------------------------
    {
      id: "cap1",
      num: 1,
      title: "Capítulo em construção",
      desc: "O conteúdo deste capítulo será adicionado em breve.",
      pages: [
        {
          title: "Página de exemplo",
          html: `
            <h3>Aguardando conteúdo</h3>
            <p>
              Esta é uma página de exemplo. O texto real será fornecido
              pelo autor em etapas. A estrutura já suporta parágrafos,
              <strong>destaques em dourado</strong>, <em>ênfase em rosé</em>,
              listas, figuras e blocos de simulação.
            </p>
            <blockquote>
              "A verdade está sempre na simplicidade, e não na
              multiplicidade e confusão das coisas." — Isaac Newton
            </blockquote>
            <p>
              Abaixo está um exemplo de contêiner de simulação que será
              usado para os experimentos interativos:
            </p>
            <div class="sim">
              <h4 class="sim__title">Simulação de exemplo</h4>
              <div class="sim__canvas"></div>
              <div class="sim__controls">
                <label class="sim__control">
                  Parâmetro
                  <input type="range" min="0" max="100" value="50" />
                </label>
              </div>
            </div>
          `
        }
      ],
      quiz: [
        {
          q: "Esta é uma questão de exemplo. Qual alternativa é correta?",
          options: [
            "Alternativa A",
            "Alternativa B (correta)",
            "Alternativa C",
            "Alternativa D"
          ],
          answer: 1,
          feedback: "Esta é a explicação que aparece após o aluno responder."
        }
      ]
    }
  ],

  // Resumo geral (view 'resumo'). Preenchido em etapas.
  summary: [
    {
      title: "Resumo em construção",
      text: "A síntese dos modelos atômicos será adicionada conforme os capítulos forem sendo escritos."
    }
  ]
};
