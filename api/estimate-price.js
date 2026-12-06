const GEMINI_API_URL='https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent'
const MODEL='gemini-3.5-flash-lite'
function send(res,status,body){return res.status(status).setHeader('Content-Type','application/json; charset=utf-8').json(body)}
function extractText(data){
 const parts=data.candidates?.[0]?.content?.parts||[]
 return parts.filter(part=>typeof part.text==='string').map(part=>part.text).join('\n')
}
function parseRange(text){
 const cleaned=String(text||'').trim().replace(/^\uFEFF/,'')
 let parsed
 try{parsed=JSON.parse(cleaned)}catch{
  const match=cleaned.match(/\{[\s\S]*\}/)
  if(!match)throw new Error('Resposta sem JSON válido')
  parsed=JSON.parse(match[0])
 }
 const min=Number(parsed.min),max=Number(parsed.max),average=Number(parsed.average)
 if(!Number.isFinite(min)||!Number.isFinite(max)||!Number.isFinite(average)||min<=0||max<min||average<min||average>max)throw new Error('Faixa de preço inválida')
 return {min:Number(min.toFixed(2)),max:Number(max.toFixed(2)),average:Number(average.toFixed(2))}
}
export default async function handler(req,res){
 if(req.method!=='POST')return send(res,405,{error:'Método não permitido.'})
 if(!process.env.GEMINI_API_KEY)return send(res,503,{error:'Estimativa indisponível: configure a chave da API no servidor.'})
 const {name,quantity=1,city,link=''}=req.body||{}
 const qty=Number(quantity)
 if(typeof name!=='string'||!name.trim())return send(res,400,{error:'Informe o nome do produto.'})
 if(!Number.isFinite(qty)||qty<=0||qty>10000)return send(res,400,{error:'Informe uma quantidade válida.'})
 if(typeof city!=='string'||!city.trim())return send(res,400,{error:'Informe sua cidade em Ajustes para estimar os preços.'})
 const input=[
  'Estime o preço de mercado no Brasil para o produto descrito, considerando a cidade informada e o contexto de quantidade.',
  'Retorne exclusivamente um objeto JSON válido, sem Markdown, texto adicional ou explicações, com exatamente três propriedades numéricas: min, max e average.',
  'Os três valores devem ser preços em reais (BRL) POR UNIDADE, com no máximo duas casas decimais. min deve ser menor ou igual a average, e average menor ou igual a max.',
  'Use uma faixa plausível de preço praticado no varejo local; não invente precisão e não confunda quantidade total com preço unitário.',
  'Produto: '+name.trim(),
  'Quantidade desejada: '+qty,
  'Cidade: '+city.trim(),
  link&&typeof link==='string'?'Link de referência fornecido (use apenas como contexto textual, não afirme que o abriu): '+link.slice(0,1000):''
 ].filter(Boolean).join('\n')
 let upstream
 try{
  upstream=await fetch(GEMINI_API_URL,{method:'POST',headers:{'x-goog-api-key':process.env.GEMINI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({contents:[{role:'user',parts:[{text:input}]}],generationConfig:{responseMimeType:'application/json',responseSchema:{type:'OBJECT',properties:{min:{type:'NUMBER'},max:{type:'NUMBER'},average:{type:'NUMBER'}},required:['min','max','average']},maxOutputTokens:250,temperature:0.2}}),signal:AbortSignal.timeout(25000)})
 }catch(error){return send(res,502,{error:'Não foi possível conectar ao serviço de estimativa. Informe o preço manualmente.'})}
 const data=await upstream.json().catch(()=>null)
 if(!upstream.ok){console.error('Gemini API error:',upstream.status,data?.error?.message||data?.error||'request failed');return send(res,502,{error:'O serviço de estimativa está indisponível no momento. Informe o preço manualmente.'})}
 try{return send(res,200,parseRange(extractText(data)))}catch(error){console.error('Gemini response parsing error:',error.message);return send(res,502,{error:'Não foi possível interpretar a estimativa. Informe o preço manualmente.'})}
}
