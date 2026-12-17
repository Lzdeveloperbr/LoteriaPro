export type LotteryId = 'mega'|'facil'|'quina'|'mania'|'dupla'|'time'|'dia'|'super'|'milhao';
export interface LotteryRule {
  id: LotteryId; name: string; min: number; max: number;
  minPicks: number; maxPicks: number; drawPicks: number;
  drawsPerContest: number; format: 'pool'|'columns';
  extras?: { month?: boolean; trevos?: { min: number; max: number; pick: number }; team?: boolean };
}
export interface Ticket {
  numbers?: number[];
  columns?: number[][];
  month?: number;
  trevos?: number[];
  team?: string;
}
export interface Validation { valid: boolean; errors: string[]; }

export const LOTTERIES: Record<LotteryId, LotteryRule> = {
  mega: {id:'mega',name:'Mega-Sena',min:1,max:60,minPicks:6,maxPicks:20,drawPicks:6,drawsPerContest:1,format:'pool'},
  facil: {id:'facil',name:'Lotofácil',min:1,max:25,minPicks:15,maxPicks:20,drawPicks:15,drawsPerContest:1,format:'pool'},
  quina: {id:'quina',name:'Quina',min:1,max:80,minPicks:5,maxPicks:15,drawPicks:5,drawsPerContest:1,format:'pool'},
  mania: {id:'mania',name:'Lotomania',min:0,max:99,minPicks:50,maxPicks:50,drawPicks:20,drawsPerContest:1,format:'pool'},
  dupla: {id:'dupla',name:'Dupla Sena',min:1,max:50,minPicks:6,maxPicks:15,drawPicks:6,drawsPerContest:2,format:'pool'},
  time: {id:'time',name:'Timemania',min:1,max:80,minPicks:10,maxPicks:10,drawPicks:7,drawsPerContest:1,format:'pool',extras:{team:true}},
  dia: {id:'dia',name:'Dia de Sorte',min:1,max:31,minPicks:7,maxPicks:15,drawPicks:7,drawsPerContest:1,format:'pool',extras:{month:true}},
  super: {id:'super',name:'Super Sete',min:0,max:9,minPicks:7,maxPicks:21,drawPicks:7,drawsPerContest:1,format:'columns'},
  milhao: {id:'milhao',name:'+Milionária',min:1,max:50,minPicks:6,maxPicks:12,drawPicks:6,drawsPerContest:1,format:'pool',extras:{trevos:{min:1,max:6,pick:2}}}
};

export function combinationsExact(n:number,k:number):bigint {
  if (!Number.isInteger(n)||!Number.isInteger(k)||n<0||k<0||k>n) return 0n;
  k=Math.min(k,n-k); let value=1n;
  for(let i=1;i<=k;i++) value=value*BigInt(n-k+i)/BigInt(i);
  return value;
}
export function combinations(n:number,k:number):number { return Number(combinationsExact(n,k)); }
function uniqueInRange(values:number[],min:number,max:number,label:string,errors:string[]) {
  if(!Array.isArray(values)) { errors.push(label+': lista ausente.'); return; }
  if(values.some(v=>!Number.isInteger(v)||v<min||v>max)) errors.push(label+': há valores fora do intervalo permitido.');
  if(new Set(values).size!==values.length) errors.push(label+': não pode haver repetição.');
}
export function validateTicket(id:LotteryId,ticket:Ticket):Validation {
  const rule=LOTTERIES[id], errors:string[]=[];
  if(rule.format==='columns') {
    const cols=ticket.columns;
    if(!cols||cols.length!==7) errors.push('Super Sete exige exatamente 7 colunas.');
    else {
      const total=cols.reduce((sum,c)=>sum+c.length,0);
      if(total<7||total>21) errors.push('Marque de 7 a 21 números no total.');
      cols.forEach((col,i)=>{
        uniqueInRange(col,0,9,'Coluna '+(i+1),errors);
        const min=total===7?1:total<=14?1:2;
        const max=total===7?1:total<=14?2:3;
        if(col.length<min||col.length>max) errors.push('Coluna '+(i+1)+': quantidade incompatível com o total de números.');
      });
    }
  } else {
    const nums=ticket.numbers||[];
    if(nums.length<rule.minPicks||nums.length>rule.maxPicks) errors.push(rule.name+': escolha de '+rule.minPicks+' a '+rule.maxPicks+' números.');
    uniqueInRange(nums,rule.min,rule.max,'Números',errors);
  }
  if(rule.extras?.month && (!Number.isInteger(ticket.month)||ticket.month!<1||ticket.month!>12)) errors.push('Informe um mês da sorte entre 1 e 12.');
  if(rule.extras?.trevos) {
    const t=ticket.trevos||[];
    if(t.length!==2) errors.push('+Milionária exige 2 trevos.');
    uniqueInRange(t,1,6,'Trevos',errors);
  }
  if(rule.extras?.team && !ticket.team?.trim()) errors.push('Informe o Time do Coração.');
  return {valid:errors.length===0,errors};
}
export function jackpotOdds(id:LotteryId,ticket:Ticket):number|null {
  const r=LOTTERIES[id];
  if(r.format==='columns') {
    const cols=ticket.columns||[];
    if(cols.length!==7||cols.some(c=>c.length<1||c.length>3)) return null;
    return 10_000_000 / cols.reduce((p,c)=>p*c.length,1);
  }
  const count=ticket.numbers?.length||0;
  if(count<r.minPicks||count>r.maxPicks) return null;
  let denominator=combinations(r.max-r.min+1,r.drawPicks);
  if(id==='mania') return denominator;
  let numerator=combinations(count,r.drawPicks);
  if(id==='dia') { if(!ticket.month||ticket.month<1||ticket.month>12)return null; denominator*=12; }
  if(id==='milhao') { if(!ticket.trevos||ticket.trevos.length!==2)return null; denominator*=combinations(6,2); }
  if(id==='time' && !ticket.team?.trim()) return null;
  if(id==='time') denominator*=80;
  const oneDraw=denominator/numerator;
  return id==='dupla'?oneDraw/2:oneDraw;
}
export function formatOdds(denominator:number|null):string {
  if(denominator===null||!Number.isFinite(denominator)) return 'Indisponível';
  return '1 em '+Math.max(1,Math.round(denominator)).toLocaleString('pt-BR');
}
