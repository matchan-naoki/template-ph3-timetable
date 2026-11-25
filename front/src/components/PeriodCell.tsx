import type { Course } from "../types.ts";
import { CourseCard } from "./CourseCard.tsx";

export function PeriodCell({ courses, onSelect, label }: { courses: readonly Course[]; onSelect?: (course: Course) => void; label?: string }) {
  return (
    <td className={courses.length === 0 ? "hidden border border-slate-200 p-2 md:table-cell" : "mb-3 block align-top md:table-cell md:border md:border-slate-200 md:p-2"}>
      {courses.length === 0 ? "—" : (
        <div className="grid gap-2">
          {label && <p className="text-sm font-semibold text-slate-700 md:hidden">{label}</p>}
          {courses.map((course) => onSelect ? (
            <button className="w-full text-left" type="button" key={course.id} onClick={() => onSelect(course)}>
              <CourseCard course={course} />
            </button>
          ) : <CourseCard key={course.id} course={course} />)}
        </div>
      )}
    </td>
  );
}
