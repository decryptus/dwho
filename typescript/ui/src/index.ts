import {createElement as h, type ChangeEvent} from 'react';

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

const TARGET = {minHeight:44, minWidth:44, maxWidth:'100%', font:'inherit'} as const;

export function VenuePicker({label,options,value,onChange,disabled}: PickerProps) {
  const active = options.some(item=>item.id===value) ? value : '';
  return h('label',null,label,
    h('select',{value:active, disabled:disabled || !options.length, style:TARGET,
      onChange:(event:ChangeEvent<HTMLSelectElement>)=>{
        const id=event.currentTarget.value;
        if (!disabled && id && id!==active && options.some(item=>item.id===id)) onChange(id);
      }},
      h('option',{value:'',disabled:true},label),
      options.map(item=>h('option',{key:item.id,value:item.id},item.name))));
}

/** Inline review. The parent owns the decision, pending state and side effects. */
export function Confirmation(props: ConfirmationProps) {
  const button=(title:string, action:()=>void)=>h('button',
    {type:'button',style:TARGET,disabled:props.pending,onClick:props.pending?undefined:action},title);
  return h('fieldset',{'aria-busy':!!props.pending,style:{minWidth:0,overflowWrap:'anywhere'}},
    h('legend',null,props.prompt),
    button(props.cancel,props.onCancel),button(props.confirm,props.onConfirm));
}
