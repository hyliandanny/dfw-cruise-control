import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from uuid import uuid4
import develop


class Drafts(unittest.TestCase):
    def test_scope(self):
        for name,match in [('other.py','one'),('a.py','x'),('a.py','two')]:
            with self.assertRaises(ValueError):
                develop.patch_text({'a.py':'one x x\n'},[dict(file=name,old=match,new='y')])

    def test_candidate(self):
        text=develop.patch_text({'chat.js':'let size = 12\n'},[dict(file='chat.js',old='12',new='19')])
        self.assertIn('+let size = 19',text)

    def test_withdrawn(self):
        c=dict(id=str(uuid4()), request='larger chat')
        with tempfile.TemporaryDirectory() as d, patch.object(develop,'source',return_value={'chat.js':'size=12\n'}), \
             patch.object(develop.cc,'run_agent',return_value=[dict(file='chat.js',old='12',new='19')]), \
             patch.object(subprocess,'run'),patch.object(develop.cc,'api',return_value=[]):
            self.assertTrue(develop.draft('preview','codex',['chat.js'],c,Path(d)))
            self.assertFalse(develop.draft('preview','claude',['chat.js'],c,Path(d)))
            self.assertFalse((Path(d)/c['id']/'change.patch').exists())


if __name__=='__main__':
    unittest.main()
