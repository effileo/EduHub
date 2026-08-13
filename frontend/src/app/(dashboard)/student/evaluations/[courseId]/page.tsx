"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import EvaluationForm from "@/components/evaluations/EvaluationForm";

export default function CourseEvaluationFormPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const router = useRouter();
  const { courseId } = use(params);

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      <div className="flex items-center gap-2">
        <Link
          href="/student/evaluations"
          className="btn-ghost h-8 px-2 text-xs text-[#57534E] flex items-center gap-1.5"
        >
          <ChevronLeft size={14} />
          <span>Back to evaluations</span>
        </Link>
      </div>

      <PageHeader
        overline={`EVALUATION: ${courseId}`}
        title="Course Evaluation"
        description="Share constructive feedback on curriculum quality, instruction, and student support."
      />

      <EvaluationForm
        courseId={courseId}
        onComplete={() => router.push("/student/evaluations")}
        onCancel={() => router.push("/student/evaluations")}
      />
    </div>
  );
}
