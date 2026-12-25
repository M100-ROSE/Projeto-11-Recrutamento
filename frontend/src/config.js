const config = {
  "appName": "Recrutamento",
  "description": "Plataforma de Recrutamento — vagas, candidatos, candidaturas e seleção.",
  "tagline": "Recrutamento e seleção",
  "resource": {
    "route": "/vagas",
    "listPath": "/api/jobs",
    "label": "Vagas",
    "subtitle": "Vagas abertas",
    "fields": [
      {
        "name": "title",
        "label": "Título da vaga",
        "required": true
      },
      {
        "name": "description",
        "label": "Descrição",
        "required": true
      },
      {
        "name": "company",
        "label": "Empresa"
      },
      {
        "name": "location",
        "label": "Localização"
      },
      {
        "name": "type",
        "label": "Tipo",
        "type": "select",
        "options": [
          "PJ",
          "CLT",
          "Estágio"
        ],
        "default": "CLT"
      },
      {
        "name": "salary",
        "label": "Salário (R$)",
        "type": "number"
      }
    ],
    "columns": [
      {
        "key": "title",
        "label": "Vaga"
      },
      {
        "key": "company",
        "label": "Empresa"
      },
      {
        "key": "location",
        "label": "Local"
      },
      {
        "key": "type",
        "label": "Tipo"
      },
      {
        "key": "salary",
        "label": "Salário"
      }
    ]
  },
  "dashboardCards": [
    {
      "label": "Etapas",
      "value": "3",
      "hint": "Vaga, candidato, candidatura"
    },
    {
      "label": "API",
      "value": "REST",
      "hint": "JWT + MongoDB"
    }
  ]
};

export default config;
