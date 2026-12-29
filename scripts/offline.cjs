/* No bundler required. Inline all resources so the file works without a network. */
const fs = require('node:fs');
const path = require('node:path');
const from = (pathname) => path.resolve(__dirname, '..', pathname);
const source = (file) => fs.readFileSync(from(file), 'utf8');
const url = (file, type) => 'data:' + type + ';base64,' + fs.readFileSync(from(file)).toString('base64');
const css = source('style.css').replace('assets/brush.ttf', url('assets/brush.ttf', 'font/ttf'));
let html = source('index.html')
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + css + '</style>')
  .replaceAll('assets/mark.svg', url('assets/mark.svg', 'image/svg+xml'))
  .replace('assets/landscape.png', url('assets/landscape.png', 'image/png'))
  .replace('</head>', () => '<!-- Ma Shan Zheng · ' + source('assets/OFL.txt') + ' -->\n</head>');
for (const file of ['engine.js', 'app.js']) {
  html = html.replace(
    '<script src="' + file + '"></script>',
    () => '<script>\n' + source(file).replace(/<\/script/gi, '<\\/script') + '\n</script>',
  );
}
if (/(?:href|src)="(?!data:)[^"]+\.(js|css|png|svg)"/.test(html)) throw new Error('Unbundled asset');
const destination = path.resolve(process.argv[2] || from('offline.html'));
fs.writeFileSync(destination, html);
console.log('Created ' + destination);
