const axios = require("axios");
const { filter, isEmpty } = require("lodash");
require("dotenv").config();
const { Module, render } = require('viz.js/full.render.js');
const Viz = require('viz.js');

const { PROBLEMS_RESPONSES } = require("../../../domains/problems/index");

const JUDGE0_URL = process.env.JUDGE0_API_URL;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function buildRegex(arr, wordBoundary = true) {
  const escaped = arr.map((item) =>
    item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );
  const pattern = escaped.join("|");
  return wordBoundary
    ? new RegExp(`\\b(${pattern})\\b`, "g")
    : new RegExp(`(${pattern})`, "g");
}

function removeComments(code) {
  return code
    .replace(/\/\/.*$/gm, "") // Remove //
    .replace(/\/\*[\s\S]*?\*\//g, "") // Remove /* */
    .replace(/#.*$/gm, ""); // Remove # em C
}

function createGraph({lines, decisionsRegex, jumpsRegex}) {
  let nodeCounter = 0;

  function createNode(label) {
    return { id: `n${nodeCounter++}`, label };
  }

  const nodes = [];
  const edges = [];

  const startNode = createNode("Start");
  nodes.push(startNode);

  let lastNode = startNode;

  // Gerar o fluxo linha por linha
  for (const line of lines) {
    if (decisionsRegex.test(line)) {
      // Linha de decisão (if, switch, etc)
      const decisionNode = createNode(line);
      nodes.push(decisionNode);
      edges.push({ from: lastNode.id, to: decisionNode.id });

      // Simular bifurcação: cria dois caminhos "verdadeiro" e "falso"
      const trueBranch = createNode("then");
      const falseBranch = createNode("else");
      nodes.push(trueBranch, falseBranch);

      edges.push({ from: decisionNode.id, to: trueBranch.id, label: "true" });
      edges.push({ from: decisionNode.id, to: falseBranch.id, label: "false" });

      lastNode = falseBranch; // continuar fluxo após o "else"
    } else if (jumpsRegex.test(line)) {
      // Linha de desvio (return, break, continue, goto)
      const jumpNode = createNode(line);
      nodes.push(jumpNode);
      edges.push({ from: lastNode.id, to: jumpNode.id });

      const endNode = createNode("End");
      nodes.push(endNode);
      edges.push({ from: jumpNode.id, to: endNode.id });

      lastNode = endNode;
    } else {
      // Linha normal (ação)
      const actionNode = createNode(line);
      nodes.push(actionNode);
      edges.push({ from: lastNode.id, to: actionNode.id });
      lastNode = actionNode;
    }
  }

  // Finaliza fluxo se não terminou em desvio
  if (lastNode.label !== "End") {
    const endNode = createNode("End");
    nodes.push(endNode);
    edges.push({ from: lastNode.id, to: endNode.id });
  }

  return { nodes, edges };
}

async function generateDotGraphImage(nodes, edges) {
  const viz = new Viz({ Module, render });

  let dot = 'digraph G {\n';
  dot += 'rankdir=LR;\n'; // Fluxo da esquerda para direita
  dot += 'node [shape=ellipse, style=filled, color=lightblue];\n';

  for (const node of nodes) {
    const labelEscaped = node.label
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/%/g, '\\%');

    dot += `"${node.id}" [label="${labelEscaped}"];\n`;
  }

  for (const edge of edges) {
    dot += `"${edge.from}" -> "${edge.to}"`;
    if (edge.label) {
      dot += ` [label="${edge.label}"]`;
    }
    dot += ';\n';
  }

  dot += '}';

  const svg = await viz.renderString(dot);
  return svg;
}

async function analyzeProblem(_, { input }, { database }) {
  const { problemId, languageId, code } = input;
  const { inputExample, outputExample } = await database("problems")
    .where({ id: problemId })
    .first([
      "input_example as inputExample",
      "output_example as outputExample",
    ]);

  try {
    const submission = await axios.post(
      `${JUDGE0_URL}/submissions/?base64_encoded=false&wait=false`,
      {
        language_id: languageId,
        source_code: code,
        stdin: inputExample,
        expected_output: outputExample,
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

    console.log({ result })
    const status = result.status.id;
    const response = PROBLEMS_RESPONSES[status] || PROBLEM_RESPONSE_DEFAULT;
    const time = result?.time;

    const connectives = await database("language_connectives")
      .where({ language_id: languageId })
      .pluck("connective");
    const jumps = await database("language_jumps")
      .where({ language_id: languageId })
      .pluck("jump");
    const decisions = await database("language_decisions")
      .where({ language_id: languageId })
      .pluck("decision");
    const variables = await database("language_variables")
      .where({ language_id: languageId })
      .pluck("variable");
    const specialCharacters = await database("language_special_characters")
      .where({ language_id: languageId })
      .pluck("special_character");

    const cleanCode = removeComments(code);
    const lines = filter(
      cleanCode.split("\n").map((line) => line.trim()),
      (line) => !isEmpty(line)
    );
    const variablesRegex = buildRegex(variables);
    const decisionsRegex = buildRegex(decisions);
    const jumpsRegex = buildRegex(jumps);
    const connectivesRegex = buildRegex(connectives, false);
    const ternaryRegex = /\?.+?:/g; // Ternário especial

    const variaveisDeclaradas = (cleanCode.match(variablesRegex) || []).length;
    const decisoesEncontradas = (cleanCode.match(decisionsRegex) || []).length;
    const desviosEncontrados = (cleanCode.match(jumpsRegex) || []).length;
    const conectivosEncontrados = (cleanCode.match(connectivesRegex) || [])
      .length;
    const ternariosEncontrados = (cleanCode.match(ternaryRegex) || []).length;

    const { nodes, edges } = createGraph({ lines, decisionsRegex, jumpsRegex });
    const graphSVG = await generateDotGraphImage(nodes, edges);

    return {
      response,
      solution: {
        lines: lines.length,
        variables: variaveisDeclaradas,
        connectives: conectivosEncontrados,
        jumps: desviosEncontrados,
        time,
        edges: edges.length,
        nodes: nodes.length,
        ciclomaticComplexity: 1 + decisoesEncontradas + desviosEncontrados,
        graphSVG
      }
    };
  } catch (error) {
    console.log({ error });
  }

  return true;
}

module.exports = {
  analyzeProblem,
};
