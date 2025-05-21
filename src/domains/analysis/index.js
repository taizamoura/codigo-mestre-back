const axios = require("axios");
require("dotenv").config();
const JUDGE0_URL = process.env.JUDGE0_API_URL;

const Parser = require("tree-sitter");
const C = require("tree-sitter-c");

const {
  countLines,
  countVariables,
  countDiversionCommands,
  countLogicalConnectives,
  countComparativeCommands,
} = require("./metrics");
const { SUCCES_CODE } = require("../problems");
const { some } = require("lodash");

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJudgeAnalysis({ languageId, code, inputOutputTest }) {
  let lastResult = null;
  const testinho = [inputOutputTest[0]];
  for (const test of testinho) {
    const { input, output } = test;

    const submission = await axios.post(
      `${JUDGE0_URL}/submissions/?base64_encoded=false&wait=false`,
      {
        language_id: languageId,
        source_code: code,
        stdin: input,
        expected_output: output,
      }
    );
    const { token } = submission.data;

    let result;
    while (true) {
      const res = await axios.get(`${JUDGE0_URL}/submissions/${token}`);
      result = res.data;
      if (result.status.id > 2) break;
      await delay(1000);
    }

    const status = result.status.id;

    if (status !== SUCCES_CODE) {
      lastResult = result;
      break;
    }

    lastResult = result;
  }

  return lastResult;
}

let lastNode = null;

function adicionarNoEnd(cfg) {
  const allNodeIds = cfg.nodes.map((n) => n.id);
  const fromIds = cfg.edges.map((e) => e.from);
  const toIds = cfg.edges.map((e) => e.to);

  const terminalNodes = allNodeIds.filter(
    (id) => !fromIds.includes(id) || !toIds.includes(id)
  );
  const nonSourceTerminals = allNodeIds.filter(
    (id) => !cfg.edges.some((e) => e.from === id)
  );

  const endId = `n${cfg.nodes.length}`;
  cfg.nodes.push({ id: endId, label: "end" });

  for (const nodeId of nonSourceTerminals) {
    cfg.edges.push({ from: nodeId, to: endId });
  }

  return cfg;
}

function construirCFG(node, cfg = { nodes: [], edges: [] }, parentId = null) {
  // Ignorar nós que não afetam o fluxo de controle
  const ignorarTipos = [
    "translation_unit",
    "function_definition",
    "compound_statement",
    "declaration",
    "expression_statement",
    "call_expression",
    "identifier",
    "primitive_type",
    "number_literal",
    "string_literal",
    "argument_list",
    "init_declarator",
    "comment",
    "string_content",
    "pointer_expression",
    "string_content",
    "escape_sequence",
    "assignment_expression",
    "binary_expression",
    "parenthesized_expression",
    "array_declarator",
    "update_expression",
    "subscript_expression",
    "conditional_expression",
    "labeled_statement",
    "statement_identifier",
    "unary_expression",
  ];

  const diversionTypes = [
    "if_statement",
    "for_statement",
    "while_statement",
    "else_clause",
    "case_statement",
    "switch_statement",
    "break_statement",
    "goto_statement",
  ];

  const endDiversionTypes = ["if_statement", "else_clause"];

  const ignoredDiversionTypes = [
    "switch_statement",
    "case_statement",
    "goto_statement",
  ];

  if (
    node.type === "return_statement" ||
    node.type === "number_literal" ||
    (!(
      node.type === "compound_statement" &&
      node.parent.type === "function_definition"
    ) &&
      ignorarTipos.includes(node.type) &&
      (ignoredDiversionTypes.includes(node.parent.type) ||
        ignorarTipos.includes(node.namedChildren[0]?.type) ||
        ignorarTipos.includes(node.parent.type) ||
        (diversionTypes.includes(node.parent.type) &&
          diversionTypes.includes(node.namedChildren[0]?.type))))
  ) {
    for (const child of node.namedChildren) {
      construirCFG(child, cfg, parentId); // propaga parentId
    }
    return cfg;
  }

  // Criar nó relevante
  const id = `n${cfg.nodes.length}`;
  let label = node.type;
  if (
    ignorarTipos.includes(node.type) &&
    endDiversionTypes.includes(node.parent.type) &&
    ignorarTipos.includes(node.namedChildren[0]?.type)
  ) {
    const child = node.namedChildren[0];
    console.log({ child: child?.type });

    const statement = node.parent.type.split("_")[0];
    label = `end_${statement}`;
  }

  if (node.type === "if_statement") label = "if";
  if (node.type === "for_statement") label = "for";
  if (node.type === "while_statement") label = "while";
  if (node.type === "break_statement") label = "break";
  if (node.type === "return_statement") label = "return";
  if (node.type === "goto_statement") label = "goto";
  if (node.type === "case_statement") label = "case";
  if (node.type === "switch_statement") label = "switch";
  if (
    node.type === "compound_statement" &&
    node.parent.type === "function_definition"
  )
    label = "start";

  cfg.nodes.push({ id, label });
  if (parentId !== null) {
    cfg.edges.push({ from: parentId, to: id });
  }

  // Tratar ramificações de controle
  if (node.type === "if_statement") {
    const consequence = node.namedChildren.find(
      (n) => n.type === "compound_statement"
    );
    const alternative = node.namedChildren.find(
      (n) => n.type === "else_clause"
    );

    if (consequence) construirCFG(consequence, cfg, id);
    if (alternative) {
      const altNode = alternative.namedChildren[0]; // pode ser compound_statement ou if_statement
      if (altNode) {
        construirCFG(altNode, cfg, id); // funciona para else e else if
      }
    }
  } else if (node.type === "for_statement" || node.type === "while_statement") {
    const body = node.namedChildren.find(
      (n) => n.type === "compound_statement"
    );
    if (body) {
      cfg.edges.push({ from: lastNode, to: id });
      construirCFG(body, cfg, id);
    }
  } else {
    for (const child of node.namedChildren) {
      construirCFG(child, cfg, id);
    }
  }

  return cfg;
}

