'use client';
import {useEffect,useState} from 'react';
type Profile={username?:string;first_name?:string;photo_url?:string};
// Display only. Authorization must use signed initData on the server.
export function useTelegramProfile(){
 const [user,setUser]=useState<Profile|null>(null);
 useEffect(()=>{const read=()=>{const raw=(window as unknown as {Telegram?:{WebApp?:{initDataUnsafe?:{user?:Profile}}}}).Telegram?.WebApp?.initDataUnsafe?.user;if(raw)setUser(raw);};read();const timer=setInterval(read,1000);return()=>clearInterval(timer);},[]);
 return user;
}
export function TelegramAvatar({user}:{user:Profile|null}){
 const [failed,setFailed]=useState(false);
 useEffect(()=>setFailed(false),[user?.photo_url]);
 const url=user?.photo_url;
 return url?.startsWith('https://')&&!failed?<img src={url} alt="Аватар игрока" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>:<span>{(user?.first_name||user?.username||'И').slice(0,1).toUpperCase()}</span>;
}
