import { BadRequestException, Inject, Injectable } from '@nestjs/common';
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
                scope: 'read:user'
            })
        })
        return response.data;
    }

    async exchangeDeviceCodeForToken(
        device_code: string,
        interval = 5,
        expiresIn = 900
    ): Promise<Record<string, string>> {
        if (!device_code) {
            throw new BadRequestException('device_code is required');
        }

        const tokenEndpoint = this.auth_configs.tokenEndpoint || "";
        const clientId = this.auth_configs.clientId || "";
        const pollingInterval = Math.max(Number(interval) || 5, 1);
        const expiresAt = Date.now() + Math.max(Number(expiresIn) || 900, 1) * 1000;
        let currentInterval = pollingInterval;

        while (Date.now() < expiresAt) {
            await this.delay(currentInterval * 1000);

            const response = await axios({
                url: tokenEndpoint,
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: new URLSearchParams({
                    'client_id': clientId,
                    'device_code': device_code,
                    'grant_type': 'urn:ietf:params:oauth:grant-type:device_code'
                })
            });
            const responseData = this.parseResponse(response.data);

            if (responseData.access_token) {
                console.log('Token Response:', responseData);
                return responseData;
            }

            switch (responseData.error) {
                case 'authorization_pending':
                    break;
                case 'slow_down':
                    currentInterval += 5;
                    break;
                case 'expired_token':
                    throw new BadRequestException('The device code has expired');
                case 'access_denied':
                    throw new BadRequestException('The authorization request was denied');
                default:
                    if (responseData.error) {
                        throw new BadRequestException(responseData.error_description || responseData.error);
                    }
            }
        }

        throw new BadRequestException('Timed out waiting for device authorization');
    }

    private delay(milliseconds: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, milliseconds));
    }

    private parseResponse(data: unknown): Record<string, string> {
        if (typeof data === 'object' && data !== null) {
            return data as Record<string, string>;
        }

        if (typeof data === 'string') {
            return data.split('&').reduce((acc: Record<string, string>, pair: string) => {
                const separatorIndex = pair.indexOf('=');
                const key = separatorIndex === -1 ? pair : pair.slice(0, separatorIndex);
                const value = separatorIndex === -1 ? '' : pair.slice(separatorIndex + 1);
                acc[key] = decodeURIComponent(value);
                return acc;
            }, {});
        }

        return {};
    }
}
