import { useState } from "react";
import { AddCourseForm } from "./components/AddCourseForm.tsx";
import { SelectedCourses } from "./components/SelectedCourses.tsx";
import { days, type Course } from "./types.ts";
import { TimetableGrid } from "./components/TimetableGrid.tsx";
import { CourseBrowser } from "./components/CourseBrowser.tsx";

export function PersonalTimetable({ courses }: { courses: Course[] }) {
  const [selected, setSelected] = useState<Course[]>([]);
  const [message, setMessage] = useState("");

  function add(course: Course) {
    const conflict = selected.find((current) => current.day === course.day && current.period === course.period);
    if (conflict) {
      const day = days.find(({ value }) => value === conflict.day)?.label;
      setMessage(`${day}${conflict.period}にはすでに ${conflict.name} があります`);
      return;
    }
    setSelected([...selected, course]);
    setMessage("");
  }

  return (
    <section className="mt-8">
      <h1 className="mb-6 text-2xl font-bold">自分の時間割</h1>
      <AddCourseForm courses={courses} onAdd={add} />
      {message && <p role="alert" className="my-3 text-red-700">{message}</p>}
      <TimetableGrid courses={selected} />
      <SelectedCourses courses={selected} onRemove={(id) => setSelected(selected.filter((course) => course.id !== id))} />
    </section>
  );
}

export default function App() {
  return <CourseBrowser renderPersonal={(courses) => <PersonalTimetable courses={courses} />} />;
}
