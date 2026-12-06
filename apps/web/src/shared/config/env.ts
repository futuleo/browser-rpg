import { readWebEnv } from './parse-env';

export const env = Object.freeze(readWebEnv(import.meta.env));
