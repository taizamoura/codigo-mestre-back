function countLines(codigo) {
  const linhas = codigo.split("\n");
  let contandoComentarioBloco = false;
  let linhasUteis = 0;

  for (let linha of linhas) {
    linha = linha.trim();

    // Ignora linhas vazias
    if (linha === "") continue;

    // Comentário de bloco aberto
    if (contandoComentarioBloco) {
      const fimComentario = linha.indexOf("*/");
      if (fimComentario !== -1) {
        contandoComentarioBloco = false;
        linha = linha.substring(fimComentario + 2).trim();
        if (linha === "") continue;
      } else {
        continue;
      }
    }

    // Remove comentário de linha
    if (linha.startsWith("//")) continue;
    if (linha.includes("//")) linha = linha.split("//")[0].trim();

    // Comentário de bloco começando agora
    const inicioComentario = linha.indexOf("/*");
    if (inicioComentario !== -1) {
      const fimComentario = linha.indexOf("*/", inicioComentario + 2);

      if (fimComentario !== -1) {
        // Comentário de bloco em uma linha
        linha = (
          linha.substring(0, inicioComentario) +
          linha.substring(fimComentario + 2)
        ).trim();
        if (linha === "") continue;
      } else {
        // Início de comentário de bloco
        linha = linha.substring(0, inicioComentario).trim();
        contandoComentarioBloco = true;
        if (linha === "") continue;
      }
    }

    // Ignora linhas com apenas { ou }
    if (linha === "{" || linha === "}") continue;

    // Considera a linha como útil
    linhasUteis++;
  }

  return linhasUteis;
}

function countVariables(codigo) {
  // Remove comentários de linha
  codigo = codigo.replace(/\/\/.*$/gm, "");

  // Remove comentários de bloco
  codigo = codigo.replace(/\/\*[\s\S]*?\*\//g, "");

  // Regex para capturar declarações de variáveis
  const regexDeclaracao =
    /\b(?:int|float|double|char|long|short|bool)\s+([^;]+);/g;

  let match;
  let total = 0;

  while ((match = regexDeclaracao.exec(codigo)) !== null) {
    // match[1] contém a parte após o tipo: "a", "a = 1", "x, y = 2"
    const declaracoes = match[1].split(",").map((v) => v.trim());
    total += declaracoes.length;
  }

  return total;
}

function countDiversionCommands(codigo) {
  // Remove comentários de linha e bloco
  codigo = codigo.replace(/\/\/.*$/gm, "");
  codigo = codigo.replace(/\/\*[\s\S]*?\*\//g, "");
  codigo = codigo.replace(/\belse\s+if\b/g, "__ELSEIF__");

  // Lista de palavras-chave de desvio
  const comandos = [
    "__ELSEIF__",
    "\\bif\\b",
    "\\belse\\b",
    "\\bfor\\b",
    "\\bwhile\\b",
    "\\breturn\\b",
    "\\bbreak\\b",
    "\\bcontinue\\b",
    "\\bgoto\\b",
    "\\bswitch\\b",
    "\\bcase\\b",
    "\\bdefault\\b",
  ];

  const regex = new RegExp(comandos.join("|"), "g");
  const matches = codigo.match(regex);

  return matches ? matches.length : 0;
}

function countLogicalConnectives(codigo) {
  // Remove comentários
  codigo = codigo.replace(/\/\/.*$/gm, "");
  codigo = codigo.replace(/\/\*[\s\S]*?\*\//g, "");

  // Contadores
  let total = 0;

  // Conta && e ||
  const operadoresBinarios = ["&&", "\\|\\|"];
  for (let op of operadoresBinarios) {
    const regex = new RegExp(op, "g");
    const matches = codigo.match(regex);
    total += matches ? matches.length : 0;
  }

  // Conta ! lógico, ignorando !=
  const regexNot = /(?<![=!<>])!(?!=)/g; // usa lookbehind e lookahead
  const matchesNot = codigo.match(regexNot);
  total += matchesNot ? matchesNot.length : 0;

  return total;
}

function countComparativeCommands(codigo) {
  // Remove comentários
  codigo = codigo.replace(/\/\/.*$/gm, "");
  codigo = codigo.replace(/\/\*[\s\S]*?\*\//g, "");
  codigo = codigo.replace(/^\s*#.*$/gm, "");

  const operadores = {
    "==": /==/g,
    "!=": /!=/g,
    ">=": />=/g,
    "<=": /<=/g,
    ">": /(?<![<>=])>(?![=])/g, // evita >= e >>
    "<": /(?<![<>=])<(?![=])/g, // evita <= e <<
  };

  const resultado = {};
  let total = 0;

  for (const [op, regex] of Object.entries(operadores)) {
    const matches = codigo.match(regex);
    const count = matches ? matches.length : 0;
    resultado[op] = count;
    total += count;
  }

  resultado.total = total;
  return resultado.total;
}

module.exports = {
  countLines,
  countVariables,
  countDiversionCommands,
  countLogicalConnectives,
  countComparativeCommands,
};
