'use strict'
function settings(){
 const key='sector-07:settings',defaults={master:90,music:86,weapons:32,effects:72,mute:false,guide:true,shake:true,assist:false}
 const values={...defaults}
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(saved)for(const k in defaults)if(typeof saved[k]===typeof defaults[k])
   values[k]=typeof defaults[k]==='boolean'?saved[k]:Math.min(100,Math.max(0,saved[k]))
 }catch{}
 const $=id=>document.getElementById(id)
 const modal=$('settings')
 function mount(sound,game,pause){
  const sections=[['master','Общий'],['music','Музыка'],['weapons','Выстрелы'],['effects','Эффекты']]
  function save(){
   sound.mix()
   $('sound').setAttribute('aria-pressed',String(!values.mute))
   $('mute').checked=values.mute
   $('preview').disabled=values.mute
   for(const [k] of sections)$(k+'Value').textContent=values[k]+'%'
   try{localStorage.setItem(key,JSON.stringify(values))}catch{}
  }
  for(const [id,title] of sections){
   const label=document.createElement('label')
   label.className='mixrow';label.textContent=title
   const input=document.createElement('input'),out=document.createElement('output')
   input.id=id;input.type='range';input.min=0;input.max=100;input.setAttribute('aria-label',title);out.id=id+'Value'
   input.oninput=()=>{values[id]=+input.value;save()}
   input.onchange=()=>{if(!values.mute)sound.preview(id)}
   label.append(input,out);$('mix').append(label)
  }
  function load(){
   for(const k in defaults){
    if(typeof defaults[k]==='boolean')$(k).checked=values[k]
    else $(k).value=values[k]
   }
   save()
  }
  for(const id of ['mute','guide','shake','assist'])$(id).onchange=()=>{values[id]=$(id).checked;save()}
  $('defaults').onclick=()=>{Object.assign(values,defaults);load()}
  $('preview').onclick=()=>sound.preview('weapons')
  function open(){
   if(game.w.mode==='play')pause()
   if(!modal.open)modal.showModal()
  }
  $('configure').onclick=$('optionsKey').onclick=open
  $('apply').onclick=$('closePref').onclick=()=>modal.close()
  modal.onclose=()=>{sound.stopPreview();$('screen').focus({preventScroll:true})}
  modal.onclick=e=>{if(e.target===modal){
   const r=modal.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
  }}
  load()
  return {open,mute(){values.mute=!values.mute;save()}}
 }
 return {values,mount,modal}
}

