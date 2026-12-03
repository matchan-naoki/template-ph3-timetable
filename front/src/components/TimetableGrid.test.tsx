import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import type { Course } from "../types.ts";
import { TimetableGrid } from "./TimetableGrid.tsx";

const course: Course = {
  id: 1, code: "CS101", name: "プログラミング入門", teacher: null,
  day: 1, period: 1, room: "J201", credits: 2, required: true,
};

afterEach(cleanup);

test("同じコマにある授業を省かず曜日と時限を添える", () => {
  render(<TimetableGrid courses={[course, { ...course, id: 2, name: "経済学入門" }]} />);
  expect(screen.getByText("月曜 1限")).toBeInTheDocument();
  expect(screen.getByText("プログラミング入門")).toBeInTheDocument();
  expect(screen.getByText("経済学入門")).toBeInTheDocument();
});

test("授業を押すと該当する授業が通知される", async () => {
  const select = vi.fn();
  render(<TimetableGrid courses={[course]} onSelect={select} />);
  await userEvent.click(screen.getByRole("button", { name: /プログラミング入門/ }));
  expect(select).toHaveBeenCalledWith(course);
});
