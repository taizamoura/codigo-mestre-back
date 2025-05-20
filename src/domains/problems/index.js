const PROBLEMS_RESPONSES = {
  3: {
    code: 3,
    status: "Aceito",
    message:
      "Tudo certo! Sua solução está correta. Aguarde a avaliação do seu código.",
  },
  4: {
    code: 4,
    status: "Resposta incoreta",
    message: "O código foi executado, mas a saída não foi igual ao esperado.",
  },
  5: {
    code: 5,
    status: "Tempo limite excedido",
    message:
      "O programa demorou mais que o tempo limite. Provavelmente um loop infinito ou um algortimo lento.",
  },
  6: {
    code: 6,
    status: "Erro de compilação",
    message:
      "Erro de compilação: O código não compilou. Pode ser erro de sintaxe, verifique se o código está correto.",
  },
  7: {
    code: 7,
    status: "Erro",
    message: "Erro de segmentação, como acessar memória inválida.",
  },
  8: {
    code: 8,
    status: "Erro",
    message: "Arquivo gerado maior do que o permitido.",
  },
  9: {
    code: 9,
    status: "Erro aritimético",
    message: "Como divisão por zero.",
  },
  10: {
    code: 10,
    status: "Abortado",
    message: "Pode ser erro de alocação ou falha proposital do programa.",
  },
  11: {
    code: 11,
    status: "Non-zero Exit Code",
    message:
      "O programa finalizou com código diferente de zero, o que indica erro genérico",
  },
  12: {
    code: 12,
    status: "Erro",
    message: "Erro de execução não categorizado.",
  },
  13: {
    code: 13,
    status: "Erro",
    message: "Erro interno da API, bug ou problema de configuração.",
  },
};

const PROBLEM_RESPONSE_DEFAULT = {
  code: 0,
  status: "Erro",
  message: "Erro desconhecido, entre em contato com o suporte.",
}

const SELECT_PROBLEM = [
  "id",
  "title",
  "description",
  "category",
  "input_output_example as inputOutputExample",
  "input_output_test as inputOutputTest",
];

const SUCCES_CODE = 3

module.exports = {
  PROBLEMS_RESPONSES,
  SELECT_PROBLEM,
  PROBLEM_RESPONSE_DEFAULT,
  SUCCES_CODE
};
