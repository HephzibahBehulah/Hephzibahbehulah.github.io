import {fileURLToPath} from 'node:url';
import path from 'node:path';

const targets = {
  'public-products': {
    names: ['adigunlightdesign-account-preview','adigunelectrocad-account-preview','adiguncabinlighting-product'],
    hosts: ['adigunlightdesign.hephzibahbehulah.com','adigunelectrocad.hephzibahbehulah.com','adiguncabinlighting.hephzibahbehulah.com'],
  },
  'admin-control': {
    names: ['adigun-control','adigun-control-preview'],
    hosts: ['admin.hephzibahbehulah.com'],
  },
};
export async function inspectWorkerBindings({accountId, token, request = fetch, target = 'public-products'}) {
  if (!Object.hasOwn(targets, target)) throw Error('Unknown inspection target');
  const {names, hosts:expectedHosts} = targets[target];
  const hosts = [...expectedHosts];
  if (!/^[a-f0-9]{32}$/i.test(accountId || '') || !token) throw Error('Configure the existing Cloudflare account credentials');
  async function get(resource, withInfo = false) {
    const response = await request('https://api.cloudflare.com/client/v4'+resource, {
      method:'GET', headers:{Authorization:'Bearer '+token}, signal:AbortSignal.timeout(20000)
    });
    if (!response.ok) {
      const error = Error('Read-only Cloudflare query returned HTTP '+response.status);
      error.status = response.status;
      throw error;
    }
    const body = await response.json();
    if (body.success !== true) throw Error('Read-only Cloudflare query was unsuccessful');
    return withInfo ? body : body.result;
  }
  async function listAll(resource) {
    const records = [];
    for (let page = 1; page <= 100; page++) {
      const body = await get(resource+'?per_page=100&page='+page, true);
      if (!Array.isArray(body.result)) throw Error('Read-only list query returned an invalid result');
      records.push(...body.result);
      const totalPages = Number(body.result_info?.total_pages);
      if (totalPages > 0 ? page >= totalPages : body.result.length < 100) return records;
    }
    throw Error('Read-only list query exceeded the inspection page limit');
  }
  const domains = await get(`/accounts/${accountId}/workers/domains`);
  let accountSubdomain, workersDevInspection;
  if (target === 'admin-control') {
    for (const domain of domains || []) {
      if (names.includes(domain.service) && /^[a-z0-9.-]+$/i.test(domain.hostname || '')) hosts.push(domain.hostname);
    }
    try {
      const state = await get(`/accounts/${accountId}/workers/subdomain`);
      if (!/^[a-z0-9-]+$/i.test(state.subdomain || '')) throw Error('Worker account subdomain was not returned');
      accountSubdomain = state.subdomain;
      workersDevInspection = 'available';
    } catch (error) { workersDevInspection = error.message; }
  }
  const workers = [];
  for (const name of names) {
    let settings, deployments;
    try {
      settings = await get(`/accounts/${accountId}/workers/scripts/${name}/settings`);
      deployments = await get(`/accounts/${accountId}/workers/scripts/${name}/deployments`);
    } catch (error) {
      if (target !== 'admin-control' || ![403,404].includes(error.status)) throw error;
      workers.push({name,available:false,inspection:error.message});
      continue;
    }
    const worker = {name, bindings:(settings.bindings || []).map(binding=>{
      const result = {name:binding.name,type:binding.type};
      // Resource identifiers help compare configuration; variable/secret values never leave this function.
      for (const key of ['namespace_id','class_name','script_name']) if (binding[key] !== undefined) result[key]=binding[key];
      return result;
    }), deployments:(deployments.deployments || []).slice(0,1).map(item=>({id:item.id,versions:(item.versions||[]).map(v=>({id:v.version_id,percentage:v.percentage}))}))};
    if (target === 'admin-control') {
      try {
        const state = await get(`/accounts/${accountId}/workers/scripts/${name}/subdomain`);
        if (typeof state.enabled !== 'boolean') throw Error('Workers.dev state was not returned');
        worker.workersDev = {enabled:state.enabled};
        if (typeof state.previews_enabled === 'boolean') worker.workersDev.previewsEnabled = state.previews_enabled;
        else worker.workersDev.previewsInspection = 'Version preview state was not returned';
        if (state.enabled && accountSubdomain) {
          worker.workersDev.hostname = `${name}.${accountSubdomain}.workers.dev`;
          hosts.push(worker.workersDev.hostname);
        }
      } catch (error) { worker.workersDevInspection = error.message; }
    }
    workers.push(worker);
  }
  const matchesHost = pattern => {
    if (typeof pattern !== 'string') return false;
    const routeHost = pattern.replace(/^https?:\/\//i,'').split('/')[0];
    const escaped = routeHost.replace(/[.+?^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*');
    return hosts.some(host=>new RegExp('^'+escaped+'$','i').test(host));
  };
  let access;
  if (target === 'admin-control') {
    try {
      const applications = await listAll(`/accounts/${accountId}/access/apps`);
      const selected = (applications || []).filter(app=>[app.domain,...(app.self_hosted_domains || [])].some(matchesHost));
      const inspected = [];
      for (const app of selected) {
        const record = {id:app.id,domains:[app.domain,...(app.self_hosted_domains || [])].filter(matchesHost)};
        try {
          const policies = await listAll(`/accounts/${accountId}/access/apps/${encodeURIComponent(app.id)}/policies`);
          record.policyCount = policies.length;
          record.policyInspection = 'available';
        } catch (error) { record.policyInspection = error.message; }
        inspected.push(record);
      }
      access = {inspection:'available',applications:inspected};
    } catch (error) { access = {inspection:error.message}; }
  }
  let routes = [], routeInspection = 'available';
  try {
    const zones = await get('/zones?name=hephzibahbehulah.com');
    const zone = zones.find(item=>item.account?.id === accountId);
    if (!zone) throw Error('The existing account zone was not visible');
    const records = await get(`/zones/${zone.id}/workers/routes`);
    routes = records.filter(record=>names.includes(record.script) || matchesHost(record.pattern))
      .map(record=>({...(record.id ? {id:record.id} : {}),pattern:record.pattern,worker:record.script}));
  } catch (error) { routeInspection = error.message; }
  return {readOnly:true,inspectionTarget:target,...(access ? {access,workersDevInspection} : {}),workers,customDomains:(domains||[]).filter(item=>hosts.includes(item.hostname)||names.includes(item.service))
    .map(item=>({...(item.id ? {id:item.id} : {}),hostname:item.hostname,worker:item.service,environment:item.environment})),routes,routeInspection};
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await inspectWorkerBindings({accountId:process.env.CLOUDFLARE_ACCOUNT_ID,token:process.env.CLOUDFLARE_API_TOKEN,target:process.argv[2] || 'public-products'});
  console.log(JSON.stringify(result,null,2));
}
