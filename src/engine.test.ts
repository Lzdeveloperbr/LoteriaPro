import {describe,it,expect} from 'vitest';
import {combinations,combinationsExact,validateTicket,jackpotOdds,LOTTERIES} from './engine';
describe('combinatória',()=>{
 it('calcula combinações conhecidas',()=>{expect(combinations(60,6)).toBe(50063860);expect(combinations(25,15)).toBe(3268760);expect(combinationsExact(100,20)).toBe(535983370403809682970n);});
});
describe('regras por modalidade',()=>{
 it('valida apostas simples e múltiplas',()=>{expect(validateTicket('mega',{numbers:[1,2,3,4,5,6]}).valid).toBe(true);expect(validateTicket('mega',{numbers:[1,2,3,4,5]}).valid).toBe(false);expect(validateTicket('facil',{numbers:Array.from({length:15},(_,i)=>i+1)}).valid).toBe(true);});
 it('exige 50 dezenas na Lotomania',()=>{expect(validateTicket('mania',{numbers:Array.from({length:50},(_,i)=>i)}).valid).toBe(true);expect(validateTicket('mania',{numbers:Array.from({length:49},(_,i)=>i)}).valid).toBe(false);});
 it('valida extras de Dia de Sorte e +Milionária',()=>{expect(validateTicket('dia',{numbers:[1,2,3,4,5,6,7],month:12}).valid).toBe(true);expect(validateTicket('milhao',{numbers:[1,2,3,4,5,6],trevos:[2,5]}).valid).toBe(true);});
 it('valida colunas do Super Sete',()=>{expect(validateTicket('super',{columns:[[1],[2],[3],[4],[5],[6],[7]]}).valid).toBe(true);expect(validateTicket('super',{columns:[[1],[2,3],[3,4],[4,5],[5,6,7],[6,7,8],[7,8]]}).valid).toBe(false);});
 it('mantém parâmetros para as nove modalidades',()=>{expect(Object.keys(LOTTERIES)).toHaveLength(9);});
});
describe('probabilidade da faixa principal',()=>{
 it('Mega-Sena simples: 1 em 50.063.860',()=>{expect(jackpotOdds('mega',{numbers:[1,2,3,4,5,6]})).toBe(50063860);});
 it('Super Sete simples: 1 em 10 milhões',()=>{expect(jackpotOdds('super',{columns:[[1],[2],[3],[4],[5],[6],[7]]})).toBe(10_000_000);});
});
