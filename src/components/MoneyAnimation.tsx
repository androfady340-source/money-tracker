import { useEffect, useState } from 'react'
import { formatCurrency } from '../lib/utils'

interface MoneyAnimationProps { type: 'income' | 'expense'; amount: number; onComplete?: () => void }

export function MoneyAnimation({ type, amount, onComplete }: MoneyAnimationProps) {
  useEffect(() => {
    const timer=window.setTimeout(()=>onComplete?.(),2400)
    return ()=>window.clearTimeout(timer)
  },[onComplete])
  return <div className="pointer-events-none fixed inset-0 z-[70] grid place-items-center overflow-hidden" aria-hidden="true">
    <div className="absolute inset-0 bg-black/10 animate-pulse"/>
    {Array.from({length:18},(_,i)=><span key={i} className="money-particle" style={{left:String((i*37)%100)+'%',top:'-24px',animationDelay:String((i%7)*.09)+'s'}}/>)}
    <div className="relative rounded-3xl border border-green-200/20 bg-[#0a1710]/85 px-9 py-7 text-center shadow-2xl backdrop-blur-xl">
      <div className="mx-auto mb-4 h-16 w-16 rounded-full border-[5px] border-[#d8bd83] bg-[radial-gradient(circle_at_30%_25%,#fff0c7,#c69d55_58%,#60451e)] shadow-[0_0_45px_rgba(199,168,106,.35)] animate-[coinPop_.8s_cubic-bezier(.2,.8,.2,1)]"/>
      <p className="text-xs font-bold tracking-[.2em] text-text-muted">{type==='income'?'INCOME RECEIVED':'EXPENSE RECORDED'}</p>
      <p className={type==='income'?'mt-2 text-3xl font-black text-green-300':'mt-2 text-3xl font-black text-red-300'}>{type==='income'?'+':'−'}{formatCurrency(amount)}</p>
    </div>
    <style>{'@keyframes coinPop{0%{transform:scale(.2) rotateY(0);opacity:0}70%{transform:scale(1.15) rotateY(540deg);opacity:1}100%{transform:scale(1) rotateY(720deg)}}'}</style>
  </div>
}

export function MoneyRain({ trigger, type = 'income' }: { trigger: boolean; type?: 'income' | 'expense' }) {
  const [active,setActive]=useState(false)
  useEffect(()=>{
    if(!trigger)return
    setActive(true)
    const timer=window.setTimeout(()=>setActive(false),2600)
    return ()=>window.clearTimeout(timer)
  },[trigger])
  if(!active)return null
  return <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
    {Array.from({length:22},(_,i)=><span key={i} className="money-particle" style={{left:String((i*43)%100)+'%',top:'-24px',animationDelay:String((i%8)*.1)+'s',borderColor:type==='income'?'#6de8b9':'#ef9a9a'}}/>)}
  </div>
}
