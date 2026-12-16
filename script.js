// Warning-sign rules: [name, pattern, points, why]
const RULES=[
["Urgency",/urgent|immediately|within \d+|today|last chance|expire|blocked|suspend/i,2,"Pressure makes people act before checking."],
["OTP / password request",/\b(otp|password|pin|cvv)\b/i,3,"Genuine banks never ask for these."],
["Payment demand",/\b(pay|transfer|send money|fee|fine|deposit)\b|₹|\brs\.?\s?\d/i,2,"Money requests are a common fraud goal."],
["Legal threat",/arrest|legal action|court|warrant|fir\b|case against/i,3,"Fear is used in digital arrest scams."],
["Authority claim",/police|cbi|customs|trai|rbi|income tax|government/i,2,"Verify the caller through official channels."],
["Prize or reward",/lottery|prize|winner|reward|cashback|free gift/i,2,"Unexpected rewards are bait."]];

function checkUrl(link){
  const u=new URL(link.includes("://")?link:"http://"+link), host=u.hostname;
  return [
  [u.protocol!=="https:","No HTTPS",1,"The connection is not encrypted."],
  [/^[\d.]+$/.test(host),"IP address as domain",4,"Real services use domain names."],
  [/\.(xyz|top|click|zip|tk|ru)$/.test(host),"Unusual domain ending",3,"Often used by throwaway sites."],
  [u.username!=="","@ symbol in link",3,"It can hide the real destination."],
  [host.split("-").length>2||host.split(".").length>4,"Complex domain",2,"Look-alike domains add extra words."],
  [["bit.ly","tinyurl.com","t.co"].includes(host),"Shortened link",2,"The destination is hidden."]
  ].filter(r=>r[0]).map(r=>({name:r[1],points:r[2],why:r[3]}));
}

function analyse(text,url){
  if(!text&&!url) return {error:"Please enter a message or a link."};
  if(text.length>5000||url.length>500) return {error:"Input is too long."};
  let found=RULES.filter(r=>r[1].test(text)).map(r=>({name:r[0],points:r[2],why:r[3]}));
  try{ for(const l of url?[url]:text.match(/https?:\/\/\S+/g)||[]) found=found.concat(checkUrl(l)); }
  catch{ return {error:"That link is not valid."}; }
  const score=found.reduce((s,i)=>s+i.points,0);
  return {score,level:score>=6?"High":score>=3?"Medium":"Low",indicators:found};
}

const S={"OTP request":["Urgent: share the OTP now or your account will be blocked."],"Legal threat":["Pay Rs 5000 today to avoid legal action and arrest."],"Suspicious link":["","http://192.168.10.5/secure-login"],"Ordinary message":["Class is moved to 10 am tomorrow."],"Many signs":["Police notice: pay the fine immediately or face arrest. Send your OTP.","http://verify-kyc-bank.xyz"]};
const M={"Phishing":["Check the sender and link before acting.","Open your bank's app yourself.","Banks never ask for OTP, PIN or password."],"Digital arrest scams":["No agency arrests people over a video call.","Disconnect and do not transfer money.","Report at cybercrime.gov.in or call 1930."],"Malicious apps":["Install only from official app stores.","Never install an APK sent over chat."],"Passwords":["Use a long, unique password.","Turn on two-factor authentication."],"Safe online transactions":["Never pay to receive money.","Check the receiver's name before paying."]};
const tab=i=>{c.hidden=i==1;l.hidden=i==0};
for(const k in S){const b=document.createElement('button');b.textContent=k;b.onclick=()=>{t.value=S[k][0];u.value=S[k][1]||'';run()};s.append(b)}
for(const k in M)l.innerHTML+=`<details><summary><b>${k}</b></summary><ul>${M[k].map(x=>'<li>'+x+'</li>').join('')}</ul></details>`;
function run(){const d=analyse(t.value.trim(),u.value.trim());
r.innerHTML=d.error?`<div class="card">${d.error}</div>`:`<div class="card"><h3 class="${d.level}">${d.level} risk (score ${d.score})</h3>${d.indicators.map(i=>`<p><b>${i.name}</b> (+${i.points}): ${i.why}</p>`).join('')||'<p>No configured warning signs found. This does not prove it is safe.</p>'}<p>Advice: verify independently, never share an OTP or password, report fraud at cybercrime.gov.in or call 1930.</p></div>`}
