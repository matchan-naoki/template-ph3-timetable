<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement('LOCK TABLE courses IN ACCESS EXCLUSIVE MODE');
        $art = DB::table('courses')->where(['code' => 'ART100', 'room' => 'B101', 'day' => 4, 'period' => 1])->first();
        $literatureIsInSlot = DB::table('courses')
            ->where(['code' => 'LI140', 'room' => 'B101', 'day' => 4, 'period' => 1])->exists();
        if ($art && $literatureIsInSlot) {
            $taken = DB::table('courses')->where(['room' => 'B101', 'day' => 4])->pluck('period')->all();
            $free = array_diff(range(2, 6), $taken);
            if ($free === []) {
                throw new RuntimeException('B101 の木曜日には美術史を移せる空きコマがありません。');
            }
            DB::table('courses')->where('id', $art->id)->update(['period' => reset($free)]);
        }

        Schema::table('courses', function (Blueprint $table): void {
            $table->unique(['room', 'day', 'period'], 'courses_room_day_period_unique');
        });
    }

    public function down(): void
    {
        Schema::table('courses', function (Blueprint $table): void {
            $table->dropUnique('courses_room_day_period_unique');
        });
    }
};
