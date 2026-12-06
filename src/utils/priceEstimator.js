import {formatCurrency} from './currency'
export async function estimatePrice(name='',quantity=1,city='',link=''){
 const response=await fetch('/api/estimate-price',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,quantity:Number(quantity)||1,city,link})})
 const payload=await response.json().catch(()=>({}))
 if(!response.ok)throw new Error(payload.error||'Não foi possível estimar o preço agora.')
 const min=Number(payload.min),max=Number(payload.max),average=Number(payload.average)
 if(!Number.isFinite(min)||!Number.isFinite(max)||!Number.isFinite(average)||min<=0||max<min||average<min||average>max)throw new Error('A estimativa retornou valores inválidos. Tente novamente.')
 return {min,max,average,minLabel:formatCurrency(min),maxLabel:formatCurrency(max),averageLabel:formatCurrency(average)}
}
