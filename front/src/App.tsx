import { TimetableGrid } from "./components/TimetableGrid.tsx";
import rawCourses from "./data/courses.json";
import { isCourse } from "./w02/api.ts";

const courses = rawCourses.filter(isCourse);

export default function App() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 text-slate-900">
      <h1 className="mb-6 text-2xl font-bold">授業の時間割</h1>
      <TimetableGrid courses={courses} />
    </main>
  );
}
