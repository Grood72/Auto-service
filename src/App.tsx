import { useState } from 'react';

const services = [
  { name: 'Комплексная мойка', detail: 'Бережная мойка кузова и уборка салона', price: 'от 3 500 ₽', time: '2 часа' },
  { name: 'Полировка кузова', detail: 'Восстановление блеска и глубины цвета', price: 'от 12 000 ₽', time: '1 день' },
  { name: 'Керамическое покрытие', detail: 'Защита лакокрасочного покрытия', price: 'от 18 000 ₽', time: '1–2 дня' }
];

export default function App() {
  const [menu, setMenu] = useState<'home' | 'services' | 'contacts'>('home');
  const [showBooking, setShowBooking] = useState(false);
  return <main className="shell">
    <header className="topbar"><a className="brand" href="#" onClick={() => setMenu('home')}>GRAPHITE<span>.</span></a><span className="status"><i /> ДЕТЕЙЛИНГ-СТУДИЯ</span><button className="menu-btn" onClick={() => setMenu(menu === 'services' ? 'home' : 'services')}>Услуги ↗</button></header>
    {menu === 'home' && <>
      <section className="hero"><div className="hero-shade" /><div className="hero-content"><p className="eyebrow">ДЕТЕЙЛИНГ · УХОД · ЗАЩИТА</p><h1>Уход, который<br/><em>видно.</em></h1><p className="lead">Профессиональный детейлинг и бережное отношение к вашему автомобилю.</p><button className="primary" onClick={() => setShowBooking(true)}>Записаться на услугу <b>↗</b></button></div><div className="hero-note">01 / GRAPHITE DETAILING</div></section>
      <section className="intro"><div><p className="eyebrow">01 — НАШ ПОДХОД</p><h2>Точность в каждой<br/>детали.</h2></div><p>Работаем с вниманием к материалам, технологиям и результату. Подбираем решение под состояние и задачи вашего автомобиля.</p></section>
    </>}
    {menu === 'services' && <section className="content"><p className="eyebrow">02 — НАПРАВЛЕНИЯ</p><h1>Наши услуги</h1>{services.map((s) => <article className="service" key={s.name}><div><h2>{s.name}</h2><p>{s.detail}</p><small>{s.time}</small></div><strong>{s.price}</strong></article>)}</section>}
    {menu === 'contacts' && <section className="content"><p className="eyebrow">03 — КОНТАКТЫ</p><h1>Будем на связи.</h1><p className="lead">Оставьте заявку — обсудим задачу и подберём подходящий уход для автомобиля.</p><button className="primary" onClick={() => setShowBooking(true)}>Оставить заявку ↗</button></section>}
    <section className="tiles"><div><span>01</span><b>Деликатный уход</b><small>Профессиональные материалы</small></div><div><span>02</span><b>Внимание к деталям</b><small>Контроль каждого этапа</small></div><div><span>03</span><b>Честный подход</b><small>Подбор решения под задачу</small></div></section>
    <footer><span>© GRAPHITE DETAILING</span><nav><button onClick={() => setMenu('home')}>Главная</button><button onClick={() => setMenu('services')}>Услуги</button><button onClick={() => setMenu('contacts')}>Контакты</button></nav></footer>
    {showBooking && <div className="modal-backdrop" onClick={() => setShowBooking(false)}><section className="modal" onClick={e => e.stopPropagation()}><button className="close" onClick={() => setShowBooking(false)}>×</button><p className="eyebrow">ЗАПИСЬ</p><h2>Оставить заявку</h2><p>Форма онлайн-записи пока находится в разработке. Напишите нам, чтобы согласовать услугу и время.</p><a className="primary link-btn" href="tel:+70000000000">Связаться со студией ↗</a></section></div>}
  </main>;
}
