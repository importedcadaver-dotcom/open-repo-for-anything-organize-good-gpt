// Node 18+. Public repositories only; no token, no writes.
const owner=process.argv[2];
if(!owner||!/^[a-zA-Z0-9-]+$/.test(owner))throw Error('Provide GitHub owner');
const rows=[];
for(let page=1;;page++){
 const r=await fetch('https://api.github.com/users/'+owner+'/repos?per_page=100&page='+page);
 if(!r.ok)throw Error('GitHub HTTP '+r.status);
 const batch=await r.json();
 for(const x of batch)rows.push({name:x.name,default_branch:x.default_branch,archived:x.archived,fork:x.fork});
 if(batch.length<100)break;
}
console.log(JSON.stringify(rows,null,2));
