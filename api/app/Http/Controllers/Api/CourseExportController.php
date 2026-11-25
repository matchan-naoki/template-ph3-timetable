<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Course;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CourseExportController extends Controller
{
    public function __invoke(Request $request): StreamedResponse
    {
        abort_unless($request->user()->is_admin, 403);
        $day = $request->validate(['day' => ['nullable', 'integer', 'between:1,5']])['day'] ?? null;
        $courses = Course::query()->when($day !== null, fn ($query) => $query->where('day', $day))
            ->orderBy('day')->orderBy('period')->orderBy('code');

        return response()->streamDownload(function () use ($courses): void {
            $stream = fopen('php://output', 'wb');
            $weekdays = [1 => '月', 2 => '火', 3 => '水', 4 => '木', 5 => '金'];
            try {
                fputcsv($stream, ['授業コード', '授業名', '担当', '曜日', '時限', '教室', '単位'], escape: '');
                foreach ($courses->cursor() as $course) {
                    fputcsv($stream, [
                        $this->safeCell($course->code),
                        $this->safeCell($course->name),
                        $this->safeCell($course->teacher ?? ''),
                        $weekdays[$course->day],
                        $course->period,
                        $this->safeCell($course->room),
                        $course->credits,
                    ], escape: '');
                }
            } finally {
                fclose($stream);
            }
        }, 'courses.csv', ['Content-Type' => 'text/csv; charset=UTF-8', 'Cache-Control' => 'private, no-store']);
    }

    private function safeCell(string $value): string
    {
        return preg_match('/^(?:[\t\r\n]|\s*[=+@-])/u', $value) === 1 ? "'".$value : $value;
    }
}
