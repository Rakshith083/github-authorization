import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { authConfigs } from '../consigs/auth.config';
import { randomUUID } from 'crypto';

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
}
