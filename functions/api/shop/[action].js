import { handleShop } from '../../../server/checkout-core.mjs';

export function onRequest({ request, env, params }) {
  return handleShop(request, env, params.action);
}
