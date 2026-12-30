# -*- coding: utf-8 -*-
# SPDX-License-Identifier: GPL-3.0-or-later
"""Resolve explicit account and group grants from one trusted directory snapshot."""
from __future__ import unicode_literals

from six import string_types

MAX_DEPTH = 16
_COLLECTION = (list, tuple, set, frozenset)


def _identifier(value):
    return isinstance(value, string_types) and bool(value.strip()) and value == value.strip()


def _enabled(table, key):
    row = table.get(key) if isinstance(table, dict) and _identifier(key) else None
    return row if isinstance(row, dict) and row.get('enabled') is True else {}


def _member(groups, organization, key, members, max_depth):
    # A direct match still requires every ancestor to be active in this organization.
    seen = set()
    matched = False
    inheriting = True
    while _identifier(key) and key not in seen and len(seen) < max_depth:
        seen.add(key)
        row = _enabled(groups, key)
        if row.get('parent') != organization or type(row.get('inherit')) is not bool:
            return False
        matched = matched or (inheriting and key in members)
        inheriting = inheriting and row['inherit']
        key = row.get('above')
        if key == '':
            return matched and not row['inherit']
    return False


def grant_sources(directory, account, tenant, resource, allowed, max_depth=MAX_DEPTH):
    """Return fresh lists by subject for an authenticated account.

    Bind tenant and resource to the current operation. Callers authenticate the
    account, load the directory and apply any product-specific restrictions.
    """
    if (not isinstance(directory, dict) or not _identifier(account)
            or not _identifier(tenant) or not isinstance(allowed, _COLLECTION)
            or not all(_identifier(right) for right in allowed)
            or type(max_depth) is not int or max_depth < 1):
        return {}
    organization = _enabled(directory.get('resources'), resource).get('parent')
    org = _enabled(directory.get('organizations'), organization)
    if org.get('parent') != tenant or not _enabled(directory.get('tenants'), tenant):
        return {}
    grants = directory.get('grants')
    memberships = directory.get('memberships')
    if not isinstance(grants, dict) or not isinstance(memberships, dict):
        return {}
    rules = grants.get(resource)
    if not isinstance(rules, dict):
        return {}
    subject = 'u' + account
    members = memberships.get(subject, [])
    if not isinstance(members, list) or not all(_identifier(key) for key in members):
        return {}
    members = set(members)
    result = {}
    for target, rights in rules.items():
        if (not _identifier(target) or not isinstance(rights, list) or not rights
                or not all(_identifier(r) and r in allowed for r in rights)):
            continue
        if target == subject or (members and target.startswith('g') and _member(
                directory.get('groups'), organization, target[1:], members, max_depth)):
            result[target] = list(rights)
    return result
