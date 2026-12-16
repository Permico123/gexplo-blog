// La clave del panel vive solo en la configuracion de Vercel (ADMIN_TOKEN).
// Sin ella el panel queda cerrado: este codigo es publico y no lleva clave de repuesto.
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

export function validateToken(token: string): boolean {
  return !!ADMIN_TOKEN && token === ADMIN_TOKEN;
}

export const AUTH_COOKIE = 'gexplo_admin_token';
