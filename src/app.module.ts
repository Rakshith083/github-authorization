import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GhcpOauthModule } from './modules/ghcp-oauth/ghcp-oauth.module';
import { ConfigModule } from 'node_modules/@nestjs/config/dist/config.module';

@Module({
  imports: [GhcpOauthModule,
    ConfigModule.forRoot({
      envFilePath: '.development.env',
       isGlobal: true,
    })
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
