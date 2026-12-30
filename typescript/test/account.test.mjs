import assert from 'node:assert/strict';
import test from 'node:test';
import {createAccount} from '@decryptus/dwho';

const a = {tenant:'one', site:'main', rights:['read','reply']};
const b = {tenant:'two', site:'main', rights:['read']};
const push = {reference:'test_reference_001'};

test('account, tenant and site isolate even identically named workspaces',()=>{
  const resets=[];
  const x=createAccount('jo',()=>resets.push(true));
  const y=createAccount('kim',()=>{});
  const grants=[{...a, rights:[...a.rights]},b];
  x.refresh(grants);
  grants[0].rights.push('edit');
  x.select('one','main');
  assert.equal(x.can('edit'),false);
  assert.equal(x.can('reply'),true);
  assert.equal(y.can('reply'),false);
  assert.ok(Object.isFrozen(x.active()));
  x.select('two','main');
  assert.equal(x.can('reply'),false);
  assert.equal(resets.length,3);
  assert.throws(()=>x.select('two','other'),/access_denied/);
  assert.equal(x.active(),undefined);
});

test('invalid grants fail closed and logout is terminal',async()=>{
  const x=createAccount('jo',()=>{});
  x.refresh([a]); x.select('one','main');
  assert.throws(()=>x.refresh([a,a]));
  assert.throws(()=>x.select('one','main'));
  x.refresh([a]); x.select('one','main');
  x.clear();
  assert.throws(()=>x.refresh([a]),/signed_out/);
  await assert.rejects(x.run('read',()=>assert.fail()),/access_denied/);
});

test('switching back, removing a group right and signing out invalidate pending results',async()=>{
  const x=createAccount('jo',()=>{});
  x.refresh([a,b]); x.select('one','main');
  const first=x.run('reply',async()=>1);
  x.select('two','main'); x.select('one','main');
  await assert.rejects(first,/stale_context/);
  const second=x.run('reply',async()=>2);
  x.refresh([{...a,rights:['read']}]); x.select('one','main');
  await assert.rejects(second,/stale_context/);
  await assert.rejects(x.run('reply',()=>assert.fail()),/access_denied/);
  const third=x.run('read',async()=>3);
  x.clear();
  await assert.rejects(third,/stale_context/);
});

test('push payloads never select a tenant or grant rights',async()=>{
  const x=createAccount('jo',()=>{});
  x.refresh([a,b]); x.select('two','main');
  for (const bad of [null,{...push,body:'private'},{reference:'short'},{site:'main'}]) {
    await assert.rejects(x.notification(bad,'read',()=>assert.fail()),/invalid_notification/);
  }
  await assert.rejects(x.notification(push,'reply',()=>assert.fail()),/access_denied/);
  for (const field of ['account','tenant','site']) {
    await assert.rejects(x.notification(push,'read',async(_,s)=>({...s,[field]:'other'})),/wrong_context/);
  }
  const resolve=async(ref,s)=>({...s,value:ref});
  assert.equal(await x.notification(push,'read',resolve),push.reference);
  const pending=x.notification(push,'read',resolve);
  x.clear();
  await assert.rejects(pending,/stale_context/);
});
