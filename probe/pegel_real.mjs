import {pegelHolen} from '../ladeliste-worker/src/worker.js';
const r=await pegelHolen({WDR_USER:process.env.WDR_USER,WDR_PASS:process.env.WDR_PASS});
console.log(JSON.stringify(r));
process.exit(r.verfuegbar?0:1);
