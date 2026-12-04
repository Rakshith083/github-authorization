import { Controller, Get, Query, Redirect, Req } from '@nestjs/common';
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
        return { message: 'GitHub OAuth callback received', code, state };
    }

    @Get('login')
    @Redirect()
    async githubLogin(@Req() req: express.Request) {
        // const clientId = process.env.GH_CLIENT_ID;
        // const redirectUri = 'http://localhost:5000/api/ghcp-oauth/callback';
        // const state = 'random_state_string'; // You should generate a random state for security
        // const authUrl = `${process.env.GH_AUTH_ENDPOINT}?client_id=${clientId}&redirect_uri=${redirectUri}&state=${state}`;
        const authUrl = await this.authService.getRedirectUri({ protocol: req.protocol, host: req.host });
        return { url: authUrl };
    }
}
