<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Database\Factories\CourseFactory;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class CourseExportTest extends TestCase
{
    use DatabaseTransactions;

    public function test_staff_can_export_sorted_csv_for_a_day(): void
    {
        $course = CourseFactory::new()->create([
            'name' => "=備考, \"入門\"\n続き",
            'teacher' => null,
            'day' => 2,
        ]);
        $response = $this->actingAs(User::factory()->admin()->create())
            ->get('/api/courses/export?day=2')->assertOk()->assertDownload('courses.csv');
        $stream = fopen('php://memory', 'w+');
        fwrite($stream, $response->streamedContent());
        rewind($stream);
        $this->assertSame(['授業コード', '授業名', '担当', '曜日', '時限', '教室', '単位'],
            fgetcsv($stream, escape: ''));
        $rows = [];
        while (($row = fgetcsv($stream, escape: '')) !== false) {
            $this->assertCount(7, $row);
            $this->assertSame('火', $row[3]);
            $rows[] = $row;
        }
        fclose($stream);
        $sorted = $rows;
        usort($sorted, fn ($a, $b) => [(int) $a[4], $a[0]] <=> [(int) $b[4], $b[0]]);
        $this->assertSame($sorted, $rows);
        $this->assertSame([$course->code, "'".$course->name, '', '火', '6', $course->room, '2'], end($rows));
    }

    public function test_only_staff_can_download_courses(): void
    {
        $this->get('/api/courses/export')->assertUnauthorized();
        $this->actingAs(User::factory()->create())->get('/api/courses/export')->assertForbidden();
    }

    public function test_staff_cannot_use_invalid_day(): void
    {
        $this->actingAs(User::factory()->admin()->create())
            ->get('/api/courses/export?day=9')->assertUnprocessable()->assertJsonValidationErrors('day');
    }
}
