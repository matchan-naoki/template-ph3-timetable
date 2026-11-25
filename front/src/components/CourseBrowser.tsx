import { useEffect, useState, type ReactNode } from "react";
import { getCourse, getCourses, type CourseDetail, type LoadState } from "../api/courses.ts";
import type { Course } from "../types.ts";
import { CourseDetailView } from "./CourseDetailView.tsx";
import { TimetableGrid } from "./TimetableGrid.tsx";

export function CourseBrowser({ renderPersonal }: { renderPersonal: (courses: Course[]) => ReactNode }) {
  const [list, setList] = useState<LoadState<Course[]>>({ status: "loading" });
  const [id, setId] = useState<number | null>(null);
  const [detail, setDetail] = useState<LoadState<CourseDetail>>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    void getCourses(controller.signal).then((result) => {
      if (!controller.signal.aborted) setList(result);
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (id === null) return;
    const controller = new AbortController();
    void getCourse(id, controller.signal).then((result) => {
      if (!controller.signal.aborted) setDetail(result);
    });
    return () => controller.abort();
  }, [id]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold">授業の一覧</h1>
      {list.status === "loading" && <p role="status">読み込み中</p>}
      {list.status === "error" && <p role="alert">{list.message}</p>}
      {list.status === "ready" && <>
        {list.data.length === 0 ? <p>授業はまだありません</p> : (
          <div className={id === null ? "" : "grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]"}>
            <TimetableGrid courses={list.data} onSelect={(course) => {
              if (course.id === id) return;
              setDetail({ status: "loading" });
              setId(course.id);
            }} />
            {id !== null && <>
              {detail.status === "loading" && <p role="status">読み込み中</p>}
              {detail.status === "error" && <p role="alert">{detail.message}</p>}
              {detail.status === "ready" && <CourseDetailView course={detail.data} />}
            </>}
          </div>
        )}
        {renderPersonal(list.data)}
      </>}
    </main>
  );
}
