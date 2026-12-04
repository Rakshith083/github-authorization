import { registerAs } from '@nestjs/config';

export const authConfigs = registerAs('auth', () => ({
    clientId: process.env.GH_CLIENT_ID,
    clientSecret: process.env.GH_CLIENT_SECRET,
    authEndpoint: process.env.GH_AUTH_ENDPOINT,
    tokenEndpoint: process.env.GH_TOKEN_ENDPOINT,
    redirectUri: process.env.GH_REDIRECT_URI,
    deviceCodeEndpoint: process.env.GH_DEVICE_CODE_ENDPOINT,
}));