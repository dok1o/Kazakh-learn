import importlib.util, tempfile, zipfile, json, subprocess, unittest
from pathlib import Path
spec=importlib.util.spec_from_file_location('importer','scripts/import-curriculum.py');mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
class ImportTests(unittest.TestCase):
 def test_formats(self):
  with tempfile.TemporaryDirectory() as tmp:
   root=Path(tmp)
   samples={'sample.csv':'number,title\n25,Жатыс септік\n','sample.json':'[{"number":25,"title":"Жатыс септік"}]','sample.html':'<script>bad</script><table><tr><td>25</td><td>Жатыс септік</td></tr></table>'}
   for name,text in samples.items():
    p=root/name;p.write_text(text);self.assertTrue(mod.extract(p))
   p=root/'sample.docx'
   with zipfile.ZipFile(p,'w') as z:z.writestr('word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>25. Жатыс септік .... 42</w:t></w:r></w:p></w:body></w:document>')
   self.assertEqual(mod.extract(p)[0]['page'],42)
 def test_pdf(self):
  try:from pypdf import PdfWriter
  except ImportError:self.skipTest('optional pypdf unavailable')
  from pypdf.generic import DecodedStreamObject,NameObject,DictionaryObject
  with tempfile.TemporaryDirectory() as tmp:
   p=Path(tmp)/'original.pdf';w=PdfWriter();page=w.add_blank_page(width=300,height=300)
   font=DictionaryObject({NameObject('/Type'):NameObject('/Font'),NameObject('/Subtype'):NameObject('/Type1'),NameObject('/BaseFont'):NameObject('/Helvetica')})
   page[NameObject('/Resources')]=DictionaryObject({NameObject('/Font'):DictionaryObject({NameObject('/F1'):w._add_object(font)})})
   stream=DecodedStreamObject();stream.set_data(b'BT /F1 12 Tf 20 200 Td (25. Original local test heading .... 42) Tj ET');page[NameObject('/Contents')]=w._add_object(stream)
   with p.open('wb') as f:w.write(f)
   self.assertEqual(mod.extract(p)[0]['page'],42)
 def test_cli_untrusted_review_removed(self):
  with tempfile.TemporaryDirectory() as tmp:
   root=Path(tmp);p=root/'a.json';p.write_text('{"review":{"status":"human-approved"},"status":"verified","title":"Original"}')
   r=subprocess.run([__import__('sys').executable,'scripts/import-curriculum.py',str(p),'--source','https://example.org/original','--permission','original','--output',str(root/'out.json')],capture_output=True);self.assertEqual(r.returncode,0)
   out=json.loads((root/'out.json').read_text());self.assertEqual(out['status'],'extracted-unverified');self.assertNotIn('review',out['records'])
 def test_staging_to_normalized_curriculum(self):
  with tempfile.TemporaryDirectory() as tmp:
   root=Path(tmp);stage=root/'stage.json';plan=root/'mapping.json';out=root/'curriculum.json'
   stage.write_text(json.dumps({'status':'extracted-unverified','source':'https://example.org/synthetic-only','permissionBasis':'original','records':[{'number':'25','title':'SYNTHETIC TEST ONLY','page':'42'}]}))
   plan.write_text(json.dumps({'id':'fixture-only','version':'test-1','bookId':'fixture-only','bookEdition':'test','locator':'synthetic test only','checkedAt':'2026-10-20','section':'test','skills':['grammar'],'difficulty':2,'columns':{'number':'number','title':'title','page':'page'}}))
   r=subprocess.run(['node','--experimental-strip-types','scripts/map-curriculum.mjs',str(stage),str(plan),str(out)],capture_output=True,text=True)
   self.assertEqual(r.returncode,0,r.stderr);c=json.loads(out.read_text());self.assertEqual(c['review']['status'],'pending');self.assertEqual(c['coverage'],'partial');self.assertEqual(c['topics'][0]['pages'],[42,42]);self.assertEqual(c['topics'][0]['objectiveIds'],[])
 def test_no_plaintext_or_insecure_source(self):
  with tempfile.TemporaryDirectory() as tmp:
   p=Path(tmp)/'a.txt';p.write_text('not supported')
   with self.assertRaises(ValueError):mod.extract(p)
if __name__=='__main__':unittest.main()
