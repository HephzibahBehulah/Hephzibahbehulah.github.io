import {fileURLToPath} from 'node:url';
import path from 'node:path';

const names = ['adigunlightdesign-account-preview','adigunelectrocad-account-preview','adiguncabinlighting-product'];
const hosts = ['adigunlightdesign.hephzibahbehulah.com','adigunelectrocad.hephzibahbehulah.com','adiguncabinlighting.hephzibahbehulah.com'];
export async function inspectWorkerBindings({accountId, token, request = fetch}) {
  if (!/^[a-f0-9]{32}$/i.test(accountId || '') || !token) throw Error('Configure the existing Cloudflare account credentials');
  async function get(resource) {
    const response = await request('https://api.cloudflare.com/client/v4'+resource, {
      method:'GET', headers:{Authorization:'Bearer '+token}, signal:AbortSignal.timeout(20000)
    });
    if (!response.ok) throw Error('Read-only Cloudflare query returned HTTP '+response.status);
    const body = await response.json();
    if (body.success !== true) throw Error('Read-only Cloudflare query was unsuccessful');
    return body.result;
  }
  const domains = await get(`/accounts/${accountId}/workers/domains`);
  const workers = [];
  for (const name of names) {
    const settings = await get(`/accounts/${accountId}/workers/scripts/${name}/settings`);
    const deployments = await get(`/accounts/${accountId}/workers/scripts/${name}/deployments`);
    workers.push({name, bindings:(settings.bindings || []).map(binding=>{
      const result = {name:binding.name,type:binding.type};
      // Resource identifiers help compare configuration; variable/secret values never leave this function.
      for (const key of ['namespace_id','class_name','script_name']) if (binding[key] !== undefined) result[key]=binding[key];
      return result;
    }), deployments:(deployments.deployments || []).slice(0,1).map(item=>({id:item.id,versions:(item.versions||[]).map(v=>({id:v.version_id,percentage:v.percentage}))}))});
  }
  let routes = [], routeInspection = 'available';
  try {
    const zones = await get('/zones?name=hephzibahbehulah.com');
    const zone = zones.find(item=>item.account?.id === accountId);
    if (!zone) throw Error('The existing account zone was not visible');
    const records = await get(`/zones/${zone.id}/workers/routes`);
    const matchesHost = pattern => {
      if (typeof pattern !== 'string') return false;
      const routeHost = pattern.replace(/^https?:\/\//i,'').split('/')[0];
      const escaped = routeHost.replace(/[.+?^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*');
      return hosts.some(host=>new RegExp('^'+escaped+'$','i').test(host));
    };
    routes = records.filter(record=>names.includes(record.script) || matchesHost(record.pattern))
      .map(record=>({pattern:record.pattern,worker:record.script}));
  } catch (error) { routeInspection = error.message; }
  return {readOnly:true,workers,customDomains:(domains||[]).filter(item=>hosts.includes(item.hostname)||names.includes(item.service))
    .map(item=>({hostname:item.hostname,worker:item.service,environment:item.environment})),routes,routeInspection};
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await inspectWorkerBindings({accountId:process.env.CLOUDFLARE_ACCOUNT_ID,token:process.env.CLOUDFLARE_API_TOKEN});
  console.log(JSON.stringify(result,null,2));
}
