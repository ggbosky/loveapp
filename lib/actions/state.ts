export type ActionState = { ok: boolean; message: string; at: number } | null;

export const success = (message: string): ActionState => ({ ok: true, message, at: Date.now() });
export const failure = (message: string): ActionState => ({ ok: false, message, at: Date.now() });
