import {formatCurrency} from './currency'

// Integração futura: o frontend chamará um endpoint próprio no servidor.
// O servidor fará a chamada a https://api.meta.ai/v1 e manterá a credencial fora do navegador.
// Endpoint sugerido para o backend: POST /api/price-estimate.
const ranges=[
 {terms:['geladeira','refrigerador'],min:1800,max:4200},
 {terms:['sofa','sofá'],min:900,max:3500},
 {terms:['tv','televisao','televisão'],min:1000,max:3200},
 {terms:['cama','colchao','colchão'],min:700,max:2600},
 {terms:['microondas','micro-ondas'],min:450,max:1100},
 {terms:['filtro','purificador'],min:80,max:550},
 {terms:['torneira'],min:60,max:450},
 {terms:['pneu'],min:280,max:850},
 {terms:['tinta'],min:90,max:380},
 {terms:['mesa'],min:250,max:1600}
]
export async function estimatePriceMock(name='',link=''){
 await new Promise(resolve=>setTimeout(resolve,400))
 const source=(name+' '+link).toLowerCase()
 const match=link.match(/[?&](?:price|preco|valor)=([0-9]+(?:[.,][0-9]{1,2})?)/i)
 if(match){const value=Number(match[1].replace(',','.'));if(value>0)return {min:value*.95,max:value*1.05,average:value,minLabel:formatCurrency(value*.95),maxLabel:formatCurrency(value*1.05),source:'link simulado'}}
 const found=ranges.find(entry=>entry.terms.some(term=>source.includes(term)))
 const min=found?.min??80,max=found?.max??600,average=(min+max)/2
 return {min,max,average,minLabel:formatCurrency(min),maxLabel:formatCurrency(max),source:'estimativa simulada'}
}
