import assert from 'node:assert/strict';
import test from 'node:test';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {VenueDialog,VenuePicker,Confirmation} from '@decryptus/dwho-ui';
import {createNativeUI,createNativeVenueDialog} from '@decryptus/dwho-ui-native';

const picker = {label:'Venue',value:'a',options:[{id:'a',name:'A'},{id:'b',name:'B <test>'}]};
const review = {prompt:'Switch?',cancel:'Back',confirm:'Switch',pending:true,
  onConfirm:()=>assert.fail(),onCancel:()=>assert.fail()};

test('web uses labelled controls, escapes names and never preselects a stale venue',()=>{
  const props = {...picker,value:'missing',onChange:()=>assert.fail()};
  const html = renderToStaticMarkup(h(VenuePicker,props));
  assert.match(html,/<label>Venue<select/);
  assert.match(html,/<option[^>]*selected=""[^>]*>Venue/);
  assert.match(html,/B &lt;test&gt;/);
  const buttons = renderToStaticMarkup(h(Confirmation,review));
  assert.equal(buttons.match(/disabled=""/g).length,2);
  assert.match(buttons,/<legend>Switch\?<\/legend>/);
});

test('web selector accepts listed IDs and ignores forged or disabled changes',()=>{
  const selected=[];
  for (const disabled of [true,false]) {
    const element=VenuePicker({...picker,disabled,onChange:id=>selected.push(id)});
    const select=element.props.children[1];
    for (const value of ['other','a','b']) select.props.onChange({currentTarget:{value}});
  }
  assert.deepEqual(selected,['b']);
});

test('native adapters expose selection, labels and pending guards',()=>{
  const {VenuePicker,Confirmation}=createNativeUI({View:'div',Text:'span',Pressable:'button'});
  const selected=[];
  const element=VenuePicker({...picker,onChange:id=>selected.push(id)});
  const [a,b]=element.props.children[1];
  assert.ok(a.props.accessibilityState.selected);
  assert.equal(a.props.onPress,undefined);
  assert.equal(b.props.accessibilityLabel,picker.options[1].name);
  b.props.onPress();
  assert.deepEqual(selected,['b']);
  const buttons=Confirmation(review).props.children.slice(1);
  for (const button of buttons) assert.equal(button.props.onPress,undefined);
});

const dialog = {...picker, options:picker.options.map(row => ({...row, detail:'Côte & Co'})),
  query:'', search:'Search', current:'Current', empty:'No venues', close:'Close',
  onChange:assert.fail, onQuery:assert.fail, onClose:assert.fail};

test('web dialog renders translated labels, current state and escaped details', () => {
  const html = renderToStaticMarkup(h(VenueDialog, dialog));
  assert.match(html, /<dialog[^>]*aria-label="Venue"/);
  assert.match(html, /role="searchbox"[^>]*aria-label="Search"/);
  assert.match(html, /disabled="" aria-current="true"/);
  assert.match(html, /Côte &amp; Co/);
  assert.match(html, /B &lt;test&gt;/);
  assert.match(html, /Current/);
  const empty = renderToStaticMarkup(h(VenueDialog, {...dialog, options:[]}));
  assert.match(empty, /role="status">No venues/);
  const busy = renderToStaticMarkup(h(VenueDialog, {...dialog, disabled:true}));
  assert.equal(busy.match(/disabled=""/g).length, 4);
});

test('native modal handles query, selection, dismissal and disabled actions', () => {
  const Modal = createNativeVenueDialog({Modal:'dialog', ScrollView:'section', View:'div',
    Text:'span', TextInput:'input', Pressable:'button'});
  const calls = [];
  const view = Modal({...dialog, onChange:id=>calls.push(id), onQuery:q=>calls.push(q),
    onClose:()=>calls.push('close')});
  const [, search, [active, other]] = view.props.children.props.children;
  assert.equal(search.props.accessibilityLabel, dialog.search);
  search.props.onChangeText('co');
  assert.ok(active.props.accessibilityState.selected);
  assert.equal(active.props.onPress, undefined);
  other.props.onPress();
  view.props.onRequestClose();
  assert.deepEqual(calls, ['co','b','close']);
  const pending = Modal({...dialog, disabled:true});
  pending.props.onRequestClose();
  const [header, input, choices] = pending.props.children.props.children;
  assert.equal(header.props.children[1].props.onPress, undefined);
  assert.equal(input.props.onChangeText, undefined);
  assert.ok(choices.every(c => c.props.disabled && !c.props.onPress));
  const empty = Modal({...dialog, options:[]});
  assert.equal(empty.props.children.props.children[2].props.children, dialog.empty);
});
