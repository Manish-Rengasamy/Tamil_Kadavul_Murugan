
const fs = require('node:fs');
const path = require('node:path');
const [source, tsPath] = process.argv.slice(2);
if (!source || !tsPath) throw new Error('Pass the legacy folder and TypeScript library path');
const ts = require(path.resolve(tsPath));
function readData(file, globalName) {
  const filename = path.join(source, 'data', file);
  const tree = ts.createSourceFile(filename, fs.readFileSync(filename,'utf8'), ts.ScriptTarget.ESNext, true, ts.ScriptKind.JS);
  const stmt = tree.statements.find(s => ts.isExpressionStatement(s) && ts.isBinaryExpression(s.expression) && s.expression.left.getText(tree) === 'window.' + globalName);
  if (!stmt) throw new Error('Data object not found: ' + file);
  function literal(n) {
    if (ts.isStringLiteralLike(n)) return n.text;
    if (ts.isNumericLiteral(n)) return Number(n.text);
    if (ts.isPrefixUnaryExpression(n) && n.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(n.operand)) return -Number(n.operand.text);
    if (n.kind === ts.SyntaxKind.TrueKeyword) return true;
    if (n.kind === ts.SyntaxKind.FalseKeyword) return false;
    if (n.kind === ts.SyntaxKind.NullKeyword) return null;
    if (ts.isArrayLiteralExpression(n)) return n.elements.map(literal);
    if (ts.isObjectLiteralExpression(n)) return Object.fromEntries(n.properties.map(p => {
      if(!ts.isPropertyAssignment(p) || (!ts.isIdentifier(p.name) && !ts.isStringLiteral(p.name))) throw new Error('Nonliteral property in ' + file);
      return [p.name.text, literal(p.initializer)];
    }));
    throw new Error('Unsupported data syntax: ' + ts.SyntaxKind[n.kind] + ' in ' + file);
  }
  return literal(stmt.expression.right);
}
const d = readData('content.js','CONTENT_DATA');
const t = readData('temples.js','TEMPLES_DATA');
const labels = {
  ta:{news:'செய்திகள்',articles:'கட்டுரைகள்',temples:'திருத்தலங்கள்',festivals:'திருவிழாக்கள்',devotion:'பக்தி', about:'எங்களைப் பற்றி',empty:'செய்திகள் வெளியிடப்பட்டதும் இங்கே தோன்றும்.'},
  en:{news:'News',articles:'Articles',temples:'Temples',festivals:'Festivals',devotion:'Devotion',about:'About',empty:'Published news will appear here.'},
  hi:{news:'समाचार',articles:'लेख',temples:'मंदिर',festivals:'उत्सव',devotion:'भक्ति',about:'हमारे बारे में',empty:'प्रकाशित समाचार यहाँ दिखाई देंगे।'}
};
const localized = (x,l) => typeof x === 'string' ? x : (typeof x?.[l] === 'string' ? x[l] : '');
function file(name, value) { fs.mkdirSync(path.dirname(name),{recursive:true}); fs.writeFileSync(name,value,'utf8'); }
function md(name,front,body='') {file(name,JSON.stringify(front,null,2)+'\n\n'+body.trim()+'\n');}
let count=0;
for(const l of Object.keys(labels)){
 const n=labels[l]; const root='content';
 for(const k of ['news','articles','temples','festivals','devotion']){
  md(root+'/'+k+'/_index.'+l+'.md',{title:n[k],translationKey:k,aliases:l==='ta'?['/'+k+'.html']:[]}, k==='news'? n.empty:'');
 }
 for(const [sect, entries] of [['articles',d.knowledge],['temples',t.arupadaiVeedu],['festivals',d.festivals],['devotion',d.mantras]]){
  for(const entry of entries??[]){
   const id=entry.slug??entry.id;
   const title=localized(entry.title??entry.name??entry.text,l);
   if(!/^[a-z0-9-]+$/.test(id??'') || !title) continue;
   const info=['location','description','content','significance','history','meaning','lyrics','text','timings','howToReach'].map(k=>localized(entry[k],l)).filter(x=>x&&x!==title);
   md(root+'/'+sect+'/'+id+'.'+l+'.md',{title,translationKey:sect+'-'+id,description:info[0]?.split('\n')[0]?.slice(0,180)??title},[...new Set(info)].join('\n\n'));
   count++;
  }
 }
 const about={ta:'முருகன் திருத்தலங்கள், திருவிழாக்கள் மற்றும் தமிழ் ஆன்மிக மரபுகளை அறிந்துகொள்ள உதவும் தளம்.',en:'Explore Lord Murugan’s temples, festivals, and Tamil devotional traditions.',hi:'भगवान मुरुगन के मंदिरों, उत्सवों और तमिल भक्ति परंपराओं के बारे में जानें।'};
 md(root+'/about.'+l+'.md',{title:n.about,translationKey:'about',aliases:l==='ta'?['/about.html']:[]},about[l]);
}
console.log('Imported localized content pages: '+count);
