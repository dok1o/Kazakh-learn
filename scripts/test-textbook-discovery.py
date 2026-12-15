import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location('discovery', Path(__file__).with_name('discover-textbooks.py'))
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)


class DiscoveryTests(unittest.TestCase):
    def test_context_links_and_stable_identity(self):
        html = '<table><tr><th>11 сынып</th></tr><tr><td>1</td><td>Қазақ тілі</td><td>Автор</td><td>2020</td><td><a href="/book">Кітап</a><a href="javascript:bad">Bad</a></td></tr></table>'
        rows = m.extract(html, 'https://mektep.kz/index')
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]['links'], ['https://mektep.kz/book'])
        self.assertEqual(rows[0]['context'], ['11 сынып'])
        self.assertEqual(rows, m.extract(html, 'https://mektep.kz/index'))
        self.assertEqual(rows[0]['identityStatus'], 'candidate-needs-edition-review')

    def test_spa_is_not_evidence(self):
        self.assertEqual(m.extract('<html>Loading</html>', 'https://mektep.kz'), [])

    def test_other_subjects_excluded(self):
        self.assertEqual(m.extract('<tr><td>1</td><td>Математика</td><td>Автор</td><td>2026</td></tr>', 'https://mektep.kz'), [])


if __name__ == '__main__':
    unittest.main()
