import {redirect, type LoaderFunctionArgs} from 'react-router';

/** Permanently consolidate legacy collection-scoped product URLs. */
export function loader({params, request}: LoaderFunctionArgs) {
  const handle = params.productHandle;
  if (!handle) throw new Response('Product handle is required', {status: 400});

  const search = new URL(request.url).search;
  throw redirect(`/products/${encodeURIComponent(handle)}${search}`, 301);
}
