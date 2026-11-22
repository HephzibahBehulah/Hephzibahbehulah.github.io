import legacy from './worker-public-v2.js';
import {createPlatform} from '../../platform/router.mjs';
import cyberAI from '../../platform/cyber-ai.mjs';

const platform = createPlatform({legacy, cyberAI});

export default {
  fetch(request, env, ctx) {
    const host = new URL(request.url).hostname;
    if (host === 'admin.hephzibahbehulah.com' || host === 'admin-preview.hephzibahbehulah.com') {
      return new Response('Not found', {status:404, headers:{'cache-control':'no-store'}});
    }
    return platform.fetch(request, env, ctx);
  },
};
