import { Controller, Get, Post, Query, Redirect, Req } from '@nestjs/common';
import { AuthService } from './providers/auth.service';
import express from 'express';

@Controller('ghcp-oauth')
export class GhcpOauthController {
    constructor(
        private readonly authService: AuthService
    ) { }
    @Get('callback')
    async githubCallback(@Query('code') code: string, @Query('state') state: string) {
        console.log('GitHub Callback:', { code, state });
        const token = await this.authService.exchangeCodeForToken(code);
        return { message: 'GitHub OAuth callback received', code, state, token };
    }

    @Get('login')
    @Redirect()
    async githubLogin(@Req() req: express.Request) {
        const authUrl = await this.authService.getRedirectUri({ protocol: req.protocol, host: req.host });
        return { url: authUrl };
    }

    @Get('login-device')
    async githubLoginDevice(@Req() req: express.Request) {
        return await this.authService.getDeviceCode();
    }

    @Get('device-token')
    async exchangeDeviceCodeForToken(
        @Query('device_code') device_code: string,
        @Query('interval') interval?: number,
        @Query('expires_in') expires_in?: number
    ) {
        const token = await this.authService.exchangeDeviceCodeForToken(
            device_code,
            interval,
            expires_in
        );
        return { message: 'Device code exchanged for token', device_code, token };
    }
}
