import { isIP } from 'node:net';

export interface ServerEnv {
  NODE_ENV: 'development' | 'production' | 'test';
  HOST: string;
  PORT: number;
}

export function readServerEnv(source: Record<string, unknown>): ServerEnv {
  const mode = source.NODE_ENV === undefined ? 'development' : source.NODE_ENV;
  if (mode !== 'development' && mode !== 'production' && mode !== 'test') {
    throw new Error('Invalid NODE_ENV: expected development, production or test');
  }

  const host = source.HOST === undefined ? '127.0.0.1' : source.HOST;
  if (
    typeof host !== 'string' ||
    host.length === 0 ||
    (isIP(host) === 0 &&
      (host.length > 253 ||
        !host.split('.').every((label) =>
          /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label),
        )))
  ) {
    throw new Error('Invalid HOST: expected an IP address or hostname');
  }

  const rawPort = source.PORT === undefined ? '3000' : source.PORT;
  if (typeof rawPort !== 'string' || !/^\d+$/.test(rawPort)) {
    throw new Error('Invalid PORT: expected an integer from 1 to 65535');
  }
  const port = Number(rawPort);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid PORT: expected an integer from 1 to 65535');
  }

  return { NODE_ENV: mode, HOST: host, PORT: port };
}
