const config = {
  appName: "Recrutamento",
  description: "Recrutamento — vagas, candidatos, candidaturas e estoque.",
  tagline: "Gestão de talentos",
  resource: {
    route: "/vagas",
    listPath: "/api/vagas",
    label: "Vagas",
    subtitle: "Oportunidades de trabalho",
    fields: [
      { name: "title", label: "Título", required: true },
      { name: "description", label: "Descrição", required: true },
      { name: "company", label: "Empresa" },
      { name: "location", label: "Local" },
      {
        name: "type",
        label: "Tipo",
        type: "select",
        options: ["CLT", "PJ", "Estágio"],
        default: "CLT"
      },
      { name: "salary", label: "Salário (R$)", type: "number" },
      { name: "requirements", label: "Requisitos (separados por vírgula)", type: "list" },
      { name: "benefits", label: "Benefícios (separados por vírgula)", type: "list" },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: ["aberta", "fechada", "cancelada"],
        default: "aberta"
      }
    ],
    columns: [
      { key: "title", label: "Título" },
      { key: "company", label: "Empresa" },
      { key: "location", label: "Local" },
      { key: "type", label: "Tipo" },
      { key: "salary", label: "Salário" },
      { key: "status", label: "Status" }
    ]
  },
  dashboardCards: [
    { label: "Módulos", value: "4", hint: "Vagas, candidatos, candidaturas e estoque" },
    { label: "Diferencial", value: "Express", hint: "API REST com autenticação JWT" }
  ]
};
export default config;
