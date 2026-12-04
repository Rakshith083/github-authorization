import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { authConfigs } from '../consigs/auth.config';
import { randomUUID } from 'crypto';
import axios from 'axios';

@Injectable()
export class AuthService {
    constructor(
        @Inject(authConfigs.KEY)
        private readonly auth_configs: ConfigType<typeof authConfigs>
    ) { }
    public async getRedirectUri({ protocol, host }: { protocol: string; host: string }): Promise<string> {
        const clientId = this.auth_configs.clientId;
        const redirectUri = `${protocol}://${host}/${this.auth_configs.redirectUri}`;
        const state = randomUUID(); // You should generate a random state for security
        const authUrl = `${this.auth_configs.authEndpoint}?client_id=${clientId}&redirect_uri=${redirectUri}&state=${state}`;
        return authUrl;
    }

    public async exchangeCodeForToken(code: string): Promise<string> {
        const tokenEndpoint = this.auth_configs.tokenEndpoint || "";
        const clientId = this.auth_configs.clientId;
        const clientSecret = this.auth_configs.clientSecret;

        const response = await axios.post(tokenEndpoint, {
            client_id: clientId,
            client_secret: clientSecret,
            code: code
        });
        let responseData = response.data.split('&').reduce((acc: any, pair: string) => {
            const [key, value] = pair.split('=');
            acc[key] = value;
            return acc;
        }, {});
        console.log('Token Response:', responseData);
        return responseData.access_token;
    }

    public async getDeviceCode(): Promise<any> {
        const deviceCodeEndpoint = this.auth_configs.deviceCodeEndpoint || "";
        const clientId = this.auth_configs.clientId || "";
        const response = await axios({
            url: deviceCodeEndpoint,
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            data: new URLSearchParams({
                client_id: clientId,
                scope: 'repo user'
            })
        })
        return response.data;
    }
}
