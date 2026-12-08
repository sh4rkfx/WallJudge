const fs=require('fs');const h=fs.readFileSync(require('path').join(__dirname,'../prototype/Main.dc.html'),'utf8');
const src=h.slice(h.indexOf('class Component'),h.lastIndexOf('</script>'));
global.window={localStorage:{getItem(){return null},setItem(){},removeItem(){}},location:{hash:''}};
class DCLogic{setState(p){this.state=Object.assign({},this.state,typeof p==='function'?p(this.state):p);}}
const C=new Function('DCLogic',src+';return Component;')(DCLogic);
const c=new C();c.props={scenario:'eingabe'};c.state=c.seed('eingabe');
const link=c.linkOf(c.pkSetup(c.state));
console.log('neuer Link beginnt mit /walljudge:',link.startsWith('https://johannesvollmer.de/walljudge#w='));
const old=link.replace('/walljudge#','/wertung#');
const a=c.parseIn(link,c.state),b=c.parseIn(old,c.state);
console.log('neuer Link lesbar:',!!a.inbox,'| alter /wertung-Link lesbar:',!!b.inbox,'| gleicher Inhalt:',JSON.stringify(a.inbox)===JSON.stringify(b.inbox));
console.log('Fehlertext:',c.parseIn('hallo',c.state).xMsg);
