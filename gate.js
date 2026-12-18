'use strict'
;(()=>{
  const $=s=>document.querySelector(s), form=$('#gate form'), name=$('#who'), pwd=$('#phrase'), message=$('#message')
  const secret=new URLSearchParams(location.hash.slice(1)).get('gift')
  const bytes=s=>new TextEncoder().encode(s)
  const submit=$('#gate .action')
  if(!/^[a-zA-Z0-9_-]{43}$/.test(secret||'')){
    message.textContent='Open the complete gift link you were sent, including the part after #.'
    submit.disabled=pwd.disabled=name.disabled=true
  }
  if(window.top!==window.self||!window.crypto?.subtle){
    message.textContent='Open your full link directly in a secure browser tab.'
    submit.disabled=pwd.disabled=name.disabled=true
  }
  $('#reveal').onclick=()=>{
    pwd.type=pwd.type==='password'?'text':'password'
    $('#reveal').textContent=pwd.type==='password'?'Show':'Hide'
  }
  window.addEventListener('hashchange',()=>location.reload())
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
  async function download(path){
    const res=await fetch(path,{referrerPolicy:'no-referrer',cache:'no-store',credentials:'omit'})
    if(!res.ok)throw new Error('File unavailable')
    return new Uint8Array(await res.arrayBuffer())
  }
  form.onsubmit=async e=>{
    e.preventDefault()
    if(submit.disabled)return
    submit.disabled=true
    message.textContent='Opening…'
    let error='Couldn’t load the gift. Please try again.'
    try{
      const box=await download('letter.bin')
      const input=bytes(JSON.stringify([secret,name.value.trim(),pwd.value]))
      pwd.value=''
      const base=await crypto.subtle.importKey('raw',input,'PBKDF2',false,['deriveKey'])
      input.fill(0)
      const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:box.slice(0,16),iterations:800000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt'])
      const open=(packet,id)=>crypto.subtle.decrypt({name:'AES-GCM',iv:packet.slice(0,12),additionalData:bytes(id)},key,packet.slice(12))
      error='Check the link, username and password, then try again.'
      const unlocked=await open(box.slice(16),'delivery-v1')
      error='Please refresh and try again.'
      const payload=JSON.parse(new TextDecoder().decode(unlocked))
      const src=URL.createObjectURL(new Blob([payload.code],{type:'text/javascript'}))
      const app=await import(src)
      URL.revokeObjectURL(src)
      const asset=async id=>open(await download('pieces/'+payload.files[id]+'.bin'),id)
      const urls=new Map()
      async function media(id){
        if(!urls.has(id)){
          const type=id.endsWith('.mp4')?'video/mp4':id.endsWith('.gif')?'image/gif':'image/jpeg'
          const data=await asset(id)
          urls.set(id,URL.createObjectURL(new Blob([data],{type})))
        }
        return urls.get(id)
      }
      form.reset()
      document.body.innerHTML=payload.markup
      document.title=payload.title
      app.default({media,asset,info:payload.info})
      $('#relock').onclick=()=>location.reload()
    }catch{
      if(!form.isConnected){location.reload();return}
      message.textContent=error
      submit.disabled=false
      pwd.focus()
    }
  }
})()
