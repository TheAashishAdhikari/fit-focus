export type LegalDocumentKind = "privacy" | "terms";

export const legalDocuments: Record<
  LegalDocumentKind,
  {
    title: string;
    headline: string;
    updatedAt: string;
    sections: Array<{ title: string; copy: string }>;
  }
> = {
  privacy: {
    title: "Privacy Policy",
    headline: "Your training data stays yours.",
    updatedAt: "Last updated July 17, 2026",
    sections: [
      {
        title: "What we store",
        copy:
          "FitFocus stores account details, workout logs, bodyweight entries, nutrition records, and preferences needed to operate your account.",
      },
      {
        title: "How it is used",
        copy:
          "Your data powers your training history, recommendations, progress summaries, and account settings. We do not sell personal training data.",
      },
      {
        title: "Your controls",
        copy:
          "You can update profile information, remove individual entries, sign out, or request account deletion from the profile screen.",
      },
      {
        title: "Security",
        copy:
          "Data is transmitted over encrypted connections and access is limited to the signed-in account.",
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    headline: "Clear rules for using FitFocus.",
    updatedAt: "Last updated July 17, 2026",
    sections: [
      {
        title: "Training guidance",
        copy:
          "FitFocus helps organize training information. It does not replace medical advice, diagnosis, or treatment from a qualified professional.",
      },
      {
        title: "Your account",
        copy:
          "Keep your sign-in details secure and provide accurate information when using calculations or progress tools.",
      },
      {
        title: "Acceptable use",
        copy:
          "Do not interfere with the service, attempt unauthorized access, or use FitFocus to harm other people.",
      },
      {
        title: "Changes",
        copy:
          "We may update features and these terms as FitFocus improves. Material changes will be communicated in the app.",
      },
    ],
  },
};
