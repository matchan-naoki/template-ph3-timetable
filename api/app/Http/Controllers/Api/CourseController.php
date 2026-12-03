<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\SaveCourseRequest;
use App\Http\Resources\CourseResource;
use App\Models\Course;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CourseController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $day = $request->validate(['day' => ['nullable', 'integer', 'between:1,5']])['day'] ?? null;

        return CourseResource::collection(
            Course::query()
                ->when($day !== null, fn ($query) => $query->where('day', $day))
                ->orderBy('day')->orderBy('period')->orderBy('id')->get()
        );
    }

    public function show(Course $course): CourseResource
    {
        return new CourseResource($course->load(['tags', 'reviews.user:id,name']));
    }
    public function store(SaveCourseRequest $request): CourseResource
    {
        return $this->save(new Course, $request->validated());
    }

    public function update(SaveCourseRequest $request, Course $course): CourseResource
    {
        return $this->save($course, $request->validated());
    }

    private function save(Course $course, array $attributes): CourseResource
    {
        $course->forceFill($attributes);
        try {
            DB::transaction(fn () => $course->save());
        } catch (UniqueConstraintViolationException $error) {
            if (!str_contains((string) ($error->errorInfo[2] ?? ''), '"courses_room_day_period_unique"')) {
                throw $error;
            }

            $message = SaveCourseRequest::slotConflict($course->day, $course->period, $course->room, $course->id);
            throw ValidationException::withMessages(['room' => [$message ?? 'その教室の同じ曜日・時限にはすでに授業があります']]);
        }

        return new CourseResource($course);
    }
}
