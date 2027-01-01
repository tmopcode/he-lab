"""Shared UF2 notes codec and firmware-branch publisher. Standard library only."""
import hashlib, json, os, re, struct, subprocess
from pathlib import Path

def digest(b):
    return hashlib.sha256(b).hexdigest()

def validate(notes):
    if not isinstance(notes,list) or not 2<=len(notes)<=12 or any(
            not isinstance(s,str) or not s.strip() or len(s)>300 or not s.isprintable() for s in notes):
        raise ValueError('expected a title and 1-11 non-empty release note lines')
    return notes

def attach(raw,rc,notes):
    body=json.dumps(validate(notes),ensure_ascii=False,separators=(',',':')).encode()
    if not 13<=rc<=255 or len(raw)!=265216 or len(body)>1712:
        raise ValueError('invalid RC or metadata size')
    b=bytearray(raw)
    meta=b'HELAB87S'+bytes([2,1,1,6,rc])+len(body).to_bytes(2,'little')+bytes(33)+body
    for i in range(8):
        p=i*512+288
        if any(b[p:p+220]):raise ValueError('occupied UF2 padding')
        b[p:p+220]=meta.ljust(1760,b'\0')[i*220:i*220+220]
    b[304:336]=hashlib.sha256(b).digest()
    return bytes(b)

def extract(raw):
    if len(raw)!=265216:raise ValueError('size')
    b=bytearray(raw)
    meta=bytearray()
    for i in range(518):
        p=i*512
        if (struct.unpack_from('<8I',b,p)!=(0x0a324655,0x9e5d5157,8192,0x08010000+i*256,256,i,518,0x534b875c)
            or struct.unpack_from('<I',b,p+508)[0]!=0x0ab16f30):
            raise ValueError('invalid 87S block')
        if i<8:meta.extend(b[p+288:p+508])
        elif any(b[p+288:p+508]):raise ValueError('unexpected data')
        b[p+288:p+508]=bytes(220)
    notes=json.loads(meta[48:48+int.from_bytes(meta[13:15],'little')].decode())
    if attach(b,meta[12],notes)!=raw:raise ValueError('invalid firmware digest or metadata')
    return bytes(b),notes

def run(*args):
    return subprocess.check_output(args,text=True).strip()

def publish():
    index=Path('catalog87.json')
    entries=json.loads(index.read_text()) if index.exists() else []
    latest=max([12]+[r['rc'] for r in entries])
    files={}
    for path in Path('.').glob('*.uf2'):
        m=re.fullmatch(r'Transition-87S-v1\.1\.6-Turbo-RC([1-9]\d*)-UNVERIFIED\.uf2',path.name)
        if not m:raise ValueError(path)
        rc=int(m[1])
        if rc==12:
            if digest(path.read_bytes())!='adf0c02cc3eac14e0cac475c649428c653b4160785ff9c125be4e51fb0224ccc':raise ValueError(path)
            continue
        files[rc]=path
    for row in entries:
        if digest(files.pop(row['rc']).read_bytes())!=row['hash']:raise ValueError('published file changed')
    for rc,path in sorted(files.items()):
        raw=path.read_bytes()
        _,notes=extract(raw)
        if rc<=latest or raw[300]!=rc:raise ValueError('version mismatch')
        commit=run('git','log','-1','--format=%H','--',path.name)
        if not re.fullmatch('[a-f0-9]{40}',commit):raise ValueError('commit')
        entries.insert(0,dict(rc=rc,commit=commit,hash=digest(raw),notes=notes))
    if os.getenv('GITHUB_ACTIONS')=='true':
        for row in entries:
            rc=row['rc']
            if rc not in files:continue
            tag=f'87s-rc{rc}'
            path=files[rc]
            note=Path(os.environ['RUNNER_TEMP'])/'release.md'
            note.write_text('Transition 87S · 534B:875C · 실물 미검증 시험판\n\n'+
                '\n'.join('- '+line for line in row['notes'])+'\n\nSHA-256 `'+row['hash']+'`',encoding='utf8')
            if subprocess.call(['gh','release','view',tag],stdout=subprocess.DEVNULL):
                run('gh','release','create',tag,str(path),'--target',row['commit'],'--prerelease',
                    '--title',f'Transition 87S · 1.1.6 RC{rc} 시험판','--notes-file',str(note))
            assets=json.loads(run('gh','release','view',tag,'--json','assets'))['assets']
            if not any(a['name']==path.name and a['digest']=='sha256:'+row['hash'] for a in assets):
                raise ValueError('published asset mismatch')
    index.write_text(json.dumps(entries,ensure_ascii=False,indent=2)+'\n',encoding='utf8')

if __name__=='__main__':publish()
