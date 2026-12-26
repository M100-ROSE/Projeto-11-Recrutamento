const config = {
  appName: "Recrutamento",
  description: "Recrutamento — vagas, candidatos e cálculo de match.",
  tagline: "Gestão de talentos",
  resource: {
    route: "/vagas",
    listPath: "/api/vagas",
    label: "Vagas",
    subtitle: "Oportunidades de trabalho",
    fields: [
      { name: "titulo", label: "Título", required: true },
      { name: "empresa", label: "Empresa", required: true },
      { name: "local", label: "Local" },
      { name: "salario", label: "Salário (R$)", type: "number" }
    ],
    columns: [
      { key: "titulo", label: "Título" },
      { key: "empresa", label: "Empresa" },
      { key: "local", label: "Local" },
      { key: "salario", label: "Salário" }
    ],
    cards: [
      { label: "Módulos", value: "3", hint: "Vagas, candidatos, match" },
      { label: "Diferencial", value: "Match", hint: "cálculo de compatibilidade" }
    ]
  }
};
export default config;