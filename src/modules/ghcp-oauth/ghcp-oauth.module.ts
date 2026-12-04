import { Module } from '@nestjs/common';
import { GhcpOauthController } from './ghcp-oauth.controller';
import { AuthService } from './providers/auth.service';
import { authConfigs } from './consigs/auth.config';
import { ConfigModule } from 'node_modules/@nestjs/config/dist/config.module';

@Module({
  controllers: [GhcpOauthController],
  providers: [AuthService],
  imports:[
    ConfigModule.forFeature(authConfigs)
  ]
})
export class GhcpOauthModule {}
