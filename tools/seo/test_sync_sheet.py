#!/usr/bin/env python3
"""Offline tests: python3 tools/seo/test_sync_sheet.py"""
import unittest
import sync_sheet as s

class Sync(unittest.TestCase):
    def calendar(self, result):
        return s.parse('calendar', 'Date,Title,Venue,Country,Category,Result\n08/11/2026,FK Netherland,Spa,BE,Light,"%s"\n' % result)

    def test_slash_results_stay_literal(self):
        for value in ('4/5', '2/1', '12/6', '3 / 1 / 2'):
            rows = self.calendar(value)
            self.assertEqual(rows[0]['result'], value)
            self.assertEqual(s.events(rows, 'u', '2027-01-01')[0]['description'], s.NAME + ' – Light: P' + value)

    def test_date_converted_results_are_dropped(self):
        for value in ('4/5/2026', '2026-05-04', '4-May', 'Dec 6'):
            self.assertEqual(self.calendar(value)[0]['result'], '')

    def test_bad_tabs_fail(self):
        for text in ('<html></html>', 'foo,bar\n1,2\n', 'id,title\n'):
            with self.assertRaises(s.SheetError):
                s.parse('videos', text)

    def test_blocks_are_replaced_not_duplicated(self):
        html = s.put_block('<head></head>', 'ld-videos', [{'name': '</script>'}])
        self.assertEqual(s.put_block(html, 'ld-videos', [{'name': '</script>'}]), html)
        self.assertEqual(html.count('</script>'), 1)

    def test_site_urls_are_found(self):
        self.assertEqual(len(s.tab_urls()), 8)

if __name__ == '__main__':
    unittest.main()
