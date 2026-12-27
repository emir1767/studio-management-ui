// Günün derslerini öne çıkarır; hafta, aidat ve stüdyo özetlerini yanında gösterir.
import { useCallback, useState } from 'react';
import { money, studioDate } from '../api.js';
import useResource from '../hooks/useResource.js';
import useStudioTime from '../hooks/useStudioTime.js';
import { getDashboardSummary } from '../services/dashboard.service.js';
import { getDuesForPeriod } from '../services/member.service.js';
import { getAllSessions, getTodaySessions } from '../services/session.service.js';
import { Resource } from '../components/Feedback.jsx';
import DayAgenda from '../components/DayAgenda.jsx';
import DueRing from '../components/DueRing.jsx';
import Icon from '../components/Icon.jsx';
import NextLesson from '../components/NextLesson.jsx';
import PilatesArt from '../components/PilatesArt.jsx';
import StatCard from '../components/StatCard.jsx';
import WeekLoad from '../components/WeekLoad.jsx';
import { statuses, summarizeDues } from '../dues.js';
import { monthLabel } from '../month.js';
import { findNextLesson } from '../nextLesson.js';
import { weekDays } from '../week.js';

// Başlıkta günün özetini tek cümleyle söyler.
function describeDay(sessions, now) {
  if (!sessions) return { title: 'Bugünün dersleri', detail: '' };
  if (sessions.length === 0) return { title: 'Bugün ders yok', detail: 'Yeni bir oturum planlayabilirsiniz.' };
  const left = sessions.filter((session) => session.time > now).length;
  return {
    title: `Bugün ${sessions.length} ders var`,
    detail: left ? `${left} ders henüz başlamadı.` : 'Bugünkü derslerin hepsi başladı.',
  };
}

// Salon filtresi yüklenmiş listeyi kullanır; yeniden istek göndermez.
function TodaySchedule({ sessions, now, nextTime, selectedRoom, onRoomChange }) {
  const rooms = [...new Set(sessions.map((session) => session.room))].sort((a, b) => a.localeCompare(b, 'tr'));
  const room = rooms.includes(selectedRoom) ? selectedRoom : '';
  const visible = room ? sessions.filter((session) => session.room === room) : sessions;

  return <>
    {rooms.length > 1 && <div className="room-filter" role="group" aria-label="Salona göre filtrele">
      {['', ...rooms].map((name) => <button key={name} type="button" aria-pressed={room === name} onClick={() => onRoomChange(name)}>{name || 'Tüm salonlar'}</button>)}
    </div>}
    <DayAgenda sessions={visible} now={now} nextTime={nextTime} />
  </>;
}

// Ayın aidat durumunu halka, tutar ve kişi sayılarıyla özetler.
function DuesSummary({ dues }) {
  const summary = summarizeDues(dues);
  return <div className="home-dues">
    <DueRing summary={summary} />
    <ul>{statuses.map(({ id, label }) => <li key={id}><span className={`due-key due-bar-${id}`} aria-hidden="true" />{label}<b>{summary[id].count}</b></li>)}</ul>
    <p className="home-collected">Tahsil edilen <strong>{money(summary.paid.total)}</strong></p>
  </div>;
}

export default function HomePage() {
  const [selectedRoom, setSelectedRoom] = useState('');
  const now = useStudioTime();
  const date = studioDate();
  const week = weekDays(date);
  const period = date.slice(0, 7);
  const loadDues = useCallback((options) => getDuesForPeriod(period, options), [period]);
  const summary = useResource(getDashboardSummary);
  const today = useResource(getTodaySessions);
  const program = useResource(getAllSessions);
  const dues = useResource(loadDues);
  // Saatler 09.00 gibi iki haneli geldiği için metin olarak sıralanabilir.
  const sessions = today.data && [...today.data].sort((a, b) => a.time.localeCompare(b.time));
  const nextToday = sessions?.find((session) => session.time > now);
  const day = describeDay(sessions, now);

  return <>
    <section className="home-hero" aria-labelledby="home-title">
      <p className="hero-eyebrow">Denge Pilates · Stüdyo paneli</p>
      <h1 id="home-title">{day.title}</h1>
      <p>{day.detail}</p>
      <Resource resource={program} empty={null}>
        {(data) => <NextLesson session={findNextLesson(data, date, now)} today={date} now={now} />}
      </Resource>
      <div className="home-actions">
        <a className="button primary" href="#sessions/new"><Icon name="plus" size={18} /> Yeni oturum</a>
        <a className="button hero-button" href="#members/new"><Icon name="member-add" size={18} /> Yeni üye</a>
        <button className="icon-button hero-button" type="button" aria-label="Genel bakışı yenile" title="Genel bakışı yenile" onClick={() => [summary, today, program, dues].forEach((resource) => resource.reload())}><Icon name="refresh" size={18} /></button>
      </div>
      <PilatesArt scene="reformer" />
    </section>

    <section aria-label="Stüdyo özeti">
      <Resource resource={summary}>{(data) => <div className="stats-grid">
        <StatCard label="Üye" value={data.members} icon="members" href="#members" />
        <StatCard label="Bu haftaki ders" value={program.data ? program.data.filter((session) => week.includes(session.date)).length : '…'} icon="calendar" href="#sessions" />
        <StatCard label="Eğitmen" value={data.trainers} icon="trainers" href="#trainers" />
        <StatCard label="Salon" value={data.rooms} icon="rooms" href="#rooms" />
      </div>}</Resource>
    </section>

    <div className="home-grid">
      <div className="home-main">
        <section className="panel" aria-labelledby="today-title">
          <div className="panel-heading">
            <h2 id="today-title">Günün akışı</h2>
            <a className="text-button" href="#sessions">Tüm program</a>
          </div>
          <Resource resource={today} empty="Bugün için planlanmış ders yok. Yeni oturum ekleyebilir veya tüm programı açabilirsiniz.">
            {() => <TodaySchedule sessions={sessions} now={now} nextTime={nextToday?.time} selectedRoom={selectedRoom} onRoomChange={setSelectedRoom} />}
          </Resource>
        </section>
        <section className="panel week-panel" aria-labelledby="week-title">
          <div className="panel-heading"><h2 id="week-title">Haftanın dersleri</h2></div>
          <Resource resource={program} empty={null}>
            {(data) => <WeekLoad days={week} sessions={data} />}
          </Resource>
        </section>
      </div>

      <section className="panel" aria-labelledby="dues-title">
        <div className="panel-heading">
          <h2 id="dues-title">{monthLabel(period)} aidatları</h2>
          <a className="text-button" href="#dues">Aidatlar</a>
        </div>
        <Resource resource={dues} empty="Aidat takibi için önce üye ekleyin.">{(data) => <DuesSummary dues={data} />}</Resource>
      </section>
    </div>
  </>;
}
