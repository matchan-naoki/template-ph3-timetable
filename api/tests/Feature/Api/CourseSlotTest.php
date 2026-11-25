<?php

namespace Tests\Feature\Api;

use App\Models\Course;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class CourseSlotTest extends TestCase
{
    use DatabaseTransactions;

    private function attributes(): array
    {
        return ['code' => 'TST989', 'name' => '特別講義', 'teacher' => null, 'day' => 5,
            'period' => 6, 'room' => 'J302', 'credits' => 2, 'required' => false];
    }

    public function test_seed_courses_are_all_present_without_overlaps(): void
    {
        $this->assertDatabaseCount('courses', 30);
        $this->assertDatabaseHas('courses', ['code' => 'LI140', 'day' => 4, 'period' => 1, 'room' => 'B101']);
        $this->assertDatabaseHas('courses', ['code' => 'ART100', 'day' => 4, 'period' => 2, 'room' => 'B101']);
        $this->assertFalse(DB::table('courses')->select('room')->groupBy('room', 'day', 'period')
            ->havingRaw('count(*) > 1')->exists());
    }

    public function test_database_enforces_unique_slot(): void
    {
        $this->expectException(UniqueConstraintViolationException::class);
        $this->expectExceptionMessage('courses_room_day_period_unique');
        DB::transaction(fn () => DB::table('courses')->insert(array_replace(
            $this->attributes(), ['day' => 1, 'period' => 1, 'room' => 'J201']
        )));
    }

    public static function operations(): array
    {
        return [['POST', '/api/courses'], ['PATCH', '/api/courses/2']];
    }

    #[DataProvider('operations')]
    public function test_race_at_save_returns_the_normal_room_error(string $method, string $url): void
    {
        Event::listen('eloquent.saving: '.Course::class, function (Course $course): void {
            $course->forceFill(['day' => 1, 'period' => 1, 'room' => 'J201']);
        });

        $this->actingAs(User::factory()->admin()->create())
            ->json($method, $url, $this->attributes())
            ->assertUnprocessable()
            ->assertJsonPath('errors.room.0', 'J201 の月1にはすでに プログラミング入門 があります');
        $this->assertDatabaseMissing('courses', ['code' => 'TST989']);
        $this->assertDatabaseHas('courses', ['id' => 2, 'room' => 'A101']);
    }
}
