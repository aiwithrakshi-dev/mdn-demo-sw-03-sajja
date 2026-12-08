/*! Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ */
import { useQuery } from '@tanstack/react-query';
export interface User{id:string;email:string;name:string;role:string;orgId:string;orgName:string}
export interface Store{id:string;name:string;platform:string;location:string;productCount:number;variantCount:number;score:number;readyCount:number;blockingCount:number;lastImport:string}
export interface Suggestion{id:string;field:string;value:string;source:string;confidence:number;evidence:string;status:string}
export interface Product{id:string;storeId:string;title:string;sku:string;category:string;image:string;price:number;stock:number;score:number;blocking:boolean;status:string;material:string;color:string;size:string;description:string;origin:string;suggestions:Suggestion[];checks:{key:string;label:string;status:string;weight:number}[];variants:Record<string,unknown>[];declarations:Record<string,string>;fixes:Record<string,unknown>[]}
export async function api<T=any>(path:string,body?:unknown,method?:string):Promise<T>{const r=await fetch('/api/v1'+path,{credentials:'include',method:method??(body?'POST':'GET'),headers:{'Content-Type':'application/json','X-Requested-With':'XMLHttpRequest'},...(body?{body:JSON.stringify(body)}:{})});const data=await r.json();if(!r.ok)throw new Error(data.error?.message??'The request could not be completed.');return data;}
export function useApi<T=any>(path:string){return useQuery<T>({queryKey:[path],queryFn:()=>api<T>(path),retry:1});}
export const money=(value:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);
