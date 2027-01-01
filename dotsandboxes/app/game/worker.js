import { handle } from './think.js';
onmessage = ({ data: { id, type, args } }) => { try { postMessage({ id, result: handle(type, args) }); } catch (e) { postMessage({ id, error: e.message }); } };
