import { Link, useNavigate, useSearchParams } from "react-router";
import { TimetableGrid } from "../components/TimetableGrid.tsx";
import { days } from "../types.ts";
import { useTimetable } from "./Layout.tsx";

const grades = ["1", "2", "3", "4"];

export function Courses() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { list, session } = useTimetable();
  const rooms = list.status === "ready" ? [...new Set(list.data.map(({ room }) => room))].sort() : [];
  const day = params.get("day");
  const grade = params.get("grade");
  const room = params.get("room");
  const activeDay = days.find(({ value }) => String(value) === day)?.value;
  const activeGrade = grade !== null && grades.includes(grade) ? grade : undefined;
  const activeRoom = room !== null && rooms.includes(room) ? room : undefined;
  const filtered = list.status === "ready" ? list.data.filter((course) =>
    (activeDay === undefined || course.day === activeDay)
    && (activeGrade === undefined || /^[A-Z]+([0-9])[0-9]{2}$/.exec(course.code)?.[1] === activeGrade)
    && (activeRoom === undefined || course.room === activeRoom),
  ) : [];

  function change(name: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next);
  }

  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">授業の一覧</h1>
      {session.status === "signed-in" && session.user.is_admin &&
        <Link className="mb-3 inline-block text-sky-800" to="/courses/new">授業を登録</Link>}
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="grid gap-1">曜日
          <select className="rounded border p-2" value={activeDay ?? ""} onChange={(event) => change("day", event.target.value)}>
            <option value="">全部</option>
            {days.map(({ label, value }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="grid gap-1">学年
          <select className="rounded border p-2" value={activeGrade ?? ""} onChange={(event) => change("grade", event.target.value)}>
            <option value="">全部</option>
            {grades.map((value) => <option key={value} value={value}>{value}年生</option>)}
          </select>
        </label>
        <label className="grid gap-1">教室
          <select className="rounded border p-2" value={activeRoom ?? ""} onChange={(event) => change("room", event.target.value)}>
            <option value="">全部</option>
            {rooms.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
      </div>
      {day !== null && activeDay === undefined && <p role="alert">曜日の指定が正しくありません</p>}
      {grade !== null && activeGrade === undefined && <p role="alert">学年の指定が正しくありません</p>}
      {list.status === "ready" && room !== null && activeRoom === undefined && <p role="alert">教室の指定が正しくありません</p>}
      {list.status === "loading" && <p role="status">読み込み中</p>}
      {list.status === "error" && <p role="alert">{list.message}</p>}
      {list.status === "ready" && (list.data.length === 0 ? <p>授業はまだありません</p> : (
        filtered.length === 0 ? <p>条件に合う授業はありません</p> :
          <TimetableGrid courses={filtered} onSelect={(course) => void navigate(`/courses/${course.id}`)} />
      ))}
    </section>
  );
}
