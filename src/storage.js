// D1 is the authoritative persistence layer. One named DO serializes operations.
// Split data into logical records, then Unicode-safe bounded chunks. Only changed
// chunks are written in an atomic batch; unchanged records are not rewritten.
const TABLE='salmon_state_v1';
export const SCHEMA_SQL=`CREATE TABLE IF NOT EXISTS ${TABLE} (
  record TEXT NOT NULL,
  part INTEGER NOT NULL CHECK (part >= 0),
  value TEXT NOT NULL,
  PRIMARY KEY (record, part)
) WITHOUT ROWID`;
const PHOTO_TABLE='salmon_chat_photos_v1';
export const PHOTO_SCHEMA_SQL=`CREATE TABLE IF NOT EXISTS ${PHOTO_TABLE} (id TEXT PRIMARY KEY, data TEXT NOT NULL) WITHOUT ROWID`;
function photoReferences(d){
 const ids=new Set(),collect=r=>{for(const m of r.messages||[])if(m.photo?.id)ids.add(m.photo.id)};
 for(const r of d.rooms||[])if(!r.purged)collect(r);
 for(const list of Object.values(d.saves||{}))for(const r of list)collect(r);
 for(const q of d.chatReports||[])collect(q);
 return ids
}
const ROOT='[]', CHUNK=40000, PAGE=64;
const key=path=>JSON.stringify(path);
function chunks(json){
  let out=[];
  for(let i=0;i<json.length;){let end=Math.min(json.length,i+CHUNK);if(end<json.length&&/[\uD800-\uDBFF]/.test(json[end-1]))end--;out.push(json.slice(i,end));i=end}
  return out
}
const record=(out,path,value)=>out.set(key(path),chunks(JSON.stringify(value)));
function partition(out,descriptors,path,value){
  // ID-bearing arrays preserve their exact order through a compact ID manifest.
  if(Array.isArray(value)&&value.every(x=>x&&typeof x.id==='string')&&new Set(value.map(x=>x.id)).size===value.length){
    descriptors.push({path,type:'array'});record(out,[...path,'order'],value.map(x=>x.id));
    for(const v of value)record(out,[...path,'item',v.id],v);
  }else if(value&&typeof value==='object'&&!Array.isArray(value)){
    descriptors.push({path,type:'map'});record(out,[...path,'order'],Object.keys(value));
    for(const [k,v] of Object.entries(value))record(out,[...path,'item',k],v);
  }else{
    descriptors.push({path,type:'value'});record(out,[...path,'value'],value);
  }
}
export function encodeState(data){
  const out=new Map(),descriptors=[];
  for(const [k,v] of Object.entries(data)){
    if(k==='pvp'&&v&&typeof v==='object'&&!Array.isArray(v)){
      for(const [pk,pv] of Object.entries(v))partition(out,descriptors,[k,pk],pv)
    }else partition(out,descriptors,[k],v);
  }
  out.set(ROOT,chunks(JSON.stringify({format:1,descriptors})));return out
}
export function decodeState(rows){
  const read=path=>{const parts=rows.get(key(path));if(!parts?.length||parts.some(p=>typeof p!=='string'))throw new Error('Incomplete D1 state record');return JSON.parse(parts.join(''))};
  const root=read([]);if(root.format!==1||!Array.isArray(root.descriptors))throw new Error('Unexpected D1 state format');
  const result={};
  for(const {path,type} of root.descriptors){
    if(!Array.isArray(path)||path.length<1||path.length>2||path.length===2&&path[0]!=='pvp')throw new Error('Invalid D1 state path');
    let value;
    if(type==='value')value=read([...path,'value']);
    else if(type==='array'||type==='map'){
      const ids=read([...path,'order']);if(!Array.isArray(ids)||ids.some(x=>typeof x!=='string')||new Set(ids).size!==ids.length)throw new Error('Invalid D1 record index');
      value=type==='array'?ids.map(id=>{let v=read([...path,'item',id]);if(v?.id!==id)throw new Error('Invalid array item');return v}):Object.fromEntries(ids.map(id=>[id,read([...path,'item',id])]));
    }else throw new Error('Unexpected D1 record type');
    if(path.length===1)Object.defineProperty(result,path[0],{value,writable:true,enumerable:true,configurable:true});
    else {result.pvp??={};Object.defineProperty(result.pvp,path[1],{value,writable:true,enumerable:true,configurable:true})}
  }
  if(!Array.isArray(result.users)||!Array.isArray(result.rooms)||!Number.isSafeInteger(result.revision))throw new Error('Missing required D1 state fields');
  return result
}
export function equivalentState(a,b){
  const aa=encodeState(a),bb=encodeState(b);
  if(aa.size!==bb.size)return false;
  for(const [k,parts] of aa){const other=bb.get(k);if(!other||other.length!==parts.length||parts.some((v,i)=>v!==other[i]))return false}
  return true
}
export class D1Store{
  constructor(db){if(!db)throw new Error('D1 DB binding is missing');this.db=db;this.previous=null;this.previousPhotos=new Set()}
  async load(){
    await this.db.prepare(SCHEMA_SQL).run();
    await this.db.prepare(PHOTO_SCHEMA_SQL).run();
    const rows=new Map();let after='',part=-1;
    while(true){
      const {results}=await this.db.prepare(`SELECT record,part,value FROM ${TABLE} WHERE (record,part)>(?,?) ORDER BY record,part LIMIT ?`).bind(after,part,PAGE).all();
      for(const row of results){
        let arr=rows.get(row.record);if(!arr)rows.set(row.record,arr=[]);
        if(row.part!==arr.length||typeof row.value!=='string')throw new Error('Incorrect D1 chunk sequence');
        arr.push(row.value);after=row.record;part=row.part
      }
      if(results.length<PAGE)break
    }
    const decoded=rows.size?decodeState(rows):null;
    this.previous=rows;this.previousPhotos=photoReferences(decoded||{});return decoded
  }
  async getPhoto(id){const {results}=await this.db.prepare(`SELECT data FROM ${PHOTO_TABLE} WHERE id=?`).bind(id).all();return results[0]?.data||null}
  async save(data,photoWrite=null){
    if(!this.previous)throw new Error('D1 store has not loaded');
    const next=encodeState(data),steps=[];
    const upsert=`INSERT INTO ${TABLE}(record,part,value) VALUES (?,?,?) ON CONFLICT(record,part) DO UPDATE SET value=excluded.value`;
    const remove=`DELETE FROM ${TABLE} WHERE record=? AND part>=?`;
    for(const [k,parts] of next){
      const old=this.previous.get(k)||[];
      for(let i=0;i<parts.length;i++)if(parts[i]!==old[i])steps.push(this.db.prepare(upsert).bind(k,i,parts[i]));
      if(old.length>parts.length)steps.push(this.db.prepare(remove).bind(k,parts.length))
    }
    for(const k of this.previous.keys())if(!next.has(k))steps.push(this.db.prepare(remove).bind(k,0));
    const photos=photoReferences(data);
    // The binary payload and the message reference commit together. Only IDs
    // are part of the snapshot; images are never read or copied during polls.
    if(photoWrite){
      if(!photos.has(photoWrite.id)||this.previousPhotos.has(photoWrite.id))throw new Error('Invalid chat photo reference');
      steps.push(this.db.prepare(`INSERT INTO ${PHOTO_TABLE}(id,data) VALUES (?,?)`).bind(photoWrite.id,photoWrite.data));
    }
    // Batch removal in bounded groups to stay within D1 binding limits.
    const removed=[...this.previousPhotos].filter(id=>!photos.has(id));
    for(let i=0;i<removed.length;i+=80){const group=removed.slice(i,i+80);steps.push(this.db.prepare(`DELETE FROM ${PHOTO_TABLE} WHERE id IN (${group.map(()=>'?').join(',')})`).bind(...group))}
    if(steps.length)await this.db.batch(steps);
    this.previous=next;this.previousPhotos=photos;
    return steps.length
  }
}
// The marker is written only after D1 is successfully committed. If an existing
// D1 and legacy DO disagree, refuse to overwrite either dataset.
export async function initializeD1(store,{migrated,readLegacy,markMigrated,fresh,normalize}){
  const saved=await store.load();
  if(migrated){if(!saved)throw new Error('Previously migrated D1 is empty; refusing to reset data');return normalize(saved)}
  const legacy=await readLegacy();
  if(saved&&legacy&&!equivalentState(normalize(saved),normalize(legacy)))throw new Error('D1 and legacy DO state conflict; manual recovery required');
  const data=normalize(saved||legacy||fresh());
  if(!saved)await store.save(data);
  await markMigrated();
  return data
}
