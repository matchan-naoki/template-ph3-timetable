import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, test, vi } from "vitest";
import { getCourses, saveCourse } from "../api/courses.ts";
import { AccountError, getUser } from "../api/account.ts";
import type { Course } from "../types.ts";
import { CourseForm } from "./CourseEditor.tsx";
import { Courses } from "./Courses.tsx";
import { Layout } from "./Layout.tsx";
import { Login } from "./Login.tsx";
import { Home } from "../routes.tsx";

vi.mock("../api/courses.ts", () => ({ getCourses: vi.fn(), saveCourse: vi.fn() }));
vi.mock("../api/account.ts", async (importOriginal) => ({
  ...await importOriginal<typeof import("../api/account.ts")>(), getUser: vi.fn(),
}));

const course: Course = { id: 1, code: "CS101", name: "プログラミング入門", teacher: null,
  day: 1, period: 1, room: "J201", credits: 2, required: true };

function open(where: string) {
  vi.mocked(getUser).mockRejectedValue(new AccountError(401, "ログインしてください"));
  const router = createMemoryRouter([{ element: <Layout />, children: [
    { index: true, element: <Home /> },
    { path: "courses", element: <Courses /> },
    { path: "courses/new", element: <CourseForm /> },
    { path: "login", element: <Login /> },
  ] }], { initialEntries: [where] });
  render(<RouterProvider router={router} />);
  return router;
}

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

test("一覧は応答前に読み込み中を表示する", () => {
  vi.mocked(getCourses).mockImplementation(() => new Promise(() => {}));
  open("/courses");
  expect(screen.getByRole("status")).toHaveTextContent("読み込み中");
});

test("一覧は API の失敗理由を表示する", async () => {
  vi.mocked(getCourses).mockResolvedValue({ status: "error", message: "通信できませんでした" });
  open("/courses");
  expect(await screen.findByRole("alert")).toHaveTextContent("通信できませんでした");
});

test("一覧は取得した授業を表示する", async () => {
  vi.mocked(getCourses).mockResolvedValue({ status: "ready", data: [course] });
  open("/courses");
  expect(await screen.findByRole("button", { name: /プログラミング入門/ })).toBeInTheDocument();
});

test("一覧は空のときに案内する", async () => {
  vi.mocked(getCourses).mockResolvedValue({ status: "ready", data: [] });
  open("/courses");
  expect(await screen.findByText("授業はまだありません")).toBeInTheDocument();
});

test("未ログインの時間割はログイン画面へ移る", async () => {
  vi.mocked(getCourses).mockResolvedValue({ status: "ready", data: [] });
  open("/");
  expect(await screen.findByRole("heading", { name: "ログイン" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "自分の時間割" })).toBeNull();
});

test("登録フォームは 422 のエラーを該当の入力の近くに表示する", async () => {
  vi.mocked(getCourses).mockResolvedValue({ status: "ready", data: [] });
  vi.mocked(saveCourse).mockResolvedValue({ ok: false, message: "保存できません", errors: { code: ["すでに使われています"] } });
  open("/courses/new");
  const user = userEvent.setup();
  const code = screen.getByLabelText("授業コード");
  await user.type(code, "CS101");
  await user.type(screen.getByLabelText("授業名"), "集中講義");
  await user.selectOptions(screen.getByLabelText("曜日"), "5");
  await user.type(screen.getByLabelText("時限"), "6");
  await user.type(screen.getByLabelText("教室"), "J302");
  await user.type(screen.getByLabelText("単位"), "2");
  await user.click(screen.getByRole("button", { name: "保存" }));
  expect((await screen.findByRole("alert")).parentElement).toContainElement(code);
});

test("曜日・学年・教室のすべてに一致する授業だけを表示する", async () => {
  vi.mocked(getCourses).mockResolvedValue({ status: "ready", data: [
    course, { ...course, id: 2, day: 2, name: "火曜日" },
    { ...course, id: 3, code: "CS201", name: "2年生" },
    { ...course, id: 4, room: "B101", name: "別の教室" },
  ] });
  open("/courses?day=1&grade=1&room=J201");
  expect(await screen.findByRole("button", { name: /プログラミング入門/ })).toBeInTheDocument();
  expect(screen.getAllByRole("button")).toHaveLength(1);
});

test("条件を URL に残し、該当する授業がないときに案内する", async () => {
  vi.mocked(getCourses).mockResolvedValue({ status: "ready", data: [course] });
  const router = open("/courses?day=1");
  await screen.findByText(course.name);
  await userEvent.selectOptions(screen.getByLabelText("学年"), "2");
  expect(router.state.location.search).toBe("?day=1&grade=2");
  expect(screen.getByText("条件に合う授業はありません")).toBeInTheDocument();
});

test("URL の不正な曜日、学年、教室をそれぞれ知らせる", async () => {
  vi.mocked(getCourses).mockResolvedValue({ status: "ready", data: [course] });
  open("/courses?day=9&grade=9&room=Unknown");
  expect(await screen.findByText("教室の指定が正しくありません")).toBeInTheDocument();
  expect(screen.getByText("曜日の指定が正しくありません")).toBeInTheDocument();
  expect(screen.getByText("学年の指定が正しくありません")).toBeInTheDocument();
});
