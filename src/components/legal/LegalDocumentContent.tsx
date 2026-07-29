import { legalDocuments, type LegalDocumentKind } from "@/components/legal/legalDocuments";

export default function LegalDocumentContent({ kind }: { kind: LegalDocumentKind }) {
  const document = legalDocuments[kind];

  return (
    <>
      <div>
        <p className="text-[0.78rem] font-semibold uppercase tracking-[0.13em] text-[#79818d]">FitFocus by GrOd</p>
        <h2 className="mt-2 text-[2rem] font-semibold leading-[1.02] tracking-[-0.055em] text-white">
          {document.headline}
        </h2>
        <p className="mt-3 text-[0.84rem] font-medium text-white/38">{document.updatedAt}</p>
      </div>

      {document.sections.map((section) => (
        <section key={section.title} className="border-t border-white/7 pt-5">
          <h3 className="text-[1.03rem] font-semibold tracking-[-0.025em] text-white">{section.title}</h3>
          <p className="mt-2 text-[0.94rem] leading-[1.55] tracking-[-0.012em] text-[#969da7]">{section.copy}</p>
        </section>
      ))}
    </>
  );
}
