// Produce a double-clickable copy of the same single-chunk production build.
import { readFileSync, writeFileSync } from 'node:fs'
const read = path => readFileSync('dist/' + path, 'utf8')
const html = read('index.html')
const script = html.match(/<script [^>]*src="([^"]+\.js)"[^>]*><\/script>/)
const style = html.match(/<link [^>]*href="([^"]+\.css)"[^>]*>/)
if (!script || !style) throw new Error('Expected one entry script and style sheet')
const js = read(script[1]).replace(/<\/script/gi, '<\\/script')
const page = html.replace(style[0], () => '<style>' + read(style[1]) + '</style>')
  .replace(script[0], () => '<script type="module">' + js + '</script>')
const license = readFileSync('THIRD-PARTY-NOTICES.txt', 'utf8')
writeFileSync('dist/Taskboard.html', page + '\n<!-- React, React DOM and Scheduler\n' + license + '-->\n')
