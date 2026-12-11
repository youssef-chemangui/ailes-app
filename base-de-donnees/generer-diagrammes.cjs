const fs = require('fs');
const { importer, Parser } = require('@dbml/core');
const [src, outDir] = process.argv.slice(2);
// On garde la structure ; données et index anonymes ne vont pas dans le diagramme.
const sql = fs.readFileSync(src, 'utf8').split('-- ========== Index')[0];
let dbml = importer.import(sql, 'postgres');
dbml = `// AILES : schéma de la base (généré depuis backend/src/main/resources/db/migration/V1__schema_initial.sql)\n// À coller sur https://dbdiagram.io/d\n\n` + dbml;
fs.writeFileSync(outDir + '/schema.dbml', dbml);

// Mermaid erDiagram à partir du même modèle
const db = new Parser().parse(dbml, 'dbml');
const sch = db.schemas[0];
const L = ['erDiagram'];
const typ = t => t.type_name.replace(/\s*\(.*/, '').replace(/\s+/g, '_');
for (const t of sch.tables) {
  L.push(`  ${t.name} {`);
  const fks = new Set();
  for (const r of sch.refs) for (const e of r.endpoints) if (e.relation === '*' && e.tableName === t.name) e.fieldNames.forEach(f => fks.add(f));
  for (const f of t.fields) {
    const k = [f.pk ? 'PK' : '', fks.has(f.name) ? 'FK' : '', f.unique ? 'UK' : ''].filter(Boolean).join(', ');
    L.push(`    ${typ(f.type)} ${f.name}${k ? ' ' + k : ''}`);
  }
  // clé primaire composée
  for (const ix of t.indexes) if (ix.pk) for (const c of ix.columns) {
    const i = L.findIndex((l, n) => n > L.length - t.fields.length - 1 && l.match(new RegExp(`^    \\S+ ${c.value}( |$)`)));
    if (i > 0 && !/PK/.test(L[i])) L[i] = L[i].replace(/( (FK|UK).*)?$/, m => ' PK' + (m ? ', ' + m.trim() : ''));
  }
  L.push('  }');
}
for (const r of sch.refs) {
  const one = r.endpoints.find(e => e.relation === '1'), many = r.endpoints.find(e => e.relation === '*');
  const t = sch.tables.find(x => x.name === many.tableName);
  const opt = !t.fields.find(f => f.name === many.fieldNames[0]).not_null;
  L.push(`  ${one.tableName} ${opt ? '|o' : '||'}--o{ ${many.tableName} : "${many.fieldNames.join(',')}"`);
}
fs.writeFileSync(outDir + '/schema.mmd', L.join('\n') + '\n');
console.log('tables', sch.tables.length, 'refs', sch.refs.length, 'enums', sch.enums.length);
