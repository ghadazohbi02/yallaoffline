import type { Tables } from '@/integrations/supabase/types';
import hero from '@/assets/hero.jpg.asset.json';
import pottery from '@/assets/pottery.jpg.asset.json';
import painting from '@/assets/painting.jpg.asset.json';
export type Activity = Tables<'activities'>;
export const images: Record<string,string> = { hero: hero.url, pottery: pottery.url, painting: painting.url };
export function activityImage(a: {image_key:string;image_url?:string|null}) { return a.image_url || images[a.image_key] || hero.url; }
export function priceLabel(a: {price_amount:number|null;currency?:string}) { return a.price_amount===null ? 'Contact to confirm price' : a.price_amount===0 ? 'Free' : `${a.currency==='USD'||!a.currency?'$':a.currency+' '}${a.price_amount}`; }
export function availability(a: {capacity:number|null;confirmed_count:number;status:string}) { if(a.status!=='Available'||a.capacity===null) return 'Awaiting Confirmation'; const n=a.capacity-a.confirmed_count; return n<=0?'Fully Booked':n<=3?'Almost Full':'Available'; }
export function eligible(age:number,min=14,max=18) { return Number.isInteger(age)&&age>=min&&age<=max&&age>=14&&age<=18; }
export const categories = ['All','Pottery','Painting','Drawing','Crafts & DIY','Sports','Outdoor Activities','Horse Riding','Social Activities','Workshops'];
export const locations = ['All locations','Tripoli','Mina','Tabbaneh','Bab al-Ramel','Abu Samra','Dam w Farez'];
export type Filters = {search:string;category:string;location:string;price:string;age:string;availability:string;date:string;group:string};
export const emptyFilters:Filters={search:'',category:'All',location:'All locations',price:'Any price',age:'All ages',availability:'Any availability',date:'Any date',group:'All'};
export function filterActivities(items:Activity[],f:Filters,now=new Date()) { return items.filter(a=>{
 const query=f.search.trim().toLowerCase(); if(query&&!`${a.title} ${a.neighborhood} ${a.category}`.toLowerCase().includes(query))return false;
 if(f.category!=='All'&&a.category!==f.category)return false;
 if(f.group!=='All'&&a.group_name!==f.group)return false;
 if(f.location!=='All locations'&&a.neighborhood!==f.location)return false;
 const p=a.price_amount;
 if(f.price==='Free'&&p!==0)return false;
 if(f.price==='Contact to confirm'&&p!==null)return false;
 if(f.price==='Under $5'&&(p===null||p<=0||p>=5))return false;
 if(f.price==='$5–$10'&&(p===null||p<5||p>10))return false;
 if(f.price==='$10–$20'&&(p===null||p<=10||p>20))return false;
 if(f.price==='Above $20'&&(p===null||p<=20))return false;
 if(f.age!=='All ages'){const [min,max]=f.age.split('–').map(Number);if(min===undefined||max===undefined||a.min_age>min||a.max_age<max)return false;}
 if(f.availability!=='Any availability'&&availability(a)!==f.availability)return false;
 if(f.date!=='Any date'){if(!a.starts_at)return false;const d=new Date(a.starts_at);if(d<now)return false;if(f.date==='This Week'){const end=new Date(now);end.setDate(now.getDate()+(7-((now.getDay()+6)%7)));end.setHours(0,0,0,0);if(d>=end)return false;}if(f.date==='This Month'&&(d.getMonth()!==now.getMonth()||d.getFullYear()!==now.getFullYear()))return false;}
 return true;
 }); }
export function pageHead(title:string,description:string){return {meta:[{title:`${title} | Yalla Offline`},{name:'description',content:description},{property:'og:title',content:`${title} | Yalla Offline`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]};}
