import unittest
from unittest.mock import patch
from uuid import uuid4
import cc


class Checks(unittest.TestCase):
    def setUp(self):
        self.s = cc.Session('aetherfall','sample', True, ':memory:')
        self.addCleanup(self.s.db.close)
        self.id = str(uuid4())
        self.input = {'text':'/dfw larger chat','key':self.id}

    def test_selection(self):
        self.s.receive(self.input)
        self.s.receive(self.input)
        self.assertEqual(len(self.s.snapshot()['pending']),1)
        self.assertIsNone(self.s.once())
        self.s.receive({'action':'approve','id':self.id})
        self.s.receive(dict(self.input,key=str(uuid4())))
        self.assertEqual(self.s.once(),'applied')
        self.assertIsNone(self.s.once())
        self.assertEqual(self.s.snapshot()['settings']['size'],22)
        self.assertEqual(len(self.s.snapshot()['pending']),1)

    def test_revocation(self):
        card = dict(id=self.id,request='larger chat',approved_at='now')
        with patch.object(self.s,'approved',side_effect=[[card],[]]):
            self.assertEqual(self.s.once(),'withdrawn')
        self.assertEqual(self.s.settings(),cc.DEFAULT)

    def test_reject(self):
        for value in [{'size':True},{'color':'#123456;display:none'},{'height':999},{'code':'no'},[]]:
            with self.assertRaises(ValueError):
                cc.validated(value)

    def test_live_approval_is_external(self):
        self.s.demo=False
        with self.assertRaises(KeyError):
            self.s.receive({'action':'approve','id':self.id})
        with patch.dict(cc.os.environ,{'DFW_WAND_KEY':'dfww_personal_invalid'}):
            with self.assertRaises(ValueError):
                cc.api('aetherfall')

    def test_replay(self):
        card = dict(id=self.id,request='gold text',approved_at='now')
        with patch.object(self.s,'approved',return_value=[card]):
            self.assertEqual(self.s.once(),'applied')
            self.assertIsNone(self.s.once())
        self.assertEqual(len(self.s.snapshot()['history']),1)


if __name__=='__main__':
    unittest.main()
