import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from 'react';
import { getTenant, type Service, type Tenant } from './tenant';
import { supabase } from './lib/supabase';
import PlatformAdminApp from './PlatformAdminApp';

type Draft={serviceId:string;date:string;time:string;name:string;phone:string;car:string};
type SavedBooking=Draft&{id:string;tenantSlug:string;createdAt:string;status:string;accessToken?:string;price:number};
type DbBooking={id:string;customer_name:string;customer_phone:string;car_label:string;status:string;start_at:string;price_snapshot:number};
const STORE='sgx-demo-bookings-v1',pad=(n:number)=>String(n).padStart(2,'0');
const localDate=(d:Date)=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const addDays=(n:number)=>{const d=new Date();d.setDate(d.getDate()+n);return localDate(d)};
const money=(n:number)=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
const readDemo=():SavedBooking[]=>{try{return JSON.parse(localStorage.getItem(STORE)||'[]')}catch{return []}};
const writeDemo=(items:SavedBooking[])=>localStorage.setItem(STORE,JSON.stringify(items));
const dateLabel=(s:string)=>new Date(s+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',weekday:'short'});
const slots=Array.from({length:18},(_,i)=>pad(9+Math.floor(i/2))+':'+(i%2?'30':'00'));

function App(){
 const path=window.location.pathname;
 if(path==='/platform-admin'||path.startsWith('/platform-admin/'))return <PlatformAdminApp/>;
 const slug=path.match(/\/s\/([^/]+)/)?.[1]||'graphite-detailing';
 const tenant=getTenant(slug),owner=/\/owner\/?$/.test(path);
 if(!tenant)return <main className="app-shell"><section className="page-section"><p className="eyebrow">404 / TENANT NOT FOUND</p><h1>Студия не найдена</h1></section></main>;
 return owner?<OwnerApp tenant={tenant}/>:<ClientApp tenant={tenant}/>;
}

function ClientApp({tenant:initialTenant}:{tenant:Tenant}){
 const [tenant,setTenant]=useState<Tenant>(initialTenant);
 useEffect(()=>{if(!supabase)return;let active=true;supabase.from('tenant_site_published_content').select('content').eq('tenant_id',initialTenant.id).maybeSingle().then(({data})=>{if(active&&data?.content)setTenant({...initialTenant,...(data.content as Partial<Tenant>)});});return()=>{active=false};},[initialTenant.id]);
 const [screen,setScreen]=useState<'home'|'services'|'booking'|'contacts'>('home');
 const [draft,setDraft]=useState<Draft>({serviceId:'',date:addDays(1),time:'',name:'',phone:'',car:''});
 const [slotsNow,setSlotsNow]=useState<string[]>(slots),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [success,setSuccess]=useState<SavedBooking|null>(null);
 const demo=tenant.mode==='preview'||!supabase;
 const selected=tenant.services.find(s=>s.id===draft.serviceId);
 const days=useMemo(()=>Array.from({length:14},(_,i)=>addDays(i+1)),[]);
 const update=(key:keyof Draft,value:string)=>setDraft(v=>({...v,[key]:value}));
 useEffect(()=>{if(!selected||demo)return;let alive=true;(async()=>{const {data,error}=await supabase!.rpc('get_public_slots',{p_tenant_slug:tenant.slug,p_service_id:selected.id,p_date:draft.date});if(!alive)return;if(error){setError('Не удалось загрузить свободное время.');return;}setSlotsNow((data||[]).map((x:{start_at:string})=>new Date(x.start_at).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',timeZone:tenant.timezone})));})();return()=>{alive=false}},[draft.date,selected?.id,demo,tenant.slug,tenant.timezone]);
 const choose=(s:Service)=>{setDraft(v=>({...v,serviceId:s.id,time:''}));setScreen('booking');setError('')};
 const submit=async()=>{
  if(!selected||!draft.time||draft.name.trim().length<2||draft.phone.replace(/\D/g,'').length<10||draft.car.trim().length<2){setError('Заполните все поля и проверьте номер телефона.');return;}
  setBusy(true);setError('');
  try{
   let result:SavedBooking;
   if(demo){result={...draft,id:crypto.randomUUID(),tenantSlug:tenant.slug,createdAt:new Date().toISOString(),status:'Заявка получена',price:selected.priceFrom,accessToken:crypto.randomUUID()};writeDemo([result,...readDemo()]);}
   else{const start=new Date(draft.date+'T'+draft.time+':00');const {data,error}=await supabase!.rpc('create_public_booking',{p_tenant_slug:tenant.slug,p_service_id:selected.id,p_start_at:start.toISOString(),p_customer_name:draft.name.trim(),p_customer_phone:draft.phone.trim(),p_car_label:draft.car.trim(),p_idempotency_key:crypto.randomUUID()});if(error)throw new Error(error.message.includes('slot_unavailable')?'Это время уже заняли. Выберите другое.':'Не удалось создать запись. Повторите попытку.');result={...draft,id:data.booking_id,tenantSlug:tenant.slug,createdAt:new Date().toISOString(),status:'Подтверждена',price:data.price,accessToken:data.access_token};}
   setSuccess(result);
  }catch(e){setError(e instanceof Error?e.message:'Произошла ошибка.')}finally{setBusy(false)}
 };
 return <main className="app-shell" style={{'--accent':tenant.accent} as CSSProperties}>
 <header className="topbar"><a className="wordmark" href={'/s/'+tenant.slug+'/'}>{tenant.logoText}<span className="accent-dot">.</span></a><span className="live-dot">{demo?'DEMO PREVIEW':'ONLINE BOOKING'}</span><a className="owner-link" href={'/s/'+tenant.slug+'/owner/'}>Кабинет ↗</a></header>
 {screen==='home'&&<><section className="hero" style={{backgroundImage:'linear-gradient(90deg,#05080ee8,#05080e24),linear-gradient(0deg,#05080e99,transparent 65%),url("'+tenant.heroImage+'")'}}><div className="hero-copy"><p className="eyebrow">ДЕТЕЙЛИНГ · УХОД · ЗАЩИТА</p><h1>{tenant.tagline}</h1><p>{tenant.description}</p><button className="primary-btn" onClick={()=>setScreen('services')}>Выбрать услугу ↗</button></div><div className="hero-index">01 <span>/ {tenant.logoText}</span></div></section>
 <div className="trust-row"><div>✳<b>Профессиональный уход</b><small>Проверенные технологии</small></div><div>◷<b>По записи</b><small>Удобное время визита</small></div><div>◇<b>Внимание к деталям</b><small>Индивидуальный подход</small></div></div>
 <div className="section-head"><div><p className="eyebrow">01 — НАШИ РАБОТЫ</p><h2>Результат говорит сам.</h2></div><button className="text-btn" onClick={()=>setScreen('services')}>Все услуги ↗</button></div><div className="gallery">{tenant.gallery.map((img,i)=><div className="gallery-card" key={img+i} style={{backgroundImage:'url("'+img+'")'}}><span>0{i+1} / DETAILING</span></div>)}</div>
 <div className="info-card"><div><p className="eyebrow">02 — ВАШ ВИЗИТ</p><h3>Запланируйте уход за автомобилем</h3><p>Выберите услугу и подходящее время — это займёт пару минут.</p></div><button className="round-arrow" onClick={()=>setScreen('services')}>↗</button></div></>}
 {screen==='services'&&<section className="page-section"><p className="eyebrow">01 — НАПРАВЛЕНИЯ</p><h1>Выберите услугу</h1><p className="muted">Продолжительность и итоговая стоимость могут зависеть от состояния автомобиля.</p><div className="service-list">{tenant.services.map(s=><button className="service-card" key={s.id} onClick={()=>choose(s)}><div><span className="eyebrow">{s.category}</span><h3>{s.name}</h3><p>{s.description}</p><small>◷ {s.durationMinutes>=1440?Math.round(s.durationMinutes/1440)+' дн.':s.durationMinutes+' мин.'}</small></div><strong>от {money(s.priceFrom)} ↗</strong></button>)}</div></section>}
 {screen==='booking'&&<section className="page-section booking-page"><button className="back-btn" onClick={()=>setScreen('services')}>← Все услуги</button><p className="eyebrow">02 — ОНЛАЙН-ЗАПИСЬ</p><h1>Ваш визит.</h1><div className="booking-summary"><div><span>УСЛУГА</span><b>{selected?.name||'Не выбрана'}</b></div><div><span>СТОИМОСТЬ ОТ</span><b>{selected?money(selected.priceFrom):'—'}</b></div><div><span>ВРЕМЯ</span><b>{selected?selected.durationMinutes+' мин.':'—'}</b></div></div>
 <label className="field-label">Дата визита<select value={draft.date} onChange={e=>{update('date',e.target.value);update('time','')}}>{days.map(d=><option key={d} value={d}>{dateLabel(d)}</option>)}</select></label>
 <div className="field-label"><span>Свободное время</span><div className="slots">{slotsNow.map(t=><button type="button" className={'slot '+(draft.time===t?'active':'')} key={t} onClick={()=>update('time',t)}>{t}</button>)}</div>{!slotsNow.length&&<small className="muted">Свободного времени нет — выберите другой день.</small>}</div>
 <div className="form-grid"><label className="field-label">Ваше имя<input autoComplete="name" value={draft.name} onChange={e=>update('name',e.target.value)} placeholder="Как к вам обращаться"/></label><label className="field-label">Телефон<input autoComplete="tel" type="tel" value={draft.phone} onChange={e=>update('phone',e.target.value)} placeholder="+7 900 000-00-00"/></label><label className="field-label full">Автомобиль<input value={draft.car} onChange={e=>update('car',e.target.value)} placeholder="Марка и модель, например BMW X5"/></label></div>
 {error&&<p className="error-text" role="alert">{error}</p>}{demo&&<p className="notice">Демо-режим: заявка сохранится только в этом браузере. Для реальных записей подключите Supabase и переключите студию в live.</p>}
 <button className="primary-btn wide" disabled={busy||!selected||!draft.time} onClick={submit}>{busy?'Отправляем…':'Подтвердить запись ↗'}</button><p className="fineprint">Контактные данные используются для организации визита.</p></section>}
 {screen==='contacts'&&<section className="page-section"><p className="eyebrow">03 — КОНТАКТЫ</p><h1>Будем на связи.</h1><div className="owner-panel"><p>{tenant.address}</p><p>{tenant.phone}</p><p className="muted">Часы работы: {tenant.openingHours['1']||'По предварительной записи'}</p><button className="primary-btn" onClick={()=>setScreen('services')}>Записаться ↗</button></div></section>}
 <nav className="bottom-nav"><button className={'nav-item '+(screen==='home'?'active':'')} onClick={()=>setScreen('home')}>⌂<span>Главная</span></button><button className={'nav-item '+(['services','booking'].includes(screen)?'active':'')} onClick={()=>setScreen('services')}>◇<span>Услуги</span></button><button className={'nav-item '+(screen==='contacts'?'active':'')} onClick={()=>setScreen('contacts')}>◌<span>Контакты</span></button></nav>
 <footer><span>© {tenant.name.toUpperCase()}</span><a href={'/s/'+tenant.slug+'/owner/'}>Кабинет студии ↗</a></footer>
 {success&&<div className="success-overlay"><section className="success-card"><div className="success-icon">✓</div><p className="eyebrow">ЗАЯВКА СОЗДАНА</p><h2>Вы записаны.</h2><p>{dateLabel(success.date)} в {success.time}<br/>{selected?.name}<br/>{success.car}</p><div className="access-code"><span>КОД ДОСТУПА К ЗАПИСИ</span><b>{success.accessToken}</b></div><p className="muted">{demo?'Демо-запись хранится только на этом устройстве.':'Сохраните код для управления записью.'}</p><button className="primary-btn wide" onClick={()=>{setSuccess(null);setScreen('home')}}>Готово</button></section></div>}
 </main>;
}

function OwnerApp({tenant}:{tenant:Tenant}){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[logged,setLogged]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[bookings,setBookings]=useState<DbBooking[]>([]),[tab,setTab]=useState<'bookings'|'services'|'settings'>('bookings');
 const demo=tenant.mode==='preview'||!supabase;
 const load=async()=>{if(demo){setBookings(readDemo().filter(x=>x.tenantSlug===tenant.slug).map(x=>({id:x.id,customer_name:x.name,customer_phone:x.phone,car_label:x.car,status:x.status,start_at:new Date(x.date+'T'+x.time+':00').toISOString(),price_snapshot:x.price})));return;}const {data,error}=await supabase!.from('bookings').select('id,customer_name,customer_phone,car_label,status,start_at,price_snapshot').eq('tenant_id',tenant.id).order('start_at',{ascending:true});if(error){setError('Не удалось загрузить записи. Проверьте права владельца.');return;}setBookings((data||[]) as DbBooking[]);};
 useEffect(()=>{if(demo){setLogged(true);void load()}else{supabase!.auth.getSession().then(({data})=>{if(data.session){setLogged(true);void load()}})}},[]);
 const login=async(e:FormEvent)=>{e.preventDefault();if(!supabase)return;setBusy(true);setError('');const {error}=await supabase.auth.signInWithPassword({email,password});if(error)setError('Не удалось войти. Проверьте email и пароль.');else{setLogged(true);await load()}setBusy(false)};
 const logout=async()=>{if(supabase&&!demo)await supabase.auth.signOut();setLogged(false)};
 return <main className="app-shell owner-shell" style={{'--accent':tenant.accent} as React.CSSProperties}><header className="topbar"><a className="wordmark" href={'/s/'+tenant.slug+'/'}>{tenant.logoText}<span className="accent-dot">.</span></a><span className="live-dot">OWNER WORKSPACE</span><button className="owner-link" onClick={logout}>Выйти</button></header>
 {!logged?<section className="page-section login-card"><p className="eyebrow">ДОСТУП ВЛАДЕЛЬЦА</p><h1>Вход в кабинет.</h1><form onSubmit={login}><label className="field-label">Email<input type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label className="field-label">Пароль<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>{error&&<p className="error-text">{error}</p>}<button className="primary-btn wide" disabled={busy}>{busy?'Входим…':'Войти ↗'}</button></form></section>:<section className="owner-main"><p className="eyebrow">ПАНЕЛЬ УПРАВЛЕНИЯ / {tenant.name.toUpperCase()}</p><h1>Добрый день.</h1><p className="muted">{demo?'Демо-кабинет: данные хранятся локально.':'Ваши записи и показатели студии.'}</p><div className="stats-grid"><div className="stat"><span>ВСЕГО ЗАПИСЕЙ</span><strong>{bookings.length}</strong><small>За всё время</small></div><div className="stat"><span>ОЖИДАЮТ</span><strong>{bookings.filter(b=>['Заявка получена','pending','confirmed'].includes(b.status)).length}</strong><small>Требуют внимания</small></div><div className="stat"><span>ЗАВЕРШЕНО</span><strong>{bookings.filter(b=>b.status==='completed').length}</strong><small>Фактические визиты</small></div></div>
 <div className="owner-tabs"><button className={tab==='bookings'?'selected':''} onClick={()=>setTab('bookings')}>Записи</button><button className={tab==='services'?'selected':''} onClick={()=>setTab('services')}>Услуги</button><button className={tab==='settings'?'selected':''} onClick={()=>setTab('settings')}>Студия</button></div>
 {tab==='bookings'&&<div className="owner-panel"><div className="panel-title"><h2>Ближайшие записи</h2><button className="text-btn" onClick={()=>void load()}>Обновить ↻</button></div>{error&&<p className="error-text">{error}</p>}{bookings.length===0?<p className="muted">Пока нет записей. Новые заявки появятся здесь.</p>:bookings.map(b=><article className="owner-booking" key={b.id}><div className="booking-line"><b>{new Date(b.start_at).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</b><span className="status">{b.status}</span></div><strong>{b.customer_name} · {b.car_label}</strong><span>{b.customer_phone}</span><small>{money(b.price_snapshot)}</small></article>)}</div>}
 {tab==='services'&&<div className="owner-panel"><h2>Услуги и цены</h2>{tenant.services.map(s=><div className="owner-service" key={s.id}><div><b>{s.name}</b><span>{s.durationMinutes} мин. · {s.category}</span></div><strong>{money(s.priceFrom)}</strong></div>)}<p className="muted">Редактирование каталога подключается через защищённые операции Supabase.</p></div>}
 {tab==='settings'&&<div className="owner-panel"><h2>Параметры студии</h2><p>{tenant.address}</p><p>{tenant.phone}</p><p className="muted">Часовой пояс: {tenant.timezone}</p><p className="muted">Режим: {demo?'Preview':'Live'}</p><p className="muted">График, ресурсы и фотографии будут добавлены следующим этапом.</p></div>}</section>}
 <footer><a href={'/s/'+tenant.slug+'/'}>← Вернуться на сайт</a><span>SECURE OWNER AREA</span></footer></main>;
}
export default App;
