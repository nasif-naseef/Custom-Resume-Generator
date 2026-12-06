// The printed page's own language: section headings and the few fixed words
// the app writes itself. Everything the user types stays as typed, and the
// editor itself stays in English.
export const LANGUAGES = {
  en: "English",
  de: "Deutsch",
  fr: "Français",
  es: "Español",
  pt: "Português",
  nl: "Nederlands",
};

const STRINGS = {
  en: {
    experience: "Experience", education: "Education", skills: "Skills", projects: "Projects",
    certificates: "Certificates", achievements: "Achievements", languages: "Languages",
    volunteering: "Volunteering", interests: "Interests", references: "References", other: "Other",
    present: "Present", builtWith: "Built with", issuedBy: "Issued by",
    greeting: "Dear Hiring Manager,", closing: "Kind regards,",
  },
  de: {
    experience: "Berufserfahrung", education: "Ausbildung", skills: "Kenntnisse", projects: "Projekte",
    certificates: "Zertifikate", achievements: "Erfolge", languages: "Sprachen",
    volunteering: "Ehrenamt", interests: "Interessen", references: "Referenzen", other: "Sonstiges",
    present: "heute", builtWith: "Umgesetzt mit", issuedBy: "Ausgestellt von",
    greeting: "Sehr geehrte Damen und Herren,", closing: "Mit freundlichen Grüßen",
  },
  fr: {
    experience: "Expérience professionnelle", education: "Formation", skills: "Compétences", projects: "Projets",
    certificates: "Certifications", achievements: "Réalisations", languages: "Langues",
    volunteering: "Bénévolat", interests: "Centres d’intérêt", references: "Références", other: "Autres",
    present: "aujourd’hui", builtWith: "Réalisé avec", issuedBy: "Délivré par",
    greeting: "Madame, Monsieur,", closing: "Cordialement,",
  },
  es: {
    experience: "Experiencia", education: "Formación", skills: "Habilidades", projects: "Proyectos",
    certificates: "Certificaciones", achievements: "Logros", languages: "Idiomas",
    volunteering: "Voluntariado", interests: "Intereses", references: "Referencias", other: "Otros",
    present: "actualidad", builtWith: "Hecho con", issuedBy: "Emitido por",
    greeting: "Estimado/a responsable de selección:", closing: "Atentamente,",
  },
  pt: {
    experience: "Experiência", education: "Formação", skills: "Competências", projects: "Projetos",
    certificates: "Certificações", achievements: "Conquistas", languages: "Idiomas",
    volunteering: "Voluntariado", interests: "Interesses", references: "Referências", other: "Outros",
    present: "atual", builtWith: "Feito com", issuedBy: "Emitido por",
    greeting: "Prezado(a) recrutador(a),", closing: "Atenciosamente,",
  },
  nl: {
    experience: "Werkervaring", education: "Opleiding", skills: "Vaardigheden", projects: "Projecten",
    certificates: "Certificaten", achievements: "Prestaties", languages: "Talen",
    volunteering: "Vrijwilligerswerk", interests: "Interesses", references: "Referenties", other: "Overig",
    present: "heden", builtWith: "Gemaakt met", issuedBy: "Uitgegeven door",
    greeting: "Geachte heer/mevrouw,", closing: "Met vriendelijke groet,",
  },
};

// "Present" is stored in English (see the end-date checkbox); a typed
// "present" in any case counts too.
const PRESENT = /^\s*present\s*$/i;

export function strings(lang) {
  const t = STRINGS[lang] ?? STRINGS.en;
  return { ...t, end: (value) => (PRESENT.test(value) ? t.present : value) };
}
