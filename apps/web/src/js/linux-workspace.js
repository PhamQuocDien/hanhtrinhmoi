import { apiRequest } from './api.js';

const editor = document.getElementById('codeEditor');
const language = document.getElementById('codeLanguage');
const output = document.getElementById('executionOutput');
const status = document.getElementById('runStatus');
const meta = document.getElementById('executionMeta');
const shellOutput = document.getElementById('shellOutput');
const shellInput = document.getElementById('shellCommand');
const shellForm = document.getElementById('shellForm');

const starters = {
  assembly: 'global _start\nsection .data\n    message db "Hello from Linux Assembly!", 10\n    message_len equ $ - message\nsection .text\n_start:\n    mov eax, 4        ; sys_write\n    mov ebx, 1        ; stdout\n    mov ecx, message\n    mov edx, message_len\n    int 0x80\n\n    mov eax, 1        ; sys_exit\n    xor ebx, ebx\n    int 0x80\n',
  cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello from C++ on HTM Workspace!" << endl;\n    return 0;\n}\n'
};
let history=[];
let cwd='/home/learner';
const directories=new Set(['/','/home','/home/learner']);
const files=new Map([
  ['/home/learner/README.txt','Hanh Trinh Moi Virtual Linux Shell\nThis is a browser-only educational file system.\nTry: mkdir lab, touch lab/main.asm, ls, cat README.txt']
]);
const dirs=()=>Array.from(directories).filter((p)=>p===cwd||p.startsWith(cwd==='/'?'/':cwd+'/')).filter((p)=>p!==cwd);
const normalizePath=(path)=>{const parts=(path.startsWith('/')?path:(cwd+'/'+path)).split('/');const stack=[];for(const part of parts){if(!part||part==='.')continue;if(part==='..')stack.pop();else stack.push(part);}return '/'+stack.join('/');};
function write(text,kind=''){const line=document.createElement('div');if(kind)line.className=kind;line.textContent=text;shellOutput.appendChild(line);shellOutput.scrollTop=shellOutput.scrollHeight;}
function runShell(command){const trimmed=command.trim();if(!trimmed)return '';const parts=trimmed.split(/\s+/);const cmd=parts[0];const arg=trimmed.slice(cmd.length).trim();
if(cmd==='help')return ['Lệnh hỗ trợ:','pwd, whoami, uname -a, date, ls [path], cd [path],','mkdir <dir>, touch <file>, cat <file>, echo "text" > <file>,','history, clear, help','Các lệnh được mô phỏng trong filesystem ảo của trình duyệt.'].join('\n');
if(cmd==='pwd')return cwd;if(cmd==='whoami')return 'learner';if(cmd==='uname')return '- HTM Virtual Linux 6.x educational simulation';if(cmd==='date')return new Date().toString();if(cmd==='clear'){shellOutput.textContent='';return '';}if(cmd==='history')return history.map((item,index)=>(index+1)+'  '+item).join('\n');
if(cmd==='ls'){const path=arg?normalizePath(arg):cwd;const list=[];for(const dir of directories){const parent=dir.slice(0,dir.lastIndexOf('/'))||'/';if(parent===path)list.push(dir.split('/').pop()+'/');}for(const file of files.keys()){const parent=file.slice(0,file.lastIndexOf('/'))||'/';if(parent===path)list.push(file.split('/').pop());}return list.length?list.sort().join('  '):'(empty)';}
if(cmd==='cd'){const target=arg?normalizePath(arg):'/home/learner';if(!directories.has(target))return 'cd: no such directory: '+arg;cwd=target;return '';}
if(cmd==='mkdir'){if(!arg)return 'mkdir: missing operand';const path=normalizePath(arg);const parent=path.slice(0,path.lastIndexOf('/'))||'/';if(!directories.has(parent))return 'mkdir: parent directory does not exist';directories.add(path);return '';}
if(cmd==='touch'){if(!arg)return 'touch: missing file operand';const path=normalizePath(arg);const parent=path.slice(0,path.lastIndexOf('/'))||'/';if(!directories.has(parent))return 'touch: parent directory does not exist';if(!files.has(path))files.set(path,'');return '';}
if(cmd==='cat'){const path=normalizePath(arg);return files.has(path)?files.get(path):'cat: cannot open '+arg+': No such file';}
if(cmd==='echo'){const match=trimmed.match(/^echo\s+(?:"([^"]*)"|'([^']*)'|(.*?))\s*>\s*(\S+)$/);if(!match)return arg||'';const content=match[1]??match[2]??match[3]??'';const path=normalizePath(match[4]);const parent=path.slice(0,path.lastIndexOf('/'))||'/';if(!directories.has(parent))return 'echo: parent directory does not exist';files.set(path,content+'\n');return '';}
return cmd+': command not found (gõ help để xem lệnh hỗ trợ).';}
shellForm.addEventListener('submit',(event)=>{event.preventDefault();const command=shellInput.value;shellInput.value='';if(!command.trim())return;history.push(command);write('learner@htm:'+cwd+'$ '+command,'command');const result=runShell(command);if(result)write(result,result.includes('not found')||result.includes('No such')?'error':'');});
function setStarter(){editor.value=starters[language.value];document.getElementById('editorLanguageLabel').textContent=language.value==='assembly'?'Assembly NASM':'C++';}
language.addEventListener('change',setStarter);
document.getElementById('resetCode').addEventListener('click',setStarter);
document.getElementById('runCode').addEventListener('click',async()=>{const button=document.getElementById('runCode');const lang=language.value;const sourceCode=editor.value.trim();if(!sourceCode){status.textContent='Chưa có mã nguồn';return;}button.disabled=true;button.textContent='Đang chạy…';status.textContent='Đang gửi đến sandbox';meta.textContent='Đang thực thi qua Judge0';output.textContent='Đang biên dịch / thực thi…';try{const result=await apiRequest('/api/platform/code/run',{method:'POST',body:JSON.stringify({language:lang,sourceCode,stdin:document.getElementById('programInput').value})});const parts=['Status: '+(result.status||'unknown')];if(result.stdout)parts.push('STDOUT:\n'+result.stdout);if(result.stderr)parts.push('STDERR:\n'+result.stderr);if(result.compileOutput)parts.push('COMPILE OUTPUT:\n'+result.compileOutput);if(result.message)parts.push('MESSAGE:\n'+result.message);if(result.exitCode!==null)parts.push('Exit code: '+result.exitCode);output.textContent=parts.join('\n\n');status.textContent=result.status||'Hoàn tất';meta.textContent=(result.engine||'Sandbox')+' · '+(result.time??'—')+' s · '+(result.memoryKb??'—')+' KB';}catch(error){output.textContent=error.message||'Không thể chạy code.';status.textContent='Lỗi / chưa đăng nhập';meta.textContent=lang==='assembly'?'Kiểm tra runtime NASM của Judge0.':'Kiểm tra phiên đăng nhập và runner.';}finally{button.disabled=false;button.textContent='▶ Run code';}});
setStarter();
write('Welcome to HTM Virtual Linux Shell.','');write('Đây là filesystem mô phỏng chạy trong trình duyệt, không phải VM Linux.');write('Gõ help để xem lệnh hỗ trợ.');