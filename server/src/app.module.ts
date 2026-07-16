import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { CardsModule } from './modules/cards/cards.module';
import { PoolsModule } from './modules/pools/pools.module';
import { MergeRulesModule } from './modules/merge-rules/merge-rules.module';
import { ConfigsModule } from './modules/configs/configs.module';
import { UsersModule } from './modules/users/users.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { AssetsModule } from './modules/assets/assets.module';
import { AuditLogsModule } from './modules/audit-logs/audit-logs.module';
import { PublicModule } from './modules/public/public.module';
import { ImageJobsModule } from './modules/image-jobs/image-jobs.module';
import { GameAuthModule } from './modules/game-auth/game-auth.module';
import { GameDrawModule } from './modules/game-draw/game-draw.module';
import { GameMergeModule } from './modules/game-merge/game-merge.module';
import { GameDailyModule } from './modules/game-daily/game-daily.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Rate limiting: 60s window, 30 requests per IP by default.
    // Stricter limits applied per-route via @Throttle() decorator where needed.
    ThrottlerModule.forRoot([
      { ttl: 60000, limit: 30 },
    ]),
    DatabaseModule,
    AuthModule,
    CardsModule,
    PoolsModule,
    MergeRulesModule,
    ConfigsModule,
    UsersModule,
    DashboardModule,
    AssetsModule,
    AuditLogsModule,
    PublicModule,
    ImageJobsModule,
    GameAuthModule,
    GameDrawModule,
    GameMergeModule,
    GameDailyModule,
  ],
  providers: [
    // Global rate-limit guard - applies to all routes unless @SkipThrottle()
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
