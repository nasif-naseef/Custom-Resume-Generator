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
  it: "Italiano",
};

const STRINGS = {
  en: {
    experience: "Experience", education: "Education", skills: "Skills", projects: "Projects",
    certificates: "Certificates", achievements: "Achievements", languages: "Languages",
    volunteering: "Volunteering", interests: "Interests", references: "References", other: "Other",
    present: "Present", builtWith: "Built with", issuedBy: "Issued by",
    greeting: "Dear Hiring Manager,", closing: "Kind regards,",
    levels: { native: "Native", fluent: "Fluent", professional: "Professional", conversational: "Conversational", basic: "Basic" },
  },
  de: {
    experience: "Berufserfahrung", education: "Ausbildung", skills: "Kenntnisse", projects: "Projekte",
    certificates: "Zertifikate", achievements: "Erfolge", languages: "Sprachen",
    volunteering: "Ehrenamt", interests: "Interessen", references: "Referenzen", other: "Sonstiges",
    present: "heute", builtWith: "Umgesetzt mit", issuedBy: "Ausgestellt von",
    greeting: "Sehr geehrte Damen und Herren,", closing: "Mit freundlichen Grüßen",
    levels: { native: "Muttersprache", fluent: "Fließend", professional: "Verhandlungssicher", conversational: "Gute Kenntnisse", basic: "Grundkenntnisse" },
  },
  fr: {
    experience: "Expérience professionnelle", education: "Formation", skills: "Compétences", projects: "Projets",
    certificates: "Certifications", achievements: "Réalisations", languages: "Langues",
    volunteering: "Bénévolat", interests: "Centres d’intérêt", references: "Références", other: "Autres",
    present: "aujourd’hui", builtWith: "Réalisé avec", issuedBy: "Délivré par",
    greeting: "Madame, Monsieur,", closing: "Cordialement,",
    levels: { native: "Langue maternelle", fluent: "Courant", professional: "Professionnel", conversational: "Intermédiaire", basic: "Notions" },
  },
  es: {
    experience: "Experiencia", education: "Formación", skills: "Habilidades", projects: "Proyectos",
    certificates: "Certificaciones", achievements: "Logros", languages: "Idiomas",
    volunteering: "Voluntariado", interests: "Intereses", references: "Referencias", other: "Otros",
    present: "actualidad", builtWith: "Hecho con", issuedBy: "Emitido por",
    greeting: "Estimado/a responsable de selección:", closing: "Atentamente,",
    levels: { native: "Nativo", fluent: "Fluido", professional: "Profesional", conversational: "Conversacional", basic: "Básico" },
  },
  pt: {
    experience: "Experiência", education: "Formação", skills: "Competências", projects: "Projetos",
    certificates: "Certificações", achievements: "Conquistas", languages: "Idiomas",
    volunteering: "Voluntariado", interests: "Interesses", references: "Referências", other: "Outros",
    present: "atual", builtWith: "Feito com", issuedBy: "Emitido por",
    greeting: "Prezado(a) recrutador(a),", closing: "Atenciosamente,",
    levels: { native: "Nativo", fluent: "Fluente", professional: "Profissional", conversational: "Conversação", basic: "Básico" },
  },
  nl: {
    experience: "Werkervaring", education: "Opleiding", skills: "Vaardigheden", projects: "Projecten",
    certificates: "Certificaten", achievements: "Prestaties", languages: "Talen",
    volunteering: "Vrijwilligerswerk", interests: "Interesses", references: "Referenties", other: "Overig",
    present: "heden", builtWith: "Gemaakt met", issuedBy: "Uitgegeven door",
    greeting: "Geachte heer/mevrouw,", closing: "Met vriendelijke groet,",
    levels: { native: "Moedertaal", fluent: "Vloeiend", professional: "Professioneel", conversational: "Gespreksniveau", basic: "Basiskennis" },
  },
  it: {
    experience: "Esperienza lavorativa", education: "Formazione", skills: "Competenze", projects: "Progetti",
    certificates: "Certificazioni", achievements: "Risultati", languages: "Lingue",
    volunteering: "Volontariato", interests: "Interessi", references: "Referenze", other: "Altro",
    present: "oggi", builtWith: "Realizzato con", issuedBy: "Rilasciato da",
    greeting: "Gentile responsabile della selezione,", closing: "Cordiali saluti,",
    levels: { native: "Madrelingua", fluent: "Fluente", professional: "Professionale", conversational: "Intermedio", basic: "Base" },
  },
};

// "Present" is stored in English (see the end-date checkbox); a typed
// "present" in any case counts too.
const PRESENT = /^\s*present\s*$/i;

// The editor suggests these language levels (in English); on the page they
// follow the page language. Anything else the user typed stays as typed.
const LEVELS = Object.fromEntries(Object.entries(STRINGS.en.levels).map(([key, word]) => [word.toLowerCase(), key]));

export function strings(lang) {
  const t = STRINGS[lang] ?? STRINGS.en;
  return {
    ...t,
    end: (value) => (PRESENT.test(value) ? t.present : value),
    level: (value) => t.levels[LEVELS[String(value).trim().toLowerCase()]] ?? value,
  };
}
