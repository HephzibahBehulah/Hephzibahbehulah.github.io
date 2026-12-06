"""Public learning exports retain course references without private or personal links."""
import unittest
from core.build_app import public_resources, PUBLIC_RESOURCE_FIELDS
from learning.paths import load_paths
from links.browser import load_links

class PublicLearningExportTests(unittest.TestCase):
    def test_public_export_preserves_learning_references_without_personal_or_company_source_links(self):
        canonical = load_links()
        exported = public_resources(canonical)
        ids = {x['id'] for x in exported}
        self.assertNotIn('personal-genz-bible', ids)
        self.assertNotIn('personal-hephzibah-site', ids)
        self.assertNotIn('app-repository', ids)
        needed = {resource for path in load_paths() for module in path['modules'] for resource in module['resources']}
        self.assertFalse(needed - ids)
        self.assertTrue(all(set(row).issubset(PUBLIC_RESOURCE_FIELDS) for row in exported))
        self.assertEqual(len(canonical) - len(exported), 3)
        self.assertTrue(any(x['id'] == 'personal-genz-bible' for x in canonical))

    def test_sensitive_query_and_credentials_never_enter_the_public_export(self):
        base = {'id':'reference','title':'Example','url':'https://docs.python.org/3/','description':'Original reference text','private_note':'do not publish'}
        self.assertNotIn('private_note', public_resources([base])[0])
        for url in ['https://name:password@example.org/', 'https://example.org/?token=value', 'https://raw.githubusercontent.com/HephzibahBehulah/private/main/file', 'https://github.com/HephzibahBehulahHQ/private']:
            self.assertEqual(public_resources([{**base, 'url':url}]), [])
        self.assertEqual(public_resources([{**base,'url':'https://github.com/python/cpython'}])[0]['url'],'https://github.com/python/cpython')
