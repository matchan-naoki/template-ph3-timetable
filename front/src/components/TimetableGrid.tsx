import { days, type Course } from "../types.ts";
import { PeriodCell } from "./PeriodCell.tsx";

const periods = [1, 2, 3, 4, 5, 6];

export function TimetableGrid({ courses, onSelect }: { courses: readonly Course[]; onSelect?: (course: Course) => void }) {
  return (
    <div className="rounded-lg bg-white md:border md:border-slate-200">
      <table aria-label="時間割" className="block w-full md:table md:table-fixed md:border-collapse">
        <thead className="sr-only bg-slate-100 md:not-sr-only md:table-header-group">
          <tr>
            <th className="w-16 p-2" scope="col">時限</th>
            {days.map(({ label }) => <th className="p-2" scope="col" key={label}>{label}</th>)}
          </tr>
        </thead>
        <tbody className="block md:table-row-group">
          {periods.map((period) => (
            <tr key={period} className="block md:table-row">
              <th className="hidden border border-slate-200 bg-slate-50 p-2 md:table-cell" scope="row">{period}限</th>
              {days.map(({ value, label }) => (
                <PeriodCell
                  key={value}
                  onSelect={onSelect}
                  label={`${label}曜 ${period}限`}
                  courses={courses.filter((course) => course.day === value && course.period === period)}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
