# -*- coding: utf-8 -*-
# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import unicode_literals

import unittest

from dwho.access import grant_sources


class GrantTests(unittest.TestCase):
    def setUp(self):
        self.doc = dict(
            tenants={'a': dict(enabled=True), 'b': dict(enabled=True)},
            organizations={'org': dict(parent='a', enabled=True),
                           'other': dict(parent='b', enabled=True)},
            resources={'site': dict(parent='org', enabled=True)},
            groups={'parent': dict(parent='org', above='', enabled=True, inherit=False),
                    'child': dict(parent='org', above='parent', enabled=True, inherit=True)},
            memberships={'u1': ['parent']},
            grants={'site': {'u1': ['read'], 'gchild': ['edit'], 'u2': ['edit']}})

    def resolve(self, account='1', tenant='a', resource='site', depth=16):
        return grant_sources(self.doc, account, tenant, resource, {'read', 'edit'}, depth)

    def test_sources_are_independent_and_revocation_is_immediate(self):
        result = self.resolve()
        self.assertEqual({'u1': ['read'], 'gchild': ['edit']}, result)
        result['u1'].append('edit')
        self.doc['memberships'].clear()
        self.assertEqual({'u1': ['read']}, self.resolve())
        self.doc['grants']['site'].clear()
        self.assertEqual({}, self.resolve())

    def test_explicit_scope_and_no_implicit_admin(self):
        self.assertEqual({}, self.resolve(tenant='b'))
        self.assertEqual({}, self.resolve(resource='missing'))
        self.assertEqual({}, self.resolve(account='0'))
        self.assertEqual({}, self.resolve(account=1))
        self.assertEqual({'u2': ['edit']}, self.resolve(account='2'))
        for table, key in [('tenants', 'a'), ('organizations', 'org'), ('resources', 'site')]:
            self.doc[table][key]['enabled'] = 1
            self.assertEqual({}, self.resolve())
            self.doc[table][key]['enabled'] = True

    def test_inheritance_only_down_enabled_edges(self):
        child = self.doc['groups']['child']
        child['inherit'] = False
        self.assertEqual({'u1': ['read']}, self.resolve())
        self.doc['memberships']['u1'] = ['child']
        self.doc['grants']['site']['gparent'] = ['read']
        self.assertEqual({'u1': ['read'], 'gchild': ['edit']}, self.resolve())
        self.doc['groups']['parent']['enabled'] = False
        self.assertEqual({'u1': ['read']}, self.resolve())

    def test_reject_broken_chains_even_for_direct_member(self):
        self.doc['memberships']['u1'] = ['child']
        self.assertIn('gchild', self.resolve(depth=2))
        self.assertNotIn('gchild', self.resolve(depth=1))
        parent = self.doc['groups']['parent']
        for field, value in [('parent', 'other'), ('above', 'child'), ('above', 'gone'),
                             ('above', []), ('inherit', 'true')]:
            previous = parent[field]
            parent[field] = value
            self.assertNotIn('gchild', self.resolve())
            parent[field] = previous

    def test_bad_rules_and_membership_cannot_grant_access(self):
        for value in ['read', ['read', 'extra'], [['read']], None]:
            self.doc['grants']['site']['u1'] = value
            self.assertEqual({'gchild': ['edit']}, self.resolve())
        self.doc['memberships']['u1'] = 'parent'
        self.assertEqual({}, self.resolve())
