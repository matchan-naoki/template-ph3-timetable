import { useEffect, useState } from "react";
import { Link, Outlet, useOutletContext } from "react-router";
import { getCourses, type LoadState } from "../api/courses.ts";
import type { Course } from "../types.ts";

type Context = {
  list: LoadState<Course[]>;
  selected: Course[];
  setSelected: (courses: Course[]) => void;
};

export function useTimetable() {
  return useOutletContext<Context>();
}

export function Layout() {
  const [list, setList] = useState<LoadState<Course[]>>({ status: "loading" });
  const [selected, setSelected] = useState<Course[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    void getCourses(controller.signal).then((result) => {
      if (!controller.signal.aborted) setList(result);
    });
    return () => controller.abort();
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <nav aria-label="メイン" className="mb-6 flex gap-4 border-b pb-3 text-sky-800">
        <Link to="/">自分の時間割</Link>
        <Link to="/courses">授業の一覧</Link>
      </nav>
      <Outlet context={{ list, selected, setSelected } satisfies Context} />
    </main>
  );
}
