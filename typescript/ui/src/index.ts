import {createElement as h, useRef, useLayoutEffect, type SyntheticEvent, type ChangeEvent} from 'react';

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

const DIALOG = {
  width:'min(30rem, 94vw)', maxHeight:'85dvh', boxSizing:'border-box', padding:'1rem',
  border:'1px solid', borderRadius:'1rem', overflowWrap:'anywhere'
} as const;
const ROW = {
  ...TARGET, display:'grid', gap:4, width:'100%', textAlign:'start', padding:'0.75rem',
  whiteSpace:'normal', overflowWrap:'anywhere', borderRadius:'0.5rem'
} as const;

export function VenueDialog(props: VenueDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.querySelector('input')?.focus();
    return () => dialog.close();
  }, []);
  const {label, query, search, options, disabled, onClose, onQuery, onChange} = props;
  return h('dialog', {ref, style:DIALOG, 'aria-label':label,
    onCancel:(event:SyntheticEvent) => {
      event.preventDefault();
      if (!disabled) onClose();
    }},
    h('div', {style:{display:'flex', alignItems:'center', justifyContent:'space-between', gap:8}},
      h('strong', null, label),
      h('button', {type:'button', style:TARGET, disabled, 'aria-label':props.close,
        onClick:disabled ? undefined : onClose}, '×')),
    h('input', {type:'text', role:'searchbox', inputMode:'search', value:query, disabled, placeholder:search, 'aria-label':search,
      style:{...TARGET, width:'100%', boxSizing:'border-box', marginBlock:'0.75rem'},
      onChange:disabled ? undefined : (e:ChangeEvent<HTMLInputElement>) => onQuery(e.currentTarget.value)}),
    h('div', {style:{display:'grid', gap:8}},
      options.length ? options.map(({id, name, detail}) => {
        const selected = id === props.value;
        const locked = disabled || selected || !id;
        return h('button', {key:id, type:'button', style:ROW, disabled:locked,
          'aria-current':selected || undefined, onClick:locked ? undefined : () => onChange(id)},
          h('strong', null, name), h('span', null, detail),
          selected && h('span', null, props.current));
      }) : h('span', {role:'status'}, props.empty)));
}
