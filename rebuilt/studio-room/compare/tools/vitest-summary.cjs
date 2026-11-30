const r=require(process.argv[2]);
const strip=(s)=>s.replace(/\x1b\[[0-9;]*m/g,"");
console.log("suites",r.numTotalTestSuites,"tests total",r.numTotalTests,"passed",r.numPassedTests,"failed",r.numFailedTests,"pending",r.numPendingTests,"todo",r.numTodoTests);
const max=Number(process.argv[3]||900);
for (const f of r.testResults) {
  const name=f.name.replace(/^.*\/(work|studio-room|pristine|fresh[^/]*)\//,"");
  const bad=f.assertionResults.filter(a=>a.status==="failed");
  const skipped=f.assertionResults.filter(a=>a.status==="pending"||a.status==="skipped"||a.status==="todo");
  if (f.status!=="passed"||bad.length) {
    console.log("\nFILE",name,f.status,strip(f.message||"").slice(0,600));
    for (const a of bad) console.log("  ✗",a.fullName,"\n      ",strip((a.failureMessages||[]).join(" ")).split("\n    at ")[0].slice(0,max));
  }
  if (skipped.length) console.log("\nSKIPPED in",name,":",skipped.length, skipped.slice(0,3).map(a=>a.fullName).join(" | "));
}
