import type { Course } from "../types.ts";
import { CourseCard } from "./CourseCard.tsx";

export function PeriodCell({ courses }: { courses: readonly Course[] }) {
  return (
    <td className="border border-slate-200 p-2 align-top">
      {courses.length === 0 ? "—" : (
        <div className="grid gap-2">
          {courses.map((course) => <CourseCard key={course.id} course={course} />)}
        </div>
      )}
    </td>
  );
}
