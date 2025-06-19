export const fakeEvaluation = {
    agent: {
      first_name: 'IBRAHIM NANGUIN',
      last_name: 'COULIBALY',
      matricule: '1695',
      poste: 'P879 - CONSEILLER DIRECTEUR GENERAL'
    },
    campaign: {
      start_date: '15-09-2024',
      end_date: '31-12-2024',
      status: 'Ouvert',
    },
    globalScored: 0,
    globalMaxScore: 0,
    agent_evaluation_status: 'Planifié',
    categories: [
      {
        title: 'Savoir & Savoir Faire',
        category_result: null,
        category_max_score: 0,
        sections: [
          {
            title: '1.1 Maîtrise du poste',
            blocks: [
              {
                label: 'Connaissance de la fiche de poste',
                selectedScore: 100,
                objectives: [
                  { id: 1, title: 'Connaît difficilement les activités du poste', score: 50 },
                  { id: 2, title: 'Connaît quelques activités du poste', score: 75 },
                  { id: 3, title: 'Connaît toutes les activités du poste', score: 100 },
                  { id: 4, title: 'Suggère des améliorations', score: 125 },
                  { id: 5, title: 'Suit les améliorations réalisées', score: 150 },
                ],
              },
            ],
          },
          {
            title: '1.2 QSSE',
            blocks: [
              {
                label: 'Respect des règles QSSE',
                selectedScore: 125,
                objectives: [
                  { id: 6, title: 'Applique rarement les règles', score: 50 },
                  { id: 7, title: 'Applique partiellement', score: 75 },
                  { id: 8, title: 'Applique systématiquement', score: 100 },
                  { id: 9, title: 'Applique et sensibilise', score: 125 },
                  { id: 10, title: 'Est un référent QSSE', score: 150 },
                ],
              },
            ],
          },
          {
            title: '1.3 Compétitivité',
            blocks: [
              {
                label: 'Compétitivité',
                selectedScore: 100,
                objectives: [
                  { id: 11, title: 'Participe peu aux initiatives', score: 50 },
                  { id: 12, title: 'Participe ponctuellement', score: 75 },
                  { id: 13, title: 'Participe régulièrement', score: 100 },
                  { id: 14, title: 'Est force de proposition', score: 125 },
                  { id: 15, title: 'Porte les projets d’amélioration', score: 150 },
                ],
              },
            ],
          },
        ],
      },
      {
        title: 'Savoir Être',
        category_result: null,
        category_max_score: 0,
        sections: [
          {
            title: '2.1 Management (Cadres-AM Encadrement)',
            blocks: [
              {
                label: 'Capacité d’encadrement',
                selectedScore: 125,
                objectives: [
                  { id: 16, title: 'Écoute difficilement ses collaborateurs', score: 50 },
                  { id: 17, title: 'Écoute mais agit peu', score: 75 },
                  { id: 18, title: 'Écoute activement', score: 100 },
                  { id: 19, title: 'Écoute et agit efficacement', score: 125 },
                  { id: 20, title: 'Est un modèle d’écoute', score: 150 },
                ],
              },
            ],
          },
          {
            title: '2.2 Communication',
            blocks: [
              {
                label: 'Clarté dans les échanges',
                selectedScore: 100,
                objectives: [
                  { id: 21, title: 'Communication confuse', score: 50 },
                  { id: 22, title: 'Peu clair dans les échanges', score: 75 },
                  { id: 23, title: 'Communique de manière claire', score: 100 },
                  { id: 24, title: 'Favorise les retours', score: 125 },
                  { id: 25, title: 'Facilitateur de communication', score: 150 },
                ],
              },
            ],
          },
          {
            title: '2.3 Les Valeurs',
            blocks: [
              {
                label: 'Respect des valeurs de l’entreprise',
                selectedScore: 150,
                objectives: [
                  { id: 26, title: 'Peu conforme aux valeurs', score: 50 },
                  { id: 27, title: 'Conforme occasionnellement', score: 75 },
                  { id: 28, title: 'Adhère aux valeurs', score: 100 },
                  { id: 29, title: 'Incarne les valeurs', score: 125 },
                  { id: 30, title: 'Diffuse les valeurs autour de lui', score: 150 },
                ],
              },
            ],
          },
        ],
      },
      { title: 'Compétences Requises' },
      { title: 'Formations' },
      { title: 'Carrière' },
      { title: 'Synthèse Globale' },
    ],
    global_result: 0,
    global_max_score: 0,
  };
  