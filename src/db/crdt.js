export function makeClock(nodeId='local'){return{tick(previous){const now=Date.now();return{wall:Math.max(now,previous?.wall||0),counter:now>(previous?.wall||0)?0:(previous?.counter||0)+1,node:nodeId};}};}
export function compareClock(a,b){return(a?.wall||0)-(b?.wall||0)||(a?.counter||0)-(b?.counter||0)||String(a?.node||'').localeCompare(String(b?.node||''));}
export function mergeRegisters(local,remote){const out={...local};for(const [key,value]of Object.entries(remote||{}))if(!out[key]||compareClock(value.clock,out[key].clock)>0)out[key]=value;return out;}
