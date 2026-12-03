import { PrintedResumeSheet } from "@/components/desk/PrintedResumeSheet";

export default function ResumePrintPage() {
  return (
    <main className="min-h-screen bg-[var(--surface-resume)] p-6 print:bg-white print:p-0">
      <PrintedResumeSheet />
    </main>
  );
}
