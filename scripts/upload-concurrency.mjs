import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, rm, readdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
const root = await mkdtemp(join(tmpdir(), "atlas-concurrency-"));
const workers = [];
try {
  const worker = join(root, "worker.mjs");
  await writeFile(worker, `import { saveUploadedFile } from ${JSON.stringify(new URL("../src/lib/store.ts", import.meta.url).href)};
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const id = process.argv[2];
writeFileSync(join(process.env.CONTENT_DIR, "ready-"+id), "");
while (!existsSync(join(process.env.CONTENT_DIR, "start"))) await new Promise(r=>setTimeout(r,10));
for(let i=0;i<10;i++) saveUploadedFile("same.txt", Buffer.from(id+":"+i), "");
`);
  const results = Array.from({length:4}, (_,i) => new Promise((resolve,reject)=>{
    const child = spawn(process.execPath, [...process.execArgv, worker, String(i)], {env:{...process.env,CONTENT_DIR:root},stdio:"inherit"});
    workers.push(child);
    child.on("error",reject);
    child.on("exit",code=>code===0?resolve():reject(new Error("Worker exit "+code)));
  }));
  const done = Promise.all(results);
  done.catch(()=>{});
  for(let i=0;i<300;i++){
    if((await readdir(root)).filter(x=>x.startsWith("ready-")).length===4) break;
    await new Promise(r=>setTimeout(r,100));
  }
  assert.equal((await readdir(root)).filter(x=>x.startsWith("ready-")).length,4);
  await writeFile(join(root,"start"),"");
  await done;
  process.env.CONTENT_DIR=root;
  const {listUploads,uploadFilePath}=await import("../src/lib/store.ts");
  const records=listUploads();
  assert.equal(records.length,40);
  assert.equal(new Set(records.map(x=>x.name)).size,40);
  const actual=await Promise.all(records.map(x=>readFile(uploadFilePath(x.name),"utf8")));
  assert.deepEqual(actual.sort(),Array.from({length:4},(_,i)=>Array.from({length:10},(_,j)=>i+":"+j)).flat().sort());
  console.log("PASS: four independent processes, 40 uploads, all metadata and payloads retained");
} finally {
  for(const child of workers) if(child.exitCode===null) child.kill();
  await rm(root,{recursive:true,force:true});
}
