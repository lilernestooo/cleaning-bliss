<?php
// database/migrations/xxxx_create_vouchers_table.php
// Run: php artisan make:migration create_vouchers_table
// Replace content with this, then: php artisan migrate

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('vouchers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('code')->unique();           // e.g. CB-A1B2C3
            $table->decimal('discount_percent', 5, 2)->default(20.00);
            $table->enum('status', ['active', 'used', 'expired'])->default('active');
            $table->timestamp('expires_at');
            $table->foreignId('used_on_order_id')->nullable()->constrained('orders')->nullOnDelete();
            $table->timestamps();
        });
    }
    public function down(): void {
        Schema::dropIfExists('vouchers');
    }
};