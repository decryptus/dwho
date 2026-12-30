import assert from 'node:assert/strict';
import test from 'node:test';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {VenuePicker,Confirmation} from '@decryptus/dwho-ui';
import {createNativeUI} from '@decryptus/dwho-ui-native';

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
