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
