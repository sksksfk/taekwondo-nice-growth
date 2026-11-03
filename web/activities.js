/* NICE optional educational activities. Schema 2 remains unchanged. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NiceActivities=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const CATEGORIES=Object.freeze({service:'봉사·나눔',hanja:'한자 마음 실천',event:'함께하는 행사',eventservice:'행사 속 봉사',home:'가정 실천'});
const seeds=[
['tidy','함께 쓰는 책 정리','service','service','어른과 책 두 권을 제자리에 놓아요.','자신이 정한 책을 안전하게 정리하고 느낌을 말이나 몸짓으로 나눠요.'],
['share','나눌 수 있는 것 찾기','service','care','내 물건 중 함께 쓸 수 있는 것을 어른과 살펴봐요.','물건을 주지 않아도 나눔 방법 하나를 이야기해요.'],
['help','도움 먼저 물어보기','service','social','도움이 필요한지 먼저 묻고 괜찮다고 할 때 도와요.','상대의 선택을 존중하며 작은 도움을 시도해요.'],
['space','안전한 공동 공간 돌보기','service','responsibility','실내의 깨끗한 종이 조각을 어른과 정리해요.','위험한 물건은 만지지 않고 어른에게 알려요.'],
['ren','仁: 따뜻한 마음','hanja','care','仁은 사람을 아끼는 마음이에요. 친구의 마음을 물어봐요.','뜻을 자기 말이나 그림으로 표현하고 작은 배려를 실천해요. 암기 속도를 겨루지 않아요.'],
['li','禮: 서로 존중하기','hanja','respect','禮는 상대를 존중하는 마음이에요. 편한 말이나 몸짓으로 인사해요.','뜻을 이야기하고 상대가 편한 인사를 한 번 시도해요. 쓰기 시험은 하지 않아요.'],
['xiao','孝: 가족 마음 살피기','hanja','care','孝는 나를 돌보는 가족과 서로 마음을 살피는 것이에요.','가족이나 믿을 수 있는 어른에게 고마움을 전해요. 복종이나 선물을 요구하지 않아요.'],
['xin','信: 믿음을 지키기','hanja','honesty','信은 사실대로 말하고 작은 약속을 지키려는 마음이에요.','작은 약속 하나를 실천하거나 어려웠던 일을 솔직히 이야기해요. 암기 경주는 하지 않아요.'],
['greeting','행사에서 인사 나누기','event','social','도장 안 작은 모임에서 편한 방식으로 인사해요.','참가 순위 없이 한 번 인사하거나 조용히 손을 흔들어요.'],
['turn','협동 놀이 차례 기다리기','event','regulation','도장 안 무료 협동 놀이에서 차례를 함께 정해요.','차례를 기다리거나 쉬고 싶다는 뜻을 알려요.'],
['challenge','내 속도로 참여하기','event','challenge','작은 실내 행사에서 해볼 역할을 스스로 골라요.','한 번 시도하거나 도움을 요청해요. 잘한 순서로 겨루지 않아요.'],
['event-tidy','행사 뒤 가벼운 정리','eventservice','service','행사 뒤 어른과 가벼운 종이 안내물을 모아요.','자기에게 맞는 작은 역할을 하고 마무리를 알려요.'],
['event-welcome','행사 안내 함께하기','eventservice','social','도장 안에서 지도자 옆에 서서 익숙한 공간을 안내해요.','말이나 그림으로 한 번 안내해요. 낯선 사람을 혼자 만나지 않아요.'],
['event-care','행사 물건 함께 쓰기','eventservice','care','무료 실내 행사에서 함께 쓰는 놀이 물건을 챙겨요.','친구에게 사용 의사를 묻고 정해진 자리에 돌려놓아요.'],
['home-bag','내 가방 챙기기','home','responsibility','가족과 내일 필요한 가벼운 물건을 확인해요.','물건 두 가지를 고르거나 그림 체크표로 확인해요.'],
['home-calm','마음 쉬는 시간','home','regulation','마음이 급할 때 어른과 쉬는 방법을 골라요.','숨 고르기, 물 마시기, 도움 요청 중 하나를 시도해요.'],
['home-thanks','고마움 전하기','home','respect','고마웠던 일을 가족이나 믿을 수 있는 어른과 나눠요.','말, 그림, 몸짓 중 편한 방식으로 마음을 전해요.'],
['home-honesty','실수를 안심하고 말하기','home','honesty','작은 실수가 있어도 혼나지 않는 분위기에서 이야기해요.','사실을 말하거나 함께 고칠 방법 하나를 골라요.']
];
const TEMPLATES=Object.freeze(seeds.map(([id,title,category,domainId,description,criteria])=>Object.freeze({id,title,category,domainId,description,criteria,safety:'보호자·지도자와 함께해요. 무거운 물건, 날카로운 도구, 도로·물가·낯선 사람 접촉은 피하고 원하면 멈춰요.',alternative:'비용·구매·기부 없이 집이나 도장에서 그림, 역할놀이, 말·몸짓으로 같은 마음을 실천해도 좋아요.',points:5})));
let core=null;const installed=new WeakSet();
const fail=m=>{throw Error(m);};
const object=v=>{if(!v||typeof v!=='object'||Array.isArray(v))fail('객체 형식을 확인해 주세요.');return v;};
const text=(v,max,required=false)=>{if(typeof v!=='string'||v.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v)||(required&&!v.trim()))fail('활동 문자열 형식을 확인해 주세요.');return v;};
const id=v=>{text(v,100,true);if(!/^[a-zA-Z0-9_-]+$/.test(v))fail('활동 ID를 확인해 주세요.');return v;};
const integer=v=>{if(!Number.isInteger(v)||v<1||v>100)fail('교육 포인트는 1~100 정수예요.');return v;};
function need(){if(!core)fail('먼저 NiceActivities.install(NiceCore)을 실행해 주세요.');return core;}
function day(C,v){if(!C.validDate(v))fail('활동 날짜를 확인해 주세요.');return v;}
function iso(C,v){text(v,40,true);if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(v)||!C.validDate(v.slice(0,10))||!Number.isFinite(Date.parse(v))||Date.parse(v)<0||Date.parse(v)>Date.now()+300000||new Date(v).toISOString().slice(0,19)!==v.slice(0,19))fail('활동 기록 시각을 확인해 주세요.');return v;}
function stamp(C,today){return today===C.date()?new Date().toISOString():new Date(today+'T12:00:00').toISOString();}
function unique(list){if(new Set(list.map(x=>x.id)).size!==list.length)fail('중복 활동 ID가 있어요.');}
function extras(C,input,base,today=C.date()){
 day(C,today);const aa=input.activities===undefined?[]:input.activities,cc=input.completions===undefined?[]:input.completions;
 if(!Array.isArray(aa)||aa.length>500||!Array.isArray(cc)||cc.length>10000)fail('활동·신청 한도를 확인해 주세요.');
 const activities=aa.map(a=>{object(a);const start=day(C,a.start),end=day(C,a.end);if(start>end||typeof a.active!=='boolean'||!['once','weekly'].includes(a.repeat)||!Object.hasOwn(CATEGORIES,a.category)||!C.DOMAINS.some(d=>d.id===a.domainId))fail('활동 분류·영역·기간을 확인해 주세요.');return{id:id(a.id),title:text(a.title,100,true),category:a.category,domainId:a.domainId,description:text(a.description,700),criteria:text(a.criteria,500),safety:text(a.safety,300),alternative:text(a.alternative,300),points:integer(a.points),start,end,active:a.active,repeat:a.repeat};});
 unique(activities);const amap=new Map(activities.map(a=>[a.id,a])),smap=new Map(base.students.map(s=>[s.id,s])),seen=new Set();
 const completions=cc.map(c=>{object(c);const a=amap.get(c.activityId),s=smap.get(c.studentId),date=day(C,c.date);if(!a||!s||date<s.joined||date<a.start||date>a.end||date>today||!['pending','approved','declined','voided'].includes(c.status)||!['parent','coach'].includes(c.submittedRole))fail('신청 연결·참여 날짜·상태를 확인해 주세요.');
 const r={id:id(c.id),studentId:id(c.studentId),activityId:id(c.activityId),date,status:c.status,note:text(c.note,500),submittedBy:text(c.submittedBy,30,true).trim(),submittedRole:c.submittedRole,submittedAt:iso(C,c.submittedAt),reviewedBy:text(c.reviewedBy,30),reviewedAt:text(c.reviewedAt,40),feedback:text(c.feedback,500),reward:integer(c.reward),awardDate:text(c.awardDate,10),voidBy:text(c.voidBy,30),voidAt:text(c.voidAt,40),voidReason:text(c.voidReason,300)};
 if(r.reward!==a.points||C.date(new Date(r.submittedAt))<date||C.date(new Date(r.submittedAt))>today)fail('고정 포인트·신청 시각을 확인해 주세요.');
 if(r.status==='pending'){if(r.reviewedBy||r.reviewedAt||r.feedback||r.awardDate)fail('대기 중인 신청에 검토 정보가 있어요.');}
 else {text(r.reviewedBy,30,true);iso(C,r.reviewedAt);if(Date.parse(r.reviewedAt)<Date.parse(r.submittedAt)||C.date(new Date(r.reviewedAt))>today)fail('검토 시각을 확인해 주세요.');r.reviewedBy=r.reviewedBy.trim();
 if(r.status==='declined'){if(r.awardDate)fail('미승인 기록에는 지급일이 없어요.');}
 else {text(r.feedback,500,true);day(C,r.awardDate);if(r.awardDate<date||r.awardDate>today||r.awardDate!==C.date(new Date(r.reviewedAt)))fail('승인일·행동 칭찬을 확인해 주세요.');}}
 if(r.status==='voided'){text(r.voidBy,30,true);text(r.voidReason,300,true);iso(C,r.voidAt);if(Date.parse(r.voidAt)<Date.parse(r.reviewedAt)||C.date(new Date(r.voidAt))>today)fail('취소 시각을 확인해 주세요.');r.voidBy=r.voidBy.trim();r.voidReason=r.voidReason.trim();}
 else if(r.voidBy||r.voidAt||r.voidReason)fail('취소되지 않은 기록에 취소 정보가 있어요.');
 if(['pending','approved'].includes(r.status)){const key=JSON.stringify([r.studentId,r.activityId,a.repeat==='weekly'?Math.floor(C.days(a.start,date)/7):'once']);if(seen.has(key))fail('같은 활동 기간에 이미 신청했어요.');seen.add(key);}return r;});
 unique(completions);return{...base,activities,completions};
}
function install(C){object(C);if(installed.has(C)){core=C;return C;}for(const k of ['validate','empty','demo','award','voidPoint','pointsSummary','date','latest','score'])if(typeof C[k]!=='function')fail('NICE Core가 필요해요.');
 const original={validate:C.validate,empty:C.empty,demo:C.demo,award:C.award,voidPoint:C.voidPoint,pointsSummary:C.pointsSummary};
 C.validate=function(input){const base=original.validate(input);return extras(C,input,base);};
 C.empty=function(...args){return C.validate(original.empty.apply(C,args));};
 for(const k of ['award','voidPoint'])C[k]=function(state,...args){const clean=C.validate(state),base=original[k].call(C,clean,...args);return C.validate({...base,activities:clean.activities,completions:clean.completions});};
 C.pointsSummary=function(state,studentId,start='',end=C.date()){const base=original.pointsSummary.call(C,state,studentId,start,end),edu=summaryFor(C,state,studentId,start,end);return{...base,education:edu.education,educationCount:edu.count,educationByDomain:edu.byDomain,educationByCategory:edu.byCategory,total:base.total+edu.education};};
 C.demo=function(today=C.date()){const base=original.demo.call(C,today),state={...base,activities:TEMPLATES.slice(0,2).concat(TEMPLATES.slice(4,5),TEMPLATES.slice(8,9)).map((t,i)=>({...t,id:'demo-activity-'+i,start:C.addDays(today,-20),end:C.addDays(today,30),active:true,repeat:'once'})),completions:[]};
 for(const [i,a]of state.activities.slice(0,3).entries()){const date=C.addDays(today,-3+i),at=stamp(C,today);state.completions.push({id:'demo-completion-'+i,studentId:'demo-child',activityId:a.id,date,status:'approved',note:'가상 교육 실천 예시',submittedBy:'가상 보호자',submittedRole:'parent',submittedAt:at,reviewedBy:'가상 지도자',reviewedAt:at,feedback:'친구의 마음을 살피고 작은 도움을 직접 시도했구나. 고마워!',reward:a.points,awardDate:today,voidBy:'',voidAt:'',voidReason:''});}return C.validate(state);};
 installed.add(C);core=C;return C;
}
function claim(state,input,today=need().date()){
 const C=need();day(C,today);if(today>C.date())fail('미래에는 신청할 수 없어요.');const next=C.validate(state);object(input);const a=next.activities.find(a=>a.id===input.activityId);if(!a||!a.active)fail('진행 중인 활동이 필요해요.');day(C,input.date);if(input.date>today)fail('미래 참여는 신청할 수 없어요.');
 next.completions.push({id:C.uid('completion'),studentId:input.studentId,activityId:input.activityId,date:input.date,status:'pending',note:input.note===undefined?'':input.note,submittedBy:input.submittedBy,submittedRole:input.submittedRole,submittedAt:stamp(C,today),reviewedBy:'',reviewedAt:'',feedback:'',reward:a.points,awardDate:'',voidBy:'',voidAt:'',voidReason:''});return extras(C,next,C.validate(next),today);
}
function review(state,completionId,input,today=need().date()){
 const C=need();day(C,today);if(today>C.date())fail('미래에는 검토할 수 없어요.');object(input);const by=text(input.by,30,true).trim(),feedback=text(input.feedback===undefined?'':input.feedback,500),reason=text(input.reason===undefined?'':input.reason,300),next=C.validate(state),r=next.completions.find(r=>r.id===completionId);
 if(!r||!['approve','decline','void'].includes(input.decision)||r.date>today)fail('검토할 신청을 확인해 주세요.');const at=stamp(C,today);
 if(input.decision==='void'){if(r.status!=='approved')fail('승인 기록만 취소할 수 있어요.');text(reason,300,true);Object.assign(r,{status:'voided',voidBy:by,voidAt:at,voidReason:reason.trim()});}
 else {if(r.status!=='pending')fail('대기 중인 신청만 검토할 수 있어요.');if(input.decision==='approve')text(feedback,500,true);Object.assign(r,{status:input.decision==='approve'?'approved':'declined',reviewedBy:by,reviewedAt:at,feedback,awardDate:input.decision==='approve'?today:''});}
 return extras(C,next,C.validate(next),today);
}
function summaryFor(C,state,studentId,start='',end=C.date()){
 if((start&&!C.validDate(start))||!C.validDate(end)||(start&&start>end))fail('교육 포인트 조회 기간을 확인해 주세요.');const clean=C.validate(state),amap=new Map(clean.activities.map(a=>[a.id,a])),byDomain=Object.fromEntries(C.DOMAINS.map(d=>[d.id,0])),byCategory=Object.fromEntries(Object.keys(CATEGORIES).map(k=>[k,0]));const approved=clean.completions.filter(r=>r.studentId===studentId&&(r.status==='approved'||(r.status==='voided'&&C.date(new Date(r.voidAt))>end))&&(!start||r.awardDate>=start)&&r.awardDate<=end).map(r=>r.status==='voided'?{...r,status:'approved',voidBy:'',voidAt:'',voidReason:''}:r);let education=0;for(const r of approved){const a=amap.get(r.activityId);education+=r.reward;byDomain[a.domainId]+=r.reward;byCategory[a.category]+=r.reward;}return{education,count:approved.length,byDomain,byCategory,approved};
}
function summary(state,studentId,start='',end=need().date()){return summaryFor(need(),state,studentId,start,end);}
function snapshot(state,studentId,end=need().date()){
 const C=need();day(C,end);if(end>C.date())fail('미래 날짜의 가족 자료는 만들 수 없어요.');const clean=C.validate(state),student=clean.students.find(s=>s.id===studentId);if(!student)fail('가족 자료의 아동을 확인해 주세요.');
 const historical={...clean,points:clean.points.map(p=>p.voidedAt&&C.date(new Date(p.voidedAt))>end?{...p,voidedAt:'',voidBy:'',voidReason:''}:p)};
 const sum=C.pointsSummary(historical,studentId,'',end),education=summaryFor(C,clean,studentId,'',end),amap=new Map(clean.activities.map(a=>[a.id,a]));
 const profiles=['parent','coach'].flatMap(role=>{const a=C.latest(clean,studentId,role,'',end);if(!a)return[];const cfg=clean.configs.find(c=>c.id===a.configId),sc=C.score(a.answers,cfg);return[{role,date:a.date,domains:sc.domains.map(d=>({id:d.id,name:d.name,value:d.value})),total:sc.total}];});
 const achievements=education.approved.map(r=>{const a=amap.get(r.activityId);return{id:r.id,date:r.awardDate,title:a.title,category:a.category,points:r.reward,feedback:r.feedback,domainId:a.domainId};});
 for(const p of clean.points)if(p.studentId===studentId&&(!p.voidedAt||C.date(new Date(p.voidedAt))>end)&&p.kind!=='campaign'&&p.date<=end)achievements.push({id:p.id,date:p.date,title:p.kind==='praise'?'작은 실천 칭찬':'다시 해보는 용기',category:p.kind,points:p.points,feedback:p.reason,domainId:p.domainId});achievements.sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
 const cats=new Set(education.approved.map(r=>amap.get(r.activityId).category)),badges=[];
 if(cats.has('service')||cats.has('eventservice'))badges.push({id:'sharing',title:'나눔의 첫걸음',description:'안전한 작은 나눔을 실천했어요.'});
 if(cats.has('hanja'))badges.push({id:'meaning',title:'마음을 행동으로',description:'한자의 마음을 이해하고 생활에서 실천했어요.'});
 if(cats.has('event'))badges.push({id:'together',title:'함께한 한 걸음',description:'내 속도로 함께하는 행사에 참여했어요.'});
 if(education.count>=3)badges.push({id:'three-steps',title:'작은 실천 세 걸음',description:'승인된 교육 실천을 세 번 이상 이어갔어요. 순위가 아니에요.'});
 const result={format:'nice-family-snapshot-v1',exportId:C.uid('family'),createdAt:new Date().toISOString(),asOf:end,demo:clean.demo,student:{id:student.id,name:student.name,grade:student.grade},points:{character:sum.character,event:sum.event,education:sum.education,total:sum.total},profiles,achievements,badges,requests:clean.completions.filter(r=>r.studentId===studentId&&r.date<=end&&C.date(new Date(r.submittedAt))<=end).map(r=>({id:r.id,activityId:r.activityId,title:amap.get(r.activityId).title,date:r.date,status:r.reviewedAt&&C.date(new Date(r.reviewedAt))>end?'pending':r.status==='voided'&&C.date(new Date(r.voidAt))>end?'approved':r.status,feedback:r.reviewedAt&&C.date(new Date(r.reviewedAt))>end?'':r.feedback,reward:r.reward})).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id)),activities:clean.activities.filter(a=>a.active&&a.end>=end).sort((a,b)=>a.start.localeCompare(b.start)||a.id.localeCompare(b.id)).map(a=>({...a})),notice:'이 자료는 한 아동의 내보낸 시점 기록입니다. 서버에 연결되지 않고 자동 갱신되지 않아요. 교육·칭찬·행사 포인트는 관찰 점수(0~100)나 순위가 아니며, 친구 초대 포인트는 성장 이야기에서 제외해요.'};
 // Free-text fields can accidentally mention classmates; redact known other-child identifiers.
 const other=clean.students.filter(s=>s.id!==studentId).flatMap(s=>[s.name,s.id]).filter(v=>v&&v!==student.name&&v!==student.id);
 const scrub=v=>other.reduce((out,name)=>out.split(name).join('[다른 아동]'),v);
 for(const a of result.activities)for(const k of ['title','description','criteria','safety','alternative'])a[k]=scrub(a[k]);for(const a of result.achievements.concat(result.requests))for(const k of ['title','feedback'])a[k]=scrub(a[k]);
 const counts={achievements:result.achievements.length,requests:result.requests.length,activities:result.activities.length},baseNotice=result.notice;
 result.achievements=result.achievements.slice(-300);result.requests=result.requests.slice(-300);result.activities=result.activities.slice(-60);
 const updateNotice=()=>{const truncated=Object.keys(counts).some(k=>result[k].length<counts[k]);result.notice=baseNotice+(truncated?' 표시 기록: 성장 이야기 '+result.achievements.length+'/'+counts.achievements+'건, 신청 '+result.requests.length+'/'+counts.requests+'건, 활동 '+result.activities.length+'/'+counts.activities+'건. 최근 기록만 표시하며 포인트 합계와 배지는 전체 기록을 기준으로 해요.':'');};
 updateNotice();const encoder=new TextEncoder();
 while(encoder.encode(JSON.stringify(result)).byteLength>900*1024){const candidates=Object.keys(counts).filter(k=>result[k].length).sort((a,b)=>(result[a][0].date||result[a][0].start).localeCompare(result[b][0].date||result[b][0].start));if(!candidates.length)fail('가족 자료 크기를 확인해 주세요.');result[candidates[0]].shift();updateNotice();}
 return result;
}
return{TEMPLATES,CATEGORIES,install,claim,review,summary,snapshot};
});
