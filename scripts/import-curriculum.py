#!/usr/bin/env python3
"""Local, permission-gated extraction. Emits candidate headings/rows, NEVER verified curricula.
No downloads, credentials, embedded macros, JavaScript, shell commands, or automatic publication.
"""
import argparse, csv, hashlib, io, json, re, shutil, subprocess, tempfile, zipfile
from pathlib import Path
from html.parser import HTMLParser
from xml.etree import ElementTree as ET
from urllib.parse import urlparse
MAX_BYTES=20_000_000
class HTMLRows(HTMLParser):
 def __init__(self): super().__init__(); self.rows=[]; self.row=[]; self.cell=None; self.ignore=0
 def handle_starttag(self,tag,attrs):
  if tag in ('script','style'): self.ignore+=1
  if tag=='tr': self.row=[]
  if tag in ('td','th'): self.cell=[]
 def handle_endtag(self,tag):
  if tag in ('script','style'): self.ignore=max(0,self.ignore-1)
  if tag in ('td','th') and self.cell is not None: self.row.append(' '.join(self.cell).strip()); self.cell=None
  if tag=='tr' and self.row: self.rows.append(self.row)
 def handle_data(self,data):
  if self.cell is not None and not self.ignore:self.cell.append(data.strip())
def headings(text):
 # Only short, numbered TOC-style lines; do not persist chapter prose.
 return [{'number':m.group(1),'title':m.group(2).strip(),'page':int(m.group(3)) if m.group(3) else None} for line in text.splitlines() if (m:=re.match(r'^\s*(\d{1,3})[.)]\s+(.{2,180}?)(?:\s*\.{2,}\s*(\d{1,4}))?\s*$',line))]
def extract(path,ocr=False):
 raw=path.read_bytes()
 if len(raw)>MAX_BYTES: raise ValueError('Input exceeds 20 MB')
 suffix=path.suffix.lower()
 if suffix=='.json':
  data=json.loads(raw)
  if not isinstance(data,(dict,list)):raise ValueError('Expected object or records')
  return data
 if suffix=='.csv':return list(csv.DictReader(io.StringIO(raw.decode('utf-8-sig'))))
 if suffix in ('.html','.htm'):
  p=HTMLRows();p.feed(raw.decode('utf-8'));return p.rows
 if suffix=='.docx':
  with zipfile.ZipFile(io.BytesIO(raw)) as z:
   if sum(i.file_size for i in z.infolist())>MAX_BYTES:raise ValueError('Expanded DOCX too large')
   root=ET.fromstring(z.read('word/document.xml'))
   ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
   return headings('\n'.join(''.join(p.itertext()) for p in root.findall('.//w:p',ns)))
 if suffix=='.pdf':
  try:from pypdf import PdfReader
  except ImportError:raise ValueError('Install scripts/requirements-curriculum.txt in a venv')
  reader=PdfReader(io.BytesIO(raw))
  if reader.is_encrypted:raise ValueError('Encrypted PDF is not supported; no bypass')
  if len(reader.pages)>500:raise ValueError('PDF page budget exceeded')
  text='\n'.join((p.extract_text() or '') for p in reader.pages)
  if len(text.strip())<20:
   if not ocr:raise ValueError('OCR required. Re-run --ocr only with source permission and local OCR tools')
   if not shutil.which('pdftoppm') or not shutil.which('tesseract'):raise ValueError('OCR requires pdftoppm and tesseract with kaz+rus language packs')
   if len(reader.pages)>30:raise ValueError('OCR budget is 30 pages; split document first')
   with tempfile.TemporaryDirectory() as tmp:
    subprocess.run(['pdftoppm','-r','120','-png',str(path.resolve()),str(Path(tmp)/'page')],check=True,timeout=120,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    text='\n'.join(subprocess.run(['tesseract',str(p),'stdout','-l','kaz+rus'],capture_output=True,text=True,check=True,timeout=45).stdout for p in sorted(Path(tmp).glob('*.png')))
  return headings(text)
 raise ValueError('Supported: HTML JSON CSV PDF DOCX')
def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('input',type=Path);p.add_argument('--source',required=True);p.add_argument('--permission',required=True,choices=['metadata-processing-permitted','licensed','original','public-domain']);p.add_argument('--output',required=True,type=Path);p.add_argument('--ocr',action='store_true');a=p.parse_args()
 if urlparse(a.source).scheme!='https':p.error('A real HTTPS provenance URL is required')
 try:
  records=extract(a.input,a.ocr)
  # Never honour review flags in untrusted source JSON.
  def scrub(v):
   if isinstance(v,list):return [scrub(x) for x in v]
   if isinstance(v,dict):return {k:scrub(x) for k,x in v.items() if k not in ('review','reviewer','teacherVerified','status')}
   return v
  result={'formatVersion':1,'status':'extracted-unverified','source':a.source,'permissionBasis':a.permission,'sha256':hashlib.sha256(a.input.read_bytes()).hexdigest(),'format':a.input.suffix.lower(),'records':scrub(records)}
  a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print('Staging only; human mapping and source verification required.')
 except Exception as e:p.exit(1,f'Import failed: {e}\n')
if __name__=='__main__':main()
