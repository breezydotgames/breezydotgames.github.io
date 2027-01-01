import { make } from './maker.js';
export function handle(type, args) { if (type === 'make') return make(args.code); throw new Error('Unknown job ' + type); }
