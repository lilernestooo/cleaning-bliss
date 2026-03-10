<?php
// database/migrations/xxxx_create_notifications_table.php
// Run: php artisan make:migration create_notifications_table
// Then replace content with this

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->string('type');        // new_order | status_changed | new_message | announcement
            $table->string('title');
            $table->string('body');
            $table->unsignedBigInteger('reference_id')->nullable(); // order_id or message_id
            $table->string('reference_type')->nullable();           // order | message
            $table->boolean('read')->default(false);
            $table->timestamps();
        });
    }
    public function down(): void {
        Schema::dropIfExists('notifications');
    }
};