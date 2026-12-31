import {createElement as h, type ElementType} from 'react';
export interface PickerProps {
  label: string;
  options: readonly {id: string; name: string}[];
  value: string | null;
  onChange: (id: string) => void;
  disabled?: boolean;
}

export interface ConfirmationProps {
  prompt: string;
  cancel: string;
  confirm: string;
  onCancel: () => void;
  onConfirm: () => void;
  pending?: boolean;
}

const TARGET = {minHeight:48,minWidth:48,padding:12,justifyContent:'center'} as const;
const MESSAGE = {flexShrink:1} as const;

/** Supply the application's React Native primitives or themed counterparts. */
export function createNativeUI({View,Text,Pressable}: {
  View: ElementType; Text: ElementType; Pressable: ElementType
}) {
  function VenuePicker({label,options,value,onChange,disabled}: PickerProps) {
    return h(View,null,h(Text,{accessibilityRole:'header'},label),
      options.map(({id,name})=>{
        const selected = id === value;
        const locked = !!disabled || selected || !id;
        return h(Pressable,{key:id,style:TARGET,accessibilityRole:'button',
          accessibilityLabel:name,accessibilityState:{selected,disabled:locked},
          disabled:locked,onPress:locked?undefined:()=>onChange(id)},
          h(Text,{style:MESSAGE},selected?'✓ '+name:name));
      }));
  }

  function Confirmation(props: ConfirmationProps) {
    const button=(title:string, action:()=>void)=>h(Pressable,
      {accessibilityRole:'button',accessibilityLabel:title,style:TARGET,
       accessibilityState:{disabled:!!props.pending,busy:!!props.pending},
       disabled:props.pending,onPress:props.pending?undefined:action},
      h(Text,{style:MESSAGE},title));
    return h(View,null,h(Text,{accessibilityRole:'header'},props.prompt),
      button(props.cancel,props.onCancel),button(props.confirm,props.onConfirm));
  }

  return {VenuePicker,Confirmation};
}

/** Mount while open. The host owns search, translations and the switch decision. */
export interface VenueDialogProps extends PickerProps {
  options: readonly {id: string; name: string; detail: string}[];
  query: string;
  search: string;
  current: string;
  empty: string;
  close: string;
  onQuery: (query: string) => void;
  onClose: () => void;
}

export function createNativeVenueDialog({Modal, ScrollView, TextInput, View, Text, Pressable}: {
  Modal: ElementType; ScrollView: ElementType; TextInput: ElementType;
  View: ElementType; Text: ElementType; Pressable: ElementType;
}) {
  return function VenueDialog(props: VenueDialogProps) {
    const {label, query, search, options, disabled, onClose, onQuery, onChange} = props;
    const dismiss = () => { if (!disabled) onClose(); };
    return h(Modal, {visible:true, onRequestClose:dismiss, presentationStyle:'pageSheet'},
      h(ScrollView, {keyboardShouldPersistTaps:'handled', contentInsetAdjustmentBehavior:'automatic',
        automaticallyAdjustKeyboardInsets:true, contentContainerStyle:{padding:16},
        accessibilityViewIsModal:true, onAccessibilityEscape:dismiss},
        h(View, {style:{flexDirection:'row', justifyContent:'space-between', alignItems:'center'}},
          h(Text, {accessibilityRole:'header', style:MESSAGE}, label),
          h(Pressable, {accessibilityLabel:props.close, accessibilityRole:'button', style:TARGET,
            disabled, onPress:disabled ? undefined : onClose}, h(Text, null, '×'))),
        h(TextInput, {value:query, placeholder:search, accessibilityLabel:search,
          style:TARGET, editable:!disabled, onChangeText:disabled ? undefined : onQuery}),
        options.length ? options.map(({id, name, detail}) => {
          const selected = id === props.value;
          const locked = !!disabled || selected || !id;
          return h(Pressable, {key:id, style:TARGET, accessibilityRole:'button',
            accessibilityState:{selected, disabled:locked}, disabled:locked,
            onPress:locked ? undefined : () => onChange(id)},
            h(Text, {style:MESSAGE}, name), h(Text, {style:MESSAGE}, detail),
            selected && h(Text, {style:MESSAGE}, props.current));
        }) : h(Text, {accessibilityLiveRegion:'polite'}, props.empty)));
  };
}
