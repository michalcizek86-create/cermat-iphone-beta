// Seen prompts are local to the learner's browser, like the rest of Odraz.
// A unique key in a read-write transaction also arbitrates concurrent tabs.
let connection;
const memory=new Set();
export function tabOnly(){return !connection}
async function database(){
  if(!connection){
    connection=new Promise((resolve,reject)=>{
      const request=indexedDB.open('odraz-generator-history',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('seen');
      request.onerror=()=>reject(request.error);
      request.onblocked=()=>reject(new Error("Databáze je zablokovaná."));
      request.onsuccess=()=>{
        request.result.onversionchange=()=>{request.result.close();connection=null};
        resolve(request.result);
      };
    });
  }
  return connection;
}
export async function reserve(ids){
  const fresh=ids.filter(id=>!memory.has(id));
  try{
    const db=await database();
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction('seen','readwrite'), store=tx.objectStore('seen');
      const accepted=new Set();
      tx.oncomplete=()=>resolve(accepted);
      tx.onabort=()=>reject(tx.error);
      for(const id of fresh){
        const add=store.add(1,id);
        add.onsuccess=()=>accepted.add(id);
        add.onerror=e=>{
          if(add.error.name==='ConstraintError'){
            e.preventDefault();
            e.stopPropagation();
          }
        };
      }
    });
  }catch{
    connection=null;
    for(const id of fresh)memory.add(id);
    return new Set(fresh);
  }
}
