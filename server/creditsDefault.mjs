// First content of the credits, written to the database the first time
// GET /api/credits finds none (routes/creditsRoutes.mjs). After that the
// admin page (Credits tab) is the only place to change them.
// Taken from the old public/credits/credits.json (Dec 8), without its test
// section, with French added.

const t = (fr, en) => ({ fr, en });

export default {
  page: {
    eyebrow: t("Rencontres documentaires dans l’archipel", "Documentary encounters in the archipelago"),
    title: t("Archipel\nd’Hochelaga", "Hochelaga\nArchipelago"),
    intro: t("Découvrez les personnes derrière\nce voyage à travers les îles.", "Meet the people behind\nthis journey through the islands."),
    follow: t("Suivre le courant", "Follow the current"),
    endingLabel: t("La rivière continue", "The river carries on"),
    endingTitle: t("Et vous,", "And you,"),
    endingEm: t("pour l’exploration.", "for exploring."),
    thanks: t("Merci d’avoir fait partie du voyage.", "Thank you for being part of the journey."),
    back: t("Retour au début ↗", "Back to the beginning ↗"),
    footerLeft: t("CART 470 · Université Concordia", "CART 470 · Concordia University"),
    footerRight: t("Prototype du générique / Noms secondaires fictifs", "Credits prototype / Fictional supporting names"),
  },
  sections: [
    {
      label: t("En collaboration avec", "In collaboration with"),
      title: t("Un début partagé.", "A shared beginning."),
      note: t("Des histoires, des îles et les liens entre elles.", "Stories, islands, and the connections between them."),
      people: [{ role: t("Collaboratrice du projet", "Project collaborator"), name: "Liz Miller" }],
    },
    {
      label: t("Conception et développement", "Design & development"),
      title: t("Les cartographes.", "The map makers."),
      note: t("", ""),
      people: ["Arielle Wong", "Sherwin Duran", "Junming He", "Jimmy Le", "Tianshun Wu"].map((name) => ({
        role: t("Équipe du projet", "Project team"),
        name,
      })),
    },
    {
      label: t("Récits et sons", "Stories & sound"),
      title: t("À l’écoute des îles.", "Listening to the islands."),
      note: t("", ""),
      people: [
        { role: t("Enregistrements sur le terrain", "Field recordings"), name: "Justin Case" },
        { role: t("Recherche archivistique", "Archival research"), name: "Paige Turner" },
        { role: t("Superviseur du débit de l’eau", "Water flow supervisor"), name: "River Banks" },
      ],
    },
    {
      label: t("Remerciements", "Special thanks"),
      title: t("Un peu d’aide à terre.", "A little help ashore."),
      note: t("", ""),
      people: [
        { role: t("Conseiller aux ventes", "Sales associate"), name: "John Porc" },
        { role: t("Entretien du bateau", "Boat maintenance"), name: "Rowan Oar" },
        { role: t("Relations avec les goélands", "Seagull relations"), name: "Steven Gull" },
        { role: t("Soutien moral", "Emotional support"), name: "Sir Quacks-a-Lot" },
      ],
    },
  ],
  gullLines: [
    t("Steven Gull aimerait figurer au générique. Et vos frites.", "Steven Gull would like a credit. And your fries."),
    t("Toujours pas de frites ?", "Still no fries?"),
    t("J’ai supervisé toute la rivière.", "I supervised the entire river."),
    t("Joli bateau. Il vient avec des collations ?", "Nice boat. Does it come with snacks?"),
    t("Bon. Mettez-moi au-dessus du réalisateur.", "Fine. Put me above the director."),
  ],
};
