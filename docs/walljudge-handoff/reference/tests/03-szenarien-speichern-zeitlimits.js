const fs=require('fs');const h=fs.readFileSync(require('path').join(__dirname,'../prototype/Main.dc.html'),'utf8');
const js=h.split("data-dc-script")[1].split("'>")[1].split('</script>')[0];
const store={};global.window={localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v},removeItem:k=>{delete store[k]}}};
class DCLogic{constructor(){this.props={};this.state=null}setState(s){this.state=s}forceUpdate(){}}
const C=new Function('DCLogic',js+';return Component')(DCLogic);
const tpl=h.split('<x-dc>')[1].split('</x-dc>')[0];
const loopVars=new Set([...tpl.matchAll(/as="(\w+)"/g)].map(m=>m[1]));
const top=[...new Set([...tpl.matchAll(/\{\{\s*([\w]+)/g)].map(m=>m[1]))].filter(n=>!loopVars.has(n)&&!['true','false'].includes(n));
const panelOnly=/^(live|time|hold|small|big|plus|track|knob|setTop|isTop|topBtn|ll)/;
const scs=JSON.parse(h.match(/"options":(\[[^\]]*"teil"[^\]]*\])/)[1]);
let bad=0;
for(const sc of scs) for(const L of ['mobile','tablet-quer']){const c=new C();c.props={scenario:sc,layout:L};c.state=c.seed(sc);let v;try{v=c.renderVals()}catch(e){console.log('THROW',sc,L,e.message);bad++;continue}
 const miss=top.filter(n=>!(n in v)&&!panelOnly.test(n)); if(miss.length){bad++;console.log('MISS',sc,L,miss.join(','))}}
console.log('Szenarien:',scs.length,'Fehler:',bad);
// Persistenz
let c=new C();c.props={scenario:'leer'};let v=c.renderVals();
v.onTitle({target:{value:'West Cup'}});v=c.renderVals();v.roundSwitch[2].pick();
c.state.athletes=c.tieSet();c.upd({});
console.log('gespeichert:',!!store['wertung-v1'],JSON.parse(store['wertung-v1']).round,JSON.parse(store['wertung-v1']).athletes.length);
let c2=new C();c2.props={scenario:'leer'};let v2=c2.renderVals();console.log('neu geladen:',v2.compLabel,'|',v2.fullTitle);
v2.resetStart();v2=c2.renderVals();console.log('resetAsk',v2.resetAsk);v2.resetDo();v2=c2.renderVals();console.log('nach Reset: gespeichert',JSON.parse(store['wertung-v1']).athletes.length,'Athleten, round',c2.state.round);
// Beispielszenarien speichern nicht
const before=store['wertung-v1'];let c3=new C();c3.props={scenario:'eingabe'};c3.state=c3.seed('eingabe');c3.renderVals().roundSwitch[0].pick();console.log('Szenario speichert nicht:',store['wertung-v1']===before);
// Quali: kein Countback
c=new C();c.props={scenario:'gleichstand'};c.state=c.seed('gleichstand');let rkH=c.rank(c.state).map(e=>e.nm+':'+e.place).join(' ');c.state.round='quali';let rkQ=c.rank(c.state).map(e=>e.nm+':'+e.place+(e.unresolved?'=':'')).join(' ');console.log('Halbfinale',rkH,'| Quali',rkQ);
v=c.renderVals();console.log('Setup showPrev Quali:',v.setupRows?v.setupRows[0].showPrev:'?');
// Teilwertung + DNS-Hinweis
c=new C();c.props={scenario:'tablet-teil',layout:'tablet-quer'};c.state=c.seed('tablet-teil');v=c.renderVals();
console.log('partial',v.partial,'|',v.partialText);console.log(v.closeChecks.map(x=>x.icon+' '+x.text+(x.hasAct?' ['+x.actLabel+']':'')).join('\n'));console.log('missing:',v.signMissing);
v.closeChecks.find(x=>x.hasAct).act();v=c.renderVals();console.log('nach DNS:',v.signOff?v.signMissing:'kann unterschreiben');
v.doSign();fs.writeFileSync(require('path').join(__dirname,'../pdf-beispiele/teil.pdf'),c.pdfBytes(c.state));console.log(c.pdfName(c.state));
// eigene Zellen
c.state.tab='eingabe';c.state.closing=false;c.state.signed=null;v=c.renderVals();console.log('Zellen Ben:',v.rows[1].cells.map(x=>x.head+'='+x.pts).join(' '));
// Fassung 2
c=new C();c.props={scenario:'abgeschlossen'};c.state=c.seed('abgeschlossen');v=c.renderVals();v.reopen();v=c.renderVals();console.log('amend nach reopen',c.state.amend.length);
c.state.signer='Kim Berger';c.state.sig=c.sampleSig();v=c.renderVals();v.closeStart();v=c.renderVals();console.log(v.closeChecks.map(x=>x.text).slice(-1)[0]);v.doSign();v=c.renderVals();console.log('App:',v.amendText);
c.state.round='finale';fs.writeFileSync(require('path').join(__dirname,'../pdf-beispiele/fassung2.pdf'),c.pdfBytes(c.state));console.log(c.pdfName(c.state));
// Lead Finale
c=new C();c.props={scenario:'tablet-lead'};c.state=c.seed('tablet-lead');c.state.signed={name:'Kim Berger',sig:c.sampleSig(),at:Date.now()};fs.writeFileSync(require('path').join(__dirname,'../pdf-beispiele/lead.pdf'),c.pdfBytes(c.state));
// Struktur: Tags ausgeglichen
const tplx=h.split('<x-dc>')[1].split('</x-dc>')[0];let unbal=[];for(const tag of ['div','sc-if','sc-for','section','label','button','p','ul','li','fieldset','svg','a']){const o=(tplx.match(new RegExp('<'+tag+'[ >]','g'))||[]).length,c=(tplx.match(new RegExp('</'+tag+'>','g'))||[]).length;if(o!==c)unbal.push(tag+' '+o+'/'+c)}console.log('Tags unausgeglichen:',unbal.length?unbal.join(', '):'keine');
// Runde-Karte: Boulder vs Lead getrennt
const runde=tplx.slice(tplx.indexOf('>Runde</h3>'),tplx.indexOf('{{ setupTitle }}'));const bPart=runde.slice(runde.indexOf('{{ isB }}'),runde.indexOf('{{ isL }}'));const lPart=runde.slice(runde.indexOf('{{ isL }}'));
console.log('Boulder-Teil: Boulderzahl',bPart.includes('nbShow'),'Zeit je Boulder',bPart.includes('limBShow'),'Lead-Zeit',bPart.includes('limShow'),'| Lead-Teil: Griffe',lPart.includes('{{ R }}'),'Kletterzeit',lPart.includes('limShow'),'Boulder-Zeit',lPart.includes('limBShow'));
{const c=new C();c.props={scenario:'setup',layout:'mobile'};c.state=c.seed('setup');let v=c.renderVals();console.log('Boulder Quali:',v.limBShow,'|',v.compLabel);v.roundSwitch[2].pick();v=c.renderVals();console.log('Boulder Finale:',v.limBShow,'|',v.roundHint);
 c.state.disc='lead';v=c.renderVals();console.log('Lead Finale:',v.limShow,'|',v.compLabel,'|',v.roundHint);}
