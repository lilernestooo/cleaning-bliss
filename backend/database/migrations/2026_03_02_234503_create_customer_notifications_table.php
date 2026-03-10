<?php
// database/migrations/xxxx_create_customer_notifications_table.php
// Run: php artisan make:migration create_customer_notifications_table
// Then replace content with this

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('customer_notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('type');        // new_order | status_changed | points_earned | announcement
            $table->string('title');
            $table->string('body');
            $table->unsignedBigInteger('reference_id')->nullable();
            $table->string('reference_type')->nullable();
            $table->boolean('read')->default(false);
            $table->timestamps();
        });
    }
    public function down(): void {
        Schema::dropIfExists('customer_notifications');
    }
};