function toDOT(cfg) {
  let dot =
    "digraph CFG {\nrankdir=LR;\ngraph [fontsize=8, nodesep=0.1, ranksep=0.1];\nnode [fontsize=6, width=0.2, height=0.2, shape=ellipse];\nedge [fontsize=6, penwidth=2, arrowsize=0.2];\n";
  for (let node of cfg.nodes) {
    let style = "style=filled";
    let fillcolor;

    if (node.label === "start" || node.label === "end") {
      fillcolor = "mistyrose"; // vermelho claro
    } else {
      fillcolor = "peachpuff"; // laranja claro
    }

    dot += `  ${node.id} [label="${node.label}", ${style}, fillcolor=${fillcolor}];\n`;
    // dot += `  ${node.id} [label="${node.label}"];\n`;
  }
  for (let edge of cfg.edges) {
    if (!edge.from || !edge.to) {
      continue;
    }
    dot += `  ${edge.from} -> ${edge.to};\n`;
  }
  dot += "}";
  return dot;
}

const parseCode = (code) => {
  const parser = new Parser();
  parser.setLanguage(C);
  const tree = parser.parse(code);

  // Buscar apenas o corpo da função main
  const mainFunc = tree.rootNode.namedChildren.find(
    (n) =>
      n.type === "function_definition" &&
      n.childForFieldName("declarator")?.text.includes("main")
  );

  const mainBody = mainFunc?.childForFieldName("body");
  if (!mainBody) throw new Error("Função main não encontrada.");

  const cfg = adicionarNoEnd(construirCFG(mainBody));

  return {
    graph: toDOT(cfg),
    nodes: cfg.nodes.length,
    edges: cfg.edges.length,
  };
};

const SELECT_SOLUTION = [
  "id",
  "language_id as languageId",
  "problem_id as problemId",
  "code",
  "control_flow_commands as controlFlowCommands",
  "logical_operators as logicalOperators",
  "comparisons_operators as comparisonsOperators",
  "variables",
  "lines",
  "execution_time_seconds as executionTimeSeconds",
  "cyclomatic_complexity as cyclomaticComplexity",
  "average",
  "graph_nodes as graphNodes",
  "graph_edges as graphEdges",
  "graph",
  "user_id as userId",
  "updated_at as updatedAt",
  "created_at as createdAt",
];

calculateAvarege = (solution) => {
  const {
    cyclomaticComplexity,
    diversions,
    logicalConnectives,
    comparatives,
    variables,
    lines,
    time,
  } = solution;

  return (
    (cyclomaticComplexity * 7 +
      diversions * 6 +
      logicalConnectives * 5 +
      comparatives * 4 +
      variables * 3 +
      lines * 2 +
      time * 1) /
    28
  );
};

module.exports = {
  getJudgeAnalysis,
  countLines,
  countVariables,
  countDiversionCommands,
  countLogicalConnectives,
  countComparativeCommands,
  parseCode,
  SELECT_SOLUTION,
  calculateAvarege,
};
