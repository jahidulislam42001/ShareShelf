export interface DemoLogin { email: string; password: string }
/** Filled in by the simulated backend only, so a real build never offers demo accounts. */
export const demo: { logins: { student: DemoLogin; admin: DemoLogin } | null } = { logins: null };
